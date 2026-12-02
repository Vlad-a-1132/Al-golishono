const assert = require('node:assert/strict');
const { chromium, webkit } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
const base = process.env.AUDIT_BASE || 'http://localhost:3000';
const organization = 'https://yandex.ru/maps/org/altamed_golitsyno/1109627586/';

async function check(engine, options) {
  const browser = await engine.launch(options);
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = [];
    let popups = 0;
    page.on('pageerror', error => errors.push(error.message));
    page.on('popup', popup => { popups++; popup.close(); });
    await page.route(/mc\.yandex/, route => route.abort());
    await page.context().route('https://yandex.ru/maps/**', route => route.fulfill({ contentType: 'text/html', body: '<title>Verified organization link</title>' }));
    await page.addLocatorHandler(page.locator('.callback-dialog'), async () => {
      await page.locator('.callback-dialog').getByRole('button', { name: 'Закрыть', exact: true }).click();
    });
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    assert.equal(await page.locator('script[src*="api-maps.yandex"]').count(), 0);
    for (const width of [320, 390, 820, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      const map = page.locator('[data-clinic-map]:visible');
      await map.scrollIntoViewIfNeeded();
      await page.waitForFunction(() => {
        const element = [...document.querySelectorAll('[data-clinic-map]')].find(el => el.getBoundingClientRect().width > 0);
        const rect = element.getBoundingClientRect();
        const view = element.querySelector('svg[role="group"]').viewBox.baseVal;
        return Math.abs(view.width / view.height - rect.width / rect.height) < .001;
      });
      const box = await map.boundingBox();
      assert.equal(box.height, width < 1024 ? 250 : 404);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      const scene = map.locator('svg[role="group"]');
      const initial = await scene.getAttribute('viewBox');
      const links = await map.locator('a[href*="yandex.ru"]').evaluateAll(anchors => anchors.map(a => a.getAttribute('href')));
      assert.equal(await map.locator('nav').count(), 0);
      assert.ok(links.length >= 3 && links.every(href => href === organization));
      assert.equal(await map.locator('a[href="https://www.openstreetmap.org/copyright"]').count(), 1);
      await map.getByRole('button', { name: 'Увеличить карту', exact: true }).click();
      await page.waitForFunction(() => document.querySelector('[data-clinic-map]:not([hidden])') !== null);
      await page.waitForTimeout(100);
      assert.equal(await map.getAttribute('data-zoom-level'), '1');
      assert.notEqual(await scene.getAttribute('viewBox'), initial);
      await map.getByRole('button', { name: 'К клинике', exact: true }).click();
      await page.waitForTimeout(100);
      assert.equal(await scene.getAttribute('viewBox'), initial);
      await page.mouse.move(box.x + box.width / 2, box.y + box.height * .6);
      const scroll = await page.evaluate(() => scrollY);
      await page.mouse.wheel(0, 100);
      await page.waitForTimeout(250);
      assert.equal(await map.getAttribute('data-zoom-level'), '0');
      assert.ok(await page.evaluate(before => scrollY > before, scroll));
      await map.scrollIntoViewIfNeeded();
      const current = await map.boundingBox();
      const x = current.x + current.width * .42;
      const y = current.y + current.height * .6;
      await page.mouse.move(x, y);
      await page.keyboard.down('Control');
      await page.mouse.wheel(0, -100);
      await page.keyboard.up('Control');
      await page.waitForTimeout(200);
      assert.equal(await map.getAttribute('data-zoom-level'), '1');
      const beforeDrag = await scene.getAttribute('viewBox');
      const beforePopups = popups;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + 65, y + 20, { steps: 6 });
      await page.mouse.up();
      await page.waitForTimeout(150);
      assert.notEqual(await scene.getAttribute('viewBox'), beforeDrag);
      assert.equal(popups, beforePopups, 'Dragging must not open Yandex');
      assert.ok(await scene.evaluate(svg => {
        const view = svg.viewBox.baseVal;
        return view.x >= -.01 && view.y >= -.01 && view.x + view.width <= 1800.01 && view.y + view.height <= 1500.04;
      }));
      await map.getByRole('button', { name: 'К клинике', exact: true }).click();
      await page.waitForTimeout(100);
      assert.equal(await scene.getAttribute('viewBox'), initial);
      await Promise.all([
        page.waitForEvent('popup'),
        map.locator('a').filter({ hasText: 'Яндекс Карты' }).click(),
      ]);
      assert.equal(popups, beforePopups + 1);
      await Promise.all([
        page.waitForEvent('popup'),
        map.getByRole('link', { name: /^Метка 1:/ }).click(),
      ]);
      await Promise.all([
        page.waitForEvent('popup'),
        map.getByRole('link', { name: /^Открыть карту:/ }).click({ position: { x: 25, y: 120 } }),
      ]);
      assert.equal(popups, beforePopups + 3);
      if (width < 768) {
        assert.equal(await page.locator('.mobile-bottom-nav').evaluate(el => getComputedStyle(el).zIndex), '45');
      }
    }
    assert.deepEqual(errors, []);
    console.log(engine.name() + ': 4 widths, original heights, zoom, reset, wheel, dragging, click suppression and correct organization passed');
  } finally {
    await browser.close();
  }
}

(async () => {
  await check(chromium, process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  await check(webkit, {});
})().catch(error => { console.error(error); process.exitCode = 1; });
