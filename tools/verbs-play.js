// يجرّب «فعلول يحوّل الأفعال» كله في متصفح: كل درس، وكل لعبة، وآلة التحويل بكل أفعال البنك، والاختبار، والدفتر، وأيامًا من «رحلة اليوم».
// يجيب صوابًا ويخطئ أحيانًا، ويفحص في كل خطوة: لا خطأ في الصفحة، ولا كلام مقطوع أو خارج الشاشة، ولا زر أصغر من الإصبع أو تحت شيء يغطيه.
// الاستعمال: node tools/verbs-play.js [الأجزاء: lessons games mach fit long days exam book screens home touch light voice] [--shots مجلد] [--only كلمة]
//   بلا أجزاء: كلها، معًا. الوقت نحو دقيقة ونصف. اسم جزء وحده للتجربة السريعة بعد تغيير صغير.
//   light يمرّ على كل سطر شرح لا تسجيل له: هل يمشي الضوء على كلماته كلها، وهل تُسمع أمثلته، وهل يقف حين يضغط الطفل «التالي».
//   voice يجرّب الصوت بمقاطع وهمية لكل سطر في verbs-lines.json، ويقول أيّ سطر يُقال في البرنامج وليس في القائمة.
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), A = process.argv.slice(2), opt = k => { const i = A.indexOf('--' + k); return i < 0 ? '' : A.splice(i, 2)[1]; };
const SHOTS = opt('shots'), ONLY = opt('only'), ALL = ['lessons', 'games', 'mach', 'fit', 'long', 'days', 'exam', 'book', 'screens', 'home', 'touch', 'light', 'voice'], PARTS = A.length ? A : ALL;
const PHONE = [390, 740], SMALL = [360, 640], WIDE = [1080, 704], TALL = [820, 1106], LOW = [844, 390];
const bad = [], note = (w, m) => { const s = `${w}: ${m}`; if (!bad.includes(s)) { bad.push(s); if (bad.length < 60) console.log('✗ ' + s); } }; let done = 0, base;
const TYPE = { html: 'text/html; charset=utf-8', json: 'application/json', mp3: 'audio/mpeg', png: 'image/png' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });

/* ---------- ما يعمل داخل الصفحة ---------- */
const inside = () => {
  const w = ms => new Promise(r => setTimeout(r, ms)), B = window.PLAYER = { out: [], where: '', w, slip: 0, n: 0, said: {}, acts: 0 };
  B.same = t => glue(cut(t)); B.bad = m => { const s = B.where + ': ' + m; if (!B.out.includes(s)) B.out.push(s); };
  const say0 = VO.say.bind(VO); VO.say = (t, o) => { if (t) B.said[t] = 1; return say0(t, o); };
  const shown = n => { const r = n.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return null; for (let p = n; p && p !== document.documentElement; p = p.parentElement) { const s = getComputedStyle(p); if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity < .05) return null; } return r; };
  /* هل الظاهر على الشاشة سليم؟ */
  B.look = (box = document.body) => { const t0 = performance.now(); look1(box); B.lookMs = (B.lookMs || 0) + performance.now() - t0; B.looks = (B.looks || 0) + 1; };
  const look1 = box => {
    const W = innerWidth, name = n => (n.getAttribute('aria-label') || n.textContent || n.className || n.tagName).trim().replace(/\s+/g, ' ').slice(0, 34), side = '.nums,.kfs,.fst,.rail,.toast';
    for (const n of box.querySelectorAll('button, input, select')) {
      if (n.closest('.toast') || n.matches('.sw1 input, .bug')) continue; const r = shown(n); if (!r) continue; const flip = n.matches('.mc');
      if (!flip && (r.height < 43.5 || r.width < 43.5)) B.bad(`زر صغير ${Math.round(r.width)}×${Math.round(r.height)}: ${name(n)}`);
      if ((r.left < -1 || r.right > W + 1) && !n.closest(side)) B.bad('زر خارج الشاشة: ' + name(n));
      if (n.tagName === 'BUTTON' && !flip && n.scrollWidth > n.clientWidth + 5) B.bad(`كلام أوسع من زره (${n.scrollWidth} في ${n.clientWidth}): ${name(n)}`);
    }
    for (const n of box.querySelectorAll('.rcard,.tf,.lc,.chip,.bk,.fw,.sen,.box,.mfr,.wag i,.qbig,.top h1,td,th,.tile,.cert,.rv,.bub,.vrow,.stps b,.cl b,.who div')) { const r = shown(n); if (!r || n.closest(side)) continue; if (n.scrollWidth > n.clientWidth + 3 && getComputedStyle(n).display !== 'inline') B.bad(`كلام يخرج من مكانه (${n.scrollWidth} في ${n.clientWidth}): .${n.className} ${name(n)}`); if (r.right > W + 1 || r.left < -1) B.bad('خارج الشاشة: .' + n.className + ' ' + name(n)); }
    const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT); let t;
    while ((t = walk.nextNode())) { const s = t.data.trim(), n = t.parentElement; if (!s || !n || n.closest('svg,script,style,option,textarea')) continue; if (/undefined|null|NaN|\[object|\$\{/.test(s)) B.bad('نص غريب: ' + s.slice(0, 50)); const f = parseFloat(getComputedStyle(n).fontSize); if (f < 13 && shown(n)) B.bad(`خط صغير ${f}px: ${s.slice(0, 30)}`); }
    if (document.documentElement.scrollWidth > W + 1) B.bad(`الصفحة أعرض من الشاشة (${document.documentElement.scrollWidth})`);
  };
  /* لمسة على زر: هل يصل إليه الإصبع، أم يغطيه شيء؟ */
  B.tap = e => {
    if (!e) return false; let r = e.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth) { e.scrollIntoView({ block: 'center', inline: 'center' }); r = e.getBoundingClientRect(); }
    const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (!h || !(e.contains(h) || h.contains(e))) { if (!(h && h.closest('.toast')) && !e.matches('.bug')) B.bad(`زر يغطيه شيء: ${(e.getAttribute('aria-label') || e.textContent).trim().slice(0, 30)} تحت ${h ? h.className.baseVal || h.className || h.tagName : 'لا شيء'}`); }
    B.acts++; e.click(); return true;
  };
  B.at = (svg, x, y) => { const h = document.elementFromPoint(x, y); if (!h || !svg.contains(h)) B.bad(`الكلمة يغطيها شيء: ${h ? h.className.baseVal || h.className || h.tagName : 'خارج الشاشة'}`); B.acts++; svg.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: x, clientY: y })); };
  let seed = 7; const err = () => !!B.slip && (seed = (seed * 16807) % 2147483647) / 2147483647 < 1 / B.slip;
  /* آلة التحويل: ضغطة واحدة */
  B.run = R => {
    if (!R || R.busy || R.ctl.style.pointerEvents) return false; const c = R.ctl, g = $('[data-k=go]', c) || $('[data-k=next]', c) || $('[data-n]', c); if (g) return B.tap(g); const a = R.want; if (!a) return false; const ok = !err();
    if (a.k === 'del') { const W = R.stage.word, ids = [...W.N.keys()], id = ok ? a.id : ids.find(x => x !== a.id), p = W.spot(id), r = R.stage.svg.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) { R.stage.svg.scrollIntoView({ block: 'center' }); } const q = R.stage.svg.getBoundingClientRect(); B.at(R.stage.svg, q.left + p.x * q.width / R.stage.w, q.top + p.y * q.height / R.stage.h); return true; }
    const O = $$('.op1', c), s = R.S[R.i], k = O.findIndex((b, j) => (R.optOk(s, j) === ok) && !b.disabled); return B.tap(O[k < 0 ? O.findIndex((_, j) => R.optOk(s, j)) : k]);
  };
  /* خطوة واحدة في الدرس */
  B.step = () => {
    const v = $('.veil'); if (v) return B.tap($('[data-y]', v) || $('[data-x]', v)); if (!PL) return false; const x = PL.items[PL.i]; if (!x) return false;
    if (x[0] === 'say') return performance.now() - PL.t < 380 * SPEED ? false : B.tap($('.say [data-n]')); if (x[0] === 'run') return B.run(PL.run);
    if (x[0] === 'q') { const n = $('.qz [data-n]'); if (n) return B.tap(n); const L = $$('.qz .qb'); if (!L.length || L[0].disabled) return false; const g = PL.q.o.findIndex(o => o.ok); if (g < 0) B.bad('سؤال بلا جواب صحيح'); if (PL.q.o.filter(o => o.ok).length !== 1) B.bad('سؤال له جوابان'); if (new Set(PL.q.o.map(o => o.h)).size !== PL.q.o.length) B.bad('اختياران متشابهان: ' + PL.q.o.map(o => o.h.replace(/<[^>]+>/g, '')).join(' ')); return B.tap(L[err() ? (g + 1) % L.length : g]); }
    if (x[0] === 'sort') { const L = $$('.bk'), g = PL.sort.cheat(); if (B.sorted === $('.fw') && !B.wrongSort) return false; if (err() && !B.wrongSort) { B.wrongSort = 1; return B.tap(L[(g + 1) % L.length]); } B.wrongSort = 0; B.sorted = $('.fw'); return B.tap(L[g]); } return false;
  };
  const sig = () => PL ? PL.i + '|' + ((PL.run && PL.run.n.isConnected && PL.run.i + PL.run.card.className) || '') + '|' + !!$('.qz [data-n]') : 'x';
  /* يلعب حتى ينتهي الدرس */
  B.play = async (max = 9000) => { let t0 = performance.now(), s0 = ''; while (PL) { const s = sig(); if (s !== s0) { s0 = s; t0 = performance.now(); B.look(); const c = $('.rcard'); if (c && !c.textContent.trim()) B.bad('بطاقة فارغة'); if ($('.qz.bad') && !$('.qz .rw')) B.bad('خطأ بلا سبب: ' + ($('.qz .no') || {}).textContent); } else if (performance.now() - t0 > max) { B.bad('توقف في ' + JSON.stringify((PL.items[PL.i] || []).slice(0, 3))); return false; } if (!B.step()) await w(3); else await w(1); } await w(5); return true; };
  B.end = () => { const f = $('.fin'); if (!f) { B.bad('لا شاشة نهاية'); return -1; } B.look(f); return $$('.big3 .on').length; };
  /* لعبة كاملة */
  const TX = {}; BANK.forEach(v => ['p', 'm', 'a'].forEach(t => { TX[v[t]] = t; }));
  B.game = async (id, max = 90000) => {
    let t0 = performance.now(), last = t0, n = 0; while (!GM || !GM.hint) await w(5); B.look(); B.tap(GM.hint()); await w(40); B.look(); const T0 = performance.now();
    while (GM && !GM.over) {
      const G = GM, h = G.hint(); if (performance.now() - last > 9000) { B.bad('اللعبة توقفت'); return -1; } if (performance.now() - T0 > max) { B.bad('اللعبة لا تنتهي'); return -1; } if (!h) { await w(4); continue; } last = performance.now(); const slip = err();
      if (h.x !== undefined && !h.click) { const s = $('.fxs svg'), S = ALIVE[ALIVE.length - 1]; if (slip) { const ids = [...S.word.N.keys()], r = s.getBoundingClientRect(), o = ids.map(i => r.left + S.word.spot(i).x).filter(x => Math.abs(x - h.x) > 25)[0]; if (o) { B.at(s, o, h.y); await w(20); continue; } } B.at(s, h.x, h.y); }
      else if (!slip || h.matches('.fon')) B.tap(h); else {
        const all = { cmd: '.qb', race: '.qb', tel: '.qb', train: '.wag', mem: '.mc:not(.up)', fly: '.bug' }[id], X = $$(all, G.area).filter(x => x !== h && !x.disabled && !x.contains(h)); let x = X[0]; if (id === 'mem') x = X[Math.random() * X.length | 0]; if (id === 'fly') { const t = TX[$('.nsk', h).textContent]; x = X.find(b => TX[$('.nsk', b).textContent] !== t && !b.classList.contains('gone') && !b.classList.contains('cau')); if (x) { x.click(); await w(10); continue; } x = h; } if (x) B.tap(x); else B.tap(h);
      }
      if (++n % 4 === 0) B.look(); await w(id === 'train' ? 30 : 8);
    }
    await w(30); return B.end();
  };
  B.fresh = o => { ST = FRESH(); Object.assign(ST, o); SV.save(); };
  /* الأصوات وصلت: لعبة السمع وأسئلته لا تظهر قبلها */
  B.ears = async () => { for (let i = 0; i < 200 && !VO.idx; i++) await w(20); if (!canHear()) B.bad('لا جمل مسجّلة تُسمع'); };
  /* تلوّن الخلفية وراء النص، ونسبة الوضوح */
  B.contrast = () => {
    const P = c => { const m = /rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:[,/ ]+([\d.]+))?/.exec(c); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; }, lum = c => { const f = c.slice(0, 3).map(x => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let t; while ((t = walk.nextNode())) { const s = t.data.trim(), n = t.parentElement; if (!s || !n || n.closest('svg,script,style,.toast,:disabled')) continue; if (!shown(n)) continue; const cs = getComputedStyle(n), c = P(cs.color); let bg = null, op = 1; for (let p = n; p; p = p.parentElement) { const x = getComputedStyle(p); if (!bg) { const b = P(x.backgroundColor); if (b && b[3] > .9) bg = b; } op *= +x.opacity; } if (!bg || !c || op < .9) continue; const a = lum(c), b = lum(bg), r = (Math.max(a, b) + .05) / (Math.min(a, b) + .05), f = parseFloat(cs.fontSize), big = f >= 24 || (f >= 18.6 && +cs.fontWeight >= 700); if (r < (big ? 3 : 4.5)) B.bad(`وضوح ضعيف ${r.toFixed(1)}: ${s.slice(0, 24)} (.${n.className || n.parentElement.className})`); }
  };
};

