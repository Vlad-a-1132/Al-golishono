const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { createRequire } = require('node:module');
const { chromium, webkit, devices } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');

const base = process.env.AUDIT_BASE || 'http://localhost:3000';
const out = process.env.AUDIT_OUT || path.resolve('test-results/responsive');
const engines = (process.env.AUDIT_ENGINES || 'chromium,webkit').split(',');
const sizes = [[320,568],[360,640],[360,800],[375,667],[390,844],[414,896],[430,932],[568,320],[667,375],[844,390],[932,430],[600,960],[639,960],[640,960],[641,960],[767,1024],[768,1024],[769,1024],[820,1180],[912,1368],[1023,768],[1024,768],[1025,768],[1180,820],[1279,900],[1280,800],[1281,900],[1366,768],[1440,900],[1535,960],[1536,960],[1537,960],[1920,1080],[2560,1440]];
const results = [];
const selectedIds = new Set((process.env.AUDIT_ONLY_IDS || '').split(',').filter(Boolean));
const repo = path.resolve(__dirname, '..');
const env = createRequire(path.join(repo, 'package.json'))('@next/env').loadEnvConfig(repo, false, { info(){}, error(){} }).combinedEnv;
const auth = env.PRICES_TEST_USER && env.PRICES_TEST_PASS ? 'Basic ' + Buffer.from(env.PRICES_TEST_USER + ':' + env.PRICES_TEST_PASS).toString('base64') : null;

