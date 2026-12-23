// Plays صائدو الأخطاء Typo Hunters (typo-hunters.html) in headless Chromium, like a child who writes most words right and some
// words wrong. The bot lives in the page (BOT below): it looks at the screen, presses the page's own keys and buttons, and never
// calls the page's functions to answer. A screen on which it finds nothing to do for some seconds is reported as a dead end.
// Every line that is spoken is checked to have a recorded clip; the voices themselves are played only by the part "voices".
// On every new screen the layout is checked too: nothing past the edges, no text cut off inside a button, the main button reachable.
// usage: node tools/typo-play.js [part ...] [--shots <dir>] [--size 390x780] [--slow]
//   parts: first days lessons1-4 bosses write window games1-4 voices, turn (the iPad is turned all the time), quiet (the three levels
//   of the voices), sound (after the lock screen, on a slow net), enter (a real keyboard
//   alone), pencil and device (a lesson written that way), move (his game goes from the old address to the new one), the pages at five sizes (pages small tablet wide low) and the
//   exercises at five sizes (s360 s820 s1180 s1133 s780), or at any size named like 1080x704; all of the named ones when no part is given
const path = require('path'), fs = require('fs'), http = require('http'), { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), args = process.argv.slice(2), opt = k => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1]; };
const SHOTS = opt('--shots'), SIZE = (opt('--size') || '390x780').split('x').map(Number), only = args.filter((a, i) => !a.startsWith('--') && !['--shots', '--size'].includes(args[i - 1]));
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

