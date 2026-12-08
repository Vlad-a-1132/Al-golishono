const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium, webkit } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');

const base = process.env.AUDIT_BASE || 'http://localhost:3000';
const output = process.env.BANNER_SCREENSHOTS;
const offers = [
  [1, ['Профессиональная гигиена', '4 000 ₽']],
  [2, ['Лечение зубов', '30%', 'понедельник и четверг']],
  [3, ['Osstem', '45 000 ₽', 'Формирователь десны в стоимость не входит']],
  [7, ['Скидки для пенсионеров', 'Скидка 10% на приём врача', 'Скидка 5% на УЗИ', 'пенсионного удостоверения', 'Не действует на ортопедию и имплантацию']],
  [9, ['Приём педиатра', '30%']],
  [12, ['Понедельник–пятница — скидка 10%', 'Суббота — скидка 20%', 'Воскресенье — скидка 25%', 'Забор биоматериала оплачивается отдельно']],
];
const labTerms = ['Понедельник–пятница — 10%', 'Суббота — 20%', 'Воскресенье — 25%'];
const labSummary = ['Пн–пт — 10%', 'Суббота — 20%', 'Воскресенье — 25%'];
const labConditions = ['Забор биоматериала оплачивается отдельно.', '31 декабря 2026 года'];
const staleTerms = /(?:Вт,\s*пт|вторник[^\n]{0,20}пятниц[ауы]?)[^\n]{0,30}20%|41\s?160\s*₽|58\s?800\s*₽|10% на приём врача, УЗИ, анализы|Цена: 4600 ₽ \(было 6600 ₽\)/i;

function includesAll(text, terms, label) {
  for (const term of terms) assert.ok(text.includes(term), `${label}: missing ${term}`);
  assert.ok(!staleTerms.test(text), `${label}: stale terms`);
}

async function auditSources(directory = path.join(__dirname, '../src')) {
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) await auditSources(file);
    else if (/\.tsx?$/.test(entry.name)) assert.ok(!staleTerms.test(await fs.readFile(file, 'utf8')), `Old promotion terms in ${file}`);
  }
}

async function checkSurfaces(page, width, engine) {
  await page.goto(`${base}/services`, { waitUntil: 'networkidle' });
  const grid = page.locator('.service-promo-grid');
  const termsById = {
    1: ['4 000 ₽'],
    3: ['Osstem', '45 000 ₽', 'Без формирователя десны'],
    7: ['Приём врача — скидка 10%', 'УЗИ — скидка 5%', 'пенсионного удостоверения', 'Кроме ортопедии и имплантации'],
    12: [...labSummary, labConditions[0]],
  };
  for (const [id, terms] of Object.entries(termsById)) {
    const card = grid.locator(`a[href="/promo/promo-${id}"]`);
    assert.equal(await card.count(), 1);
    includesAll(await card.innerText(), terms, `${width} services ${id}`);
    const clipped = await card.locator('p,h3').evaluateAll(elements => elements.some(el => el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2));
    assert.ok(!clipped, `${width} services ${id}: clipped conditions`);
  }
  includesAll(await page.locator('main').innerText(), [labConditions[1]], 'Services expiry');
  if (output && engine === 'chromium' && [390, 1440].includes(width)) await grid.screenshot({ path: path.join(output, `services-${width}-after.png`) });

  await page.goto(`${base}/contacts`, { waitUntil: 'networkidle' });
  const links = page.locator('main a[href="/promo/promo-12"]');
  assert.equal(await links.count(), 2);
  for (const link of await links.all()) includesAll(await link.innerText(), labSummary, 'Contacts laboratory link');
  const contacts = await page.locator('main').innerText();
  includesAll(contacts, labConditions, 'Contacts conditions');
  assert.equal(contacts.split(labConditions[0]).length - 1, 2);
  if (output && engine === 'chromium' && [390, 1440].includes(width)) await page.locator('main section').first().screenshot({ path: path.join(output, `contacts-${width}-after.png`) });

  await page.goto(`${base}/services/lab-tests/calculator`, { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: 'Антиген системы гистосовместимости HLA В27', exact: true }).click();
  await page.getByRole('button', { name: 'Посмотреть выбранные анализы', exact: true }).filter({ visible: true }).click();
  const modal = page.locator('.fixed.inset-0').filter({ has: page.getByRole('heading', { name: 'Список анализов', exact: true }) });
  includesAll(await modal.innerText(), [...labTerms, ...labConditions], 'Calculator conditions');
  assert.equal(await modal.locator('a[href="/promo/promo-12"]').count(), 1);
  const readable = await modal.locator('li,p').evaluateAll(elements => elements.every(el => !el.getClientRects().length || el.scrollWidth <= el.clientWidth + 2));
  assert.ok(readable, `${width} calculator: clipped promotion`);
  if (width === 390) {
    await page.evaluate(() => {
      window.__labExportText = '';
      new MutationObserver(records => {
        for (const record of records) for (const el of record.addedNodes) {
          if (el instanceof HTMLElement && el.style.width === '800px' && el.textContent.includes('Список выбранных анализов')) window.__labExportText = el.innerText;
        }
      }).observe(document.body, { childList: true });
    });
    const downloadPromise = page.waitForEvent('download');
    await modal.getByRole('button', { name: 'Сохранить', exact: true }).click();
    const download = await downloadPromise;
    includesAll(await page.evaluate(() => window.__labExportText), [...labTerms, ...labConditions], 'PDF contents');
    assert.equal(await download.failure(), null);
    if (output) await download.saveAs(path.join(output, `laboratory-${engine}.pdf`));
  }
}

