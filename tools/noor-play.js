// يجرّب «قافلة النور» كلها في متصفح: يمرّ على كل محطة في الرحلات، وكل بطاقة صحابي، وكل لعبة، وكل شاشة، وأيام من «رحلة اليوم».
// يجيب عن الأسئلة صوابًا، ويخطئ في بعضها ليرى عودتها، ويفحص في كل خطوة: لا خطأ في الصفحة، ولا كلام مقطوع أو خارج الشاشة، ولا زر أصغر من الإصبع.
// الاستعمال: node tools/noor-play.js [الأجزاء: st he games screens maps day move voice] [--size 390x844,1180x820] [--shots مجلد] [--only كلمة]
//   بلا أجزاء: كلها. st وhe بمقاس واحد، وscreens بخمسة مقاسات. الوقت نحو دقيقتين.
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), A = process.argv.slice(2), opt = k => { const i = A.indexOf('--' + k); return i < 0 ? '' : A.splice(i, 2)[1]; };
const SIZE = opt('size'), SHOTS = opt('shots'), ONLY = opt('only'), PARTS = A.length ? A : ['st', 'he', 'games', 'screens', 'maps', 'day', 'move', 'voice'];
const bad = [], note = (w, m) => { const s = `${w}: ${m}`; if (!bad.includes(s)) { bad.push(s); console.log('✗ ' + s); } }; let done = 0, base;
const TYPE = { html: 'text/html; charset=utf-8', json: 'application/json', mp3: 'audio/mpeg', png: 'image/png' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });

/* ما يعمل داخل الصفحة */
const inside = () => {
  const w = ms => new Promise(r => setTimeout(r, ms)); const B = window.BOT = { out: [], where: '', w };
  B.bad = m => { const s = B.where + ': ' + m; if (!B.out.includes(s)) B.out.push(s); };
  /* هل الظاهر على الشاشة سليم؟ */
  B.look = (box = document.body) => {
    const W = innerWidth, H = innerHeight, vis = n => { const r = n.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return null; const s = getComputedStyle(n); return s.visibility === 'hidden' || s.display === 'none' || +s.opacity === 0 ? null : r; };
    for (const n of box.querySelectorAll('button, a[href], input[type=range]')) { const r = vis(n); if (!r || n.closest('.toast')) continue; const name = (n.getAttribute('aria-label') || n.textContent || n.className).trim().slice(0, 30); if (r.height < 43.5 && !n.matches('.srcb, .gl, .str, .str *, input') && !n.closest('.skyg')) B.bad(`زر قصير ${Math.round(r.height)}px: ${name}`); if (r.width < 33.5 && !n.matches('.str, .gl')) B.bad(`زر ضيّق ${Math.round(r.width)}px: ${name}`); if ((r.left < -1 || r.right > W + 1) && !n.closest('.tabs, .skyg, .med, .mapi')) B.bad(`زر خارج الشاشة: ${name}`); if (n.scrollWidth > n.clientWidth + 2 && n.clientWidth > 4 && !n.matches('.str, .srcb, .med, .rk') && getComputedStyle(n).overflow !== 'visible') B.bad(`كلام مقطوع في زر: ${name}`); }
    const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT); let t; while ((t = walk.nextNode())) { if (!t.data.trim()) continue; const n = t.parentElement; if (!n || n.closest('svg, script, style, .toast, option')) continue; const r = vis(n); if (!r) continue; const s = getComputedStyle(n), f = parseFloat(s.fontSize); if (f < 12.9) B.bad(`خط صغير ${f}px: ${t.data.trim().slice(0, 30)}`); if (r.right > W + 2 || r.left < -2) { if (!n.closest('.tabs, .skyg, .mapi, .gmsg, .str, .swc')) B.bad(`كلام خارج الشاشة: ${t.data.trim().slice(0, 30)}`); } }
    if (document.documentElement.scrollWidth > W + 1) B.bad('الصفحة أعرض من الشاشة');
  };
  B.pt = (n, x, y) => n.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: y, pointerId: 1, isPrimary: true }));
  /* يجيب عن السؤال المعروض */
  B.answer = async (q, x, ok) => {
    const $a = s => [...q.querySelectorAll(s)], c = b => b && b.click();
    if (x.k === 'q' || x.k === 'p') return c($a(`.op[data-i="${ok ? 0 : 1}"]`)[0]); if (x.k === 'tf') return c($a(`.op[data-i="${ok ? x.y : 1 - x.y}"]`)[0]);
    if (x.k === 'num') { const I = $a('input')[0]; I.value = ok ? x.a : x.a === x.min ? x.max : x.min; I.dispatchEvent(new Event('input')); return c($a('[data-ok]')[0]); }
    if (x.k === 'order') { const n = x.o.length, L = [...Array(n).keys()]; if (!ok) L.reverse(); for (const i of L) { c($a(`.op[data-i="${i}"]`)[0]); await w(8); } return; }
    if (x.k === 'match') { const n = x.o.length; if (!ok) for (let i = 0; i < 3; i++) { c($a(`.op[data-s="a"][data-i="0"]`)[0]); c($a(`.op[data-s="b"][data-i="1"]`)[0]); } for (let i = 0; i < n; i++) { c($a(`.op[data-s="a"][data-i="${i}"]`)[0]); await w(8); c($a(`.op[data-s="b"][data-i="${i}"]`)[0]); await w(8); } return; }
    if (x.k === 'word') { const G = [...x.a.replace(/ /g, '')], put = L => { for (const g of L) { const b = $a('.tl').find(t => !t.classList.contains('use') && t.textContent === g); c(b); } }; if (!ok) { const R = [...G].reverse(); if (R.join('') !== G.join('')) { put(R); await w(900); while ($a('.sl0').some(s => !s.textContent && !s.classList.contains('sp'))) { const k = $a('.sl0:not(.sp)').filter(s => s.textContent).length; put(G.slice(k)); await w(900); break; } return; } } return put(G); }
    if (x.k === 'place') { await w(60); const S = PL ? PL.st.a : STAGES[STAGES.length - 1].a, cv = PL ? PL.st.cv : q.querySelector('canvas'), z = x.z || (() => { const [a, b] = geo(...LAND[x.at]); return [[a, b, 62]]; })(); for (let i = 0; i < 40 && !S.inv; i++) await w(25); const r = cv.getBoundingClientRect(), p = S.px(z[0][0], z[0][1]); if (p[0] < 6 || p[1] < 6 || p[0] > r.width - 6 || p[1] > r.height - 6) B.bad(`المكان خارج الشاشة: ${x.q}`); const f = ok ? p : [p[0] > r.width / 2 ? 14 : r.width - 14, p[1] > r.height / 2 ? 90 : r.height - 14]; const e = { clientX: r.left + f[0], clientY: r.top + f[1] }; q.hit(e); }
  };
  /* قصة: كل خطوة، ثم الجائزة */
  B.story = async (name, slip) => {
    let n = 0; if (!PL) return B.bad('لم تبدأ'); PL.st.a && (PL.st.a.still = true);
    while (PL && !PL.over && n++ < 80) {
      const P = PL, i = P.i, x = P.L[i].x; B.where = `${name} ${i + 1}`; await w(24); B.look();
      if (P.quiz && P.L[i].r === undefined && P.L[i].c === undefined && (isQ(x) || x.k === 'p')) { const ok = !(slip && isQ(x) && !P.L[i].again && n % 3 === 0); await B.answer(P.quiz, x, ok); for (let k = 0; k < 90 && P.L[i].r === undefined && P.L[i].c === undefined; k++) await w(20); if (isQ(x)) { if (P.L[i].r === undefined) { B.bad(`لم يُحسب الجواب (${x.k})`); break; } if (P.L[i].r !== (ok ? 1 : 0)) B.bad(`جواب ${ok ? 'صحيح' : 'خطأ'} حُسب عكسه (${x.k})`); await w(30); B.look(); } }
      if (PL !== P || P.i !== i) continue; P.next(); if (P === PL && !P.over && P.i === i) { await w(120); P.next(); if (P.i === i && !P.over) { B.bad(`لا ينتقل (${x.k})`); break; } }
    }
    await w(60); B.where = name + ' الجائزة'; const f = document.querySelector('.fin'); if (!f) B.bad('لا جائزة'); else B.look(f);
  };
  B.fresh = (o = {}) => { ST.horse = { c: 'kumayt', n: 'برق' }; ST.name = 'قافلة الصقور'; ST.set.auto = 0; ST.t = 900; Object.assign(ST, o); BADGE.forEach(b => { ST.b[b[0]] = day(); }); SV.save(); };
};

