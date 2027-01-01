import { FISH, IDS } from './data.js';
import { st, save, saveNow, load, newFish, MAX } from './state.js';
import { t, tx, raw, setLang } from './strings.js';
import { still, drawFish, setPicture, decorStill, DECOR, THEMES, loadPictures } from './art.js';
import { PHOTOS } from './photos.js';
import { find, photos, about, size } from './search.js';
import { WILD, key, loadWild, adopt, Pictures, turned } from './wild.js';
import { foodSrc, OWN } from './food.js';
import * as T from './tank.js';
import { dash, race, hide, menuOf } from './games.js';
import { sfx } from './sound.js';

const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const P = { fish: '<path d="M3 7c2 2 3 3 4 5-1 2-2 3-4 5 5 0 6-1 8-1 5 0 9-2 10-4-1-2-5-4-10-4-2 0-3-1-8-1z"/><path d="M16.500 11h.01"/>', book: '<path d="M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2 2-1.500 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14"/>', play: '<path d="M7 4l13 8-13 8z"/>', tank: '<path d="M3 5h18v15H3zM3 9c3 2 6-2 9 0s6-2 9 0M8 20v-4M15 20v-6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', back: '<path d="M15 5l-7 7 7 7"/>', fwd: '<path d="M9 5l7 7-7 7"/>', on: '<path d="M4 9v6h4l5 4V5L8 9zM16.500 9a4 4 0 010 6M19 6.500a8 8 0 010 11"/>', off: '<path d="M4 9v6h4l5 4V5L8 9zM17 10l4 4M21 10l-4 4"/>' };
const ic = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${P[k]}</svg>`, pic = (sp, w = 150) => `<canvas data-pic="${sp}" data-w="${w}"></canvas>`;
const rtl = () => document.documentElement.dir === 'rtl', count = sp => st.fish.filter(f => f.sp === sp).length, by = id => st.fish.find(f => f.id === id);
const paint = el => el.querySelectorAll('canvas[data-pic],canvas[data-dec]').forEach(c => { const s = c.dataset.pic ? still(c.dataset.pic, +c.dataset.w, c.dataset.sh) : decorStill(c.dataset.dec); c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0); });
// Redraw a panel but keep the scroll position and the focused button.
function fill(el, html) { const k = el.contains(document.activeElement) && document.activeElement.dataset.k, y = el.querySelector('.in')?.scrollTop; el.innerHTML = html; paint(el); const i = el.querySelector('.in'); if (i && y) i.scrollTop = y; if (k) el.querySelector(`[data-k="${k}"]`)?.focus({ preventScroll: true }); }

let view = null, page = null, sel = null, toastT, setup = { n: 1, a: null, b: null }, opener = null, quiz = null, stopGame = null;
const btn = (act, label, { cls = '', v = '', press, dis, k = act + v, aria } = {}) => `<button class="${cls}" data-act="${act}" data-v="${v}" data-k="${k}"${press === undefined ? '' : ` aria-pressed="${press}"`}${dis ? ' disabled' : ''}${aria ? ` aria-label="${esc(aria)}"` : ''}>${label}</button>`;

function chrome() {
  $('top').innerHTML = `<h1>${t('title')}</h1><span class="pearls" aria-label="${st.pearls} ${t('pearls')}">${st.pearls}</span>${btn('sound', ic(st.sound ? 'on' : 'off'), { aria: t('sound'), press: undefined })}${btn('lang', t('lang'))}`;
  $('top').querySelector('[data-act=sound]').setAttribute('aria-pressed', st.sound); $('top').querySelector('[data-act=sound]').style.cssText = 'background:rgba(5,58,84,.82);color:#fff';
  $('nav').innerHTML = [['fish', 'myfish'], ['book', 'book'], ['play', 'play'], ['tank', 'tank']].map(([v, n]) => `<button data-act="open" data-v="${v}" aria-expanded="${view === v || (v === 'play' && view === 'setup')}">${ic(v)}${t(n)}</button>`).join('');
  document.title = t('title'); $('tank').setAttribute('aria-label', t('hint'));
}
function toast(msg, undo) { clearTimeout(toastT); $('toast').innerHTML = `<span>${esc(msg)}</span>${undo ? `<button>${t('undo')}</button>` : ''}`; if (undo) $('toast').lastChild.onclick = () => { $('toast').innerHTML = ''; undo(); }; toastT = setTimeout(() => { $('toast').innerHTML = ''; }, undo ? 6000 : 2600); }
function earn(n) { st.pearls += n; save(); chrome(); }

const LIC = { 'cc-by': ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'], cc0: ['CC0', 'https://creativecommons.org/publicdomain/zero/1.0/'] };
const credit = k => { const [by, lic, url] = PHOTOS[k]; return `${t('photo')}: <a href="${url}" target="_blank" rel="noopener"><bdi>${esc(by)}</bdi></a>, <a href="${LIC[lic][1]}" target="_blank" rel="noopener" dir="ltr">${LIC[lic][0]}</a>`; };
// The fish's own menu in pictures, its special food first.
const eats = m => `<h3>${t('eats')}</h3><div class="eats">${m.map((k, i) => `<span class="${i ? '' : 'best'}"><i><img src="${foodSrc(k)}" alt=""></i><b>${raw('foods')[k]}</b>${i ? '' : `<small>${t('special')}</small>`}</span>`).join('')}</div>`;
const views = {
  fish: () => [t('myfish'), `<p>${t('choose', MAX, st.fish.length)}</p>${st.fish.length ? `<div class="chips">${st.fish.map(f => btn('pick', pic(f.sp, 44) + `<bdi>${esc(f.name)}</bdi>`, { v: f.id })).join('')}</div>` : `<p>${t('empty')}</p>`}
    <div class="acts2" style="margin-bottom:14px">${btn('surprise', t('surprise'), { dis: st.fish.length >= MAX })}${btn('clear', t('clear'), { dis: !st.fish.length })}</div>
    <div class="grid">${[...WILD, ...IDS].map(s => { const n = count(s), nm = tx(FISH[s].name); return `<div class="fc ${n ? 'has' : ''}">${btn('read', pic(s) + `<b>${esc(nm)}</b>`, { cls: 'pic', v: s, aria: `${t('read')}: ${nm}` })}<div class="step">${btn('less', '−', { v: s, dis: !n, aria: `${t('remove')}: ${nm}` })}<span>${n}</span>${btn('more', '+', { cls: 'go', v: s, dis: st.fish.length >= MAX, aria: `${t('add')}: ${nm}` })}</div></div>`; }).join('')}</div>`],
  book: () => {
    const back = () => { page = null; hush(); show('book'); };
    if (!page) return [t('book'), `<input id="fq" data-k="fq" type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="60" dir="auto" aria-label="${t('search')}" placeholder="${t('searchph')}" value="${esc(Q.q)}"><div id="found">${results()}</div>`];
    if (page.sci) return [t('book'), foundPage(page), back];
    const f = FISH[page], i = IDS.indexOf(page), n = IDS.length;
    return [t('book'), `<article class="art"><div class="hero">${pic(page, 330)}</div><small class="by">${credit(page)}</small><h2>${tx(f.name)}</h2><em lang="la" dir="ltr">${f.sci}</em>
      <div class="acts2">${btn('add1', t('add' + 'tank'), { cls: 'go', v: page, dis: st.fish.length >= MAX })}${'speechSynthesis' in window ? btn('speak', t(speaking ? 'stop' : 'listen')) : `<span></span>`}</div><p>${t('intank', count(page))}</p>
      <dl>${['size', 'life', 'home', 'food', 'pals'].map(k => `<dt>${t(k)}</dt><dd>${tx(f[k])}</dd>`).join('')}</dl>${eats(OWN[page])}<h3>${t('didyou')}</h3><ul>${f.facts.map(x => `<li>${tx(x)}</li>`).join('')}</ul>
      <div class="acts2">${btn('turn', t('prev'), { v: IDS[(i + n - 1) % n], k: 'prev' })}${btn('turn', t('next'), { v: IDS[(i + 1) % n], k: 'next' })}</div></article>`, back];
  },
  play: () => {
    const n = st.fish.length, two = n < 2, g = (k, sp, name, d, dis) => `<button class="game" data-act="game" data-v="${k}" data-k="g${k}"${dis ? ' disabled' : ''}>${pic(sp, 76)}<span><b>${t(name)}</b><span>${t(d)}${st.best[k] ? ` ${t('best', st.best[k])}` : ''}</span></span></button>`, s = i => st.fish[i % Math.max(1, n)]?.sp || IDS[i];
    return [t('play'), `<h3>${t('together')}</h3>${two ? `<p>${t('need2')}</p>` : ''}<div class="acts2">${['free', 'school', 'circle', 'follow'].map(m => btn('mode', t(m), { v: m, press: st.mode === m, dis: two && (m === 'school' || m === 'circle') })).join('')}${btn('feedall', t('feedall'), { dis: !n })}${btn('showall', t('showall'), { dis: !n })}</div>
      <h3>${t('games')}</h3>${g('race', s(1), 'race', 'raced', two)}${g('dash', s(0), 'dash', 'dashd', !n)}${g('hide', s(2), 'hide', 'hided', !n)}${g('quiz', 'angler', 'quiz', 'quizd')}`];
  },
  setup: () => {
    const g = setup.g, rows = g === 'race' ? setup.n : 1, pickRow = k => `<h3>${g === 'race' ? t(k === 'a' ? 'p1' : 'p2') : t('who')}</h3><div class="chips">${st.fish.map(f => btn('choose', pic(f.sp, 44) + `<bdi>${esc(f.name)}</bdi>`, { v: `${k}:${f.id}`, press: setup[k] === f.id, dis: rows > 1 && setup[k === 'a' ? 'b' : 'a'] === f.id })).join('')}</div>`;
    return [t(g), `<p>${t(g + 'd')}</p>${g === 'race' ? `<div class="seg">${btn('players', t('one'), { v: 1, press: setup.n === 1 })}${btn('players', t('two'), { v: 2, press: setup.n === 2 })}</div>` : ''}${pickRow('a')}${rows > 1 ? pickRow('b') : ''}${btn('start', t('start'), { cls: 'go' }).replace('<button', '<button style="width:100%;min-height:58px;font-size:22px"')}`, () => show('play')];
  },
  tank: () => [t('tank'), `<h3>${t('water')}</h3><div class="seg">${Object.keys(THEMES).map(k => btn('theme', t(k), { v: k, press: st.theme === k })).join('')}</div><h3>${t('lights')}</h3><div class="seg">${btn('night', t('day'), { v: 0, press: !st.night })}${btn('night', t('night'), { v: 1, press: st.night })}</div>
    <h3>${t('decor')}</h3><p>${t('decord')} <span class="cost">${st.pearls}</span></p><div class="grid">${Object.keys(DECOR).map(k => `<div class="dec"><canvas data-dec="${k}"></canvas><b>${t(k)}</b>${st.own[k] ? btn('decor', t(st.decor[k] ? 'on' : 'off'), { v: k, press: !!st.decor[k] }) : btn('buy', `<span class="cost">${DECOR[k].cost}</span>`, { v: k, aria: `${t(k)}, ${DECOR[k].cost} ${t('pearls')}` })}</div>`).join('')}</div>
    <h3>${t('photos')}</h3><p>${t('photosd')}</p><ul class="credits">${Object.keys(PHOTOS).map(k => `<li><i dir="ltr">${PHOTOS[k][3]}</i> ${credit(k)}</li>`).join('')}${WILD.map(k => `<li><i dir="ltr">${esc(FISH[k].sci)}</i> ${photoBy(FISH[k].wild.photo)}</li>`).join('')}</ul>`],
};
// ---- Searching for any fish in the book ------------------------------------
const Q = { q: '', list: [], more: false, state: '', run: 0, gen: null, top: 0 };
const lic = c => c === 'pd' ? ['Public domain', 'https://creativecommons.org/publicdomain/mark/1.0/'] : LIC[c] || [c.toUpperCase().replace('-', ' ') + ' 4.0', `https://creativecommons.org/licenses/${c.slice(3)}/4.0/`];
const local = s => `<div class="fc ${st.read[s] ? 'has' : ''}">${btn('read', pic(s) + `<b>${tx(FISH[s].name)}</b>`, { cls: 'pic', v: s })}${btn('own1', t('totank'), { v: s, cls: 'go small' })}</div>`;
const shot = (f, s) => f.photo ? `<img src="${esc(size(f.photo, s))}" alt="" loading="lazy" decoding="async">` : `<span class="none">${f.photo === null ? t('nophoto') : ''}</span>`;
const wild = f => `<div class="fc ${st.found[f.id] ? 'has' : ''}">${btn('found', shot(f, 'small') + `<b><bdi>${esc(f.name)}</bdi></b>${f.name === f.sci ? '' : `<em lang="la" dir="ltr">${esc(f.sci)}</em>`}`, { cls: 'pic', v: f.id })}${btn('make', t('totank'), { v: f.id, cls: 'go small' })}</div>`;
const photoBy = p => { const L = lic(p.lic); return `${t('photo')}: <a href="${esc(p.link)}" target="_blank" rel="noopener"><bdi>${esc(p.by)}</bdi></a>, <a href="${esc(L[1])}" target="_blank" rel="noopener" dir="ltr">${esc(L[0])}</a>`; };
// Our own fish that fit the words come first.
const mine = q => { const w = q.toLowerCase().trim(); return IDS.filter(s => [...FISH[s].name, FISH[s].sci].some(n => n.toLowerCase().includes(w))); };
function results() {
  const q = Q.q.trim();
  if (q.length < 2) { const d = Math.floor(Date.now() / 864e5) * 6, n = Object.keys(st.found).length; return `<div class="chips">${raw('ideas').map(w => btn('idea', w, { v: w })).join('')}</div><p>${t('searchd')}</p><div class="grid">${[0, 1, 2, 3, 4, 5].map(i => local(IDS[(d + i) % IDS.length])).join('')}</div><p class="tail">${t('readof', Object.keys(st.read).length, IDS.length)}${n ? `<br>${t('foundn', n)}` : ''}</p>`; }
  const own = mine(q), skip = own.map(s => FISH[s].sci), cards = own.map(local).join('') + Q.list.filter(f => !skip.includes(f.sci)).map(wild).join('');
  const note = Q.state === 'busy' ? t('looking') : Q.state === 'error' ? t('offline') : !cards ? t('nofish', `<bdi>${esc(q)}</bdi>`) : '';
  return `<div class="grid">${cards}</div><p class="tail" role="status">${note}</p>${Q.state === 'error' ? btn('again1', t('retry'), { cls: 'go wide' }) : Q.more && Q.state !== 'busy' ? btn('morefish', t('more'), { cls: 'wide' }) : ''}<p class="tail">${t('via')}</p>`;
}
function draw() { const el = $('found'); if (!el) return; const k = el.contains(document.activeElement) && document.activeElement.dataset.k; el.innerHTML = results(); paint(el); if (k) el.querySelector(`[data-k="${k}"]`)?.focus({ preventScroll: true }); }
async function next(run) {
  Q.state = 'busy'; draw();
  try {
    const { value: v } = await Q.gen.next(); if (run !== Q.run) return;
    Q.state = ''; if (v) Q.list.push(...v.list); Q.more = !!v?.more; draw();
    if (v) { await photos(v.list); if (run === Q.run) draw(); }
  } catch { if (run === Q.run) { Q.state = 'error'; Q.more = false; draw(); } }
}
function look(q, wait = 0) {
  const run = ++Q.run; clearTimeout(Q.t); Q.q = q; Q.list = []; Q.more = false; Q.gen = null; Q.state = '';
  if (q.trim().length < 2) return draw();
  Q.state = 'busy'; draw(); Q.t = setTimeout(() => { Q.gen = find(q, st.lang === 'he'); next(run); }, wait);
}
$('sheet').addEventListener('input', e => { if (e.target.id === 'fq') { look(e.target.value, 450); $('sheet').querySelector('.in').scrollTop = 0; } });
$('sheet').addEventListener('keydown', e => { if (e.target.id === 'fq' && e.key === 'Enter') e.target.blur(); });
async function openFound(f) {
  page = { ...f, state: 'busy' }; const p = page; show('book'); top0();
  try { p.info = await about(f, st.lang === 'he'); p.photo = f.photo; p.name = p.info.name || p.name; p.state = ''; } catch { p.state = 'error'; }
  if (page !== p || view !== 'book') return; show('book');
  if (!p.state && !st.found[f.id]) { st.found[f.id] = 1; earn(1); toast(t('got1')); }
}
function foundPage(f) {
  const i = f.info, row = (k, v) => v ? `<dt>${t(k)}</dt><dd>${v}</dd>` : '', k = key(f.id), n = count(k);
  const words = i?.words && 'speechSynthesis' in window ? btn('speak', t(speaking ? 'stop' : 'listen'), { cls: FISH[k] ? 'wide' : '' }) : '<span></span>';
  return `<article class="art"><div class="photo">${shot(f, 'large')}</div>${f.photo ? `<small class="by">${photoBy(f.photo)}</small>` : ''}<h2><bdi>${esc(f.name)}</bdi></h2><em lang="la" dir="ltr">${esc(f.sci)}</em>
    ${f.state ? `<p class="tail" role="status">${t(f.state === 'busy' ? 'loadfish' : 'offline')}</p>${f.state === 'error' ? btn('reopen', t('retry'), { cls: 'go wide' }) : ''}` : `
    <div class="acts2">${btn('make', t('addtank'), { cls: 'go', v: f.id, dis: st.fish.length >= MAX })}${FISH[k] ? btn('remake', t('newpic'), { v: f.id }) : words}</div>${n ? `<p>${t('intank', n)}</p>` : ''}
    <div class="words"${i.words ? ` lang="${i.lang}" dir="${i.lang === 'he' ? 'rtl' : 'ltr'}"` : ''}>${i.words ? esc(i.words) : t('notext', `<em lang="la" dir="ltr">${esc(f.sci)}</em>`)}</div>
    ${i.words ? `<small class="by">${st.lang === 'he' && i.lang === 'en' ? t('entext') + ' ' : ''}${i.url ? `<a href="${esc(i.url)}" target="_blank" rel="noopener">${t('source')}</a>` : t('source')}, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener" dir="ltr">CC BY-SA 4.0</a></small>` : ''}
    ${FISH[k] ? words : ''}
    <dl>${row('enname', f.en && f.en !== f.name && `<bdi>${esc(f.en)}</bdi>`)}${row('family', i.family && `<bdi>${esc(i.family)}</bdi>`)}${row('state', f.extinct ? t('gone') : raw('iucn')[i.status])}${row('seen', f.seen ? t('seenn', f.seen.toLocaleString()) : '')}</dl>${eats(i.menu)}`}</article>`;
}
// ---- Bringing a searched fish to the tank ----------------------------------
// Kind words while the player waits. A new line comes every few seconds, never the same one twice in a row.
let said = -1;
const kind = () => { const l = raw('cheer'); let i; do i = Math.random() * l.length | 0; while (i === said); said = i; return l[i]; }, cheer = () => `<p class="cheer">${kind()}</p>`;
setInterval(() => { const c = document.querySelector('.cheer'); if (c) c.outerHTML = cheer(); }, 4500);
let mk = null;
const findFish = id => Q.list.find(f => f.id === +id) || (page?.id === +id ? page : null) || FISH[key(id)]?.wild;
async function make(f) {
  if (st.fish.length >= MAX && !FISH[key(f.id)]) return toast(t('full'));
  const m = mk = { f, tries: 0, state: 'busy', pics: new Pictures(f) }; maker();
  try { m.info = f.info?.menu ? f.info : await about(f, st.lang === 'he'); m.pics.expect(m.info.groups); await nextPic(m); } catch { if (mk === m) { m.state = 'error'; maker(); } }
}
async function nextPic(m) { m.state = 'busy'; maker(); const p = await m.pics.next(n => { m.tries = n; if (mk === m) $('mkn').textContent = t('trying', n); }); if (mk !== m) return; m.pic = p; m.state = p ? 'ready' : 'none'; if (p) setPicture('try', p.canvas); maker(); }
function maker() {
  const m = mk, s = m.state; if (!m) return;
  box(`<div class="box maker"><div class="hd"><h2 id="res-title"><bdi>${esc(m.f.name)}</bdi></h2>${btn('done', ic('x'), { cls: 'icon', aria: t('close') })}</div><div class="hero stage${s === 'busy' ? ' busy' : ''}">${m.pic ? '<canvas id="mk" width="720" height="540"></canvas>' : m.f.photo && s === 'busy' ? `<img src="${esc(size(m.f.photo, 'medium'))}" alt="">` : ''}</div>
    <p role="status">${s === 'busy' ? `${t('working')}<br><span id="mkn">${t(m.tries ? 'trying' : 'first', m.tries)}</span>` : t(s === 'ready' ? (m.pic.bubble ? 'bubbled' : 'ready') : s === 'none' ? 'nopic' : 'cutfail')}</p>${s === 'busy' ? '<div class="bar run"><i></i></div>' + cheer() : ''}
    ${s === 'ready' ? `<small class="by">${photoBy(m.pic.photo)}</small><div class="acts2">${btn('turnit', t('turnit'))}${btn('otherpic', t('other'))}</div>${btn('addit', t('addit'), { cls: 'go wide' })}` : s === 'error' ? btn('remakeit', t('retry'), { cls: 'go wide' }) : ''}</div>`);
  if (s === 'ready') swim();
}
// A live preview: the new fish swims on the spot.
function swim() { const c = $('mk'); if (!c || !mk?.pic) return; const x = c.getContext('2d'), s = performance.now() / 1000; x.clearRect(0, 0, 720, 540); drawFish(x, 'try', 360, 270 + Math.sin(s * 1.5) * 8, 620, { t: s * 5, upright: mk.pic.bubble || mk.pic.upright }); requestAnimationFrame(() => $('mk') === c && swim()); }
async function addMade() {
  const m = mk, fresh = !m.again; mk = null; unbox(); const [k, kept] = await adopt(m.f, m.info, m.pic, st.fish.map(f => f.sp));
  if (fresh) addFish(k); else T.sync(); if (view) show(view); if (!kept) toast(t('notkept')); else if (fresh) toast(t('joined', m.f.name));
}
let backFn = null;
function show(v) {
  const was = view, sheet = $('sheet'); view = v; if (!v) { sheet.classList.remove('open'); sheet.inert = true; document.body.classList.remove('withsheet'); page = null; hush(); chrome(); T.swimArea(); opener?.isConnected && opener.focus?.(); return; }
  const [title, html, back] = views[v](); backFn = back;
  fill(sheet, `<header>${back ? btn('back', ic(rtl() ? 'fwd' : 'back'), { cls: 'icon', aria: t('back') }) : ''}<h2 id="sheet-title">${title}</h2>${btn('close', ic('x'), { cls: 'icon', aria: t('close') })}</header><div class="in">${html}</div>`);
  sheet.inert = false; sheet.classList.add('open'); document.body.classList.add('withsheet'); $('hint').classList.add('gone'); if (was !== v) { closeCard(); sheet.focus({ preventScroll: true }); sheet.querySelector('.in').scrollTop = 0; } chrome(); T.swimArea();
}
const top0 = () => { const i = $('sheet').querySelector('.in'); if (i) i.scrollTop = 0; };

