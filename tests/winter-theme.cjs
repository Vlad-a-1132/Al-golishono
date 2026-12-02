const assert = require('node:assert/strict');
const { chromium, webkit } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');

const base = process.env.AUDIT_BASE || 'http://localhost:3000';

async function check(engine, options) {
  const browser = await engine.launch(options);
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route(/mc\.yandex/, route => route.abort());
    for (const width of [320, 390, 820, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      for (const path of ['/', '/services']) {
        await page.goto(base + path, { waitUntil: 'domcontentloaded' });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(500);
        const snow = page.locator('[data-snowfall]');
        assert.equal(await snow.count(), 1);
        assert.equal(await snow.locator('span').count(), 36);
        assert.equal(await snow.evaluate(el => getComputedStyle(el).pointerEvents), 'none');
        const visible = await snow.locator('span').evaluateAll(elements => elements.filter(el => getComputedStyle(el).display !== 'none').length);
        assert.equal(visible, width < 768 ? 24 : 36);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        if (width < 768) {
          assert.equal(await page.locator('.mobile-bottom-nav').evaluate(el => getComputedStyle(el).zIndex), '45');
          await page.getByRole('button', { name: 'Открыть меню', exact: true }).click();
          await page.getByRole('button', { name: 'Закрыть меню', exact: true }).click();
        }
        await page.emulateMedia({ reducedMotion: 'reduce' });
        assert.equal(await snow.evaluate(el => getComputedStyle(el).display), 'none');
        await page.emulateMedia({ reducedMotion: 'no-preference', media: 'print' });
        assert.equal(await snow.evaluate(el => getComputedStyle(el).display), 'none');
        await page.emulateMedia({ media: 'screen' });
      }
    }
    // Keep autoplay from advancing while slower engines load each poster.
    await page.clock.install({ time: new Date('2026-12-02T09:00:00Z') });
    await page.clock.pauseAt(new Date('2026-12-02T09:00:01Z'));
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(500);
    const dots = page.locator('.home-slider button[aria-label^="Слайд "]');
    assert.equal(await dots.count(), 9);
    const sources = new Set();
    for (let index = 1; index <= 9; index++) {
      const dot = page.getByRole('button', { name: 'Слайд ' + index, exact: true });
      await dot.click();
      await page.waitForFunction(label => document.querySelector('button[aria-label="' + label + '"]')?.getAttribute('aria-pressed') === 'true', 'Слайд ' + index);
      sources.add(await page.locator('.home-slider article').getAttribute('data-promotion'));
    }
    assert.equal(sources.size, 9);
    await page.getByRole('button', { name: 'Следующий слайд', exact: true }).click();
    await page.waitForFunction(() => document.querySelector('button[aria-label="Слайд 1"]')?.getAttribute('aria-pressed') === 'true');
    await page.evaluate(() => document.activeElement?.blur());
    await page.mouse.move(1, 200);
    await page.waitForTimeout(100);
    await page.clock.runFor(8100);
    await page.waitForFunction(() => document.querySelector('button[aria-label="Слайд 2"]')?.getAttribute('aria-pressed') === 'true', null, { timeout: 6500 });
    const callback = page.locator('.callback-dialog');
    if (await callback.isVisible()) await callback.getByRole('button', { name: 'Закрыть', exact: true }).click();
    await page.getByRole('button', { name: 'Версия для слабовидящих', exact: true }).first().click();
    await page.waitForFunction(() => document.documentElement.classList.contains('accessibility-mode'));
    assert.equal(await page.locator('[data-snowfall]').evaluate(el => getComputedStyle(el).display), 'none');
    assert.equal(await page.locator('header').evaluate(el => getComputedStyle(el, '::after').display), 'none');
    await page.getByRole('button', { name: 'Версия для слабовидящих', exact: true }).first().click();
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForFunction(() => getComputedStyle(document.querySelector('[data-snowfall]')).visibility === 'hidden');
    assert.ok(await page.locator('[data-snowfall] span').evaluateAll(elements => elements.every(el => getComputedStyle(el).animationPlayState === 'paused')));
    await page.evaluate(() => {
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    });
    assert.deepEqual(errors, []);
    console.log(engine.name() + ': 4 widths, both pages, 9 slides, autoplay, menu, reduced motion, print and accessibility passed');
  } finally {
    await browser.close();
  }
}

(async () => {
  await check(chromium, process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  await check(webkit, {});
})().catch(error => { console.error(error); process.exitCode = 1; });
