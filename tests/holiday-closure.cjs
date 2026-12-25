const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium, webkit } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
const base = process.env.AUDIT_BASE || 'http://127.0.0.1:3000';

const output = path.resolve(process.env.CLINIC_SCREENSHOTS || 'test-results/holiday-closure');
const dates = ['2026-12-31', '2027-01-01', '2027-01-02', '2027-01-07'];

async function check(engine, options) {
  const browser = await engine.launch(options);
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => {
      const request = route.request();
      return /mc\.yandex|api-maps\.yandex/.test(request.url()) ||
        !['GET', 'HEAD', 'OPTIONS'].includes(request.method())
        ? route.abort() : route.continue();
    });
    const callback = page.locator('.callback-dialog');
    await page.addLocatorHandler(callback, () => callback.getByRole('button', { name: 'Закрыть', exact: true }).click());
    const response = await page.goto(base + '/', { waitUntil: 'domcontentloaded', timeout: 120000 });
    assert.equal(response.status(), 200);
    const notice = page.getByRole('region', { name: 'В эти дни медцентр не работает' });
    await notice.waitFor();
    assert.deepEqual(await notice.locator('time').evaluateAll(nodes => nodes.map(node => node.dateTime)), dates);
    for (const width of [320, 390, 820, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await notice.scrollIntoViewIfNeeded();
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `Overflow at ${width}`);
      assert.ok(await notice.evaluate(el => [...el.querySelectorAll('li, p, h2, time')].every(node => node.scrollWidth <= node.clientWidth + 1)), `Clipped text at ${width}`);
      const bounds = await notice.boundingBox();
      assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= width + 1);
      const next = await page.getByRole('heading', { name: 'Что Вас интересует?', exact: true }).boundingBox();
      assert.ok(next.y >= bounds.y + bounds.height, 'Notice must precede the interests section');
      if (engine.name() === 'chromium') {
        await notice.screenshot({ path: path.join(output, `notice-${width}.png`) });
        if (width === 1440) await page.screenshot({ path: path.join(output, 'context-desktop.png') });
      }
      await page.evaluate(() => document.documentElement.classList.add('accessibility-mode'));
      assert.ok(await notice.evaluate(el => el.scrollWidth <= el.clientWidth + 1), `Accessible notice overflow at ${width}`);
      await page.evaluate(() => document.documentElement.classList.remove('accessibility-mode'));
    }
    assert.deepEqual(errors, []);
    console.log(`${engine.name()}: four correct closure dates; 320/390/820/1440 layouts, placement and accessibility passed`);
  } finally {
    await browser.close();
  }
}

(async () => {
  fs.mkdirSync(output, { recursive: true });
  await check(chromium, process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  await check(webkit, {});
})().catch(error => { console.error(error); process.exitCode = 1; });