// ---- One fish --------------------------------------------------------------
function card(id) {
  sel = id; T.select(id); const f = by(id), c = $('card'); if (!f) return closeCard();
  fill(c, `<div class="row">${pic(f.sp, 66)}<input id="fishname" data-k="nm" maxlength="14" value="${esc(f.name)}" aria-label="${t('name')}" autocomplete="off" enterkeyhint="done">${btn('closecard', ic('x'), { cls: 'icon', aria: t('close') })}</div><div class="bars"><div>${t('tummy')}<div class="bar"><i></i></div></div><div>${t('joy')}<div class="bar j"><i></i></div></div></div>
    <div class="acts">${btn('feed', t('feed'))}${btn('trick', t('trick'))}${btn('read', t('read'), { v: f.sp })}${btn('be', t('be'), { cls: 'go' })}</div>`);
  c.classList.add('open'); bars();
}
function bars() { const f = by(sel), b = $('card').querySelectorAll('.bar i'); if (f && b.length) { b[0].style.width = f.food + '%'; b[1].style.width = f.joy + '%'; } }
function closeCard() { sel = null; T.select(null); $('card').classList.remove('open'); $('card').innerHTML = ''; }
$('card').addEventListener('input', e => { const f = by(sel); if (f && e.target.id === 'fishname') { f.name = e.target.value.trim() || tx(FISH[f.sp].name).slice(0, 14); save(); } });
$('card').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
setInterval(() => { bars(); if (!T.inGame()) save(); }, 1500);