async function main() {
  await fs.mkdir(out, { recursive: true });
  const previous = selectedIds.size ? JSON.parse(await fs.readFile(path.join(out,'regression.json'),'utf8')) : null;
  for (const engine of engines) {
    const browser = engine === 'webkit' ? await webkit.launch({ headless: true }) : await chromium.launch({ headless: true, ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}) });
    const context = await browser.newContext({ ...devices[engine === 'webkit' ? 'Desktop Safari' : 'Desktop Chrome'], locale: 'ru-RU', deviceScaleFactor: 1 });
    await context.addInitScript(() => localStorage.setItem('accessibilityMode', 'false'));
    await context.route('**/*', route => {
      const request = route.request();
      const url = new URL(request.url());
      if (!['GET','HEAD','OPTIONS'].includes(request.method()) || /(^|\.)mc\.yandex\./.test(url.hostname)) return route.abort();
      const headers = { ...request.headers() };
      delete headers.authorization;
      if (auth && url.origin === new URL(base).origin && (/^\/prices\/?$/.test(url.pathname) || url.pathname.startsWith('/api/prices/'))) headers.authorization = auth;
      return route.continue({ headers });
    });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', error => errors.push({ url: page.url(), message: error.message }));
    const findings = previous ? previous.results.find(e=>e.engine===engine).findings.filter(f=>!selectedIds.has(f.id)) : [];
    async function save() { await fs.writeFile(path.join(out, 'regression.json'), JSON.stringify({ base, results, realSafari: false }, null, 2)); }
    async function check(id, fn) {
      if(selectedIds.size&&!selectedIds.has(id))return;
      const shots = [];
      const shot = async (suffix = '') => {
        const filename = `${engine}/${id}${suffix ? '-' + suffix : ''}.png`;
        await page.screenshot({ path: path.join(out, filename), animations: 'disabled', timeout: 20000 });
        shots.push(filename);
      };
      try { const details = await fn(shot); findings.push({ id, status: 'passed', details, screenshots: shots }); }
      catch (error) { findings.push({ id, status: 'failed', error: error.stack, screenshots: shots }); }
      console.log(engine, id, findings.at(-1).status, findings.at(-1).error?.split('\n')[0] || '');
      results[results.length - 1].findings = findings;
      await save();
    }
    async function dismiss() {
      const close = page.locator('[role="dialog"][aria-labelledby="callback-title"] button[aria-label="Закрыть"]');
      if (await close.isVisible()) await close.click();
    }
    async function go(route, width = 320, height = 568) {
      await page.setViewportSize({ width, height });
      await page.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForFunction(() => { const b = document.querySelector('.site-header button, main button'); return !b || Object.keys(b).some(k => k.startsWith('__reactProps$')); }, null, { timeout: 20000 });
      await page.evaluate(() => document.fonts.ready);
      if (await page.locator('.site-header').count()) await page.waitForFunction(() => Math.abs(document.querySelector('.site-header').getBoundingClientRect().height - document.querySelector('.site-header-spacer').getBoundingClientRect().height) < 1);
      await page.waitForTimeout(100);
      await dismiss();
    }
    async function fits(locator, horizontalOnly = false) {
      assert.ok(await locator.count(), 'Expected at least one target');
      for (const item of await locator.all()) {
        if (!await item.isVisible()) continue;
        const rect = await item.boundingBox();
        const vp = page.viewportSize();
        assert.ok(rect.x >= -1 && rect.x + rect.width <= vp.width + 1, `Outside horizontal viewport: ${JSON.stringify(rect)}`);
        if (!horizontalOnly) assert.ok(rect.y >= -1 && rect.y + rect.height <= vp.height + 1, `Outside vertical viewport: ${JSON.stringify(rect)}`);
      }
    }
    results.push({ engine, version: browser.version(), findings });
    try {
      await check('F01', async shot => {
        await go('/');
        const close = page.getByRole('button', { name: 'Закрыть', exact: true });
        await close.waitFor({ state: 'visible', timeout: 15000 });
        const measurements = [];
        for (const [width,height] of sizes) {
          await page.setViewportSize({ width,height });
          await fits(close);
          const hit = await close.evaluate(e => { const r=e.getBoundingClientRect(); const target=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2); return target && e.contains(target); });
          assert.ok(hit, 'Close must receive pointer input');
          measurements.push({ width,height, close: await close.boundingBox() });
          if (width===320 && height===568 || width===844 && height===390) await shot(`${width}x${height}`);
        }
        const scroll = page.locator('[role="dialog"] > div.overflow-y-auto');
        await page.setViewportSize({ width:320,height:568 });
        await scroll.evaluate(e=>e.scrollTop=e.scrollHeight);
        await page.keyboard.press('Escape');
        assert.equal(await close.count(),0,'Escape closes callback');
        return { measurements, escapeCloses:true };
      });
      await check('F02', async shot => {
        const measurements=[];
        for(const [width,height] of [[320,568],[360,640],[667,375],[768,1024],[1024,768]]) {
          await go('/',width,height);
          const toggle=page.getByRole('button',{name:'Открыть меню',exact:true});
          await toggle.click();
          const contact=page.locator('#site-mobile-menu').getByRole('link',{name:'Контакты',exact:true});
          await contact.scrollIntoViewIfNeeded();
          await fits(contact);
          measurements.push(await page.locator('#site-mobile-menu').evaluate(e=>({width:innerWidth,height:innerHeight,clientHeight:e.clientHeight,scrollHeight:e.scrollHeight,scrollTop:e.scrollTop,overflowY:getComputedStyle(e).overflowY})));
          if(width===320||width===667)await shot(`${width}x${height}`);
          await page.keyboard.press('Escape');
          assert.equal(await toggle.getAttribute('aria-expanded'),'false');
        }
        return measurements;
      });
      await check('F03', async shot => {
        await go('/');
        for(const [width,height] of sizes) {
          await page.setViewportSize({width,height});await page.waitForTimeout(30);
          await fits(page.locator('.site-header a:visible, .site-header button:visible'),true);
          await page.waitForFunction(() => Math.abs(document.querySelector('.site-header').getBoundingClientRect().height-document.querySelector('.site-header-spacer').getBoundingClientRect().height)<1);
          if(width===768||width===1280){await dismiss();await shot(`${width}x${height}`);}
        }
        return { sizes:sizes.length };
      });
      await check('F04', async shot => {
        await go('/services/ginekolog-golitsino');
        const price=page.getByText('Цена',{exact:true}).first();
        await price.evaluate(e=>window.scrollBy(0,e.getBoundingClientRect().y-160));
        await fits(price);
        await shot('320x568');
        const mainPrice=await price.boundingBox();const specialties=[];
        for(const slug of ['ginekolog-golitsino','cardiology','dermatolog-golitsino','endocrinology','gastroenterolog-golitsino','implantation','mammology','nevrolog-golitsino','oftalmolog-golitsino','otorinolaringolog-golitsino','pediatr-golitsino','surgery','terapevt-golitsino','urolog-golitsino','uzi-golitsino']){
          await go('/services/'+slug,1024,768);
          await page.getByRole('button',{name:'Версия для слабовидящих',exact:true}).filter({visible:true}).click();
          await page.waitForFunction(()=>document.documentElement.classList.contains('accessibility-mode'));
          await page.setViewportSize({width:320,height:568});
          const cells=page.locator('#prices .whitespace-nowrap.font-semibold');
          await fits(cells,true);await fits(page.locator('#prices').getByText('Цена',{exact:true}),true);
          specialties.push({slug,prices:await cells.count()});
          if(slug==='cardiology'){await cells.first().evaluate(e=>scrollBy(0,e.getBoundingClientRect().y-180));await shot('cardiology-accessibility-320x568');}
        }
        return {price:mainPrice,specialties};
      });
      await check('F05', async shot => {
        await go('/doctors/dzarahov-khamzat-bashirovich',1024,768);
        await page.getByRole('button',{name:'Версия для слабовидящих',exact:true}).filter({visible:true}).click();
        await page.waitForFunction(()=>document.documentElement.classList.contains('accessibility-mode'));
        for(const [width,height] of [[320,568],[390,844],[768,1024],[1024,768],[1280,800],[1920,1080]]) {
          await page.setViewportSize({width,height});await page.waitForTimeout(60);
          await fits(page.locator('.site-header a:visible, .site-header button:visible'),true);
          const heading=page.locator('h1');await fits(heading,true);
          assert.ok(await heading.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'Doctor heading must wrap');
          const gap=await page.evaluate(()=>document.querySelector('.site-header-spacer').getBoundingClientRect().height-document.querySelector('.site-header').getBoundingClientRect().height);
          assert.ok(Math.abs(gap)<2,'Spacer tracks enlarged header');
          if(width===320||width===1024)await shot(`${width}x${height}`);
        }
        await go('/services/functional-diagnostics',1024,768);
        await page.getByRole('button',{name:'Версия для слабовидящих',exact:true}).filter({visible:true}).click();
        await page.waitForFunction(()=>document.documentElement.classList.contains('accessibility-mode'));
        await page.setViewportSize({width:768,height:1024});
        const title=page.getByText('Высокая информативность.',{exact:true});
        await fits(title,true);assert.ok(await title.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
        await title.evaluate(e=>scrollBy(0,e.getBoundingClientRect().y-150));await shot('functional-diagnostics-768x1024');
        return { enlargedMode:true,functionalDiagnostics:true };
      });
      await check('F06', async shot => {
        await go('/',768,1024);
        const measurements=[];
        for(const width of [768,820,912,1024,1180,1280,1440]){
          await page.setViewportSize({width,height:1024});
          const overlap=await page.locator('.home-service-links:visible > .grid').evaluateAll(grids=>grids.flatMap(grid=>{const boxes=[...grid.children].map(e=>e.getBoundingClientRect());return boxes.flatMap((a,i)=>boxes.slice(i+1).filter(b=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1));}).length);
          assert.equal(overlap,0,'No overlapping service tiles');
          await fits(page.locator('.home-intro'),true);
          measurements.push({width,overlap});if(width===768)await shot('768x1024');
        }
        return measurements;
      });
      await check('F07', async shot => {
        await go('/doctors',1024,768);
        for(const width of [320,390,768,1024,1280,1440]){
          await page.setViewportSize({width,height:768});
          const clipped=await page.locator('.doctors-grid h2').evaluateAll(es=>es.filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent));
          assert.deepEqual(clipped,[],'Doctor names wrap');
        }
        await page.setViewportSize({width:1024,height:768});await page.evaluate(()=>scrollTo(0,350));await shot('1024x768');
      });
      await check('F08', async shot => {
        const checks=[];
        for(const [route,width,height,selector] of [['/',320,568,'.home-service-links:visible span'],['/services',768,1024,'.dentistry-service-grid h3']]){
          await go(route,width,height);
          const names=page.locator(selector);assert.ok(await names.count());
          const clipped=await names.evaluateAll(es=>es.filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent));
          assert.deepEqual(clipped,[],'Service names wrap');
          if(route==='/')await page.locator('.home-service-links:visible').evaluate(e=>scrollBy(0,e.getBoundingClientRect().y-110));
          else await names.first().evaluate(e=>scrollBy(0,e.getBoundingClientRect().y-160));
          checks.push({route,width,clipped});await shot(route==='/'?'home-320x568':'services-768x1024');
        }
        return checks;
      });
      await check('F09', async shot => {
        await go('/',390,844);await page.getByRole('button',{name:'Открыть меню',exact:true}).click();
        await page.locator('#site-mobile-menu').getByRole('link',{name:'Врачи',exact:true}).click();
        await page.waitForURL(url=>url.pathname==='/doctors');
        assert.equal(await page.locator('#site-mobile-menu').isVisible(),false);
        await shot('390x844');return { menuClosed:true };
      });
      await check('F10', async shot => {
        await go('/services/dentistry/orthodontic-maintenance');
        const crumbs=page.locator('nav[aria-label="Breadcrumb"]');
        await fits(crumbs.locator('a,span'),true);await shot('320x568');
      });
      await check('F11', async shot => {
        const checks=[];
        for(const route of ['/services/endoscopy','/services/proctology','/services/surdology']){
          await go(route);
          const links=page.getByRole('link',{name:'Записаться',exact:true});
          await fits(links,true);
          await links.nth(1).evaluate(e=>scrollBy(0,e.getBoundingClientRect().y-180));await shot(route==='/services/endoscopy'?'320x568':route.split('/').at(-1)+'-320x568');
          checks.push({route,buttons:await links.count()});
        }
        return checks;
      });
      await check('F12', async shot => {
        await go('/services/lab-tests/calculator',320,844);
        await page.getByPlaceholder('Начните вводить название анализа').fill('белок');
        await page.locator('main h3').filter({hasText:/белок/i}).first().click();
        await fits(page.getByRole('button',{name:'Искать',exact:true}),true);
        await fits(page.getByRole('link',{name:'Записаться на прием',exact:true}),true);
        await shot('320x844');
        await page.getByRole('button',{name:'Посмотреть выбранные анализы',exact:true}).filter({visible:true}).click();
        await fits(page.getByRole('heading',{name:'Список анализов',exact:true}),true);await shot('modal-320x844');
      });
      await check('F13', async shot => {
        assert.ok(auth,'Existing price credentials required; never bypass auth');
        await go('/prices');await page.getByRole('button',{name:'Развернуть всё',exact:true}).click();
        await page.waitForTimeout(150);
        const body=await page.evaluate(()=>document.body.scrollWidth);
        assert.ok(body<=321,`Expanded tree width ${body}`);await shot('tree-320x568');
        await page.getByRole('button',{name:'Все услуги',exact:true}).click();
        await page.getByPlaceholder('Поиск по названию или коду...').fill('консультация');
        const region=page.getByRole('region',{name:'Список услуг и цен',exact:true});
        assert.equal(await region.evaluate(e=>getComputedStyle(e).overflowX),'auto');
        await region.focus();await region.evaluate(e=>e.scrollLeft=e.scrollWidth);
        assert.ok(await region.evaluate(e=>e.scrollLeft>0),'Price table scrolls to price column');await shot('list-320x568');
        return {body,tableScrolls:true};
      });
      await check('F14', async shot => {
        await go('/consent');const p=page.locator('p').filter({hasText:/^Я, _/}).first();
        const metrics=await p.evaluate(e=>({width:e.clientWidth,scrollWidth:e.scrollWidth}));assert.ok(metrics.scrollWidth<=metrics.width+1);
        await p.evaluate(e=>scrollBy(0,e.getBoundingClientRect().y-130));await shot('320x568');return metrics;
      });
      await check('F15', async shot => {
        const routes=['/blog/category/children','/blog/category/nutrition','/blog/category/prevention','/blog/category/seasonal','/blog/3','/blog/4','/blog/5','/blog/6','/services/dentistry/implantology/implantation'];
        const statuses=[];for(const route of routes){const response=await context.request.get(base+route);assert.equal(response.status(),200,route);statuses.push({route,status:response.status(),final:response.url()});}
        await go('/blog',768,1024);await shot('blog-768x1024');return statuses;
      });
      await check('F16', async shot => {
        const images=['/images/yslugi/massaj.webp','/images/yslugi/yrolog.webp','/images/yslugi/Cardiology.webp','/images/yslugi/Gastroenterology.webp','/images/yslugi/Hardware diagnostics.webp'];
        for(const src of images){const response=await context.request.get(base+src);assert.equal(response.status(),200,src);assert.match(response.headers()['content-type'],/^image\//);}
        await go('/rehabilitation',768,1024);await shot('rehabilitation-768x1024');return images;
      });
      await check('F17', async () => {
        const locales=[];
        for(const locale of ['ru-RU','en-US']) {
          const checkContext=await browser.newContext({locale,viewport:{width:390,height:844}});
          await checkContext.route('**/*',r=>!['GET','HEAD','OPTIONS'].includes(r.request().method())||/mc\.yandex\./.test(r.request().url())?r.abort():r.continue());
          try{
            const p=await checkContext.newPage();const localeErrors=[];p.on('pageerror',e=>localeErrors.push(e.message));
            await p.goto(base+'/services/endoscopy',{waitUntil:'domcontentloaded'});
            await p.waitForFunction(()=>{const b=document.querySelector('.site-header button');return b&&Object.keys(b).some(k=>k.startsWith('__reactProps$'));});
            await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);
            assert.deepEqual(localeErrors,[],locale+' hydration');locales.push({locale,errors:localeErrors});
          }finally{await checkContext.close();}
        }
        const environmentWarnings=errors.filter(e=>/yandex\.ru|Failed to compile vertex shader|_rsc=.*access control checks/.test(e.message));
        const applicationErrors=errors.filter(e=>!environmentWarnings.includes(e));
        assert.deepEqual(applicationErrors,[],'No application or hydration errors during regression');return {applicationErrors,environmentWarnings,locales};
      });
      await check('F18', async shot => {
        const checks=[];await go('/',1024,768);
        for(const width of [1024,1180,1280,1440]){
          await page.setViewportSize({width,height:768});
          await fits(page.locator('.home-map-layout'),true);
          await fits(page.locator('.home-interest-links a'),true);
          assert.equal(await page.locator('.home-map-layout > div').count(),2,'Both columns belong to the same grid');
          assert.ok((await page.locator('.home-interest-links').boundingBox()).width>360,'Service column must remain readable');
          checks.push({width,layout:await page.locator('.home-map-layout').boundingBox()});
        }
        await page.setViewportSize({width:1024,height:768});
        await page.locator('.home-interest-links').evaluate(e=>scrollBy(0,e.getBoundingClientRect().y-130));
        await page.waitForFunction(()=>[...document.querySelectorAll('.home-interest-links img')].every(e=>e.complete&&e.naturalWidth>0));
        await page.locator('#yandex-map-desktop iframe').waitFor({state:'attached',timeout:15000});
        await page.waitForTimeout(1000);await shot('1024x768');return checks;
      });
      await check('F19', async shot => {
        const checks=[];
        for(const route of ['/services','/services/dentistry'])for(const width of [320,390,768,820,1024,1280]){
          await go(route,width,1024);
          const names=page.locator('.service-catalog-grid h3, .service-promo-grid h3');assert.ok(await names.count());
          const clipped=await names.evaluateAll(es=>es.filter(e=>e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1).map(e=>e.textContent));
          assert.deepEqual(clipped,[],'All catalogue and promo names wrap');
          checks.push({route,width,clipped});if(width===320||width===768)await shot(`${route==='/services'?'catalogue':'dentistry'}-${width}x1024`);
        }
        return checks;
      });
      await check('F20', async shot => {
        await go('/policy');const title=page.locator('h1');
        assert.ok(await title.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'Long privacy heading wraps');
        await shot('320x568');
      });
      await check('F21', async shot => {
        await go('/blog/1',1024,768);
        await page.getByRole('button',{name:'Версия для слабовидящих',exact:true}).filter({visible:true}).click();
        await page.waitForFunction(()=>document.documentElement.classList.contains('accessibility-mode'));
        await page.setViewportSize({width:320,height:568});
        const date=page.locator('time');await fits(date,true);
        await date.evaluate(e=>scrollBy(0,e.getBoundingClientRect().y-150));await shot('320x568');
      });
    } finally { await context.close();await browser.close(); }
  }
  const failed=results.flatMap(engine=>engine.findings.filter(f=>f.status==='failed').map(f=>engine.engine+': '+f.id));
  console.log(JSON.stringify({engines:results.map(e=>e.engine),passed:results.flatMap(e=>e.findings).filter(f=>f.status==='passed').length,failed}));
  if(failed.length)process.exitCode=1;
}
main().catch(error=>{console.error(error);process.exitCode=1;});
