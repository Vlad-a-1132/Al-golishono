const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium, webkit } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');

const base = process.env.AUDIT_BASE || 'http://127.0.0.1:3000';
const output = process.env.IMAGING_SCREENSHOTS;
const unavailable = /панорам|ортопантом|ОПТГ|телерентген|ТРГ/i;
const forbiddenCode = /[АA]06\.07\.(?:001(?:\.50[01])?|006|013\.00[67])\b/;
const root = path.join(__dirname, '../src/app/services/dentistry');

async function checkSources(directory = root) {
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) await checkSources(file);
    else if (/\.tsx?$/.test(entry.name)) {
      for (const [index, line] of (await fs.readFile(file, 'utf8')).split('\n').entries()) {
        assert.ok(!forbiddenCode.test(line), `${file}:${index + 1}: unavailable procedure code`);
        if (unavailable.test(line)) assert.match(line, /с анализом (?:ОПТГ|ТРГ)|плана лечения по ОПТГ/, `${file}:${index + 1}: unsupported procedure or advertising`);
      }
    }
  }
}

async function check(engine, options) {
  const browser = await engine.launch(options);
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => {
      const request = route.request();
      return /mc\.yandex|api-maps\.yandex/.test(request.url()) || request.headers()['next-router-prefetch'] === '1' || !['GET', 'HEAD', 'OPTIONS'].includes(request.method()) ? route.abort() : route.continue();
    });
    await page.addLocatorHandler(page.locator('.callback-dialog'), async () => {
      await page.locator('.callback-dialog').getByRole('button', { name: 'Закрыть', exact: true }).click();
    });
    for (const width of [320, 820, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      let response = await page.goto(`${base}/services/dentistry/xray`, { waitUntil: 'domcontentloaded' });
      assert.equal(response.status(), 200);
      await page.getByRole('heading', { level: 1 }).waitFor();
      await page.evaluate(() => document.fonts.ready);
      const xray = await page.locator('main').innerText();
      assert.ok(!unavailable.test(xray), 'Unavailable imaging remains on X-ray page');
      for (const name of ['Прицельный снимок зуба', 'Радиовизиография, 1 ед.', 'Снимок на визиографе с распечаткой']) assert.ok(xray.includes(name));
      assert.ok(!forbiddenCode.test(xray));
      const metadata = [await page.title(), ...(await page.locator('meta[name="description"],meta[name="keywords"],meta[property="og:title"],meta[property="og:description"]').evaluateAll(els => els.map(el => el.content))), ...(await page.locator('script[type="application/ld+json"]').allTextContents())].join(' ');
      assert.ok(!unavailable.test(metadata), 'Unavailable imaging remains in metadata or JSON-LD');
      assert.ok(await page.locator('main a[href="https://reg.altamed-golitsino.ru/"]').count());
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `X-ray overflow at ${width}`);
      if (output && engine.name() === 'chromium') await page.getByRole('heading', { name: 'Прайс-лист рентгенографии в Альтамед Голицыно', exact: true }).locator('..').screenshot({ path: path.join(output, `xray-${width}.png`) });

      response = await page.goto(`${base}/services/dentistry`, { waitUntil: 'domcontentloaded' });
      assert.equal(response.status(), 200);
      await page.locator('#dentistry-jsonld').waitFor({ state: 'attached' });
      const section = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Услуги стоматологии', exact: true }) });
      for (const title of ['Рентгенология и прочие сложные диагностические исследования', 'Рентгенография']) {
        await section.getByRole('button', { name: title, exact: true }).click();
        const panel = section.locator('div.overflow-y-auto').last();
        await panel.getByRole('heading', { name: title, exact: true }).waitFor();
        const text = await panel.innerText();
        assert.ok(!unavailable.test(text) && !forbiddenCode.test(text), `${title}: unavailable imaging remains`);
        assert.ok(text.includes('Радиовизиография, 1 ед.'));
        if (title === 'Рентгенография') assert.ok(text.includes('Прицельный снимок зуба'));
        if (output && engine.name() === 'chromium' && title === 'Рентгенография') await panel.screenshot({ path: path.join(output, `dentistry-${width}.png`) });
      }
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `Dentistry overflow at ${width}`);
    }
    await page.goto(`${base}/services/dentistry/general-diagnostics`, { waitUntil: 'domcontentloaded' });
    assert.ok(!unavailable.test((await page.locator('meta[name="description"],meta[name="keywords"],meta[property="og:description"]').evaluateAll(els => els.map(el => el.content))).join(' ')));
    for (const slug of ['orthodontics', 'prosthodontics']) {
      await page.goto(`${base}/services/dentistry/${slug}`, { waitUntil: 'domcontentloaded' });
      const text = await page.locator('main').innerText();
      assert.ok(text.includes('ОПТГ'), `${slug}: consultation using an existing image was removed`);
      assert.ok(!forbiddenCode.test(text));
    }
    assert.deepEqual(errors, []);
    console.log(`${engine.name()}: both dental price categories, X-ray copy, metadata and JSON-LD have no panoramic/OPG/TRG procedures; targeted X-rays and existing-image consultations retained; 320/820/1440 layouts passed`);
  } finally { await browser.close(); }
}

(async () => {
  await checkSources();
  if (output) await fs.mkdir(output, { recursive: true });
  await check(chromium, process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  await check(webkit, {});
})().catch(error => { console.error(error); process.exitCode = 1; });