// ---- Reading aloud ---------------------------------------------------------
let speaking = false;
function hush() { if (speaking) { speaking = false; speechSynthesis.cancel(); } }
function speak() { if (speaking) { hush(); return show('book'); } const f = FISH[page], u = new SpeechSynthesisUtterance(f ? [f.name, ...f.facts].map(tx).join('. ') : page.info.words); u.lang = (f ? rtl() : page.info.lang === 'he') ? 'he-IL' : 'en-US'; u.rate = .92; u.onend = u.onerror = () => { if (speaking) { speaking = false; if (view === 'book' && page) show('book'); } }; speechSynthesis.cancel(); speaking = true; speechSynthesis.speak(u); show('book'); }

// ---- Games -----------------------------------------------------------------
const heart = lost => `<svg class="h ${lost ? 'lost' : ''}" viewBox="0 0 24 24"><path d="M12 21C4 15 2 11 2 8a5 5 0 0110-2 5 5 0 0110 2c0 3-2 7-10 13z"/></svg>`;
const hudTop = html => `<div class="bar1">${html}<button data-act="quit" aria-label="${t('quit')}">${ic('x')}</button></div>`;
function startGame(g) {
  const me = by(setup.a) || st.fish[0]; if (!me) return show('fish'); show(null); closeCard(); document.body.classList.add('playing'); $('hint').classList.add('gone'); const hud = $('hud'); hud.hidden = false; document.activeElement?.blur?.(); let ended = false;
  const end = (fn) => (...a) => { if (!ended) { ended = true; leave(); fn(...a); } }; stopGame = () => { ended = true; leave(); };
  if (g === 'dash') {
    const draw = (s, l) => { hud.querySelector('#sc').textContent = s; hud.querySelector('#lv').innerHTML = [0, 1, 2].map(i => heart(i >= l)).join(''); };
    hud.innerHTML = hudTop('<span id="sc"></span><span id="lv"></span>') + `<div id="tip"><div class="eats">${menuOf(me.sp).map((k, i) => `<span class="${i ? '' : 'best'}"><i><img src="${foodSrc(k)}" alt=""></i><b>${raw('foods')[k]}</b>${i ? '' : '<small>+3</small>'}</span>`).join('')}</div>${t('dashtip')}</div>`; setTimeout(() => $('tip')?.remove(), 6000);
    T.setGame(dash(me, draw, end((s, p) => result(g, me.sp, t('over'), s, p))));
  } else if (g === 'hide') {
    hud.innerHTML = hudTop('<span id="sc"></span><span id="rd"></span>'); T.setGame(hide(me, (m, r) => { if (ended) return; $('sc').textContent = m; $('rd').textContent = t('round', r); }, end((s, p) => result(g, me.sp, t('over'), s, p))));
  } else {
    const two = setup.n === 2, ps = two ? [me, by(setup.b)] : [me], rest = st.fish.filter(f => !ps.includes(f)).sort(() => Math.random() - .5).slice(0, (innerHeight < 480 ? 3 : 4) - ps.length);
    hud.innerHTML = hudTop('') + `<div id="count" aria-live="polite"></div><div id="pads">${ps.map((p, i) => `<button data-pad="${i}"><bdi>${esc(p.name)}</bdi><small>${t('tap')}</small></button>`).join('')}</div>`;
    const game = race(ps, rest, c => { $('count').textContent = c; }, end(r => { const mine = r.human >= 0; result(g, r.d.sp, t('won', r.d.name), null, mine ? 5 : 2); }));
    T.setGame(game); hud.querySelectorAll('[data-pad]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); game.tap(+b.dataset.pad); })); if (matchMedia('(hover:hover)').matches) toast(t(two ? 'keys' : 'keys1'));
  }
}
function leave() { T.setGame(null); stopGame = null; $('hud').hidden = true; $('hud').innerHTML = ''; document.body.classList.remove('playing'); T.resize(); }
function result(g, sp, title, score, pearls) {
  if (score !== null && score > (st.best[g] || 0)) st.best[g] = score; earn(pearls);
  box(`<div class="box">${pic(sp, 210)}<h2 id="res-title">${esc(title)}</h2>${score === null ? '' : `<p>${t('scored', score)}. ${t('best', st.best[g] || 0)}</p>`}<span class="pearls">${t('got', pearls)}</span><div class="acts2">${btn('done', t('done'))}${btn('again', t('again'), { cls: 'go', v: g })}</div></div>`);
}
function box(html) { const r = $('result'); r.hidden = false; r.innerHTML = html; paint(r); for (const id of ['top', 'nav', 'card']) $(id).inert = true; r.querySelector('.go,.opts button')?.focus({ preventScroll: true }); }
function unbox() { $('result').hidden = true; $('result').innerHTML = ''; for (const id of ['top', 'nav', 'card']) $(id).inert = false; }
const mix = a => { a = [...a]; for (let i = a.length; i-- > 1;) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
function startQuiz() { show(null); closeCard(); quiz = { i: 0, ok: 0, qs: mix(IDS).slice(0, 6).map((a, i) => ({ a, sh: i % 2 === 1, o: mix([a, ...mix(IDS.filter(x => x !== a)).slice(0, 3)]) })) }; ask(); }
function ask(pick) {
  const q = quiz.qs[quiz.i], f = FISH[q.a], done = pick !== undefined;
  box(`<div class="box quiz"><div class="hd"><span>${t('qof', quiz.i + 1, quiz.qs.length)}</span>${btn('done', ic('x'), { cls: 'icon', aria: t('close') })}</div>${q.sh ? `<canvas class="sh" data-pic="${q.a}" data-w="240"${done ? '' : ' data-sh="#02202f"'}></canvas>` : ''}<h2 id="res-title">${q.sh ? t('shadow') : tx(f.clue)}</h2>
    <div class="opts">${q.o.map(o => btn('answer', (q.sh ? '' : pic(o, 130)) + `<span>${tx(FISH[o].name)}</span>`, { v: o, dis: done, cls: done ? (o === q.a ? 'ok' : o === pick ? 'no' : '') : '' })).join('')}</div>
    <p class="ans" role="status">${done ? `${t(pick === q.a ? 'right' : 'wrong', tx(f.name))} ${tx(f.facts[0])}` : ''}</p>${done ? btn('nextq', t(quiz.i < quiz.qs.length - 1 ? 'nextq' : 'finish'), { cls: 'go' }).replace('<button', '<button style="width:100%;margin-top:12px"') : ''}</div>`);
  if (done) $('result').querySelector('.go').scrollIntoView({ block: 'nearest' });
}

// ---- Every button ----------------------------------------------------------
function addFish(s) { if (st.fish.length >= MAX) return toast(t('full')); st.fish.push(newFish(s)); T.sync(); sfx.drop(); save(); }
const keep = () => { if (view !== 'book') Q.top = 0; else if (!page) Q.top = $('sheet').querySelector('.in').scrollTop; };
const act = {
  open(v, b) { if (view === v || (v === 'play' && view === 'setup')) return show(null); page = null; opener = b; if (v === 'book') look(''); show(v); opener = $('nav').querySelector(`[data-v=${v}]`); }, close: () => show(null), back: () => { const y = view === 'book' ? Q.top : 0; backFn?.(); $('sheet').querySelector('.in').scrollTop = y; }, closecard: closeCard,
  sound() { st.sound = !st.sound; save(); chrome(); sfx.tap(); }, lang() { st.lang = st.lang === 'he' ? 'en' : 'he'; setLang(st.lang); saveNow(); hush(); chrome(); if (Q.q) look(Q.q); if (view) show(view); if (page?.sci) openFound(page); if (sel) card(sel); if (!$('hint').classList.contains('gone')) $('hint').textContent = t('hint'); T.swimArea(); },
  more(s) { addFish(s); show('fish'); }, less(s) { const i = st.fish.map(f => f.sp).lastIndexOf(s); if (i < 0) return; const [f] = st.fish.splice(i, 1); after(); toast(`${f.name}: ${t('bye')}`, () => { if (st.fish.length < MAX) st.fish.splice(i, 0, f); after(); }); },
  clear() { const old = st.fish; st.fish = []; after(); toast(t('empty'), () => { st.fish = [...old, ...st.fish].slice(0, MAX); after(); }); }, surprise() { const n = Math.min(5, MAX - st.fish.length); mix(IDS).slice(0, n).forEach(addFish); show('fish'); },
  pick(v) { show(null); card(+v); }, add1(s) { addFish(s); show('book'); },
  found(v) { const f = Q.list.find(f => f.id === +v); keep(); if (f) openFound(f); }, reopen: () => openFound(page), idea(w) { look(w); show('book'); top0(); }, morefish: () => next(Q.run), again1: () => look(Q.q),
  read(s) { keep(); if (FISH[s].wild) { hush(); return openFound(FISH[s].wild); } page = s; show('book'); top0(); if (!st.read[s]) { st.read[s] = 1; earn(2); toast(t('got', 2)); } }, turn(s) { hush(); act.read(s); }, speak,
  mode(v) { st.mode = v; save(); show('play'); if (v === 'follow' && innerWidth < 760) show(null); }, feedall() { T.feedAll(); if (innerWidth < 760) show(null); }, showall() { if (innerWidth < 760) show(null); st.fish.forEach((f, i) => setTimeout(() => T.trick(f.id), i * 110)); },
  game(g) { if (g === 'quiz') return startQuiz(); const ids = st.fish.map(f => f.id); setup.g = g; if (!ids.includes(setup.a)) setup.a = ids[0]; if (!ids.includes(setup.b) || setup.b === setup.a) setup.b = ids.find(i => i !== setup.a); show('setup'); },
  players(n) { setup.n = +n; if (setup.b === setup.a || !by(setup.b)) setup.b = st.fish.find(f => f.id !== setup.a)?.id; show('setup'); }, choose(v) { const [k, id] = v.split(':'); setup[k] = +id; if (setup.a === setup.b) setup.b = st.fish.find(f => f.id !== setup.a)?.id; show('setup'); }, start: () => startGame(setup.g),
  theme(v) { st.theme = v; T.repaint(); save(); show('tank'); }, night(v) { st.night = v === '1'; save(); show('tank'); }, decor(k) { if (st.decor[k]) delete st.decor[k]; else st.decor[k] = 1; T.repaint(); save(); show('tank'); },
  buy(k) { const c = DECOR[k].cost; if (st.own[k]) return; if (st.pearls < c) { sfx.no(); return toast(t('need', c - st.pearls)); } st.pearls -= c; st.own[k] = st.decor[k] = 1; sfx.win(); T.repaint(); save(); show('tank'); },
  feed: () => T.feedOne(sel), trick: () => T.trick(sel), be() { setup.a = sel; startGame('dash'); },
  own1(s) { if (st.fish.length >= MAX) return toast(t('full')); addFish(s); toast(t('joined', tx(FISH[s].name))); },
  make(id) { const f = findFish(id), k = key(id); if (!FISH[k]) return f && make(f); if (st.fish.length >= MAX) return toast(t('full')); addFish(k); if (page) show('book'); toast(t('joined', tx(FISH[k].name))); },
  remake(id) { const f = findFish(id); if (f) { make(f); mk.again = true; } }, remakeit() { const { f, again } = mk; make(f); mk.again = again; }, turnit() { mk.pic = turned(mk.pic); setPicture('try', mk.pic.canvas); }, otherpic() { const m = mk; nextPic(m).catch(() => { if (mk === m) { m.state = 'error'; maker(); } }); }, addit: addMade,
  quit: () => stopGame?.(), done() { unbox(); quiz = mk = null; }, again(g) { unbox(); g === 'quiz' ? startQuiz() : startGame(g); },
  answer(v) { const ok = v === quiz.qs[quiz.i].a; if (ok) quiz.ok++; ok ? sfx.win() : sfx.no(); ask(v); }, nextq() { if (++quiz.i < quiz.qs.length) return ask(); const n = quiz.ok, a = quiz.qs[0].a; quiz = null; result('quiz', a, t('over'), n, n * 2); },
};
function after() { T.sync(); save(); if (view === 'fish' || view === 'play') show(view); if (sel && !by(sel)) closeCard(); }
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) { if (b.closest('.sheet,#nav,#card')) sfx.tap(); act[b.dataset.act](b.dataset.v, b); } });
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (stopGame) stopGame(); else if (!$('result').hidden) act.done(); else if (view) show(null); else closeCard(); });
T.setPick(id => { $('hint').classList.add('gone'); if (view) show(null); id ? card(id) : closeCard(); });
addEventListener('pagehide', saveNow); document.addEventListener('visibilitychange', () => document.hidden && saveNow());

await loadWild(); load(); setLang(st.lang); document.title = t('title');
async function begin() {
  const from = performance.now();
  const b = $('boot'); b.innerHTML = `<h1>${t('title')}</h1>${cheer()}<p>${t('loading')}</p><div class="bar"><i></i></div>`;
  try { await loadPictures(n => { b.querySelector('i').style.width = n * 100 + '%'; }); } catch { b.innerHTML = `<h1>${t('title')}</h1><p>${t('failed')}</p><button class="go">${t('retry')}</button>`; b.querySelector('button').onclick = begin; return; }
  await new Promise(ok => setTimeout(ok, from + 1800 - performance.now())); // long enough to read the kind words
  b.remove(); chrome(); $('hint').textContent = t('hint'); setTimeout(() => $('hint').classList.add('gone'), 12000); T.begin(); window.__fish = { st, T };
}
begin();
document.addEventListener('gesturestart', e => e.preventDefault());
if ('serviceWorker' in navigator && /github\.io$|^localhost$/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {});