/* ---------- the bot, inside the page ---------- */
function bot() {
  const $ = UI.$, $$ = UI.$$, B = window.BOT = { rate: 0.85, on: false, last: performance.now(), log: [], miss: [], lay: [], seen: {}, own: 'My frend has a big dog. he likes to play with me evry day.',
    long: 'Yesterday I went to the park with my father and my little sister. We played football near the big trees and I scored two goals. Then we sat on the grass and ate some bread and cheese. My sister saw a small brown rabbit behind the bushes. She wanted to catch it but it was very fast. After that we walked home becaus it was late. My mother made a hot soup for us. I told my frend about it. i want to go there again next weak', n: { words: 0, wrong: 0, taps: 0 }, tries: 0, tk: '' };
  UI.fast = true; const R = Math.random, vis = e => { if (!e || !e.isConnected || e.disabled) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  // the voices: only looked up, never waited for
  const find = VO.find.bind(VO); VO.play = (k, o = {}) => { if (o.at) { o.at(0, 1); setTimeout(() => o.at(1e9, 1), 1); } return new Promise(r => setTimeout(() => r(k ? 'end' : 'none'), 1)); };
  // a word from his own text may have no clip (the dictionary has 20,000 words); every word of the lessons and stories must have one
  const BOOKW = new Set([...SV.LIST.flatMap(s => s.words.map(w => w.w + ' ' + w.s)), ...SV.book.stories.flatMap(s => s.s)].join(' ').match(/[A-Za-z']+/g).map(x => x.toLowerCase())), ours = t => (/^[A-Za-z']+$/.test(t) ? BOOKW.has(t.toLowerCase()) : true) && !(SV.W[t] && SV.W[t].own);
  VO.say = (who, text, o) => { B.said = B.said || []; B.said.push(text); const k = find(who, text); if (!k && ours(text) && !B.miss.includes(text)) B.miss.push(text); return VO.play(k || 'x', o); };
  const did = (what, sig) => { B.last = performance.now(); B.n.taps++; if (what) { B.log.push(what); if (B.log.length > 60) B.log.shift(); } return true; };
  const click = (e, what) => { e.click(); return did(what); };
  const key = c => { if (c === '\n') return key2('enter'); const up = /[A-Z]/.test(c), k = c.toLowerCase(), f = x => { const b = $(`#desk .k[data-k="${x === "'" ? "\\'" : x}"]`); if (!b) throw new Error('no key ' + x); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); }; if (up) f('shift'); f(k); };
  const put = t => { const w = UI.kbd; if (w.w === 'keys') { w.at = w.text.length; for (let i = w.text.length; i > 0; i--) key2('del'); for (const c of t) key(c); if (w.text !== t) B.lay.push(`the keyboard wrote «${w.text}» instead of «${t}»`); } else { w.text = t; w.edited(); } };
  const key2 = x => { const b = $(`#desk .k[data-k="${x}"]`); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); };
  const bad = w => { const d = SV.W[w] || SV.W[w.toLowerCase()] || { w, m: [], g: '' }, l = TH.spoil(d, 6).map(x => x.w); return R() < 0.12 ? w.slice(0, 1) + (w.length > 3 ? w.slice(2) : 'x') : l.length ? l[Math.floor(R() * l.length)] : w + w.slice(-1); };
  const sig = () => { const m = $('main'); return m ? m.innerText.slice(0, 300) + '|' + $$('#app button').length + '|' + (UI.kbd ? UI.kbd.locked : '') + ($('.pop') ? 'pop' : '') : ''; };
  // one act on the present screen; false when there is nothing to do
  B.act = () => {
    const pop = $('.pop'); if (pop) { const b = $('[data-a=close],[data-y]', pop) || $('.btn', pop); return click(b, 'pop'); }
    const st = $('#st'), W = UI.kbd;
    if (!st) { const n = $$('.names [data-n]'); if (n.length) return click(n[Math.floor(R() * n.length)], 'a name'); const m = $('[data-a=mission]'), g = $('#start'); if (vis(g)) return click(g, 'start'); if (B.auto && vis(m)) return click(m, 'mission'); return false; }
    if (st.dataset.g === 'snake') return false;
    const sort = $('.sortw b', st), gap = $('.gapw', st), opts = $$('.opt:not(.off)', st).filter(vis);
    if (B.gm && B.gm(st)) return true;
    // the writing window waits for him
    if (W && !W.locked && W.el.isConnected && vis(W.el)) {
      const fb = $('.fb', st), ans = !!$('.hint', st), cover = !!$('.cover', st), text = W.o.mode === 'text'; let t = '';
      if (!text) {
        const want = UI.want; if (B.tk !== want + '|' + sig().length) { B.tries = 0; B.tk = want + '|' + sig().length; } B.tries++; B.n.words++;
        const p = B.tries > 3 ? 1 : cover ? 0.9 : ans ? 0.6 : B.rate, ok = R() < p; t = ok ? want : bad(want); if (!ok) B.n.wrong++; if (!t || !/^[A-Za-z']+$/.test(t)) t = want;
      } else if ($('.qcard.line', st)) { const s = UI.want, r = R(); t = r < (ans ? 0.5 : B.rate) ? s : r < 0.93 ? s.split(' ').map((w, i) => i === 1 || R() < 0.2 ? (/^[A-Za-z']+$/.test(w) ? bad(w) : w) : w).join(' ').replace(/^./, c => R() < 0.4 ? c.toLowerCase() : c).replace(/[.?!]$/, c => R() < 0.3 ? '' : c) : s.split(' ').slice(0, -1).join(' '); }
      else if ($('.many', st)) { if (R() < 0.6) return click($('[data-show]', st), 'show me'); t = W.text.replace(/\bfrend\b/, 'friend').replace(/\bevry\b/, 'every'); }
      else if ($('.ownw', st)) { const w = $('.ownw .aw.ok', st).textContent; t = R() < 0.25 ? w : R() < 0.5 ? `I can see the ${w} now.` : `my frend likes ${w} becos it is good`; }
      else if ($('.idea-h', st)) t = R() < 0.4 ? 'I like it.' : 'my robot is verry big. It can fly and it helps me evry day. I love my robot becuse it is kind';
      else if ($('.winhead', st)) t = B.own; else if ($('.cover', st)) t = UI.want; else t = W.text || 'I see a cat.';
      put(t); const go = $('[data-go]', W.el); if (go.disabled) { B.lay.push('the check button is off after writing «' + t + '»'); return false; } return click(go, 'wrote ' + t);
    }
    if ($('.bins', st) && sort && !$('.bin[disabled]', st)) { const w = sort.textContent, n = $$('.bin', st).map(b => b.textContent.replace(/·/g, '')), s = SV.LIST.find(s => s.sort && s.sort.some(g => g.w.includes(w)) && s.sort.every((g, i) => UI.el(`<i>${UI.br(g.n)}</i>`).textContent.replace(/·/g, '') === n[i])); if (!s) { B.lay.push('no group for ' + w); return false; } let i = s.sort.findIndex(g => g.w.includes(w)); if (R() > B.rate) i = 1 - i; return click($$('.bin', st)[i], 'sort ' + w); }
    if (opts.length && opts[0].dataset.o !== undefined && !$('.rc-q', st)) { const right = opts.find(o => o.dataset.o === UI.want) || opts[0], o = R() < B.rate ? right : opts[Math.floor(R() * opts.length)]; return click(o, 'choose ' + o.dataset.o); }
    if (opts.length && opts[0].dataset.f !== undefined) { const r = R(), k = $('[data-keep]', st), e = $('[data-edit]', st); return click(r < 0.12 && vis(k) ? k : r < 0.2 && vis(e) ? e : opts[0], 'fix'); }
    if ($('.tiles', st) && $$('.slot', st).some(s => !s.textContent)) { const i = $$('.slot', st).findIndex(s => !s.textContent), c = UI.want[i], l = $$('.tile:not([disabled])', st); if (R() > 0.97 && $('.slot.has', st)) return click($('.slot.has', st), 'tile back'); const t = (R() < 0.96 && l.find(x => x.textContent === c)) || l[Math.floor(R() * l.length)]; return click(t, 'tile ' + t.textContent); }
    if ($('.tiles', st) && $('.slot.bad', st)) return click($('.slot.bad', st), 'tile off');
    if ($('.news', st)) { const z = SV.book.zones.find(z => SV.book.news[z.id].head === $('.news h2', st).textContent), l = [...SV.book.news[z.id].t.matchAll(/\{([^=]+)=/g)].map(m => m[1]), x = $$('.nw:not(.done)', st).filter(e => l.includes(e.textContent)); if (R() < 0.08) return click($('.nw:not(.done)', st), 'look at a word'); if (R() < 0.05) return click($('[data-hint]', st), 'hint'); if (x.length) return click(x[0], 'news ' + x[0].textContent); return false; }
    for (const s of ['[data-cover]', '[data-self]', '[data-next]', '[data-play]']) { const b = $$(s, st).find(vis); if (b) { if (s === '[data-next]' && $('[data-prev]', st) && R() < 0.06) return click($('[data-prev]', st), 'back'); return click(b, s); } }
    const y = $$('[data-y]', st).filter(vis); if (y.length) return click(y[Math.floor(R() * y.length)], 'yes/no');
    const i = $$('[data-i]', st).filter(vis); if (i.length && $('.ideas', st)) return click(i[Math.floor(R() * i.length)], 'idea');
    const m = $('[data-n]', st) || $('[data-more]', st); if (vis(m)) return click(m, 'more');
    return false;
  };
  /* ---------- how each game is played: right most of the time ---------- */
  const code = {}, G = B.G = {
    kb: c => { const b = $(`#desk .k[data-k="${c}"]`); if (!b) return true; b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); return did(''); },
    invasion: () => { const w = UI.want; if (!$('.inv') || !w || B.lazy) return !!$('.inv'); if (performance.now() - (B.t || 0) < 25) return true; B.t = performance.now(); return G.kb(R() < 0.93 ? w[0] : 'x'); },
    snake: () => {
      if (!$('.snk')) return false; const s = GM.snakeState && GM.snakeState(); if (!s || !s.want || !s.head) return true; const t = s.tiles.find(t => t.c === s.want); if (!t) return true; if (B.lazy) { if (!s.go || R() < 0.01) G.arrow(...[[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(R() * 4)]); return true; }
      const wrap = (d, n) => (d > n / 2 ? d - n : d < -n / 2 ? d + n : d), dx = wrap(t.p[0] - s.head[0], s.C), dy = wrap(t.p[1] - s.head[1], s.R), D = [[Math.sign(dx), 0], [0, Math.sign(dy)]].filter(d => d[0] || d[1]).filter(d => !(d[0] === -s.dir[0] && d[1] === -s.dir[1])), bad = d => s.tiles.some(q => q !== t && q.p[0] === (s.head[0] + d[0] + s.C) % s.C && q.p[1] === (s.head[1] + d[1] + s.R) % s.R);
      const all = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(d => !(d[0] === -s.dir[0] && d[1] === -s.dir[1])), d = D.find(d => !bad(d)) || all.find(d => !bad(d)); if (d && (!s.go || d[0] !== s.dir[0] || d[1] !== s.dir[1])) G.arrow(...d); return true;
    },
    arrow: (a, b) => { const e = $(`.arrows [data-d="${a},${b}"]`); if (e) { e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); did(''); } },
    code: () => { if (!$('.code')) return false; const t = $('[data-try]'); if (vis(t)) return click(t, 'try'); const w = UI.want, r = $$('.cd-r').findIndex(r => !$('[class*="g-"]', r)); if (r < 0) return true; const cur = $$('.cd-c', $$('.cd-r')[r]).map(x => x.textContent).join(''); if (!cur) { const l = Object.keys(SV.W).filter(x => x.length === w.length && /^[a-z]+$/.test(x) && x !== w); code.g = R() < (B.lazy ? 0 : 0.35) ? w : R() < 0.15 ? 'xqzwvj'.slice(0, w.length) : l[Math.floor(R() * l.length)]; } if (cur.length === w.length) { if (!vis($('[data-try]'))) { G.kb('del'); code.g = code.g === 'xqzwvj'.slice(0, w.length) ? w : code.g; if (/know this|close/.test($('.cd-m').textContent)) for (let i = 1; i < w.length; i++) G.kb('del'); } return true; } return G.kb(code.g && code.g.startsWith(cur) ? code.g[cur.length] : w[cur.length]); },
    race: () => { const q = $('.rc-q'); if (!q) return false; const o = $$('.opt', q).filter(vis); if (!o.length) return true; const r = o.find(x => x.dataset.o === UI.want); return click(R() < (B.lazy ? 0.2 : 0.9) && r ? r : o[Math.floor(R() * o.length)], 'race'); },
    cross: () => { if (!$('.crs')) return false; const s = GM.crossState && GM.crossState(); if (!s) return true; const p = s.P[s.sel]; if (p.ok) return true; if ($('.cc.bad')) return true; const i = p.cells.findIndex(q => !s.cells[q].v || (s.cells[q].v !== p.w.w[p.cells.indexOf(q)])); if (i < 0) return true; const cur = $$('.cc.cur'); const at = p.cells.findIndex(q => cur[0] && cur[0].dataset.c === q), c = p.w.w[Math.max(0, at)]; return G.kb(R() < 0.95 ? c : 'aeiou'[Math.floor(R() * 5)]); },
    detective: () => { if (!$('.wall') || !/^find:/.test(UI.want)) return false; const l = UI.want.slice(5).split(',').filter(Boolean).map(Number), all = $$('.dsign:not(.done)'); if (!l.length) return true; if ($('.dsign.got')) return true; return click(R() < 0.85 ? $(`.dsign[data-i="${l[0]}"]`) : all[Math.floor(R() * all.length)], 'sign'); },
  };
  B.gm = () => ['invasion', 'snake', 'code', 'race', 'cross', 'detective'].some(k => G[k]());
  // the snake moves at most once a frame: look before every move, however slow the machine is, or the bot circles round a letter for ever
  const steer = () => { if (B.on && $('.snk')) G.snake(); requestAnimationFrame(steer); }; requestAnimationFrame(steer);
  /* ---------- the layout of a screen ---------- */
  const moving = e => { for (let p = e; p && p !== document.body; p = p.parentElement) if (p.getAnimations().some(a => a.playState === 'running')) return true; return false; };
  B.look = () => {
    const out = [], W = innerWidth, H = innerHeight, say = (m, e) => { const t = `${m}: <${e.tagName.toLowerCase()} class="${String(e.className && e.className.baseVal === undefined ? e.className : '')}"> «${(e.innerText || '').trim().slice(0, 40).replace(/\n/g, ' / ')}»`; if (!B.seen[t]) { B.seen[t] = 1; out.push(t); } };
    if (document.documentElement.scrollWidth > W + 1) say('the page is wider than the screen', document.documentElement);
    for (const e of $$('#app button, #app p, #app h1, #app h2, #app h3, #app small, #app b, #app .pill, #app .qcard, #app .answer, #app .card, .pop-in, .pop-in *')) {
      if (e.closest('svg,.scene,.strip,.street,.run,.st-sky,.burst,.gc,.ch,.wr-line,.bee-c,.race,.parks,.inv,.snk-b') || !vis(e)) continue; const r = e.getBoundingClientRect(); if (r.right > W + 1.5 || r.left < -1.5) { if (moving(e)) old = ''; else say(`past the edge (${Math.round(r.left)} to ${Math.round(r.right)} of ${W})`, e); }       // still popping in: look again
      if (/^(BUTTON)$/.test(e.tagName) && !e.classList.contains('zs') && !e.classList.contains('st-s') && e.scrollWidth > e.clientWidth + 2) say('text wider than its button', e);
    }
    // the pencil's drawing area is as big inside as it is shown
    // (it is measured after the next frame: the page learns its new size there, as the iPad is turned)
    const pad = $('.pad canvas'), odd = () => { if (!vis(pad) || !UI.kbd || !UI.kbd.pad || UI.kbd.pad.c !== pad) return ''; const r = pad.getBoundingClientRect(), q = UI.kbd.pad; return Math.abs(r.width - q.W) > 1.5 || Math.abs(r.height - q.H) > 1.5 ? `the drawing area is ${q.W}x${q.H} inside and ${Math.round(r.width)}x${Math.round(r.height)} on the screen` : ''; };
    if (odd()) requestAnimationFrame(() => setTimeout(() => { const m = odd(); if (m && !B.seen[m]) { B.seen[m] = 1; B.lay.push(m); } }, 0));
    // the question itself is seen whole: while there is no remark under it, nothing of it is hidden above or below
    // (measured two frames later, when the layout has settled; a page that is long by itself, such as the newspaper or his own writing, is left out)
    const cut = () => { const s = $('.ex .st-in'); if (!vis(s) || $('.nw,.page-copy,.ideas', s) || $$('.fb', s).some(f => f.childNodes.length)) return ''; return s.scrollHeight > s.clientHeight + 6 ? `the question is cut: ${s.scrollHeight - s.clientHeight} px do not fit in ${s.clientHeight} (${innerWidth}x${innerHeight}, ${s.firstElementChild ? String(s.firstElementChild.className) : ''})` : ''; };
    if (cut()) requestAnimationFrame(() => requestAnimationFrame(() => { const m = cut(), t = m.replace(/\d+ px/, ''); if (m && !B.seen[t]) { B.seen[t] = 1; B.lay.push(m); } }));
    // the marked word of a long text is in sight
    const mk = $('.sheet .cur'); if (vis(mk)) { const r = mk.getBoundingClientRect(), a = mk.closest('.sheet').getBoundingClientRect(), b = mk.closest('.st-in').getBoundingClientRect(); if (r.top < Math.max(a.top, b.top) - 2 || r.bottom > Math.min(a.bottom, b.bottom) + 2) say(`the marked word is out of sight (${W}x${H})`, mk); }
    // the main button can be reached
    for (const s of ['[data-next]', '[data-cover]', '[data-go]', '[data-self]', '#start', '[data-a=mission]']) for (const e of $$('#app ' + s)) { if (!vis(e)) continue; const r = e.getBoundingClientRect(); if (r.bottom > H + 1 || r.top < -1) { let p = e.parentElement, ok = false; while (p && p !== document.body) { const o = getComputedStyle(p).overflowY; if (/auto|scroll/.test(o) && p.scrollHeight > p.clientHeight + 1) { ok = true; break; } p = p.parentElement; } if (!ok) say('a button out of reach', e); } }
    B.lay.push(...out); return out;
  };
  let old = '', k = 0;
  B.loop = () => { if (B.on) { try { for (let i = 0; i < 3; i++) { if (B.goal && B.goal()) { B.on = false; B.hit = true; break; } if (!B.act()) break; } } catch (e) { B.lay.push('BOT ' + e.message + ' ' + (e.stack || '').split('\n')[1]); B.on = false; } if (++k % 6 === 0) { const s = sig(); if (s !== old) { old = s; B.last = performance.now(); if (B.check !== false) B.look(); } } } setTimeout(B.loop, 4); }; B.loop();
}

/* ---------- outside: pages, days, parts ---------- */
const MIME = { '.html': 'text/html', '.json': 'application/json', '.mp3': 'audio/mpeg', '.png': 'image/png' };
const bad = [], note = [];
(async () => {
  const srv = http.createServer((q, r) => { fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': MIME[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
  await new Promise(r => srv.once('listening', r)); const URL0 = `http://127.0.0.1:${srv.address().port}/typo-hunters.html`, browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const open = async (name, size = SIZE, o = {}) => {
    const c = o.c || await browser.newContext({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: 1, hasTouch: true, isMobile: size[0] < 700 }); let n = 0;
    if (o.url && !o.c) await c.route(u => /\.(github\.io|workers\.dev)$/.test(u.hostname), r => { const u = r.request().url(), f = path.join(ROOT, new URL(u).pathname.replace(/^\/Rakan\//, '/').replace(/^\/$/, '/typo-hunters.html')); asked.push(u); fs.readFile(f, (e, d) => { (e ? r.fulfill({ status: 404, body: '' }) : r.fulfill({ status: 200, contentType: MIME[path.extname(f)] || 'application/octet-stream', body: d })).catch(() => { }); }); });
    if (o.icon) await c.addInitScript(() => { Object.defineProperty(navigator, 'standalone', { value: true }); }); const p = await c.newPage(); p.setDefaultTimeout(8000);
    p.on('pageerror', e => bad.push(`${name}: error ${e.message} ${(e.stack || '').split('\n')[1] || ''}`)); p.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text() + m.location().url)) bad.push(`${name}: console ${m.text()}`); });
    const T = { p, c, name, ev: (f, a) => p.evaluate(f, a), shot: async s => { if (SHOTS) { await p.waitForTimeout(260); await p.screenshot({ path: path.join(SHOTS, `${name}-${String(n++).padStart(2, '0')}-${s}.png`) }); } },
      load: async () => { await p.goto(o.url || URL0); await p.waitForFunction(() => window.VO && VO.idx, null, { timeout: 15000 }); if (o.bot !== false) await p.evaluate(bot); },
      fail: m => { bad.push(`${name}: ${m}`); }, ok: (v, m) => { if (!v) bad.push(`${name}: ${m}`); return v; },
      // the bot plays until fn() is true in the page
      until: async (fn, arg, what, max = 60000, quiet = 9000) => {
        const t0 = Date.now(); await p.evaluate(([f, a]) => { const g = (0, eval)('(' + f + ')'); BOT.goal = () => g(a); BOT.hit = false; BOT.last = performance.now(); BOT.on = true; }, [fn.toString(), arg]);
        for (; ;) {
          const r = await p.evaluate(() => ({ ok: BOT.hit, idle: performance.now() - BOT.last, on: BOT.on }));
          if (r.ok) { await p.evaluate(() => { BOT.on = false; }); return true; }
          if (r.idle > quiet || Date.now() - t0 > max || !r.on) { const s = await p.evaluate(() => ({ log: BOT.log.slice(-6), txt: (document.querySelector('main') || document.body).innerText.slice(0, 200).replace(/\n+/g, ' / '), want: UI.want })); bad.push(`${name}: stuck (${what}) after ${Math.round((Date.now() - t0) / 1000)} s, idle ${Math.round(r.idle / 1000)} s · want «${s.want}» · did ${s.log.join(' > ')} · screen: ${s.txt}`); await p.screenshot({ path: path.join(SHOTS || require('os').tmpdir(), `typo-stuck-${name}.png`) }).catch(() => { }); await p.evaluate(() => { BOT.on = false; }); return false; }
          await p.waitForTimeout(25);
        }
      },
      // the clock on his wall is n days ahead
      day: n => p.evaluate(n => { const t = Date.now(); SV.now = () => new Date(Date.now() + n * 864e5); }, n),
      close: async () => { if (o.bot !== false) { const r = await p.evaluate(() => ({ miss: BOT.miss, lay: BOT.lay, n: BOT.n })).catch(() => null); if (r) { r.miss.forEach(t => bad.push(`${name}: no clip for «${t}»`)); r.lay.forEach(t => bad.push(`${name}: ${t}`)); note.push(`${name}: ${r.n.words} words written (${r.n.wrong} wrong), ${r.n.taps} acts`); } } await c.close(); } };
    await T.load(); return T;
  };
  const asked = [];   // what the real addresses were asked for
  /* a boy who has worked for n secrets already */
  const seed = (T, n, o = {}) => T.ev(([n, o]) => {
    const t0 = Date.now(), real = SV.now; SV.place(SV.TEST[0].concat(SV.TEST[1]).map((w, i) => i === 3 || i === 4 ? [w, false, w.replace(/a/, 'e'), 'wobbler'] : [w, true]));
    for (let i = 0; i < n; i++) { const s = SV.next(); if (!s) break; const k = Math.ceil((n - i) / 1.4) + 1; SV.now = () => new Date(t0 - k * 864e5); s.words.slice(0, 7).forEach((w, q) => SV.mark(w.w, q !== 2, q === 2 ? TH.spoil(w, 3)[0].w : '', s.sp)); SV.catch(s.id, 1 + i % 3); SV.today().m = 12; SV.today().end = 1; if (o.boss !== false) SV.book.zones.forEach(z => { if (SV.zoneDone(z.id) && !SV.d.b[z.id]) SV.beat(z.id, 2); }); }
    SV.now = real; SV.d.me = { name: 'Rocket', col: 0, e: '🚀' }; SV.d.co = 540; SV.newBadges(); SV.today(); SV.save(true); APP.home();
  }, [n, o]);
  const free = async (T, code, what, max, quiet) => { await T.ev(c => { window.FIN = 0; APP.push('home'); (0, eval)(c).then(r => { window.FIN = r || 1; }); }, code); const ok = await T.until(() => !!window.FIN, null, what, max, quiet); return ok ? T.ev(() => window.FIN) : null; };

  const PARTS = {
    /* an iPad that is turned again and again while he works and plays */
    turn: async () => {
      const T = await open('turn', [820, 1180]); await seed(T, 14); let on = true, n = 0; const spin = (async () => { while (on) { await T.p.waitForTimeout(450); if (on) await T.p.setViewportSize(++n % 2 ? { width: 1180, height: 820 } : { width: 820, height: 1180 }).catch(() => { }); } })();
      await T.ev(() => { SV.d.set.pad = 'pen'; }); await free(T, `EX.secret({s:'${await T.ev(() => SV.next().id)}',free:true})`, 'a lesson on a turning iPad', 60000); await free(T, 'WR.sent({free:true})', 'sentences on a turning iPad', 40000); await T.ev(() => { SV.d.set.pad = 'keys'; });
      for (const k of await T.ev(() => SV.GAMES)) await free(T, `GM.play('${k}',{free:true})`, k + ' on a turning iPad', 60000, 12000); on = false; await spin; note.push(`turn: turned ${n} times`);
      // a Typo half way down keeps its place, and the snake's field stays inside its box
      await T.p.setViewportSize({ width: 820, height: 1180 }); await T.ev(() => { BOT.lazy = true; APP.push('home'); GM.play('invasion', { free: true }); }); await T.p.click('#st [data-next]'); await T.p.waitForSelector('.inv-t'); await T.p.waitForTimeout(1500); const at = () => T.ev(() => { const f = document.querySelector('.inv').getBoundingClientRect(), r = document.querySelector('.inv-t').getBoundingClientRect(); return (r.top - f.top) / (f.height - 62 - r.height); }), a = await at(); await T.p.setViewportSize({ width: 1180, height: 820 }); await T.p.waitForTimeout(150); const b = await at(); T.ok(Math.abs(a - b) < 0.12, `a Typo jumped from ${a.toFixed(2)} to ${b.toFixed(2)} of its way when the iPad was turned`);
      await T.p.setViewportSize({ width: 820, height: 1180 }); await T.ev(() => { APP.home(); APP.push('home'); GM.play('snake', { free: true }); }); await T.p.click('#st [data-next]'); await T.p.waitForSelector('.snk canvas'); await T.p.setViewportSize({ width: 1180, height: 820 }); await T.p.waitForTimeout(250); T.ok(await T.ev(() => { const q = document.querySelector('.snk-b').getBoundingClientRect(), r = document.querySelector('.snk canvas').getBoundingClientRect(); return r.bottom <= q.bottom + 1 && r.top >= q.top - 1 && r.right <= q.right + 1; }), 'the field of the snake does not fit when the iPad is turned'); await T.shot('snake'); await T.close();
    },
    /* the voices: off, nothing speaks by itself; words, only what he writes */
    quiet: async () => {
      const T = await open('quiet'); await seed(T, 10); const id = await T.ev(() => SV.next().id), run = async v => { await T.ev(v => { SV.d.set.voice = v; BOT.said = []; }, v); await free(T, `EX.secret({s:'${id}',free:true})`, 'a lesson, voices ' + v, 60000); for (const k of ['warm', 'master']) await free(T, `EX.${k}()`, k + ', voices ' + v, 40000); for (const k of ['sent', 'own', 'free', 'paper']) await free(T, `WR.${k}({free:true})`, k + ', voices ' + v, 40000); await T.ev(() => { APP.push('home'); WR.story({ free: true }); }); await T.p.waitForTimeout(700); for (const k of ['snake', 'code', 'spy', 'bee', 'race', 'cross', 'detective']) await free(T, `GM.play('${k}',{free:true})`, k + ', voices ' + v, 60000, 12000); return T.ev(() => BOT.said); };
      const off = await run(0); T.ok(!off.length, 'with the voices off this was said: ' + [...new Set(off)].slice(0, 5).join(' | ')); const few = await run(2), talk = await T.ev(() => [...Object.values(SV.book.ui).map(u => u.t), ...SV.LIST.flatMap(s => s.talk.map(t => t.t)), ...SV.book.prompts.map(p => p.t)]), extra = [...new Set(few)].filter(t => talk.includes(t)); T.ok(few.length > 20, 'with «words» only ' + few.length + ' things were said'); T.ok(!extra.length, 'with «words» this was said too: ' + extra.slice(0, 5).join(' | ')); await T.close();
    },
    /* the sound after the lock screen or a call: a clock that stands still never stops a lesson, and the next tap brings the voice back */
    sound: async () => {
      const T = await open('sound', SIZE, { bot: false }); await T.p.click('#start'); const say = t => T.ev(async t => { const t0 = performance.now(), r = await VO.say('s', t); return { r, ms: Math.round(performance.now() - t0) }; }, t);
      const a = await say('cake'); T.ok(a.r === 'end' && a.ms > 250 && a.ms < 4000, 'a word was not played: ' + JSON.stringify(a));
      await T.ev(async () => { await VO.ctx.suspend(); }); const b = await say('train'); T.ok(b.r === 'end' && b.ms < 4000, 'a suspended sound was not woken: ' + JSON.stringify(b));
      await T.ev(async () => { const c = VO.ctx; await c.suspend(); c.resume = () => Promise.resolve(); window.OLD = c; }); const c = await say('boat'); T.ok(c.r === 'none' && c.ms < 6500 && await T.ev(() => VO.stuck === true), 'a sound clock that stands still held up the lesson: ' + JSON.stringify(c));
      await T.p.mouse.click(5, 300); const d = await say('boat'); T.ok(d.r === 'end' && await T.ev(() => VO.ctx !== window.OLD), 'the sound did not come back after a tap: ' + JSON.stringify(d));
      await T.ev(() => { const real = VO.pack.bind(VO); VO.pack = n => new Promise(r => setTimeout(() => real(n).then(r), 7000)); }); const e = await say('fish'); T.ok(e.r === 'none' && e.ms > 5000 && e.ms < 6800, 'a slow net held up the lesson: ' + JSON.stringify(e)); T.ok(await T.ev(() => !!VO.job), 'the late clip was given up'); await T.p.waitForTimeout(1600); T.ok(await T.ev(() => !!(VO.job && VO.job.s) || !VO.job), 'the late clip did not play'); note.push(`sound: ${JSON.stringify([a, b, c, d, e].map(x => x.r + ' ' + x.ms))}`); await T.close();
    },
    /* the program has an address of its own on Cloudflare: his game goes there from the old one (GitHub Pages), and nothing is lost on the way */
    move: async () => {
      const OLD = 'https://kprpwd2wgn-ops.github.io/Rakan/typo-hunters.html', NEW = 'https://typo.almuhimma.workers.dev/', all = T => T.ev(() => { const d = JSON.parse(JSON.stringify(SV.d)); delete d.ui; return JSON.stringify(d); }), same = (a, b) => { const x = JSON.parse(a), y = JSON.parse(b), k = Object.keys(x).filter(k => JSON.stringify(x[k]) !== JSON.stringify(y[k])); return k.join(); };
      const pop = (T, t) => T.p.waitForFunction(t => { const h = document.querySelector('.pop h2'); return h && h.textContent.startsWith(t); }, t, { timeout: 8000 }).then(() => T.p.waitForTimeout(250)).catch(() => { T.fail(`the card «${t}» does not come`); }), none = async (T, w) => { await T.p.waitForTimeout(350); T.ok(await T.ev(() => !document.querySelector('.pop')), 'a card comes ' + w); };
      const start = async T => { await T.p.waitForSelector('#start'); await T.p.click('#start'); await T.p.waitForSelector('#app.homev'); }, press = (T, s) => T.p.click(s), at = (T, u) => T.p.waitForURL(x => x.href.split('#')[0] === u, { timeout: 8000 }).then(() => T.p.waitForSelector('#start')).catch(() => { T.fail('did not come to ' + u); }), opt = { bot: false, url: OLD }, again = T => T.p.reload().then(() => T.p.waitForSelector('#start'));
      const write = T => T.ev(() => { SV.d.nb.push({ d: SV.date(), k: 'free', t: 'Mum & <me>', x: 'I love mum & dad <3 "very" much', e: '✏️', f: 1 }); SV.addOwn('island'); SV.d.pk.slide = SV.day(); SV.save(true); });
      // the old address: the card, Later, then the move from the settings
      let T = await open('move', SIZE, opt); await seed(T, 9); await write(T); const g = await all(T); await T.load(); await start(T); await pop(T, 'We have a new home'); await T.shot('card'); await press(T, '[data-a=later]'); await T.load(); await start(T); await none(T, 'again on the same day after Later');
      await press(T, '.nav [data-v=me]'); await press(T, '[data-a=open][data-v=set]'); await T.shot('settings'); await press(T, '[data-a=newhome]'); await pop(T, 'We have a new home'); await press(T, '[data-a=move]'); await at(T, NEW); await pop(T, 'Welcome back, Agent Rocket'); await T.shot('welcome');
      T.ok(!same(g, await all(T)), 'the game came with changes in: ' + same(g, await all(T))); T.ok(await T.ev(() => location.hash === '' && !document.querySelector('.before')), 'the code stays in the address, or the start page still asks for the old game'); await press(T, '.pop .btn'); await start(T); await none(T, 'at the new address'); T.ok(await T.ev(() => /Agent Rocket/.test(document.querySelector('.me-chip').textContent) && document.querySelector('.top .pill b') !== null), 'the home page at the new address does not know him'); await again(T); T.ok(!same(g, await all(T)), 'after opening again the game is not the same'); await T.shot('start');
      // the old address knows that the game has moved
      await T.p.goto(OLD); await start(T); await pop(T, 'Your game has moved'); await T.shot('moved'); await press(T, '[data-a=close]'); await T.ev(() => { SV.coins(1000); SV.save(true); }); const g2 = await all(T); await T.p.goto(OLD); await start(T); await pop(T, 'Your game has moved'); await press(T, '[data-a=gonew]'); await at(T, NEW); await none(T, 'after Open it'); T.ok(!same(g, await all(T)), 'Open it changed the game');
      // two games: he keeps the one here, then takes the other
      for (const [i, w] of [[0, g], [1, g2]]) { await start(T); await press(T, '.nav [data-v=me]'); await press(T, '[data-a=open][data-v=set]'); await press(T, '[data-a=paste]'); await pop(T, 'Bring your game'); if (!i) await T.shot('bring'); await press(T, '[data-a=fetch]'); await at(T, NEW); await pop(T, 'Two games'); if (!i) await T.shot('two'); await T.p.mouse.click(4, 4); await press(T, `.two[data-i="${i}"]`); if (i) { await pop(T, 'Welcome back'); await press(T, '.pop .btn'); } else await none(T, 'after he kept the game here'); T.ok(!same(w, await all(T)), `of two games number ${i} was chosen, and these are not from it: ` + same(w, await all(T))); await again(T); T.ok(!same(w, await all(T)), 'the chosen game is not kept: ' + same(w, await all(T))); }
      const code = await T.ev(() => SV.pack());
      // two tabs of the same address: the one that slept does not wipe out what the other did
      const U = await open('move-tab', SIZE, { ...opt, url: NEW, c: T.c }); await start(U); await U.ev(() => { SV.coins(77); SV.save(true); }); const co = await U.ev(() => SV.d.co); await T.ev(() => { SV.coins(1); SV.save(true); }).catch(() => { }); await T.p.waitForSelector('#start'); T.ok(await T.ev(co => SV.d.co === co && JSON.parse(localStorage.getItem('rakan-typo-v1')).co === co, co), 'the tab that slept wiped out what the other tab did'); await U.p.close(); await T.c.close();
      // a new browser: nothing to bring, then a code by hand (a wrong one, a broken one, the right one)
      T = await open('move-new', SIZE, { ...opt, url: NEW }); await press(T, '.before'); await pop(T, 'Bring your game'); await T.shot('before'); await press(T, '[data-a=fetch]'); await at(T, NEW); await pop(T, 'Bring your game'); T.ok(await T.ev(() => /no game/.test(document.querySelector('.pop').textContent) && !document.querySelector('[data-a=fetch]')), 'it does not say that there is no old game'); await T.shot('nothing');
      await T.p.fill('.cpy', 'hello'); await press(T, '[data-a=usecode]'); await T.p.waitForSelector('.toast'); await T.p.fill('.cpy', 'TYPO1:abcd'); await press(T, '[data-a=usecode]'); await pop(T, 'Sorry'); T.ok(await T.ev(() => !SV.d.me.name && !Object.keys(SV.d.w).length), 'a broken code changed something'); await press(T, '.pop .btn'); await press(T, '.before'); await T.p.fill('.cpy', '  ' + code + '\n'); await press(T, '[data-a=usecode]'); await pop(T, 'Welcome back'); T.ok(!same(g2, await all(T)), 'the code by hand brought something else'); await press(T, '.pop .btn'); await start(T); await T.c.close();
      // a new browser with a game at the old address: one tap from the new start page; and going back in the browser loses nothing
      T = await open('move-tap', SIZE, opt); await seed(T, 3); const g3 = await all(T); await T.p.goto(NEW); await press(T, '.before'); await press(T, '[data-a=fetch]'); await at(T, NEW); await pop(T, 'Welcome back'); T.ok(!same(g3, await all(T)), 'one tap brought something else'); await T.p.goBack().catch(() => { }); await T.p.waitForSelector('#start'); await T.p.waitForTimeout(300); T.ok(!same(g3, await all(T)), 'going back lost the game'); await T.p.goto(OLD); await start(T); await pop(T, 'Your game has moved'); await T.c.close();
      // a code that somebody has poisoned: nothing in it runs, and what is only his own text stays as he wrote it
      T = await open('move-bad', SIZE, { ...opt, url: NEW }); const bad1 = await T.ev(code => { const x = '<img src=x onerror="window.HACK=1">', d = JSON.parse(decodeURIComponent(escape(atob(code.slice(6))))); d.me.name = d.me.e = d.co = x; d.nb.push({ d: x, k: x, t: x, x: x, e: x, f: x }, null, 7); d.er.push([d.er[0][0], x, x, x], null); d.log.push({ d: x, n: x, r: x, m: x, c: [], end: 1 }); d.w[x] = [0, x, x, x]; d.w.cake = null; d.s.sh = null; d.my.push(x, 5); d.ui.draft = x; d.bs = 'no'; d.set.pad = x; return 'TYPO1:' + btoa(unescape(encodeURIComponent(JSON.stringify(d)))); }, code);
      await T.p.goto('about:blank'); await T.p.goto(NEW + '#' + bad1); await T.p.waitForSelector('.pop'); await press(T, '.pop .btn'); await start(T); for (const v of ['me', 'words', 'parents', 'badges', 'school', 'park', 'set', 'write', 'games', 'city', 'home']) { await T.ev(v => { APP.view[v](); }, v).catch(e => T.fail(`the page ${v} fails after a poisoned code: ${e.message.split('\n')[0]}`)); await T.p.waitForTimeout(60); T.ok(await T.ev(() => !window.HACK && !document.querySelector('#app img')), 'a poisoned code runs on the page ' + v); } await T.ev(() => { WR.book(); UI.act.nbopen(1); }); T.ok(await T.ev(() => !window.HACK && !document.querySelector('img') && /<img src=x/.test(document.querySelector('.page-copy').textContent)), 'his own text is not shown as he wrote it'); await T.c.close();
      // from the icon on the Home Screen: that page has a memory of its own, so the game goes by copy and paste
      T = await open('move-icon', SIZE, { ...opt, icon: true }); await T.c.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: 'https://kprpwd2wgn-ops.github.io' }).catch(() => { }); await seed(T, 3); await T.load(); await start(T); await pop(T, 'We have a new home'); await T.shot('icon'); T.ok(await T.ev(() => !document.querySelector('[data-a=move]')), 'an app on the Home Screen offers the one-tap move'); await press(T, '[data-a=copycode]'); T.ok(await T.ev(async () => { const t = document.querySelector('.cpy') ? document.querySelector('.cpy').value : await navigator.clipboard.readText(); return t === SV.pack(); }), 'the code was not copied'); await T.p.goto(NEW); await press(T, '.before'); T.ok(await T.ev(() => !document.querySelector('[data-a=fetch]') && !!document.querySelector('.cpy')), 'an app on the Home Screen looks for the game in the wrong place'); await T.c.close();
      // everywhere else (the play link): no card, and only the code
      T = await open('move-else', SIZE, { bot: false }); await press(T, '.before'); T.ok(await T.ev(() => !document.querySelector('[data-a=fetch]')), 'the play link looks for an old address'); await T.ev(() => UI.close()); await seed(T, 2); await T.load(); await start(T); await none(T, 'outside the old address'); await T.c.close();
      if (asked.some(u => /TYPO1/.test(u))) bad.push('move: his game was sent to a server'); note.push(`move: ${asked.filter(u => !/voices/.test(u)).length} pages opened, the code has ${code.length} characters`);
    },
    /* a real keyboard joined to the iPad: he types the words, and Enter does all the rest */
    enter: async () => {
      const T = await open('enter', [1180, 820], { bot: false }); await seed(T, 6); await T.ev(() => { UI.fast = true; APP.push('home'); window.FIN = 0; WR.words({ words: [SV.W.friend, SV.W.cake, SV.W.rabbit].filter(Boolean), free: true }).then(r => { window.FIN = r; }); }); let miss = true, n = 0;
      for (let i = 0; i < 120 && !await T.ev(() => window.FIN); i++) { const w = await T.ev(() => UI.kbd && !UI.kbd.locked && UI.kbd.el.isConnected ? UI.want : ''); if (w) { const t = miss ? w.slice(0, -1) : w; miss = false; n++; for (let k = 0; k < 14; k++) await T.p.keyboard.press('Backspace'); await T.p.keyboard.type(t); } await T.p.keyboard.press('Enter'); await T.p.waitForTimeout(120); }
      const r = await T.ev(() => window.FIN); T.ok(r && r.n === 3 && r.ok === 2, 'with a real keyboard alone: ' + JSON.stringify(r)); note.push(`enter: ${n} words typed, ${JSON.stringify(r)}`); await T.close();
    },
    /* a lesson and dictated sentences written with a pencil, and with the keyboard of the device */
    pencil: async () => { const T = await open('pencil', [820, 1180]); await seed(T, 6); await T.ev(() => { SV.d.set.pad = 'pen'; BOT.rate = 0.7; }); await free(T, `EX.secret({s:'${await T.ev(() => SV.next().id)}',free:true})`, 'a lesson with a pencil', 60000); await free(T, 'WR.sent({free:true})', 'sentences with a pencil', 40000); await free(T, 'WR.own({free:true})', 'his sentence with a pencil', 40000); await T.shot('end'); await T.close(); },
    device: async () => {
      const T = await open('device'); await seed(T, 6); await T.ev(() => { SV.d.set.pad = 'dev'; BOT.rate = 0.7; }); await free(T, `EX.secret({s:'${await T.ev(() => SV.next().id)}',free:true})`, 'a lesson with the device keyboard', 60000); await free(T, 'WR.sent({free:true})', 'sentences with the device keyboard', 40000);
      // a wrong word: its wrong letters are shown above the line, and stay there while he repairs it
      await T.ev(() => { APP.push('home'); WR.words({ words: [SV.W.friend], free: true }); }); await T.p.waitForSelector('.wr:not(.off) .wr-dev'); await T.p.fill('.wr-dev', 'frend'); await T.p.click('[data-go]'); await T.p.waitForSelector('.hint'); T.ok(await T.ev(() => !!document.querySelector('.wr-was') && document.querySelector('.wr-was').textContent) === 'frend', 'the wrong letters are not shown with the device keyboard'); await T.shot('hint'); await T.p.fill('.wr-dev', 'frie'); T.ok(await T.ev(() => !!document.querySelector('.wr-was')), 'the wrong letters went away while he wrote'); await T.p.fill('.wr-dev', 'friend'); await T.p.keyboard.press('Enter'); await T.p.waitForSelector('.good'); await T.close();
    },
    /* the very first day: the story, a name, the agent test, the first secret, the game; then the page is opened again */
    first: async () => {
      const T = await open('first'); await T.ev(() => { BOT.rate = 0.7; }); await T.p.click('#start'); await T.shot('story');
      if (!await T.until(() => !!document.querySelector('.homev'), null, 'the story and the name', 20000)) return T.close(); await T.shot('home');
      T.ok(await T.ev(() => SV.d.me.name), 'no agent name'); await T.ev(() => { BOT.auto = true; });
      if (await T.until(() => { const s = SV.mission(); return s[0].ok && !!s[1].s; }, null, 'the agent test', 40000)) { await T.shot('after-test'); const r = await T.ev(() => ({ t: SV.d.t, fixed: SV.fixedSigns(), next: SV.next() && SV.next().id, st: SV.mission() })); T.ok(r.t && r.t.ans.length >= 6, 'the test kept no answers'); note.push(`first: test of ${r.t.ans.length} words → zone ${r.t.z + 1}, ${r.fixed} signs, first secret ${r.next}`); }
      // half way through the lesson the page is closed; the same step comes again
      await T.until(() => !!document.querySelector('.xray'), null, 'the first secret begins', 30000); await T.ev(() => SV.save(true)); const step = await T.ev(() => JSON.stringify(SV.step())); await T.p.reload(); await T.p.waitForFunction(() => window.VO && VO.idx); await T.p.evaluate(bot); await T.p.click('#start'); await T.until(() => !!document.querySelector('.homev'), null, 'home after a reload', 8000); T.ok(await T.ev(() => JSON.stringify(SV.step())) === step, 'another step after a reload'); await T.shot('again');
      await T.ev(() => { BOT.auto = true; BOT.rate = 0.9; }); await T.until(() => !!SV.today().end && !!document.querySelector('.homev'), null, 'the first mission', 110000, 12000); await T.shot('done'); T.ok(await T.ev(() => SV.missionDays()) === 1, 'the first day is not counted'); await T.close();
    },
    /* six days of missions in a row, one of them skipped */
    days: async () => {
      const T = await open('days'); await seed(T, 4, { boss: false }); await T.ev(() => { BOT.auto = true; BOT.rate = 0.88; }); const seen = [];
      for (const d of [0, 1, 2, 4, 5]) { await T.day(d); await T.ev(() => APP.home()); const st = await T.ev(() => SV.mission().map(x => x.k + (x.s || x.z || x.a || x.g ? ':' + (x.s || x.z || x.a || x.g) : ''))); seen.push(st.join(' ')); if (!await T.until(() => !!SV.today().end && !!document.querySelector('.homev'), null, 'day ' + d + ' ' + st.join(' '), 80000, 12000)) break; }
      const r = await T.ev(() => ({ days: SV.missionDays(), streak: SV.streak(), co: SV.d.co, nb: SV.d.nb.length })); note.push('days: ' + seen.join(' | ') + ` · streak ${r.streak}, ${r.co} coins`); T.ok(new Set(seen).size === seen.length, 'the same mission twice: ' + seen.join(' | ')); T.ok(r.streak === 2, 'the streak after a missed day is ' + r.streak); await T.close();
    },
    bosses: async () => { const T = await open('bosses'); await seed(T, 47); for (const z of await T.ev(() => SV.book.zones.map(z => z.id))) { const r = await free(T, `EX.boss({z:'${z}',free:true})`, 'boss ' + z, 40000); if (!r) await seed(T, 47); else T.ok(r.stars >= 1 && await T.ev(z => !!SV.d.b[z], z), 'boss ' + z + ' is not beaten'); } await T.close(); },
    /* every way of writing, and every story */
    write: async () => {
      const T = await open('write'); await seed(T, 20); const run = async (k, a) => { const r = await free(T, `WR.${k}(${a || '{free:true}'})`, k + (a || ''), 40000); T.ok(r && r.n, k + ' gave no result'); return r; };
      for (const k of ['words', 'sent', 'own', 'free', 'paper']) await run(k); await T.ev(() => { BOT.rate = 0.5; }); for (const k of ['words', 'sent', 'own', 'free', 'paper']) await run(k); await T.ev(() => { BOT.rate = 0.9; });
      for (const id of (await T.ev(() => SV.book.stories.map(s => s.id))).slice(0, 8)) await run('story', `{free:true,id:'${id}'}`);
      const nb = await T.ev(() => SV.d.nb.length); T.ok(nb >= 10, 'only ' + nb + ' texts in the notebook'); await T.ev(() => { APP.push('write'); WR.book(); }); await T.shot('notebook'); await T.p.click('.nb'); await T.shot('page'); await T.close();
    },
    /* the writing window: a right word, a wrong word, a text without and with mistakes, and what he left there is still there */
    window: async () => {
      const T = await open('window'); await seed(T, 12); const use = async (t, sel, what) => { await T.ev(t => { BOT.own = t; }, t); await T.p.click('[data-a=winhome]'); await T.until(new Function('return !!document.querySelector(' + JSON.stringify(sel) + ')'), null, what, 25000); };
      await use('friend', '[data-more]', 'a right word'); T.ok(await T.ev(() => !!document.querySelector('.xray .teams')), 'the right word is not shown'); await T.shot('right'); await T.ev(() => APP.home());
      for (const w of ['freind', 'becaus', 'skool']) { await use(w, '[data-more]', 'a wrong word ' + w); const got = await T.ev(() => document.querySelector('.xray .aw').textContent); T.ok(!!got && got !== w, w + ' stayed ' + got); await T.ev(() => APP.home()); } await T.shot('wrong');
      await use('My cat is black. She sleeps on my bed.', '.page-copy', 'a clean text'); T.ok(!await T.ev(() => !!document.querySelector('.notes')), 'a clean text was corrected'); await T.ev(() => APP.home());
      for (let i = 0; i < 5; i++) { await use(['i went to the scool with my freind. we playd football and it was verry fun', 'Yesterday I went to the beech.\nthe water was cold but i was happy', 'my brother has a new bike it is red and fast', 'Do you like apples', 'he dont like rain becose it is wet. I like it!'][i], '.page-copy', 'a text with mistakes'); if (i < 2) await T.shot('text' + i); await T.ev(() => APP.home()); }
      await T.p.click('[data-a=winhome]'); await T.p.keyboard.type('Half a senten'); await T.p.click('[data-a=quit]'); await T.p.waitForSelector('.homev'); await T.p.click('[data-a=winhome]'); T.ok(await T.ev(() => UI.kbd.text) === 'Half a senten', 'the text he left is gone: ' + await T.ev(() => UI.kbd.text));
      // the keyboard of the device, and a pencil
      await T.p.click('[data-way=dev]'); T.ok(await T.ev(() => document.activeElement.className) === 'wr-dev', 'the device keyboard has no focus'); await T.p.fill('.wr-dev', 'I can write here.'); await T.p.click('[data-go]'); await T.until(() => !!document.querySelector('.page-copy'), null, 'the device keyboard', 9000); await T.ev(() => { SV.d.set.pad = 'pen'; APP.home(); }); await T.p.click('[data-a=winhome]'); T.ok(await T.ev(() => !!document.querySelector('.pad canvas')), 'no pad for the pencil'); await T.shot('pen');
      const b = await T.p.locator('.pad canvas').boundingBox(), h = b.height, draw = async pts => { await T.p.mouse.move(b.x + pts[0][0], b.y + pts[0][1] * h); await T.p.mouse.down(); for (const q of pts.slice(1)) await T.p.mouse.move(b.x + q[0], b.y + q[1] * h, { steps: 3 }); await T.p.mouse.up(); };
      await draw([[52, 0.2], [52, 0.66]]); await T.p.waitForTimeout(600); const l = await T.ev(() => UI.kbd.text); T.ok(/^[lI1]$/.test(l), 'a drawn l was read as «' + l + '»'); await T.ev(() => { SV.d.set.pad = 'keys'; }); await T.close();
    },
    /* every page at one size, scrolled to its end */
    pages: async (size = SIZE, name = 'pages') => {
      const T = await open(name, size); await T.p.waitForTimeout(150); await T.ev(() => BOT.look()); await T.shot('start');
      for (const n of [0, 16, 48]) {
        await T.ev(() => { SV.wipe(); SV.d.me = { name: 'Falcon', e: '🦅' }; }); if (n) await seed(T, n); await T.ev(() => APP.home()); if (n === 16) await T.ev(() => { Object.keys(ART.ITEMS).slice(0, 7).forEach((k, i) => { SV.d.pk[k] = 1; }); SV.d.nb.push({ d: SV.date(), k: 'window', t: '', x: 'My cat is black.', e: '⌨️', f: 0 }); ['elephant', 'zebra'].forEach(w => SV.addOwn(w)); SV.d.bs.bee = 12; SV.d.bs.race = 9; });
        for (const v of ['home', 'city', 'write', 'games', 'me', 'words', 'park', 'badges', 'school', 'parents', 'set', 'book']) {
          await T.ev(v => { APP.push('home'); if (v === 'book') WR.book(); else APP.view[v](); }, v); await T.p.waitForTimeout(60); await T.ev(() => BOT.look()); if (n === 16) await T.shot(v);
          const cut = await T.ev(() => { const m = document.querySelector('main'); if (!m) return 'no page'; m.scrollTop = 1e6; const l = m.lastElementChild; if (!l) return 'empty'; const a = l.getBoundingClientRect(), nav = document.querySelector('.nav'), y = nav ? nav.getBoundingClientRect().top : innerHeight; BOT.look(); return a.bottom > y + 2 ? `the end of the page is ${Math.round(a.bottom - y)} px below the edge` : ''; }); T.ok(!cut, `${v}: ${cut}`); if (n === 16 && SHOTS && await T.ev(() => document.querySelector('main').scrollTop > 60)) await T.shot(v + '-end');
        }
        if (n) { await T.ev(() => APP.view.city()); await T.p.click('.zs.ok'); await T.ev(() => BOT.look()); if (n === 16) await T.shot('shop'); await T.p.click('.wchip'); await T.p.waitForTimeout(40); await T.ev(() => BOT.look()); if (n === 16) await T.shot('word'); await T.ev(() => UI.close()); }
      }
      await T.close();
    },
    /* a lesson, a boss, a sentence and a text at one size */
    size: async (size, name) => { const T = await open(name, size); await seed(T, 14); await T.ev(() => { BOT.rate = 0.75; BOT.own = BOT.long; }); for (const [c, w] of [["EX.secret({s:'tch-dge',free:true})", 'a lesson'], ["EX.boss({z:'harbor',free:true})", 'a boss'], ['WR.sent({free:true,n:3})', 'sentences'], ['WR.story({free:true})', 'a story'], ['WR.own({free:true,n:1})', 'his sentence'], ['WR.free({free:true})', 'free writing'], ['WR.paper({free:true,n:3})', 'on paper'], ["GM.play('spy',{free:true})", 'spy'], ["GM.play('bee',{free:true})", 'show'], ["GM.play('code',{free:true})", 'code'], ["GM.play('detective',{free:true})", 'detective'], ["GM.play('cross',{free:true})", 'cross']]) { if (!await free(T, c, w, 60000)) await seed(T, 14); }
      const e = await T.ev(async () => { BOT.on = false; UI.fast = true; SV.d.bs.invasion = 30; const l = Object.values(SV.W).sort((a, b) => b.w.length - a.w.length).slice(0, 6); GM.end(EX.frame({ free: true, cls: 'gm' }), { k: 'invasion', score: 12, miss: l, stars: 2 }); await new Promise(r => setTimeout(r, 120)); const s = document.querySelector('.st-in'); return s.scrollHeight - s.clientHeight; }).catch(x => x.message); T.ok(e === 0, `the end card of a game with six long words is cut: ${e} px`);
      await T.close(); },
    /* every pack loads and every clip can be played */
    voices: async () => {
      const T = await open('voices', SIZE, { bot: false }); await T.p.click('#start'); const r = await T.ev(async () => {
        const out = [], ctx = new OfflineAudioContext(1, 24000, 24000), by = {}; for (const k in VO.idx.c) (by[VO.idx.c[k][0]] = by[VO.idx.c[k][0]] || []).push(k); let n = 0, sec = 0;
        await Promise.all(Object.keys(by).map(async name => { const ab = await VO.pack(name); if (!ab) { out.push('pack ' + name + ' is missing'); return; } for (const k of by[name]) { const e = VO.idx.c[k]; try { const b = await ctx.decodeAudioData(ab.slice(e[1], e[1] + e[2])); let m = 0; const d = b.getChannelData(0); for (let i = 0; i < d.length; i += 7) m = Math.max(m, Math.abs(d[i])); n++; sec += b.duration; if (b.duration < 0.12 || m < 0.05) out.push(`${name} ${k}: ${b.duration.toFixed(2)} s, loudest ${m.toFixed(3)}`); } catch (x) { out.push(name + ' ' + k + ' cannot be decoded'); } } }));
        const need = []; SV.LIST.forEach(s => { s.words.forEach(w => { need.push(w.w); if (w.s) need.push(w.s); }); s.talk.forEach(t => need.push(t.t)); }); Object.values(SV.book.ui).forEach(u => need.push(u.t)); SV.book.stories.forEach(s => need.push(...s.s)); SV.book.prompts.forEach(p => need.push(p.t)); const no = need.filter(t => !VO.has(t)); return { out, n, sec, packs: Object.keys(by).length, no };
      }); r.out.forEach(x => T.fail(x)); r.no.forEach(x => T.fail('no clip for «' + x + '»')); note.push(`voices: ${r.n} clips in ${r.packs} packs, ${Math.round(r.sec / 60)} minutes of talk`); await T.close();
    },
  };
  // the 48 lessons and the games, shared between pages that run side by side
  for (let q = 0; q < 4; q++) PARTS['lessons' + (q + 1)] = async () => {
    const T = await open('lessons' + (q + 1), q === 3 ? [360, 640] : SIZE); await seed(T, 47); const ids = (await T.ev(() => SV.LIST.map(s => s.id))).filter((_, i) => i % 4 === q); await T.ev(q => { BOT.rate = [0.92, 0.8, 0.7, 0.85][q]; }, q); let won = 0;
    for (const id of ids) { await T.ev(id => { delete SV.d.s[id]; }, id); const r = await free(T, `EX.secret({s:'${id}',free:true${ids.indexOf(id) % 5 === 4 ? ',know:true' : ''}})`, 'lesson ' + id, 45000); if (!r) { await seed(T, 47); continue; } if (r.won) won++; T.ok(!r.won || await T.ev(id => SV.caught(id), id), id + ' is won but not caught'); } note.push(`lessons${q + 1}: ${won} of ${ids.length} Typos caught`); await T.close();
  };
  [['invasion', 'race'], ['snake', 'cross'], ['code', 'detective'], ['spy', 'bee']].forEach((ks, q) => { PARTS['games' + (q + 1)] = async () => { const T = await open('games' + (q + 1)); await seed(T, 15); for (const k of ks) for (const lazy of [false, true, false]) { await T.ev(z => { BOT.lazy = z; BOT.rate = z ? 0.3 : 0.9; }, lazy); const r = await free(T, `GM.play('${k}',{free:true})`, k + (lazy ? ' (badly)' : ''), 60000, 15000); if (!r) { await seed(T, 15); continue; } note.push(`${k}${lazy ? ' badly' : ''}: ${r.score} points, ${r.stars} stars`); T.ok(r.stars >= 1 && r.stars <= 3, k + ' gave ' + r.stars + ' stars'); } await T.close(); }; });
  PARTS.small = () => PARTS.pages([360, 640], 'small'); PARTS.tablet = async () => { await PARTS.pages([820, 1180], 'tablet'); }; PARTS.wide = () => PARTS.pages([1180, 820], 'wide'); PARTS.low = () => PARTS.pages([780, 360], 'low');
  const size = PARTS.size; delete PARTS.size; for (const [k, a] of [['s360', [360, 640]], ['s820', [820, 1180]], ['s1180', [1180, 820]], ['s1133', [1133, 622]], ['s780', [780, 360]]]) PARTS[k] = () => size(a, k);
  for (const k of only) if (/^\d+x\d+$/.test(k)) PARTS[k] = () => size(k.split('x').map(Number), k);
  const list = only.length ? only : Object.keys(PARTS), t0 = Date.now(), times = []; let at = 0;
  await Promise.all(Array.from({ length: Math.min(4, list.length) }, async () => { while (at < list.length) { const k = list[at++], t = Date.now(); if (!PARTS[k]) { bad.push('no part called ' + k); continue; } try { await PARTS[k](); } catch (e) { bad.push(`${k}: ${e.message.split('\n')[0]}`); } times.push(`${k} ${Math.round((Date.now() - t) / 1000)} s`); } }));
  await browser.close(); srv.close(); note.forEach(x => console.log('  ' + x)); console.log(times.join(', ')); const u = [...new Set(bad)]; if (u.length) { console.log(`PROBLEMS (${u.length}):\n` + u.map(x => '  ' + x).join('\n')); process.exit(1); } console.log(`OK: ${list.length} parts, ${Math.round((Date.now() - t0) / 1000)} s`);
})();
