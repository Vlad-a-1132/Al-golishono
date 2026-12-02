const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const { chromium, webkit } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');

const root = path.resolve(__dirname, '..');
const base = process.env.AUDIT_BASE || 'http://localhost:3000';
const out = path.join(root, 'test-results/home-doctor-reviews');
const widths = [320,360,375,390,414,430,568,600,639,640,641,667,767,768,769,820,844,912,932,1023,1024,1025,1180,1279,1280,1281,1366,1440,1535,1536,1537,1920,2560];

async function loadData(file, imports = {}) {
  const module = { exports: {} };
  vm.runInNewContext(ts.transpileModule(await fs.readFile(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, { exports: module.exports, require: name => imports[name] });
  return JSON.parse(JSON.stringify(module.exports));
}

async function run(engine, expected) {
  const browser = await engine.launch(engine === chromium && process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce', locale: 'ru-RU' });
    await context.route(/mc\.yandex\./, route => route.abort());
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const block = page.locator('#doctor-reviews');
    const picker = block.getByRole('group', { name: 'Выбрать врача для просмотра отзыва', exact: true });
    const order = () => picker.locator('button').evaluateAll(nodes => nodes.map(n => n.dataset.doctor));
    const dismiss = async () => {
      const close = page.locator('[aria-labelledby="callback-title"] button[aria-label="Закрыть"]');
      if (await close.isVisible()) await close.click();
    };
    await page.goto(base + '/#doctor-reviews', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => sessionStorage.getItem('altamed-home-review-first'));
    await block.scrollIntoViewIfNeeded();
    assert.equal(await picker.locator('button').count(), 25);
    assert.equal(await block.locator('footer').evaluate(node => getComputedStyle(node).backgroundImage), 'none');
    assert.equal(await block.locator('header').evaluate(node => getComputedStyle(node, '::after').display), 'none');
    const slugs = expected.map(entry => entry.slug).sort();
    const initial = await order();
    assert.deepEqual(initial.slice().sort(), slugs);
    for (const width of widths) {
      await page.setViewportSize({ width, height: 1100 });
      await dismiss();
      await block.scrollIntoViewIfNeeded();
      for (const entry of expected) {
        await picker.locator(`[data-doctor="${entry.slug}"]`).evaluate(node => node.click());
        await page.waitForFunction(slug => document.getElementById('doctor-reviews').dataset.doctor === slug, entry.slug);
        assert.equal(await block.locator('blockquote').textContent(), entry.quote);
        assert.equal(await block.locator('[class*="patientName"]').textContent(), entry.patient);
        assert.equal(await block.locator('[class*="reviewSource"]').getAttribute('href'), entry.source);
        assert.deepEqual(await block.locator('a[href^="/doctors/"]').evaluateAll(nodes => nodes.map(n => n.getAttribute('href'))), Array(3).fill('/doctors/' + entry.slug));
        assert.equal(await block.locator('[class*="reviewStars"]').count(), entry.rating === null ? 0 : 1);
        const state = await block.evaluate(node => {
          const box = node.getBoundingClientRect();
          const footer = node.querySelector('footer').getBoundingClientRect();
          const bad = [];
          for (const selector of ['[class*="doctorName"]','[class*="specialty"]','[class*="profileAction"]','[class*="patientRow"]','blockquote','[class*="reviewContext"]','[class*="reviewSource"]']) {
            const el = node.querySelector(selector);
            const r = el.getBoundingClientRect();
            if (r.bottom > footer.top + 1 || r.left < box.left + 8 || r.right > box.right - 8 || el.scrollWidth > el.clientWidth + 1) bad.push(selector);
          }
          const doctor = node.querySelector('[class*="doctorPane"]').getBoundingClientRect();
          const info = node.querySelector('[class*="doctorInfo"]').getBoundingClientRect();
          const quote = node.querySelector('[class*="quoteArea"]').getBoundingClientRect();
          const context = node.querySelector('[class*="reviewContext"]').getBoundingClientRect();
          return { width: box.width, height: box.height, bad, doctorClipped: info.height > doctor.height + 1, overlap: quote.bottom > context.top + 1, outside: box.left < 0 || box.right > innerWidth, horizontal: document.documentElement.scrollWidth > innerWidth };
        });
        assert.equal(state.height, width >= 768 ? 418 : width >= 640 ? 514 : width >= 360 ? 538 : 610);
        assert.deepEqual(state.bad, [], `${engine.name()} ${width} ${entry.slug}: ${JSON.stringify(state)}`);
        assert.ok(!state.doctorClipped && !state.overlap && !state.outside && !state.horizontal, `${engine.name()} ${width} ${entry.slug}: ${JSON.stringify(state)}`);
        if (width === 1440) {
          await block.locator('[class*="doctorPhoto"]').evaluate(img => img.decode());
          assert.ok(await block.locator('[class*="doctorPhoto"]').evaluate(img => img.naturalWidth > 0));
        }
      }
      assert.deepEqual(await order(), initial);
      if ([320,390,820,1440].includes(width)) {
        await picker.locator('[data-doctor="shkola-natalya-aleksandrovna"]').evaluate(node => node.click());
        await block.locator('[class*="doctorPhoto"]').evaluate(img => img.decode());
        await block.screenshot({ path: path.join(out, `${engine.name()}-${width}.png`) });
      }
    }
    await dismiss();
    await picker.locator('button').last().click();
    await block.getByRole('button', { name: 'Следующий отзыв', exact: true }).click();
    assert.equal(await block.getAttribute('data-doctor'), initial[0]);
    const viewport = block.getByRole('group', { name: /^Отзыв о враче:/ });
    await viewport.focus();
    await viewport.press('ArrowRight');
    assert.equal(await block.getAttribute('data-doctor'), initial[1]);
    await viewport.evaluate(el => {
      el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch', clientX: 220, clientY: 100 }));
      el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch', clientX: 100, clientY: 100 }));
    });
    assert.equal(await block.getAttribute('data-doctor'), initial[2]);
    await page.waitForTimeout(1000);
    assert.equal(await block.getAttribute('data-doctor'), initial[2], 'No automatic review rotation');
    const queues = new Set([initial.join('|')]);
    for (let attempt = 0; attempt < 3; attempt++) {
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => document.getElementById('doctor-reviews')?.dataset.doctor === sessionStorage.getItem('altamed-home-review-first'));
      queues.add((await order()).join('|'));
    }
    assert.equal(queues.size, 4);
    await page.evaluate(() => localStorage.setItem('accessibilityMode', 'true'));
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.documentElement.classList.contains('accessibility-mode'));
    for (const width of [320,390,640,768,820,1024,1440]) {
      await page.setViewportSize({ width, height: 1200 });
      for (const entry of expected) {
        await picker.locator(`[data-doctor="${entry.slug}"]`).evaluate(node => node.click());
        await page.waitForFunction(slug => document.getElementById('doctor-reviews').dataset.doctor === slug, entry.slug);
        const state = await block.evaluate(node => ({ horizontal: document.documentElement.scrollWidth > innerWidth, clipped: node.querySelector('[class*="reviewSource"]').getBoundingClientRect().bottom > node.querySelector('footer').getBoundingClientRect().top + 1 }));
        assert.ok(!state.horizontal && !state.clipped, `Accessibility ${width} ${entry.slug}: ${JSON.stringify(state)}`);
      }
    }
    assert.deepEqual(errors, []);
    console.log(`${engine.name()}: 25 real reviews at ${widths.length} widths and 7 accessible widths; images, links, shuffle, arrows, keyboard and swipe passed`);
    await context.close();
  } finally { await browser.close(); }
}

(async () => {
  await fs.mkdir(out, { recursive: true });
  const catalog = await loadData(path.join(root, 'src/data/static-data.ts'));
  const { homeDoctorReviews } = await loadData(path.join(root, 'src/data/home-doctor-reviews.ts'), { './static-data': catalog });
  assert.equal(homeDoctorReviews.length, 25);
  for (const entry of homeDoctorReviews) await fs.access(path.join(root, 'public', entry.photo));
  for (const engine of [chromium, webkit]) await run(engine, homeDoctorReviews);
})().catch(error => { console.error(error); process.exitCode = 1; });