const errs = (p, w) => { p.on('pageerror', e => note(w(), 'خطأ في الصفحة: ' + e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) note(w(), 'console: ' + m.text().slice(0, 160)); }); p.on('requestfailed', r => { if (!r.url().startsWith(base)) note(w(), 'طلب من خارج البرنامج: ' + r.url()); }); };
const open = async (b, size, clock) => { const [width, height] = size.split('x').map(Number), p = await b.newPage({ viewport: { width, height }, hasTouch: true }); p.where = size; errs(p, () => p.where); await p.goto(base + '/light-caravan.html' + (clock || '')); await p.addStyleTag({ content: '.scr{animation:none!important}' }); await p.evaluate(inside); return p; };
const take = async (p, w) => { const L = await p.evaluate(() => BOT.out.splice(0)); L.forEach(m => note(w, m)); };
const pool = async (n, jobs) => { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < jobs.length) await jobs[i++](); })); };
const shot = async (p, n) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, n + '.png') }); } };

const RUN = {
  async st(b) { /* كل محطات الرحلات: القصص والتحديات (الألعاب في جزئها) */
    for (const s of (SIZE || '390x844').split(',')) { const p0 = await open(b, s), ids = await p0.evaluate(() => CH.map(c => c.id)); await p0.close();
      await pool(4, ids.filter(c => !ONLY || c.includes(ONLY)).map(c => async () => { const p = await open(b, s); p.where = `${s} ${c}`; await p.evaluate(() => BOT.fresh()); const L = await p.evaluate(c => CHI[c].st.filter(x => x.k !== 'game').map(x => x.key), c);
        for (const k of L) { p.where = `${s} ${k}`; await p.evaluate(async k => { go('st', k); await BOT.w(20); await BOT.story(k, 1); }, k); await take(p, s); done++; }
        await p.evaluate(async c => { BOT.where = c + ' القفل'; CHI[c].st.forEach(x => { ST.s[x.key] = ST.s[x.key] || { st: 3, n: 1, d: day() }; }); go('open', c); await BOT.w(1500); BOT.look(); }, c); await take(p, s); await shot(p, `open-${c}-${s}`); await p.close(); })); }
  },
  async he(b) { /* بطاقات الصحابة والصحابيات كلها */
    for (const s of (SIZE || '390x844').split(',')) { const p0 = await open(b, s), ids = await p0.evaluate(() => HES.map(h => h.id)); await p0.close(); const part = 18;
      await pool(4, Array.from({ length: Math.ceil(ids.length / part) }, (_, i) => async () => { const p = await open(b, s); await p.evaluate(() => BOT.fresh()); for (const h of ids.slice(i * part, i * part + part)) { if (ONLY && !h.includes(ONLY)) continue; p.where = `${s} ${h}`; await p.evaluate(async h => { go('he', h); await BOT.w(20); await BOT.story(h, 1); if (!ST.h[h]) BOT.bad('لم يُضئ النجم'); }, h); await take(p, s); done++; } await p.close(); })); }
  },
  async games(b) { /* كل لعبة إلى آخرها باللاعب الآلي */
    const sizes = (SIZE || '390x844,1180x820').split(','), p0 = await open(b, sizes[0]), ids = await p0.evaluate(() => GAMES()); await p0.close();
    await pool(4, ids.filter(g => !ONLY || g === ONLY).flatMap(g => sizes.map(s => async () => { const p = await open(b, s); p.where = `${s} ${g}`; await p.evaluate(async g => { BOT.fresh(); BOT.where = g + ' البداية'; go('game', g); await BOT.w(120); BOT.look(); ACT.gplay(); G.auto = true; G.fast = 5; }, g);
      const r = await p.evaluate(async g => { BOT.where = g; for (let i = 0; i < 300; i++) { await BOT.w(200); if (i % 10 === 4 && !document.querySelector('.fin')) BOT.look(); if (document.querySelector('.fin')) break; } const f = document.querySelector('.fin'); if (!f) { BOT.bad('لم تنتهِ في دقيقة'); return null; } await BOT.w(300); BOT.where = g + ' النهاية'; BOT.look(f); return ST.g[g]; }, g); await take(p, s); await shot(p, `end-${g}-${s}`);
      if (r && !(r.st >= 1)) note(`${s} ${g}`, 'انتهت بلا نجوم'); if (r && r.st < 2) note(`${s} ${g}`, `اللاعب الآلي أخذ نجمة واحدة (${r.hi})`); done++; await p.close(); })));
  },
  async screens(b) { /* كل شاشة، في أول الطريق وفي آخره */
    const L = [['camp'], ['day'], ['map'], ['ch', 'hijra'], ['ch', 'uhud'], ['ch', 'khitam'], ['sky'], ['games'], ['oasis'], ['chest'], ['lib'], ['par'], ['fire'], ['rev', '']];
    await pool(4, (SIZE || '390x844,360x640,820x1180,1180x820,844x390').split(',').flatMap(s => [0, 1].map(full => async () => { const p = await open(b, s); p.where = s;
      await p.evaluate(full => { BOT.fresh(); if (full) { STN.forEach((x, i) => { ST.s[x.key] = { st: 1 + i % 3, n: 1, d: later(-(i % 30)) }; }); HES.forEach((h, i) => { ST.h[h.id] = { st: 1 + i % 3, d: later(-(i % 20)), m: i % 3 }; }); GAMES().forEach((g, i) => { ST.g[g] = { st: 1 + i % 3, hi: 320, n: 2 }; }); Object.keys(QS).slice(0, 30).forEach((q, i) => { ST.q[q] = { d: day(), b: i % 3, n: 2, m: 1 }; }); SV.save(); } }, full);
      for (const [n, a] of L) { p.where = `${s} ${n}`; await p.evaluate(async ([n, a, full]) => { BOT.where = `${n}${a ? ' ' + a : ''}${full ? ' (الآخر)' : ''}`; if (n === 'fire') { goDay() || DAY.get(); } go(n, a || null); await BOT.w(260); BOT.look(); const T = [...document.querySelectorAll('.tabs [role=tab]')]; for (const t of T) { t.click(); await BOT.w(120); BOT.where = `${n} ${t.textContent.trim()}`; BOT.look(); } }, [n, a, full]); await take(p, s); await shot(p, `${n}${a ? '-' + a : ''}-${full}-${s}`); done++; }
      await p.close(); })));
  },
  async maps(b) { /* أسماء الأماكن على كل خريطة: لا اسم فوق اسم، ولا مقطوع، ولا تحت العنوان أو زر */
    await pool(4, (SIZE || '390x844,820x1180,1180x820,844x390').split(',').map(s => async () => { const p = await open(b, s); p.where = s; const R = await p.evaluate(async () => {
      BOT.fresh(); await document.fonts.ready; const V = {}, add = (v, w) => { if (v && /^(map|land):/.test(v)) (V[v] = V[v] || []).push(w); }; STN.forEach(s => s.b.forEach((x, i) => add(x.v, s.key + ' ' + (i + 1)))); HES.forEach(h => h.b.forEach((x, i) => add(x.v, h.id + ' ' + (i + 1)))); CH.forEach(c => { add(c.map, c.id); add(c.v, c.id); });
      go('st', STN.find(s => s.k === 'story').key); await BOT.w(300); const cv = document.querySelector('.view canvas').getBoundingClientRect(), W = cv.width, H = cv.height, bt = [...document.querySelectorAll('.top .rnd')].map(e => e.getBoundingClientRect()).map(r => [r.left - cv.left, r.top - cv.top, r.right - cv.left, r.bottom - cv.top]), hb = document.querySelector('.top h1').getBoundingClientRect().bottom - cv.top;
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), f0 = CanvasRenderingContext2D.prototype.fillText; let T = null; CanvasRenderingContext2D.prototype.fillText = function (t, X, Y, ...a) { if (T && this === x) { const m = this.measureText(t).width, q = this.getTransform(), f = parseFloat(this.font), P = (u, v) => [q.a * u + q.e, q.d * v + q.f], A = P(X - m / 2, Y - f * .42), Z = P(X + m / 2, Y + f * .42); T.push([t, [A[0], A[1], Z[0], Z[1]], f * q.a]); } return f0.call(this, t, X, Y, ...a); };
      const o = [], hit = (a, d) => Math.min(a[2], d[2]) - Math.max(a[0], d[0]) > 3 && Math.min(a[3], d[3]) - Math.max(a[1], d[1]) > 3; for (const v in V) { const S = view(v), say = m => o.push(`${v} (${V[v].slice(0, 2).join('، ')}): ${m}`); S.draw(x, W, H, 1, 0); T = []; S.draw(x, W, H, 1, 30); const L = T; T = null; L.forEach(([t, r, f], i) => { if (r[0] < -2 || r[2] > W + 2) say(`«${t}» مقطوع`); if (f < 12.9) say(`«${t}» صغير`); if (bt.some(q => hit(r, q))) say(`«${t}» تحت زر`); if (hit(r, [W * .3, 0, W, hb - 10])) say(`«${t}» تحت العنوان`); for (let j = 0; j < i; j++) if (hit(r, L[j][1])) say(`«${t}» فوق «${L[j][0]}»`); }); } BOT.n = Object.keys(V).length; return o; });
      R.forEach(m => note(s, m)); done += await p.evaluate(() => BOT.n); await p.close(); }));
  },
  async day(b) { /* أيام من رحلة اليوم بساعة مصنوعة: تبدأ وتنتهي، والسلسلة تكبر، والسؤال الخطأ يعود */
    const s = (SIZE || '390x844').split(',')[0], p = await open(b, s); await p.evaluate(() => { BOT.fresh(); });
    for (let d = 1; d <= 6; d++) { p.where = `اليوم ${d}`;
      const r = await p.evaluate(async d => { NOW = `2027-01-0${d}T16:00:00`; delete ST.go; const D = []; go('camp'); await BOT.w(30); go('day'); await BOT.w(60); BOT.where = `اليوم ${d}`; BOT.look(); const L = ST.go.L.map(x => x[0]).join('');
        for (let i = 0; i < 9 && DAY.cur(); i++) { const [k, a] = DAY.cur(), i0 = ST.go.i; D.push(k); ACT.step(); await BOT.w(60); if (k === 'f') { await BOT.w(200); BOT.look(); break; } const st = k === 's' && STN.find(x => x.key === a); if (k === 'g' || (st && st.k === 'game')) { ACT.gplay(); G.auto = true; G.fast = 6; for (let j = 0; j < 300 && !document.querySelector('.fin'); j++) await BOT.w(150); } else await BOT.story(`اليوم ${d} ${k} ${a}`, d === 1); if (!document.querySelector('.fin')) BOT.bad('لا جائزة بعد ' + k); if (ST.go.i !== i0 + 1) BOT.bad(`الخطوة ${k} لم تُحسب`); go('day'); await BOT.w(60); }
        if (ST.go.i !== ST.go.L.length) BOT.bad('اليوم لم ينتهِ'); if (streak() !== d) BOT.bad(`السلسلة ${streak()} لا ${d}`); go('day'); await BOT.w(50); if (!document.querySelector('.v-day .big.g')) BOT.bad('بعد النهاية لا يقول إن اليوم انتهى'); return [L, D.join(''), due().length, ST.t, stars()]; }, d); await take(p, s); console.log(`  اليوم ${d}: الخطوات ${r[1]}، الأسئلة العائدة ${r[2]}، التمر ${r[3]}، النجوم ${r[4]}`); if (d === 2 && !r[0].startsWith('q')) note(`اليوم ${d}`, 'لا أسئلة عائدة مع أنه أخطأ في اليوم الأول'); done++; }
    await p.close();
  },
  async move(b) { /* الحفظ: رمز النقل، وحفظ تالف، ونافذتان */
    const s = '390x844', p = await open(b, s); p.where = 'الحفظ';
    const r = await p.evaluate(async () => { BOT.fresh(); const o = []; ['{', 'null', '[]', '{"s":5,"h":"x","q":null,"t":"abc"}', '{"s":{"hijra-9":{"st":9}},"t":-5,"horse":"x"}'].forEach(x => { try { localStorage.setItem(KEY, x); SV.load(); if (!(ST.t >= 0) || typeof ST.s !== 'object' || !(stars() >= 0)) o.push('حفظ تالف لم يُصلح: ' + x); } catch (e) { o.push('حفظ تالف أوقف البرنامج: ' + x + ' ' + e.message); } }); BOT.fresh(); go('camp'); return o; }); r.forEach(m => note('الحفظ', m)); done++; await p.close();
  },
  async voice(b) { /* الأصوات: كل مقطع في الحزم يُفك، والراوي يقول أسطر القصة، ولا شيء من خارج البرنامج */
    if (!fs.existsSync(path.join(ROOT, 'light-caravan/voices/packs.json'))) return console.log('  لا أصوات بعد'); const p = await open(b, '390x844'); p.where = 'الأصوات';
    const r = await p.evaluate(async () => { BOT.fresh(); await VO.load(); VO.unlock(); const c = VO.idx.c, K = Object.keys(c), o = { n: K.length, bad: [], miss: 0, all: 0, s: 0 }; const X = new OfflineAudioContext(1, 8, 24000), P = {}; for (const n of Object.keys(VO.idx.packs)) P[n] = await VO.pack(n);
      for (let i = 0; i < K.length; i += 40) await Promise.all(K.slice(i, i + 40).map(async k => { const [n, a, l] = c[k]; try { const d = await X.decodeAudioData(P[n].slice(a, a + l)); o.s += d.duration; if (d.duration < .5 || d.duration > 32) o.bad.push(k + ' ' + d.duration.toFixed(1)); } catch (e) { o.bad.push(k + ' لا يُفك'); } }));
      const T = []; STN.forEach(s => s.b.forEach(x => T.push(x))); HES.forEach(h => h.b.forEach(x => T.push(x))); T.forEach(x => { const t = x.k === 'n' || x.k === 'h' ? [x.k, x.t] : x.r ? ['n', x.r] : null; if (!t) return; o.all++; if (!VO.has(...t)) o.miss++; }); return o; });
    r.bad.forEach(m => note('الأصوات', m)); console.log(`  ${r.n} مقطعًا (${Math.round(r.s / 60)} دقيقة)، أسطر بلا مقطع: ${r.miss} من ${r.all}`); done++; await p.close();
  },
};
(async () => {
  await new Promise(r => server.listen(0, r)); base = `http://localhost:${server.address().port}`; const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), t0 = Date.now();
  for (const k of PARTS) { const t = Date.now(), n = bad.length; if (!RUN[k]) { console.log('لا جزء بهذا الاسم: ' + k); continue; } await RUN[k](b); console.log(`${bad.length === n ? '✓' : '✗'} ${k} (${Math.round((Date.now() - t) / 1000)} ث)`); }
  await b.close(); server.close(); console.log(bad.length ? `\n${bad.length} ملاحظة` : `\nكل شيء سليم (${done} تجربة في ${Math.round((Date.now() - t0) / 1000)} ثانية)`); process.exit(bad.length ? 1 : 0);
})();
