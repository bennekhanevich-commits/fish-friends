// Kind words show while the game loads and while a fish is being cut out: node tests/cheer.cjs [folder for screenshots]
const { chromium } = require('playwright'), assert = require('assert'), URL = process.env.URL || 'http://localhost:8123/', out = process.argv[2];
const sizes = { phone: { viewport: { width: 375, height: 740 }, isMobile: true, hasTouch: true, locale: 'he-IL' }, land: { viewport: { width: 780, height: 360 }, isMobile: true, hasTouch: true, locale: 'en-US' }, pc: { viewport: { width: 1440, height: 850 }, locale: 'en-US' } };
(async () => { const b = await chromium.launch(); await Promise.all(Object.entries(sizes).map(async ([n, o]) => {
  const p = await (await b.newContext({ ...o, serviceWorkers: 'block' })).newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/img/bg/*', async r => { await new Promise(k => setTimeout(k, 5500)); r.continue(); });
  await p.goto(URL, { waitUntil: 'commit' }); await p.waitForSelector('#boot .cheer'); await p.waitForTimeout(700); const one = await p.textContent('#boot .cheer'); assert(one); if (out) await p.screenshot({ path: `${out}/${n}-c1.png` });
  await p.waitForFunction(o => { const c = document.querySelector('#boot .cheer'); return c && c.textContent !== o; }, one, { timeout: 6000 });
  await p.waitForFunction(() => window.__fish, null, { timeout: 30000 }); assert.equal(await p.locator('.cheer').count(), 0);
  await p.locator('#nav [data-v=book]').click(); await p.waitForTimeout(400); await p.fill('#fq', 'Salmo trutta'); await p.locator('#found [data-act=make]').first().click({ timeout: 20000 }); await p.waitForSelector('.maker .cheer'); await p.waitForTimeout(700); if (out) await p.screenshot({ path: `${out}/${n}-c2.png` });
  // After a switch, the next visit speaks the new language from the first moment.
  await p.locator('.maker [data-act=done]').click(); await p.locator('#sheet [data-act=close]').click(); await p.waitForTimeout(400); await p.locator('#top [data-act=lang]').click(); const he = o.locale !== 'he-IL';
  const q = await p.context().newPage(); await p.close(); await q.addInitScript(() => { window.seen = []; (function f() { const x = document.getElementById('boot')?.textContent.trim(); if (x) seen.push(x); requestAnimationFrame(f); })(); });
  await q.goto(URL); await q.waitForFunction(() => window.__fish); const seen = await q.evaluate(() => [...new Set(seen)]); assert(seen.length && seen.every(x => /[א-ת]/.test(x) === he), `${n} language: ${seen}`);
  assert.deepEqual(errs, []); console.log(n, 'cheer ok'); })); await b.close(); })().catch(e => { console.error(e.message); process.exit(1); });
