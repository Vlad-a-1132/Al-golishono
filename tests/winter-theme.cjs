const assert = require('node:assert/strict');
const { chromium, webkit } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');

const base = process.env.AUDIT_BASE || 'http://localhost:3000';

async function check(engine, options) {
  const browser = await engine.launch(options);
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'no-preference' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route(/mc\.yandex/, route => route.abort());
    await page.addLocatorHandler(page.locator('.callback-dialog'), async () => {
      await page.locator('.callback-dialog').getByRole('button', { name: 'Закрыть', exact: true }).click();
    });
    await page.clock.install({ time: new Date('2026-12-08T09:00:00Z') });
    await page.clock.pauseAt(new Date('2026-12-08T09:00:01Z'));
    for (const width of [320, 390, 820, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      for (const path of ['/', '/services']) {
        await page.goto(base + path, { waitUntil: 'domcontentloaded' });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(500);
        const snow = page.locator('[data-snowfall]');
        if (path !== '/') {
          assert.equal(await snow.count(), 0, 'No animated snow outside the home page');
          continue;
        }
        assert.equal(await snow.count(), 1);
        assert.equal(await snow.locator('span').count(), 16);
        assert.equal(await snow.evaluate(el => getComputedStyle(el).pointerEvents), 'none');
        assert.equal(await snow.evaluate(el => getComputedStyle(el).position), 'absolute');
        assert.equal(await snow.evaluate(el => Math.round(el.getBoundingClientRect().height)), await snow.evaluate(el => Math.round(el.closest('section').getBoundingClientRect().height)));
        const layers = await snow.evaluate(el => ({ snow: Number(getComputedStyle(el).zIndex), content: Number(getComputedStyle(el.parentElement.querySelector('.home-hero-content')).zIndex) }));
        assert.ok(layers.content > layers.snow, 'Snow stays behind the content');
        assert.ok(await snow.locator('span').evaluateAll(nodes => nodes.every(node => parseFloat(getComputedStyle(node).width) >= 12 && parseFloat(getComputedStyle(node).width) <= 16 && parseFloat(node.style.getPropertyValue('--flake-opacity')) >= .4 && parseFloat(node.style.getPropertyValue('--flake-opacity')) <= .55)));
        const visible = await snow.locator('span').evaluateAll(elements => elements.filter(el => getComputedStyle(el).display !== 'none').length);
        assert.equal(visible, width < 768 ? 8 : 16);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        const toggle = page.getByRole('button', { name: 'Отключить снег', exact: true });
        const bounds = await toggle.boundingBox();
        const title = await page.locator('h1').boundingBox();
        assert.ok(bounds.x >= title.x + title.width - 1, 'Snow toggle must not overlap the heading');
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
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(500);
    const dots = page.locator('.home-slider button[aria-label^="Слайд "]');
    assert.equal(await dots.count(), 10);
    const sources = new Set();
    for (let index = 1; index <= 10; index++) {
      const dot = page.getByRole('button', { name: 'Слайд ' + index, exact: true });
      await dot.click();
      await page.waitForFunction(label => document.querySelector('button[aria-label="' + label + '"]')?.getAttribute('aria-pressed') === 'true', 'Слайд ' + index);
      sources.add(await page.locator('.home-slider article').getAttribute('data-promotion'));
    }
    assert.equal(sources.size, 10);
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
    assert.equal(await page.locator('.site-header').evaluate(el => getComputedStyle(el, '::after').display), 'none');
    await page.getByRole('button', { name: 'Версия для слабовидящих', exact: true }).first().click();
    await page.waitForFunction(() => document.querySelector('[data-snowfall]').dataset.running === 'true');
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForFunction(() => document.querySelector('[data-snowfall]').dataset.running === 'false');
    assert.ok(await page.locator('[data-snowfall] span').evaluateAll(elements => elements.every(el => getComputedStyle(el).animationPlayState === 'paused')));
    await page.clock.runFor(20000);
    assert.equal(await page.locator('[data-snowfall]').getAttribute('data-finished'), 'false', 'Hidden tab must not consume the introductory time');
    await page.evaluate(() => {
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForFunction(() => document.querySelector('[data-snowfall]').dataset.running === 'true');
    await page.clock.runFor(12100);
    await page.waitForFunction(() => document.querySelector('[data-snowfall]').dataset.finished === 'true');
    await page.clock.runFor(1300);
    await page.waitForFunction(() => getComputedStyle(document.querySelector('[data-snowfall]')).opacity === '0.8');
    assert.equal(await page.locator('[data-snowfall]').evaluate(el => getComputedStyle(el).visibility), 'visible', 'Stopped snow stays on the background');
    assert.ok(await page.locator('[data-snowfall] span').evaluateAll(nodes => nodes.every(node => getComputedStyle(node).animationPlayState === 'paused')));
    await page.getByRole('button', { name: 'Отключить снег', exact: true }).click();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Включить снег', exact: true }).waitFor();
    assert.equal(await page.locator('[data-snowfall]').getAttribute('data-enabled'), 'false');
    await page.getByRole('button', { name: 'Включить снег', exact: true }).click();
    await page.waitForFunction(() => document.querySelector('[data-snowfall]').dataset.running === 'true');
    assert.equal(await page.locator('[data-snowfall]').getAttribute('data-finished'), 'false');
    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = 'auto';
      scrollTo(0, document.documentElement.scrollHeight);
    });
    await page.waitForFunction(() => document.querySelector('[data-snowfall]').dataset.running === 'false');
    await page.clock.runFor(20000);
    assert.equal(await page.locator('[data-snowfall]').getAttribute('data-finished'), 'false', 'Offscreen snow must not consume the introductory time');
    assert.deepEqual(errors, []);
    console.log(engine.name() + ': 4 widths, visible home-only snow, 16/8 flakes, 20s stop without disappearance, saved toggle, visibility pauses, 10 slides and accessibility passed');
  } finally {
    await browser.close();
  }
}

(async () => {
  await check(chromium, process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  await check(webkit, {});
})().catch(error => { console.error(error); process.exitCode = 1; });
