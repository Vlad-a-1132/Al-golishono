const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const { chromium, webkit } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
const base = process.env.AUDIT_BASE || 'http://127.0.0.1:3000';
const output = process.env.CLINIC_SCREENSHOTS;
const removedPath = '/services/dentistry/pediatric-dentistry';
const pediatric = /детск[а-яё]*[^.!?;]{0,40}(?:стомат|ортодонт)|стоматолог[а-яё-]*\s+детск|молочн[а-яё]*\s+(?:зуб|прикус)|(?:зуб[а-яё]*|прикус[а-яё]*)\s+молочн|временн[а-яё]*\s+зуб|зуб[а-яё]*\s+временн|сменн[а-яё]*\s+прикус/i;
const hours = 'Пн–Вс: 08:00–20:00';

function pricePolicyTests() {
  const filename = path.resolve(__dirname, '../src/lib/price-api.ts');
  const compiled = ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true } }).outputText;
  const module = new Module(filename);
  module.filename = filename;
  module.paths = Module._nodeModulePaths(path.dirname(filename));
  module._compile(compiled + '\nmodule.exports.testTree = normalizeTreeNode;', filename);
  const api = module.exports;
  const row = { serviceId: 1, serviceName: '', actualPrice: 100 };
  for (const serviceName of ['Консультация детского стоматолога', 'Прием врача-стоматолога детского', 'Удаление временного зуба', 'Восстановление молочного зуба', 'Профгигиена в сменном прикусе']) assert.equal(api.normalizeServiceRow({ ...row, serviceName }), null);
  assert.equal(api.normalizeServiceRow({ ...row, serviceName: 'Наложение временной пломбы', categoryPath: 'СТОМАТОЛОГИЯ > ДЕТСКАЯ СТОМАТОЛОГИЯ' }), null);
  assert.equal(api.normalizeServiceRow({ ServiceId: 2, ServiceName: 'Пломбирование', CategoryPath: 'Детская стоматология > Лечение кариеса' }), null);
  for (const serviceName of ['Наложение временной пломбы', 'Временная коронка на зуб', 'Консультация стоматолога', 'Прием педиатра', 'Прием детского эндокринолога', 'УЗИ молочных желез']) assert.ok(api.normalizeServiceRow({ ...row, serviceName }), serviceName);
  assert.equal(api.normalizeCategoryRow({ categoryId: 1, categoryName: 'Детская стоматология' }), null);
  assert.ok(api.normalizeCategoryRow({ categoryId: 1, categoryName: 'Педиатрия' }));
  assert.equal(api.testTree({ categoryId: 1, categoryName: 'Детская стоматология', services: [{ ...row, serviceName: 'Пломбирование' }] }), null);
  const tree = api.testTree({ categoryId: 1, categoryName: 'Стоматология', children: [
    { categoryId: 2, categoryName: 'Детская стоматология', services: [{ ...row, serviceName: 'Пломбирование' }] },
    { categoryId: 3, categoryName: 'Терапия', services: [{ ...row, serviceName: 'Наложение временной пломбы' }] },
  ] });
  assert.deepEqual(tree.children.map(node => node.categoryId), [3]);
  console.log('Price API policy: pediatric dental rows and subtrees hidden; adult dentistry and pediatrics retained');
}

async function check(engine, options) {
  const browser = await engine.launch(options);
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const callback = page.locator('.callback-dialog');
    await page.route('**/*', route => /mc\.yandex|api-maps\.yandex/.test(route.request().url()) || route.request().headers()['next-router-prefetch'] === '1' || !['GET', 'HEAD', 'OPTIONS'].includes(route.request().method()) ? route.abort() : route.continue());
    await page.addLocatorHandler(callback, () => callback.getByRole('button', { name: 'Закрыть', exact: true }).click());
    for (const width of [320, 820, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      for (const url of ['/services', '/services/dentistry', '/services/dentistry/consultation']) {
        const response = await page.goto(base + url, { waitUntil: 'domcontentloaded' });
        assert.equal(response.status(), 200);
        await page.getByRole('heading').first().waitFor();
        assert.equal(await page.locator(`a[href="${removedPath}"]`).count(), 0, url);
        assert.ok(!pediatric.test(await page.locator('main').innerText()), `${url}: pediatric dentistry is still advertised`);
        assert.ok((await page.locator('footer').innerText()).includes(hours));
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${width} ${url}: horizontal overflow`);
        assert.ok(!pediatric.test((await page.locator('meta[name="description"],meta[name="keywords"],meta[property="og:description"],meta[name="twitter:description"]').evaluateAll(els => els.map(el => el.content))).join(' ')));
        if (url === '/services/dentistry') {
          await page.locator('#dentistry-jsonld').waitFor({ state: 'attached' });
          assert.ok(!pediatric.test(await page.locator('#dentistry-jsonld').textContent()));
          assert.equal(await page.getByRole('button', { name: 'Детская стоматология', exact: true }).count(), 0);
          await page.getByRole('button', { name: 'Ортопедическая стоматология', exact: true }).click();
          assert.ok(!pediatric.test(await page.locator('main').innerText()));
          if (output && engine.name() === 'chromium') await page.locator('footer').screenshot({ path: path.join(output, `footer-${width}.png`) });
        }
      }
    }
    const removed = await page.goto(base + removedPath, { waitUntil: 'domcontentloaded' });
    assert.equal(removed.status(), 404);
    const sitemap = await page.request.get(base + '/sitemap.xml');
    assert.equal(sitemap.status(), 200);
    assert.ok(!(await sitemap.text()).includes(removedPath));
    for (const url of ['/search', '/services/airflow-prophylaxis-master', '/services/dentistry/orthodontics', '/services/dentistry/prosthetics', '/services/dentistry/extraction']) {
      await page.goto(base + url, { waitUntil: 'domcontentloaded' });
      assert.equal(await page.locator(`a[href="${removedPath}"]`).count(), 0);
      assert.ok(!pediatric.test(await page.locator('main').innerText()), url);
    }
    await page.goto(base + '/contacts', { waitUntil: 'domcontentloaded' });
    assert.ok((await page.locator('meta[name="description"]').getAttribute('content')).includes(hours));
    const services = await page.request.get(base + '/api/prices/services');
    if (services.status() === 200) {
      const payload = await services.json();
      for (const row of payload.data) assert.ok(!pediatric.test([row.serviceName, row.categoryName, row.categoryPath].join(' ')));
    } else {
      assert.equal(services.status(), 401, 'Existing price API authentication must remain enabled');
    }
    await page.removeLocatorHandler(callback);
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    await callback.waitFor({ timeout: 20000 });
    assert.ok((await callback.innerText()).includes(hours));
    await callback.getByRole('button', { name: 'Закрыть', exact: true }).click();
    assert.deepEqual(errors, []);
    console.log(`${engine.name()}: pediatric dental service, prices, links and metadata removed; old route 404 and absent from sitemap; footer and callback close at 20:00; 320/820/1440 passed`);
  } finally { await browser.close(); }
}

(async () => {
  pricePolicyTests();
  if (output) fs.mkdirSync(output, { recursive: true });
  await check(chromium, process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  await check(webkit, {});
})().catch(error => { console.error(error); process.exitCode = 1; });