async function check(engine, options) {
  const browser = await engine.launch(options);
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => /mc\.yandex|api-maps\.yandex/.test(route.request().url()) || !['GET', 'HEAD', 'OPTIONS'].includes(route.request().method()) ? route.abort() : route.continue());
    await page.addLocatorHandler(page.locator('.callback-dialog'), async () => {
      await page.locator('.callback-dialog').getByRole('button', { name: 'Закрыть', exact: true }).click();
    });
    const verifyLayout = async label => {
      const failures = await page.evaluate(() => {
        const issues = [];
        if (document.documentElement.scrollWidth > innerWidth + 1) issues.push('horizontal overflow');
        for (const el of document.querySelectorAll('main h1, main h2, main h3, main p, main dt, main dd')) {
          if (!el.getClientRects().length || getComputedStyle(el).visibility === 'hidden') continue;
          if (el.scrollWidth > el.clientWidth + 2) issues.push(el.textContent.slice(0, 100));
        }
        return issues;
      });
      assert.deepEqual(failures, [], `${engine.name()} ${label}`);
    };
    for (const width of [320, 390, 820, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      for (const [id, terms] of offers) {
        const response = await page.goto(`${base}/promo/promo-${id}`, { waitUntil: 'networkidle' });
        assert.equal(response.status(), 200);
        const body = await page.locator('main').innerText();
        for (const term of [...terms, '31 декабря 2026 года']) assert.ok(body.includes(term), `${id}: missing ${term}`);
        assert.ok(!/4 600|41 160|58 800|феврал|20–25%/.test(body), `${id}: stale terms`);
        if (id === 3) assert.ok(!/30%|коронк|гарантия на имплант/i.test(body), 'Implant: unsupported inclusions or discount');
        if (id === 7) assert.ok(!/20%|25%|анализ/i.test(body), 'Seniors: obsolete laboratory or weekday discount');
        const heading = await page.locator('main h1').innerText();
        assert.ok((await page.title()).includes(heading));
        assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), `https://altamed-golitsino.ru/promo/promo-${id}`);
        await verifyLayout(`${width} promo-${id}`);
        if (output && engine.name() === 'chromium' && width === 390 && [3, 12].includes(id)) {
          await page.screenshot({ path: path.join(output, `conditions-${id}-mobile.png`), fullPage: true });
        }
      }
      await page.goto(`${base}/promo`, { waitUntil: 'networkidle' });
      for (const [id] of offers) assert.ok(await page.locator(`main a[href="/promo/promo-${id}"]`).count());
      await verifyLayout(`${width} promotion list`);
      await page.goto(base, { waitUntil: 'networkidle' });
      await verifyLayout(`${width} home`);
      for (const id of [3, 7, 12]) assert.ok(await page.locator(`a[href="/promo/promo-${id}"]`).count());
      await checkSurfaces(page, width, engine.name());
    }
    await page.goto(`${base}/promo/promo-12`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Версия для слабовидящих', exact: true }).first().click();
    for (const width of [320, 820]) {
      await page.setViewportSize({ width, height: 1000 });
      for (const [id] of offers) {
        await page.goto(`${base}/promo/promo-${id}`, { waitUntil: 'networkidle' });
        await verifyLayout(`${width} accessibility promo-${id}`);
      }
    }
    assert.deepEqual(errors, []);
    console.log(`${engine.name()}: six offers, home, listing, services cards, both contacts blocks, calculator and PDF export verified at 320/390/820/1024/1440; metadata, links, expiry and accessible layouts passed`);
  } finally { await browser.close(); }
}

(async () => {
  await auditSources();
  if (output) await fs.mkdir(output, { recursive: true });
  await check(chromium, process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  await check(webkit, {});
})().catch(error => { console.error(error); process.exitCode = 1; });
