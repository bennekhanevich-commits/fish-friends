// Plays the whole game at three screen sizes: node tests/play.cjs [folder for screenshots]
// Needs the page on localhost:8123 (python3 -m http.server 8123).
const { chromium } = require('playwright'), assert = require('assert'), URL = process.env.URL || 'http://localhost:8123/', out = process.argv[2];
const sizes = { phone: { viewport: { width: 375, height: 740 }, isMobile: true, hasTouch: true }, land: { viewport: { width: 780, height: 360 }, isMobile: true, hasTouch: true }, pc: { viewport: { width: 1440, height: 850 } } };
async function run(b, name, opt) {
  const c = await b.newContext({ ...opt, locale: 'en-US' }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  const shot = async n => out && p.screenshot({ path: `${out}/${name}-${n}.png` }), $ = s => p.locator(s).first(), fish = () => p.evaluate(() => __fish.st.fish.length);
  const fits = async w => { const bad = await p.evaluate(() => { const r = []; if (document.documentElement.scrollWidth > innerWidth) r.push('page wider than screen'); for (const e of document.querySelectorAll('button,input')) { if (!e.checkVisibility({ visibilityProperty: true }) || e.closest('[inert]')) continue; const q = e.getBoundingClientRect(); if (q.left < -1 || q.right > innerWidth + 1) r.push('off screen: ' + e.textContent); if (q.height < 43 || q.width < 43) r.push('small: ' + e.textContent + ' ' + q.width + 'x' + q.height); if (e.scrollWidth > e.clientWidth + 2) r.push('cut: ' + e.textContent); } return r; }); assert.deepEqual(bad, [], `${name} ${w}`); };
  const open = async v => { if (await $('#sheet.open').count()) { await $('#sheet [data-act=close]').click(); await p.waitForTimeout(350); } await $(`#nav [data-v=${v}]`).click(); await p.waitForTimeout(380); };
  await p.goto(URL); await p.waitForFunction(() => window.__fish); await p.waitForTimeout(1200); await shot('1tank'); await fits('tank'); assert.equal(await fish(), 3);
  // choose fish
  await open('fish'); await fits('fish'); for (const s of ['neon', 'neon', 'neon', 'koi', 'whale', 'seahorse', 'lion']) await $(`#sheet [data-act=more][data-v=${s}]`).click(); assert.equal(await fish(), 10); await p.waitForTimeout(700); await shot('2fish');
  await $('#sheet [data-act=less][data-v=koi]').click(); assert.equal(await fish(), 9); await $('#toast button').click(); assert.equal(await fish(), 10);
  await $('#sheet [data-act=clear]').click(); assert.equal(await fish(), 0); await $('#toast button').click(); assert.equal(await fish(), 10);
  // read
  await open('book'); await fits('book'); const pearls = await p.evaluate(() => __fish.st.pearls); assert.equal(await p.locator('#found .fc').count(), 6); await $('#fq').fill('seahorse'); await $('#found [data-v=seahorse]').click(); await p.waitForTimeout(200); assert.equal(await p.evaluate(() => __fish.st.pearls), pearls + 2); await shot('3read'); await fits('read');
  for (let i = 0; i < 16; i++) { await $('#sheet [data-k=next]').click(); await fits('read ' + i); }
  // together
  await open('play'); await shot('4play'); await fits('play'); await $('#sheet [data-v=school]').click(); if (await $('#sheet.open').count()) await $('#sheet [data-act=close]').click(); await p.waitForTimeout(3500); await shot('5school');
  await open('play'); await $('#sheet [data-v=circle]').click(); await $('#sheet [data-act=close]').click(); await p.waitForTimeout(4500); await shot('6circle'); await p.evaluate(() => { __fish.st.mode = 'free'; });
  // one fish: feed it, rename it, trick
  const at = await p.evaluate(() => { const f = __fish.T.bodyOf(3); return [f.x, f.y]; }); await p.mouse.click(...at); await p.waitForTimeout(200); if (!await $('#card.open').count()) { await open('fish'); await $('#sheet [data-act=pick]').click(); await p.waitForTimeout(400); }
  await fits('card'); await $('#fishname').fill('<b>Bob'); await p.evaluate(() => { for (const f of __fish.st.fish) f.food = 40; }); await $('#card [data-act=feed]').click(); await p.evaluate(() => __fish.T.trick(3)); await p.waitForTimeout(900); await shot('7card'); await p.waitForTimeout(3500); assert(await p.evaluate(() => Math.max(...__fish.st.fish.map(f => f.food))) > 45, 'somebody ate'); await $('#card [data-act=closecard]').click();
  // dash
  await open('play'); await $('#sheet [data-v=dash]').click(); await p.waitForTimeout(200); await fits('setup'); await $('#sheet [data-act=start]').click(); await p.waitForTimeout(6500); await shot('8dash'); await fits('dash'); await $('#hud [data-act=quit]').click();
  // race
  await open('play'); await $('#sheet [data-v=race]').click(); await $('#sheet [data-act=players][data-v="2"]').click(); await fits('race setup'); await $('#sheet [data-act=start]').click(); await p.waitForTimeout(3300); const end = Date.now() + 25000; let snap = 0;
  while (await $('#result').isHidden() && Date.now() < end) { await p.evaluate(() => { for (const i of [0, 1]) document.querySelector(`[data-pad="${i}"]`)?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); }); await p.waitForTimeout(130); if (++snap === 15) { await shot('9race'); await fits('race'); } } assert(await $('#result').isVisible(), 'race ends'); await shot('10won'); await fits('result'); await $('#result [data-act=done]').click();
  // hide and seek
  await open('play'); await $('#sheet [data-v=hide]').click(); await $('#sheet [data-act=start]').click(); await p.waitForTimeout(1200); await shot('11hide'); await p.waitForTimeout(3600); await p.keyboard.press('1'); await p.waitForTimeout(1800); if (await $('#result').isVisible()) await $('#result [data-act=done]').click(); else await $('#hud [data-act=quit]').click();
  // quiz, in Hebrew
  await $('#top [data-act=lang]').click(); assert.equal(await p.evaluate(() => document.documentElement.dir), 'rtl'); await open('fish'); await shot('12he'); await fits('he fish'); await open('book'); await $('#sheet [data-act=read]').click(); await fits('he read'); await open('play'); await fits('he play'); await $('#sheet [data-v=quiz]').click();
  for (let i = 0; i < 6; i++) { if (i < 2) await shot('13quiz' + i); await fits('quiz'); await $('#result [data-act=answer]').click(); if (!i) await shot('14answer'); await $('#result [data-act=nextq]').click(); } await $('#result [data-act=done]').click();
  // decorate
  await p.evaluate(() => { __fish.st.pearls = 200; }); await open('tank'); for (const d of ['fan', 'castle', 'chest', 'ship']) await $(`#sheet [data-act=buy][data-v=${d}]`).click(); await $('#sheet [data-v=river]').click(); await p.waitForTimeout(500); await shot('15decor'); await fits('tank sheet'); await $('#sheet [data-v=deep]').click(); await $('#sheet [data-act=night][data-v="1"]').click(); await $('#sheet [data-act=close]').click(); await p.waitForTimeout(700); await shot('16night');
  // saved
  await p.reload(); await p.waitForFunction(() => window.__fish); assert.equal(await fish(), 10); assert(await p.evaluate(() => __fish.st.night && __fish.st.decor.ship && __fish.st.fish.some(f => f.name === '<b>Bob')), 'saved');
  const fps = await p.evaluate(() => new Promise(r => { let n = 0; const t = performance.now(), f = () => { n++; performance.now() - t < 1500 ? requestAnimationFrame(f) : r(Math.round(n / 1.5)); }; f(); }));
  assert.deepEqual(errs, [], name); console.log(name, 'ok,', fps, 'frames a second'); await c.close();
}
(async () => { const b = await chromium.launch(); const r = await Promise.allSettled(Object.entries(sizes).map(([n, o]) => run(b, n, o))); await b.close(); for (const x of r) if (x.reason) { console.error(x.reason.message.slice(0, 1500)); process.exitCode = 1; } })();
