const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium, webkit } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');

const base = process.env.AUDIT_BASE || 'http://localhost:3000';
const output = process.env.BANNER_SCREENSHOTS;
const promotions = [
  ['kdl', '/promo/kdl'], ['hygiene', '/promo/promo-1'],
  ['pediatrics', '/promo/promo-9'], ['laser', '/promo/promo-10'],
  ['infusions', '/promo/promo-11'], ['treatment', '/promo/promo-2'],
  ['implantation', '/promo/promo-3'], ['laboratory', '/promo/promo-12'],
  ['seniors', '/promo/promo-7'],
  ['birthday', '/promo/birthday'],
];
const currentOfferTerms = {
  hygiene: ['4 000 ₽'],
  pediatrics: ['−30%'],
  treatment: ['−30%', 'Понедельник и четверг'],
  implantation: ['Osstem', '45 000 ₽', 'Без формирователя десны'],
  laboratory: ['Пн–пт', '−10%', 'Суббота', '−20%', 'Воскресенье', '−25%'],
  seniors: ['Приём врача', '−10%', 'УЗИ', '−5%'],
  birthday: ['−10%', 'На все услуги'],
};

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
    await page.clock.install({ time: new Date('2026-12-02T10:00:00Z') });
    await page.clock.pauseAt(new Date('2026-12-02T10:00:01Z'));
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Слайд 10', exact: true }).waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    const slider = page.locator('.home-slider');
    const article = slider.locator('article');
    const select = async index => {
      await slider.getByRole('button', { name: 'Слайд ' + (index + 1), exact: true }).click();
      await page.waitForFunction(id => document.querySelector('.home-slider article')?.dataset.promotion === id, promotions[index][0]);
    };
    for (const width of [320, 390, 820, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      for (let index = 0; index < promotions.length; index++) {
        const [id, href] = promotions[index];
        await select(index);
        const content = await article.innerText();
        for (const term of currentOfferTerms[id] || []) assert.ok(content.includes(term), `${id}: missing current term ${term}`);
        await article.locator('img').evaluateAll(imgs => Promise.all(imgs.map(img => img.decode())));
        assert.equal(await slider.locator('.home-slider-footer a').getAttribute('href'), href);
        assert.equal(await slider.getByRole('button', { name: 'Слайд ' + (index + 1), exact: true }).getAttribute('aria-pressed'), 'true');
        const layout = await article.evaluate(el => {
          const bounds = el.getBoundingClientRect();
          const copy = el.querySelector('[class*="_copy_"]');
          const note = el.querySelector('[class*="_medicalNote_"]');
          const visible = node => getComputedStyle(node).display !== 'none';
          const outside = [...el.querySelectorAll('h2,p,strong,small')].filter(visible).filter(node => {
            const rect = node.getBoundingClientRect();
            return rect.right > bounds.right + 1 || rect.left < bounds.left - 1 || rect.bottom > bounds.bottom + 1 || rect.top < bounds.top - 1;
          }).map(node => node.textContent);
          return {
            outside,
            overlapsNote: copy && note && copy.getBoundingClientRect().bottom > note.getBoundingClientRect().top + 1,
            ratio: bounds.width / bounds.height,
            fullWidth: Math.abs(bounds.width - el.parentElement.getBoundingClientRect().width) < 1,
            overflowsPage: document.documentElement.scrollWidth > innerWidth,
            headingDecoration: el.querySelector('h2') ? getComputedStyle(el.querySelector('h2'), '::after').display : 'none',
            animations: el.getAnimations({ subtree: true }).map(animation => ({ duration: animation.effect.getTiming().duration, iterations: animation.effect.getTiming().iterations })),
          };
        });
        assert.deepEqual(layout.outside, [], `${engine.name()} ${width} ${id}: text outside banner`);
        assert.ok(!layout.overlapsNote, `${engine.name()} ${width} ${id}: note overlaps offer`);
        if (['implantation', 'treatment', 'laboratory', 'seniors'].includes(id)) {
          const clearOfControls = await slider.evaluate(el => {
            const copy = el.querySelector('[class*="_copy_"]');
            const controls = el.querySelector('[aria-label="Управление слайдами"]');
            return copy.getBoundingClientRect().bottom + 3 <= controls.getBoundingClientRect().top;
          });
          assert.ok(clearOfControls, `${engine.name()} ${width} ${id}: offer overlaps navigation`);
        }
        assert.ok(Math.abs(layout.ratio - 548 / 358) < .01);
        assert.ok(layout.fullWidth && !layout.overflowsPage);
        const overlay = await slider.locator('[aria-label="Управление слайдами"]').evaluate(el => {
          const viewport = el.parentElement.getBoundingClientRect();
          const rect = el.getBoundingClientRect();
          return getComputedStyle(el).position === 'absolute' && rect.top >= viewport.top && rect.bottom <= viewport.bottom;
        });
        assert.ok(overlay, 'Navigation must overlay the image, without a separate strip');
        assert.equal(layout.headingDecoration, 'none');
        assert.ok(layout.animations.every(item => item.duration <= 4000 && item.iterations === 1));
        assert.equal(layout.animations.length > 0, id !== 'kdl');
        if (id === 'kdl') assert.equal(await article.locator('img').evaluate(el => getComputedStyle(el).objectFit), 'fill');
        if (output && engine.name() === 'chromium' && [390, 1440].includes(width)) {
          await article.evaluate(el => el.getAnimations({ subtree: true }).forEach(animation => animation.finish()));
          await page.evaluate(() => {
            const el = document.querySelector('.home-slider');
            const top = document.querySelector('header').getBoundingClientRect().bottom;
            scrollTo(0, el.getBoundingClientRect().top + scrollY - top - 12);
          });
          await slider.screenshot({ path: path.join(output, `${width}-${id}.png`) });
        }
      }
    }
    await select(0);
    await slider.getByRole('button', { name: 'Предыдущий слайд', exact: true }).click();
    await page.waitForFunction(() => document.querySelector('.home-slider article').dataset.promotion === 'birthday');
    await slider.getByRole('button', { name: 'Следующий слайд', exact: true }).click();
    await page.waitForFunction(() => document.querySelector('.home-slider article').dataset.promotion === 'kdl');
    const leave = async () => {
      await page.evaluate(() => document.activeElement?.blur());
      await page.mouse.move(1, 200);
      await page.waitForTimeout(100);
    };
    const selected = () => article.getAttribute('data-promotion');
    await leave();
    await page.clock.runFor(8100);
    await page.waitForTimeout(100);
    assert.equal(await selected(), 'hygiene', 'Autoplay after eight seconds');
    await slider.getByRole('button', { name: 'Приостановить слайдер', exact: true }).focus();
    await slider.getByRole('button', { name: 'Приостановить слайдер', exact: true }).press('Enter');
    await leave();
    await page.clock.runFor(17000);
    assert.equal(await selected(), 'hygiene');
    assert.equal(await article.getAttribute('data-paused'), 'true');
    await slider.getByRole('button', { name: 'Продолжить показ слайдов', exact: true }).focus();
    await slider.getByRole('button', { name: 'Продолжить показ слайдов', exact: true }).press('Enter');
    await leave();
    await page.clock.runFor(8100);
    await page.waitForTimeout(100);
    assert.equal(await selected(), 'pediatrics');
    await slider.hover();
    await page.clock.runFor(9000);
    assert.equal(await selected(), 'pediatrics', 'Hover stops autoplay');
    await select(3);
    await page.mouse.move(1, 200);
    await page.waitForFunction(() => document.querySelector('[aria-label="Акции медицинского центра"]').dataset.autoplay === 'playing');
    await page.clock.runFor(8100);
    await page.waitForFunction(() => document.querySelector('.home-slider article').dataset.promotion === 'infusions');
    assert.equal(await selected(), 'infusions', 'A mouse click must not leave autoplay permanently paused');
    await select(3);
    await slider.getByRole('button', { name: 'Слайд 4', exact: true }).focus();
    await page.keyboard.press('Tab');
    await page.mouse.move(1, 200);
    await page.waitForFunction(() => document.querySelector('[aria-label="Акции медицинского центра"]').dataset.autoplay === 'paused');
    await page.clock.runFor(9000);
    assert.equal(await selected(), 'laser', 'Keyboard focus stops autoplay');
    await slider.getByRole('button', { name: 'Слайд 5', exact: true }).dispatchEvent('pointerdown', { pointerType: 'touch' });
    await page.waitForFunction(() => document.querySelector('[aria-label="Акции медицинского центра"]').dataset.autoplay === 'playing');
    await page.clock.runFor(8100);
    await page.waitForFunction(() => document.querySelector('.home-slider article').dataset.promotion === 'infusions');
    assert.equal(await selected(), 'infusions', 'Touch interaction releases the keyboard pause');
    await leave();
    await page.evaluate(() => {
      document.documentElement.style.scrollBehavior = 'auto';
      scrollTo(0, document.documentElement.scrollHeight);
    });
    await page.waitForFunction(() => document.querySelector('.home-slider article').dataset.paused === 'true');
    await page.waitForTimeout(100);
    const offscreenSlide = await selected();
    await page.clock.runFor(9000);
    assert.equal(await selected(), offscreenSlide, 'Offscreen slider is paused');
    await select(6);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await leave();
    await page.clock.runFor(17000);
    assert.equal(await selected(), 'implantation');
    assert.equal(await article.evaluate(el => el.getAnimations({ subtree: true }).length), 0);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.getByRole('button', { name: 'Версия для слабовидящих', exact: true }).first().click();
    await page.waitForFunction(() => document.documentElement.classList.contains('accessibility-mode'));
    for (const width of [320, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      for (let index = 0; index < promotions.length; index++) {
        await select(index);
        const readable = await article.evaluate(el => {
          const bounds = el.getBoundingClientRect();
          return [...el.querySelectorAll('h2,p,strong,small')].filter(node => getComputedStyle(node).display !== 'none').every(node => {
            const rect = node.getBoundingClientRect();
            return rect.right <= bounds.right + 1 && rect.bottom <= bounds.bottom + 1;
          }) && document.documentElement.scrollWidth <= innerWidth;
        });
        assert.ok(readable, `Accessibility overflow ${width} ${promotions[index][0]}`);
      }
    }
    assert.deepEqual(errors, []);
    console.log(`${engine.name()}: all ${promotions.length} banners at 320/390/820/1440, assets, links, wrapping, motion, controls, autoplay and accessibility passed`);
  } finally { await browser.close(); }
}

(async () => {
  if (output) await fs.mkdir(output, { recursive: true });
  await check(chromium, process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  await check(webkit, {});
})().catch(error => { console.error(error); process.exitCode = 1; });