/* الحركات لا تنتظر الشاشة: كل إطار يأتي فورًا، وكل مقطع صوت قصير جدًّا، فتقصر التجربة ولا يتغير ما يُفحص (والمقاطع نفسها تُفكّ كلها في voice) */
const quick = () => { VO.clip = () => Promise.resolve(VO.ctx ? VO.ctx.createBuffer(1, 64, 8000) : null); window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 3); window.cancelAnimationFrame = i => clearTimeout(i); const s = document.createElement('style'); s.textContent = '*,*::before,*::after{animation-duration:1ms!important;animation-delay:0s!important;transition:none!important}html.fast{opacity:0}'; document.head.append(s); document.documentElement.classList.add('fast'); }; /* ولا تُرسم الشاشة إلا للصورة */

/* ---------- المتصفح ---------- */
let browser; const VOICE = {};
const open = async (size, o = {}) => {
  const c = await browser.newContext({ viewport: { width: size[0], height: size[1] }, hasTouch: true, isMobile: size[0] < 700, colorScheme: o.dark ? 'dark' : 'light' }), p = await c.newPage(); p.where = size.join('x'); p.setDefaultTimeout(150000);
  p.on('pageerror', e => note(p.where, 'خطأ في الصفحة: ' + e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) note(p.where, 'console: ' + m.text().slice(0, 200)); }); p.on('request', r => { if (!r.url().startsWith(base) && !/^(data|blob):/.test(r.url())) note(p.where, 'طلب من خارج البرنامج: ' + r.url()); });
  if (o.route) await o.route(p); await p.goto(base + '/verbs.html' + (o.hash ? '#' + o.hash : '')); await p.evaluate(inside); if (!o.slow) await p.evaluate(quick); await p.evaluate(s => { SPEED = s; }, o.speed || .012); return p;
};
const take = async p => { const L = await p.evaluate(() => PLAYER.out.splice(0)); L.forEach(m => note(p.where, m)); const n = await p.evaluate(() => { const k = PLAYER.acts; PLAYER.acts = 0; return k; }); done += n; };
const shut = async p => { await take(p); await p.context().close(); };
const shot = async (p, n) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.evaluate(() => document.documentElement.classList.remove('fast')); await p.screenshot({ path: path.join(SHOTS, n + '.png') }); await p.evaluate(() => document.documentElement.classList.add('fast')); } };
const LES_N = 32;

const RUN = {
  /* كل درس مرتين: مرة بلا خطأ (٣ نجوم)، ومرة يخطئ في كل رابع جواب */
  async lessons() {
    const S = [[PHONE, 0], [SMALL, 0], [WIDE, 0], [TALL, 0], [PHONE, 4], [LOW, 4], [WIDE, 3], [SMALL, 4]];
    await Promise.all(S.map(async ([size, slip], k) => {
      const p = await open(size); const r = await p.evaluate(async ([k, slip, only]) => {
        const out = []; for (let i = k % 4; i < LES.length; i += 4) { const l = LES[i]; if (only && !l.id.includes(only)) continue; PLAYER.fresh(); PLAYER.where = `درس ${l.id}${slip ? ' مع أخطاء' : ''}`; PLAYER.slip = slip; go('lesson', l.id); if (!(await PLAYER.play())) continue; const n = PLAYER.end(); if (!slip && n !== 3) PLAYER.bad(`نجومه ${n} بلا خطأ`); if (slip && n < 1) PLAYER.bad('بلا نجوم'); if (!ST.L[l.id] || ST.L[l.id].st !== n) PLAYER.bad('لم يُحفظ'); out.push(l.id); } return out;
      }, [k, slip, ONLY]); await shut(p); return r;
    }));
  },
  async games() {
    await Promise.all([['cmd', PHONE], ['cmd', WIDE], ['tel', PHONE], ['tel', WIDE], ['tel', LOW], ['tel', SMALL], ['fly', PHONE], ['fly', WIDE], ['train', PHONE], ['train', TALL], ['fix', SMALL], ['fix', WIDE], ['mem', PHONE], ['mem', WIDE], ['race', PHONE], ['race', TALL]].filter(x => !ONLY || x[0] === ONLY).map(async ([id, size], k) => {
      const p = await open(size, { speed: id === 'fly' ? .03 : .012 }); for (const slip of k % 2 ? [3] : [0]) {
        p.where = `${size.join('x')}`; const n = await p.evaluate(async ([id, slip]) => { PLAYER.where = `لعبة ${id}${slip ? ' مع أخطاء' : ''}`; await PLAYER.ears(); PLAYER.fresh({ L: { pm1: { st: 3, n: 1, d: day() }, pm3: { st: 3, n: 1, d: day() }, ma1: { st: 3, n: 1, d: day() }, ajw: { st: 3, n: 1, d: day() } } }); PLAYER.slip = slip; go('game', id); const s = await PLAYER.game(id); if (s >= 0 && (ST.G[id] || {}).st !== s) PLAYER.bad('لم تُحفظ النجوم'); return s; }, [id, slip]);
        if (!slip && n !== 3) note(p.where, `لعبة ${id}: نجومها ${n} بلا خطأ`); await shot(p, `game-${id}-${size[0]}-end`);
      } await shut(p);
    }));
    if (ONLY) return;
    /* السحب بالإصبع في القطار، والخروج من منتصف اللعبة */
    const p = await open(PHONE, { speed: .2, slow: 1 }); p.where = 'سحب الحقيبة'; await p.evaluate(async () => { PLAYER.where = 'القطار'; go('game', 'train'); GM.hint().click(); await PLAYER.w(200); });
    for (let i = 0; i < 4; i++) { const q = await p.evaluate(() => { const b = document.querySelector('.tcur .box').getBoundingClientRect(), w = GM.hint().getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2, w.left + w.width / 2, w.top + w.height / 2]; }); await p.mouse.move(q[0], q[1]); await p.mouse.down(); await p.mouse.move((q[0] + q[2]) / 2, (q[1] + q[3]) / 2, { steps: 4 }); await p.mouse.move(q[2], q[3], { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(260); }
    const n = await p.evaluate(() => [GM.ok, GM.no]); if (n[0] !== 4 || n[1]) note('السحب', `وصل ${n[0]} من ٤، وأخطاء ${n[1]}`);
    const left = await p.evaluate(async () => { document.querySelector('[data-a=gquit]').click(); await PLAYER.w(30); const v = document.querySelector('.veil'); if (!v) return 'لم يسأل قبل الخروج'; v.querySelector('[data-y]').click(); await PLAYER.w(60); return GM ? 'بقيت اللعبة تعمل بعد الخروج' : ''; }); if (left) note('الخروج', left); await shut(p);
  },
  /* كل فعل في البنك في آلة التحويل: «حوّل أنت» في الاتجاهات الأربعة القصيرة، و«شاهد» في القفزتين */
  async mach() {
    await Promise.all([PHONE, WIDE, SMALL, TALL].map(async (size, k) => {
      const p = await open(size, { speed: .002 }); await p.evaluate(async ([k, only]) => {
        const D = ['pm', 'ma', 'mp', 'am']; PLAYER.fresh(); for (let i = 0; i < BANK.length; i++) { const v = BANK[i]; if (only && v.p !== only) continue; const watch = i % 4 === k, d = watch ? (i % 8 < 4 ? 'pa' : 'ap') : D[(i + k) % 4];
          PLAYER.where = `آلة ${v.p} ${d}`; MACH.mode = watch ? 'watch' : 'do'; PLAYER.slip = i % 5 ? 0 : 3; go('mach', v.p + '|' + d); const R = MACH.run; let t0 = performance.now(), s0 = -1;
          while (!R.n.classList.contains('end') && performance.now() - t0 < 6000) { if (R.i !== s0) { s0 = R.i; if (i % 6 === 0) PLAYER.look(); const c = R.card.textContent.trim(); if (!c) PLAYER.bad('بطاقة فارغة'); const w = glue(R.stage.word.L), want = glue(typeof R.st[R.i] === 'string' ? cut(R.st[R.i]) : R.st[R.i]); if (!R.busy && w !== want) PLAYER.bad(`الكلمة ${w} بدل ${want}`); } if (!PLAYER.run(R)) await PLAYER.w(1); }
          if (!R.n.classList.contains('end')) { PLAYER.bad('لم يكتمل'); continue; } const w = glue(R.stage.word.L); if (w !== PLAYER.same(v[d[1]])) PLAYER.bad(`انتهى إلى ${w} بدل ${v[d[1]]}`); if (i % 6 === 0) PLAYER.look();
        }
      }, [k, ONLY]); await shut(p);
    }));
  },
  /* هل كل كلمة وكل خطوة داخل المسرح، ولا تغطي فعلول؟ */
  async fit() {
    await Promise.all([[356, 300], [356, 168], [326, 232], [620, 560], [784, 640]].map(async ([W, H]) => {
      const p = await open([1100, 760]); p.where = `مسرح ${W}×${H}`; await p.evaluate(([W, H]) => {
        document.body.insertAdjacentHTML('beforeend', `<div id="t" class="stg" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;min-height:0"></div>`); const S = new Stage(document.getElementById('t'), {}), w = S.w, h = S.h; let cut1 = 0, ex = '', lo = 0, hi = 0;
        const chk = (L, n) => { S.word.draw(L); const b = S.word.g.getBBox(), q = S.word.pos, x0 = q.x + b.x * q.k, x1 = x0 + b.width * q.k, hit = [...S.word.g.querySelectorAll('.bd,.hr path')], y0 = Math.min(...hit.map(e => { const m = e.getCTM(), z = e.getBBox(); return m.d * z.y + m.f; })) , y1 = Math.max(...hit.map(e => { const m = e.getCTM(), z = e.getBBox(); return m.d * (z.y + z.height) + m.f; })); lo = Math.max(lo, (y1 - q.y) / q.k); hi = Math.max(hi, (q.y - y0) / q.k); if (x0 < -2 || x1 > w + 2 || y1 > h + 1 || y0 < -1) { cut1++; if (!ex) ex = `${n} (${x0 | 0}..${x1 | 0} في ${w}، ${y0 | 0}..${y1 | 0} في ${h})`; } };
        BANK.forEach(v => { prep(v); ['P', 'M', 'A'].forEach(f => chk(v[f], glue(v[f]))); STEPS(v, 'p', 'a').forEach(s => chk(s.st, v.p + ' ' + glue(s.st))); }); PLAYER.where = 'الكلمة'; if (cut1) PLAYER.bad(`${cut1} كلمة تخرج من المسرح، مثل ${ex}`); PLAYER.acts += BANK.length * 3; return [lo, hi].map(Math.round); 
      }, [W, H]).then(r => process.env.LOG && console.log(p.where, 'أعمق نقطة تحت السطر وأعلاها:', r)); await shut(p);
    }));
  },
  /* أطول الأفعال في كل سؤال من أسئلة الدروس والاختبار ولعبتين، بكل مقاس، ثم يُدار الهاتف: لا كلمة تخرج من زرها */
  async long() {
    await Promise.all([PHONE, SMALL, LOW, [568, 320], [740, 360], WIDE, TALL].map(async (size, k) => {
      const p = await open(size); await p.evaluate(async games => {
        const len = v => { const P = PRON(v); return Math.max(...[v.p, v.m, v.a, ...P.p, ...P.m, ...P.a].map(x => bare(x).length)); }, L = Object.keys(KINDS).flatMap(k => BANK.filter(v => v.k === k).sort((a, b) => len(b) - len(a)).slice(0, 8));
        await PLAYER.ears(); BANK.splice(0, BANK.length, ...L); PLAYER.fresh({ L: Object.fromEntries(LES.map(l => [l.id, { st: 3, n: 1, d: day() }])) }); PLAYER.where = 'أطول الأفعال'; go('lesson', 's5'); const t0 = performance.now(); while (!$('.qz') && performance.now() - t0 < 4000) { PLAYER.step(); await PLAYER.w(3); }
        const H = $('.qz').parentElement, seen = new Set(), Q = LES.flatMap(l => l.s.filter(x => x[0] === 'q')).filter(x => { const s = JSON.stringify(x.slice(1, 3)); return !seen.has(s) && seen.add(s); }), make = x => ASK[x[1]]({ ...x[2], l: 3 }), small = () => { const n = $('.qb .nsk'); if (n && parseFloat(getComputedStyle(n).fontSize) < 21) PLAYER.bad('خط الخيارات صغير: ' + n.textContent); };
        for (const x of Q) for (let i = 0; i < 7; i++) { PLAYER.where = `أطول الأفعال: ${x[1]}`; H.replaceChildren(); QZ(H, make(x), () => {}, { quiet: 1 }); await 0; PLAYER.look(H); small(); PLAYER.acts++; }
        PLAYER.where = 'أطول الأفعال: الاختبار'; for (let r = 0; r < 3; r++) { EX = { q: Array.from({ length: 20 }, (_, i) => make(Q[(r * 20 + i) % Q.length])), a: Array(20).fill(-1), i: 0 }; go('paper'); for (let i = 0; i < 20; i++) { $$('.nums button')[i].click(); await 0; PLAYER.look(); small(); PLAYER.acts++; } }
        for (const g of games) { PLAYER.where = 'أطول الأفعال: لعبة ' + g; PLAYER.slip = 3; go('game', g); await PLAYER.game(g); }
        EX = { q: Array.from({ length: 20 }, () => ASK.pro({ k: ['wsl', 'afa', 'taf', 'faa', 'fa3'].filter(k => KINDS[k]), l: 3 })), a: Array(20).fill(-1), i: 0 }; go('paper'); PLAYER.where = 'أطول الأفعال: يُدار الهاتف';
      }, k % 2 ? ['cmd'] : ['race']);
      for (const s of [[size[1], size[0]], size]) { await p.setViewportSize({ width: s[0], height: s[1] }); await p.waitForTimeout(60); await p.evaluate(async () => { for (let i = 0; i < 20; i++) { if (i) { $$('.nums button')[i].click(); await 0; } PLAYER.look(); } $$('.nums button')[0].click(); }); } await shut(p);
    }));
  },
  /* أيام كثيرة من رحلة اليوم بساعة مصنوعة */
  async days() {
    /* نصف الأيام من أول يوم، ونصفها بعد عشرين درسًا حتى ما بعد آخر درس */
    await Promise.all([[PHONE, 0, 0, 24], [WIDE, 5, 0, 24], [PHONE, 5, 18, 26], [WIDE, 0, 18, 26]].map(async ([size, slip, from, N]) => {
      const p = await open(size, { speed: .006 }); const r = await p.evaluate(async ([slip, from, N]) => {
        const log = []; PLAYER.fresh({ L: Object.fromEntries(LES.slice(0, from).map((l, i) => [l.id, { st: 2 + i % 2, n: 1, d: '2026-12-20' }])) }); PLAYER.slip = slip; for (let d = 0; d < N; d++) {
          NOW = new Date(2027, 0, 1 + d, 16).getTime(); PLAYER.where = `اليوم ${d + 1}`; go('home'); PLAYER.look(); const P0 = plan(); if ($$('.pd u').length !== P0.L.length) PLAYER.bad('نقاط الرحلة لا توافق محطاتها'); go('day'); PLAYER.look(); let n = 0; const kinds = P0.L.map(x => x.join(':'));
          while (plan().i < plan().L.length && n++ < 9) {
            const i = plan().i, s = plan().L[i], K = KNOWN(), KK = KNOWK(), tt = performance.now(); PLAYER.tap($('[data-a=dstep]')); await PLAYER.w(5); PLAYER.where = `اليوم ${d + 1} ${s.join(' ')}`;
            if (s[0] === 'game') { PLAYER.look(); GM.hint().click(); await PLAYER.w(20); PLAYER.look(); GM.ok = 12; gEnd(GM, { st: 3, score: 12 }); await PLAYER.w(10); PLAYER.end(); } /* الألعاب كاملة في games */
            else { const O = PL.items.slice(); if (s[0] !== 'lesson') O.forEach(x => { const o = x[0] === 'run' ? { d: x[2] } : x[2] || {}; if (o.d && !K.includes(o.d) && !o.v) PLAYER.bad('يُسأل عن اتجاه لم يتعلمه: ' + o.d); (o.k || []).forEach(k => { if (!KK.includes(k) && K.length) PLAYER.bad('نوع لم يتعلمه: ' + k); }); }); if (!(await PLAYER.play())) return log; }
            (PLAYER.ms = PLAYER.ms || {})[s[0] === 'game' ? s[1] : s[0]] = ((PLAYER.ms[s[0] === 'game' ? s[1] : s[0]]) || 0) + (performance.now() - tt | 0); if (plan().i !== i + 1) PLAYER.bad('المحطة لم تُحسب'); const b = $('[data-a=dnext]'); if (!b) { PLAYER.bad('لا زر «أكمل الرحلة»'); return log; } PLAYER.tap(b); await PLAYER.w(4); if (CUR.name !== 'day') PLAYER.bad('لم يعد إلى الرحلة');
          }
          if (!today().go) PLAYER.bad('اليوم لم يُحسب'); log.push(`${d + 1}: ${kinds.join(' ')} | ${LES.filter(l => ST.L[l.id]).length} درسًا، يعود غدًا ${Object.keys(ST.R).length}`); if (streak() !== d + 1) PLAYER.bad('سلسلة الأيام ' + streak());
        }
        const L = LES.filter(l => ST.L[l.id]).length; if (L !== Math.min(LES.length, from + N + (from ? 0 : 3))) PLAYER.bad(`بعد ${N} يومًا أتمّ ${L} درسًا`); log.push(JSON.stringify(PLAYER.ms)); return log;
      }, [slip, from, N]); if (process.env.LOG) console.log(r.join('\n')); await shut(p);
    }));
  },
  async exam() {
    await Promise.all([[PHONE, 0], [WIDE, 4], [SMALL, 2], [TALL, 0]].map(async ([size, slip]) => {
      const p = await open(size); await p.evaluate(async slip => {
        const tapq = async (skip) => { for (let i = 0; i < 20; i++) { PLAYER.where = `اختبار سؤال ${i + 1}`; PLAYER.look(); const q = EX.q[i], g = q.o.findIndex(o => o.ok), L = $$('.pq .qb'); if (L.length !== q.o.length) PLAYER.bad('عدد الاختيارات'); if (!(skip && i % 7 === 3)) PLAYER.tap(L[slip && i % slip === 0 ? (g + 1) % L.length : g]); PLAYER.tap($('[data-g="1"]') || $('[data-g="0"]')); await PLAYER.w(3); } };
        PLAYER.fresh(); for (let r = 0; r < 3; r++) { PLAYER.where = 'اختبار'; go('exam'); PLAYER.look(); PLAYER.tap($('[data-k=go]')); await tapq(r === 1); if (r === 1) { const v = $('.veil'); if (!v) PLAYER.bad('لم ينبّه إلى الأسئلة الناقصة'); else { PLAYER.look(v); PLAYER.tap($('[data-y]', v)); await PLAYER.w(20); } } PLAYER.where = 'نتيجة الاختبار'; if (!$('.cert')) { PLAYER.bad('لا نتيجة'); return; } PLAYER.look(); const n = ST.T[ST.T.length - 1].s, want = Array.from({ length: 20 }, (_, i) => (r === 1 && i % 7 === 3) || (slip && i % slip === 0) ? 0 : 1).reduce((a, b) => a + b, 0); if (n !== want) PLAYER.bad(`الدرجة ${n} والصحيح ${want}`); if ($$('.rv').length !== 20) PLAYER.bad('التصحيح ناقص'); PLAYER.tap($('[data-k=new]')); await PLAYER.w(5); if (EX) PLAYER.bad('الاختبار القديم باقٍ'); }
        /* مئة اختبار: كل سؤال سليم */
        for (let k = 0; k < 100; k++) examMake().forEach((q, i) => { if (q.o.filter(o => o.ok).length !== 1 || new Set(q.o.map(o => o.h)).size !== q.o.length || q.o.length < 3) PLAYER.bad(`سؤال ${i + 1} غير سليم: ${q.p} ${q.o.map(o => o.h.replace(/<[^>]+>/g, '')).join(' | ')}`); q.o.forEach(o => { if (!o.ok && !whyLine(o.why)) PLAYER.bad(`اختيار خطأ بلا سبب: ${o.h.replace(/<[^>]+>/g, '')} في ${q.p}`); }); });
      }, slip); await shot(p, `exam-${size[0]}`); await shut(p);
    }));
  },
  async book() {
    await Promise.all([PHONE, WIDE, SMALL].map(async (size, k) => {
      const p = await open(size); await p.evaluate(async k => {
        for (let i = k; i < BANK.length; i += 3) { PLAYER.where = 'صفحة ' + BANK[i].p; go('verb', BANK[i].p); PLAYER.look(); if ($$('.ptab td').length !== 19) PLAYER.bad('جدول الضمائر ناقص'); }
        PLAYER.where = 'الدفتر'; go('book'); PLAYER.look(); const n = () => $$('.bkl .vrow').length; if (n() !== BANK.length) PLAYER.bad('الدفتر ناقص'); for (const f of Object.keys(KINDS)) { PLAYER.tap($(`[data-f=${f}]`)); if (n() !== BANK.filter(v => v.k === f).length || !n()) PLAYER.bad('نوع ' + f + ': ' + n()); PLAYER.look(); } PLAYER.tap($('[data-f=""]')); const I = $('.find input'), find = s => { I.value = s; I.oninput(); return n(); }; if (!find('كتب')) PLAYER.bad('لا يجد كتب'); if (!find('اكرم')) PLAYER.bad('لا يجد أكرم بلا همزة'); if (!find('يستخدم') && !find('يجتهد')) PLAYER.bad('لا يجد المضارع'); if (find('ثثث')) PLAYER.bad('وجد ما لا يوجد');
        /* الوالدان: السؤال، ثم الصفحة، ثم النقل */
        const d0 = day(); PLAYER.fresh({ L: { kin1: { st: 3, n: 1, d: d0 }, pm1: { st: 2, n: 1, d: d0 } }, D: { pm: [7, 10], ma: [3, 9] }, R: { 'كَتَبَ|pm': { b: 0, d: d0, n: 2 }, 'اِجْتَهَدَ|ma': { b: 1, d: d0, n: 1 } }, W: { mLast: 3, ear: 5, yu: 1 }, T: [{ d: d0, s: 15 }], day: { [d0]: { m: 12, a: 40, ok: 31, go: 1 } } }); PLAYER.where = 'للوالدين'; go('gate'); PLAYER.look(); const G = $('.gate input'), B = $('.gate [data-k]'); G.value = '1'; B.click(); if (CUR.name !== 'gate') PLAYER.bad('دخل بجواب خطأ'); const [a, b] = $('.gate .rl').textContent.match(/[٠-٩]+/g).map(x => +x.replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c))); G.value = AR(a * b); B.click(); if (CUR.name !== 'par') PLAYER.bad('لم يدخل بالجواب الصحيح'); PLAYER.look();
        const s0 = JSON.stringify(ST), code = SV.code(); ST = FRESH(); const x = SV.read(' ' + code.slice(0, 30) + '\n' + code.slice(30)); if (JSON.stringify(x) !== s0) PLAYER.bad('رمز النقل لا يعيد التقدّم كما كان'); if (SV.read('VERBS1:abc') || SV.read('')) PLAYER.bad('قبل رمزًا خطأ'); ST = x; SV.save();
        for (const s of ['big', 'tash', 'sfx', 'vo']) { const i = $(`[data-s=${s}]`), was = ST.set[s]; i.click(); if (ST.set[s] === was) PLAYER.bad('الإعداد ' + s + ' لا يتغير'); PLAYER.look(); } go('home'); PLAYER.where = 'الرئيسية بخط أكبر وبلا تشكيل'; PLAYER.look(); go('lesson', 'pm1'); PLAYER.look(); PL.next(); PLAYER.look(); go('mach', 'كَتَبَ|pm'); PLAYER.look();
        /* حفظ تالف، ونافذة ثانية */
        PLAYER.where = 'الحفظ'; localStorage.setItem(KEY, '{"v":1,"L":5,"R":{"x|y":1},"T":["a"],"go":{"d":"2026-01-01","L":[["lesson","nope"]],"i":-4},"set":{"vo":"z"},"skin":"no"}'); SV.load(); go('home'); PLAYER.look(); go('par'); go('day'); localStorage.setItem(KEY, 'xx{'); SV.load(); go('home'); PLAYER.look(); ST.go = { d: day(), i: 0, L: [['lesson', 'pm1']] }; go('day');
      }, k); await shut(p);
    }));
  },
  /* كل شاشة بكل مقاس، فاتحة وليلية، ومعها وضوح الألوان */
  async screens() {
    const H = ['home', 'tree', 'games', 'day', 'mach:كَتَبَ|pm', 'mach:اِسْتَقْبَلَ|pa', 'book', 'verb:اِسْتَقْبَلَ', 'verb:قَالَ', 'verb:مَشَى', 'exam', 'skin', 'gate', 'par', 'game:cmd', 'game:tel', 'game:fly', 'game:train', 'game:fix', 'game:mem', 'game:race'];
    await Promise.all([PHONE, SMALL, WIDE, TALL, LOW, [1366, 1024], [320, 568]].flatMap(s => [[s, 0], [s, 1]]).map(async ([size, dark]) => {
      const p = await open(size, { dark }); p.where = size.join('x') + (dark ? ' ليلي' : ''); await p.evaluate(async H => {
        await PLAYER.ears(); const d0 = day(); for (const full of [0, 1]) { PLAYER.fresh(full ? { L: Object.fromEntries(LES.map(l => [l.id, { st: 1 + l.i % 3, n: 2, d: d0 }])), G: { fly: { hi: 0, n: 3, st: 2 }, race: { hi: 14, n: 2, st: 3 }, exam: { hi: 0, n: 1, st: 3 } }, D: { pm: [7, 10], ma: [3, 9], pa: [1, 1] }, R: { 'اِسْتَقْبَلَ|pm': { b: 0, d: d0, n: 12 } }, W: { ear: 12 }, T: [{ d: d0, s: 20 }, { d: d0, s: 9 }], day: { [d0]: { m: 122, a: 340, ok: 310, go: 1 } } } : {}); for (const h of H) { PLAYER.where = h; const i = h.indexOf(':'); go(i < 0 ? h : h.slice(0, i), i < 0 ? undefined : h.slice(i + 1)); PLAYER.look(); PLAYER.contrast(); PLAYER.acts++; if (/^game:/.test(h)) { GM.hint().click(); await PLAYER.w(30); PLAYER.look(); PLAYER.contrast(); } } } PLAYER.where = 'اختيار فعل'; go('mach'); $('[data-k=pick]').click(); PLAYER.look(); PLAYER.contrast();
      }, H); await shut(p);
    }));
  },
  /* الصفحة الرئيسية: الفعل يتحول بلمسة، ولو لُمست الأزرار بسرعة */
  async home() {
    const p = await open(PHONE, { speed: .05 }); await p.evaluate(async () => {
      PLAYER.where = 'الرئيسية'; for (let d = 0; d < 16; d++) { NOW = new Date(2027, 0, 1 + d * 3, 16).getTime(); go('home'); const v = verbDay(), S = ALIVE[ALIVE.length - 1], B = Object.fromEntries($$('.hero .tn').map(b => [b.dataset.to, b])); for (const t of ['m', 'a', 'p', 'a', 'm', 'p']) { PLAYER.tap(B[t]); for (let i = 0; i < 400 && (S.t !== t || S.busy || !S.word.g.classList.contains('fin')); i++) await PLAYER.w(3); await PLAYER.w(12); if (glue(S.word.L) !== PLAYER.same(v[t])) PLAYER.bad(`${v.p}: ظهر ${glue(S.word.L)} بدل ${v[t]}`); } }
      const v = verbDay(), S = ALIVE[ALIVE.length - 1], B = Object.fromEntries($$('.hero .tn').map(b => [b.dataset.to, b])); 'mapmapam'.split('').forEach((t, i) => setTimeout(() => B[t].click(), i * 9)); await PLAYER.w(2500); if (glue(S.word.L) !== PLAYER.same(v.m)) PLAYER.bad('لمسات سريعة: ' + glue(S.word.L)); go('tree'); await PLAYER.w(100);
    }); await shut(p);
  },
  /* لمسات طفل مستعجل: ضغطتان متتاليتان على كل زر، وتنقّل بين الشاشات والحركة جارية */
  async touch() {
    await Promise.all([1, 2, 3].map(async k => {
      const p = await open(k === 2 ? WIDE : PHONE, { speed: .25, slow: 1 }); await p.evaluate(async k => {
        let r = k * 7919; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, S = ['home', 'tree', 'games', 'mach', 'day', 'lesson:kin1', 'lesson:pm1', 'lesson:ma2', 'lesson:pm2', 'game:cmd', 'game:tel', 'game:fly', 'game:train', 'game:fix', 'game:mem', 'game:race', 'exam', 'skin', 'book']; PLAYER.fresh({ L: { pm1: { st: 1, n: 1, d: day() }, ma1: { st: 1, n: 1, d: day() } } }); const T0 = performance.now(); let last = '';
        while (performance.now() - T0 < 22000) { if (rnd() < .035 || !CUR) { const h = S[rnd() * S.length | 0], i = h.indexOf(':'); $$('.veil').forEach(v => v.shut && v.shut()); go(i < 0 ? h : h.slice(0, i), i < 0 ? undefined : h.slice(i + 1)); } PLAYER.where = 'لمسات سريعة ' + CUR.name + ' ' + (CUR.arg || ''); const L = $$('button').filter(b => !b.disabled && b.offsetParent && !/wipe/.test(b.dataset.k || '')); const b = L[rnd() * L.length | 0]; if (b) { b.click(); if (rnd() < .5) b.click(); PLAYER.acts++; } const s = $('.stage'); if (s && rnd() < .3) { const q = s.getBoundingClientRect(); s.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: q.left + rnd() * q.width, clientY: q.top + q.height * .75 })); } await PLAYER.w(rnd() * 40); if (!document.querySelector('main.scr')) { PLAYER.bad('شاشة فارغة'); break; } }
        PLAYER.look();
      }, k); await shut(p);
    }));
  },
  async light() {
    const p = await open(PHONE, { speed: .02 }); await p.mouse.click(5, 5);
    await p.evaluate(async () => {
      for (let i = 0; i < 150 && !VO.idx; i++) await PLAYER.w(20);
      if (!VO.idx) return PLAYER.bad('لم تُحمّل الأصوات');
      const says = LES.flatMap(l => [l.r, ...l.s.filter(x => x[0] === 'say').map(x => x[1])]), all = [...Object.values(SAY), ...Object.values(WHY), ...Object.values(QSAY), ...says];
      const L = [...new Set(all.filter(x => typeof x === 'string' && x))].filter(t => !VO.has(t)), n = el('<p class="rl"></p>'); let ex = 0; document.body.append(n);
      for (const t of L) {
        PLAYER.acts++; PLAYER.where = 'ضوء «' + t + '»'; n.textContent = tk(t); VO.log.length = 0; const lit = [], T = t.split(' ');
        const see = new MutationObserver(() => { const i = [...n.children].findIndex(s => s.classList.contains('on')); if (i >= 0 && lit[lit.length - 1] !== i) lit.push(i); });
        see.observe(n, { subtree: true, attributes: true }); const r = await tell(t, { on: n }); await PLAYER.w(2); see.disconnect();
        const want = T.map(w => w.replace(/[.،؟!:؛«»]/g, '')).filter(w => VO.has(w) && !PLAIN.includes(w)).map(w => VO.key(w)); ex += want.length;
        if (r !== 'end') PLAYER.bad('انتهى بـ ' + r);
        if (lit.join() !== T.map((_, i) => i).join()) PLAYER.bad('الضوء مشى على ' + lit.join());
        if (n.textContent !== tk(t)) PLAYER.bad('تغيّر النص إلى ' + n.textContent);
        if (n.querySelector('.on') || n.classList.contains('wlk')) PLAYER.bad('بقي الضوء بعد آخر كلمة');
        if (VO.log.join() !== want.join()) PLAYER.bad(`قال ${VO.log.length} من ${want.length} أمثلة`);
      }
      if (L.length && !ex) PLAYER.bad('لم يُسمع أي مثال');
      /* جملة الخطوة («نزيد حرف الياء.»): تُقال أولًا وعنوانها مضيء، ثم يمشي الضوء على الشرح */
      const MV = MOVES.filter(m => VO.has(m)), tag = el('<b class="op"></b>'), mute = L.find(t => !t.split(' ').some(w => VO.has(w.replace(/[.،؟!:؛«»]/g, '')))); document.body.append(tag); if (!MV.length) PLAYER.bad('لا صوت لأي جملة من جمل الخطوات');
      for (const m of MV) {
        PLAYER.acts++; PLAYER.where = 'جملة «' + m + '»'; n.textContent = tk(mute); VO.log.length = 0; let was = 0, early = 0;
        const see = new MutationObserver(() => { if (tag.classList.contains('lit')) { was++; if (n.querySelector('.on')) early++; } }); see.observe(tag, { attributes: true }); see.observe(n, { subtree: true, attributes: true, childList: true });
        const r = await tell(mute, { pre: m, tag, on: n }); await PLAYER.w(2); see.disconnect();
        if (r !== 'end' || VO.log.join() !== VO.key(m)) PLAYER.bad(`انتهى بـ ${r} وقال ${VO.log.length}`); if (!was || early) PLAYER.bad(was ? 'مشى الضوء على الشرح قبل أن تنتهي' : 'لم يضئ عنوان الخطوة'); if (tag.classList.contains('lit')) PLAYER.bad('بقي العنوان مضيئًا');
      }
      n.remove(); tag.remove();
      /* «شاهد»: يضغط الطفل «التالي» قبل أن يصل الضوء إلى آخر السطر */
      PLAYER.where = 'ضوء والطفل يضغط'; VO.log.length = 0; SPEED = .3; go('mach'); await PLAYER.w(60); const on = () => $$('.wlk').length; let seen = 0;
      for (let i = 0; i < 40; i++) {
        const b = $('.rctl [data-k=go]') || $('.rctl [data-k=next]'); if (!b) break; b.click(); PLAYER.acts++;
        for (let j = 0; j < 90 && !$('.rctl [data-k=next]') && !$('.rctl [data-k=flip]'); j++) await PLAYER.w(20);
        await PLAYER.w(150); if (on() > 1) PLAYER.bad('ضوءان معًا'); seen += on(); if ($('.rctl [data-k=flip]')) break;
      }
      if (!seen) PLAYER.bad('لم يمشِ الضوء في «شاهد»'); if (!VO.log.some(k => MV.some(m => VO.key(m) === k))) PLAYER.bad('لم تُقل جملة الخطوة في «شاهد»');
      await PLAYER.w(300); if (on()) PLAYER.bad('بقي الضوء بعد النتيجة');
    });
    await shut(p);
  },
  /* الصوت بمقاطع وهمية: كل سطر يُقال موجود في القائمة، والدرس يمشي مع الصوت */
  async voice() {
    const F = path.join(ROOT, 'verbs-lines.json'); if (!fs.existsSync(F)) return console.log('voice: لا قائمة أسطر بعد (node tools/verbs-lines.js)'); const LINES = JSON.parse(fs.readFileSync(F, 'utf8')).lines.map(l => l.text);
    const wav = (() => { const n = 400, b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(8000, 24); b.writeUInt32LE(16000, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40); return b; })(), pack = Buffer.concat([Buffer.from('ID3'), wav]);
    const route = async p => { await p.route('**/verbs/voices/packs.json*', r => r.fulfill({ json: { packs: { core: 'pack-core.mp3?v=1' }, c: { __all: 1 }, done: true } })); await p.route('**/verbs/voices/pack-core.mp3*', r => r.fulfill({ body: pack, contentType: 'audio/mpeg' })); };
    await Promise.all([[PHONE, 0], [WIDE, 4], [PHONE, 1], [TALL, 2]].map(async ([size, part]) => {
      const p = await open(size, { route, speed: .02 }); await p.mouse.click(5, 5); const said = await p.evaluate(async ([L, part]) => {
        for (let i = 0; i < 100 && !VO.idx; i++) await PLAYER.w(20); if (!VO.idx) { PLAYER.bad('لم تُحمّل الأصوات'); return []; } const C = VO.idx.c; L.forEach(t => { C[VO.key(t)] = ['core', 3, 844]; }); VO.fns.forEach(f => f()); PLAYER.where = 'صوت';
        const r = await VO.say(L[0]); if (r !== 'end') PLAYER.bad('المقطع لم يُسمع: ' + r);
        if (part < 2) for (let i = part; i < LES.length; i += 4) { PLAYER.where = 'صوت درس ' + LES[i].id; PLAYER.slip = 5; go('lesson', LES[i].id); if (!(await PLAYER.play(12000))) break; PLAYER.end(); await PLAYER.w(60); }
        else if (part === 2) for (const g of ['cmd', 'fix', 'mem', 'train', 'tel']) { PLAYER.where = 'صوت لعبة ' + g; PLAYER.fresh({ L: { pm1: { st: 3, n: 1, d: day() }, ma1: { st: 3, n: 1, d: day() } } }); PLAYER.slip = 4; go('game', g); await PLAYER.game(g); }
        else for (let i = 2; i < LES.length; i += 4) { PLAYER.where = 'صوت درس ' + LES[i].id; PLAYER.slip = 6; go('lesson', LES[i].id); if (!(await PLAYER.play(12000))) break; PLAYER.end(); await PLAYER.w(60); }
        if ($$('.ear').some(b => b.hidden)) PLAYER.bad('زر سماع مخفي مع وجود الصوت'); return Object.keys(PLAYER.said);
      }, [LINES, part === 4 ? 1 : part === 1 ? 2 : part === 2 ? 3 : 0]); said.forEach(t => { VOICE[t] = 1; }); await shut(p);
    }));
    /* المقاطع الحقيقية: كل واحد في حزمته يُفكّ، وطوله معقول */
    const q = await open(PHONE, { slow: 1 }); q.where = 'المقاطع'; await q.mouse.click(5, 5); const n = await q.evaluate(async () => { await PLAYER.ears(); PLAYER.where = 'حزم الأصوات'; const K = Object.keys(VO.idx.c); for (const k of K) { const b = await VO.clip(k), d = b ? b.duration : 0; if (d < .2 || d > 9) PLAYER.bad(`المقطع ${k} في ${VO.idx.c[k][0]}: ${d ? d.toFixed(2) + ' ثانية' : 'لا يُفكّ'}`); } PLAYER.acts += K.length; return K.length; }); await shut(q); if (process.env.LOG) console.log('مقاطع فُكّت:', n);
    const S = new Set(LINES), miss = Object.keys(VOICE).filter(t => !S.has(t)); if (miss.length) note('الصوت', `${miss.length} سطرًا يُقال وليس في القائمة، مثل: ${miss.slice(0, 5).join(' | ')}`);
  },
};

(async () => {
  await new Promise(r => server.listen(0, r)); base = `http://localhost:${server.address().port}`; browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const t0 = Date.now(), T = [];
  const go1 = async k => { const t = Date.now(); try { await RUN[k](); } catch (e) { note(k, 'توقفت التجربة: ' + e.message.split('\n')[0]); } T.push(`${k} ${((Date.now() - t) / 1000).toFixed(0)}ث`); };
  /* مجموعتان، حتى لا يزدحم الجهاز */
  const G = [['lessons', 'games', 'exam', 'book', 'home'], ['mach', 'fit', 'long', 'days', 'screens', 'touch', 'light', 'voice']].map(g => g.filter(k => PARTS.includes(k))); for (const g of G) await Promise.all(g.map(go1));
  await browser.close(); server.close(); console.log(`${bad.length ? '✗ ' + bad.length + ' ملاحظة' : '✓ لا أخطاء'} | ${done} ضغطة | ${((Date.now() - t0) / 1000).toFixed(0)} ثانية (${T.join('، ')})`); process.exit(bad.length ? 1 : 0);
})();
