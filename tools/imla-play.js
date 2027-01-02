// يجرّب «روبو يشرح الإملاء» كله في متصفح: كل مشهد وجهاز، وكل محطة بأسئلتها، والكتابة والإملاء والألعاب والاختبار والصفحات والحفظ.
// يجيب صوابًا، ويخطئ في بعضها ليرى الدليل وعودة السؤال، ويفحص في كل خطوة: لا خطأ في الصفحة، ولا كلام مقطوع أو صغير أو خارج الشاشة،
// ولا زر أصغر من الإصبع، ولا سطر يقوله روبو وليس في قائمة التسجيل.
// الاستعمال: node tools/imla-play.js [الأجزاء: words scenes train kinds write games exam ask pages save voice] [--size 390x664] [--door A] [--shots مجلد]
//   بلا أجزاء: كلها معًا (نحو دقيقة ونصف).
const fs = require('fs'), path = require('path'), http = require('http'), { execFileSync } = require('child_process'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), A = process.argv.slice(2), opt = k => { const i = A.indexOf('--' + k); return i < 0 ? '' : A.splice(i, 2)[1]; };
const SIZE = opt('size'), SHOTS = opt('shots'), DOOR = opt('door'), ALL = ['words', 'scenes', 'train', 'kinds', 'write', 'games', 'exam', 'ask', 'pages', 'save', 'voice'], PARTS = A.length ? A : ALL;
const bad = [], count = {}; let base;
const note = (w, m) => { const s = `${w}: ${m}`; if (!bad.includes(s)) { bad.push(s); console.log('✗ ' + s); } };
const TYPE = { html: 'text/html; charset=utf-8', json: 'application/json', mp3: 'audio/mpeg', png: 'image/png' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
/* كل ما يُسجَّل: لا يطلب البرنامج سطرًا خارجه */
const tmp = path.join(require('os').tmpdir(), 'imla-lines-' + process.pid + '.json'); execFileSync('node', [path.join(__dirname, 'imla-check.js'), 'lines', tmp]); const LINES = JSON.parse(fs.readFileSync(tmp, 'utf8')).map(x => x.text); fs.unlinkSync(tmp);

/* ---------- ما يعمل داخل الصفحة ---------- */
const inside = ({ fast, real }) => {
  const w = ms => new Promise(r => setTimeout(r, ms)), P = window.PLY = { out: [], where: '', n: 0, said: new Set(), w, min: 99, over: 0 }; FAST = fast; document.head.append(el('<style>*,*:before,*:after{transition:none!important;animation-duration:1ms!important;animation-delay:0s!important;animation-iteration-count:1!important}.truck{animation:none!important}</style>'));
  P.bad = m => { const s = P.where + ': ' + m; if (!P.out.includes(s)) P.out.push(s); };
  P.until = async (f, ms, what) => { const t = performance.now(); while (performance.now() - t < ms) { const v = f(); if (v) return v; await w(6); } P.bad('لم يحدث: ' + what); return null; };
  if (!real) VO.clip = () => Promise.resolve(VO.ctx ? VO.ctx.createBuffer(1, 480, 24000) : null); /* مقطع قصير صامت بدل الكلمة، لتسرع التجربة؛ والأصوات نفسها في جزء voice */
  const say0 = VO.say; VO.say = function (t, o) { P.said.add(t); return say0.call(VO, t, o); };
  let deep = 0; for (const k in Q) { const f = Q[k]; Q[k] = (x, h, p) => { if (!deep) P.q = { k, x, h, p }; deep++; try { return f(x, h, p); } finally { deep--; } }; }
  const nm = n => (n.getAttribute('aria-label') || n.textContent || n.className || '').trim().replace(/\s+/g, ' ').slice(0, 34) + ' <' + (n.dataset.a || n.className || n.tagName) + '>';
  const vis = n => { const r = n.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return null; for (let x = n; x && x !== document.body; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .3) return null; } return r; };
  /* هل الظاهر على الشاشة سليم؟ */
  P.look = (o = {}) => {
    P.n++; const W = innerWidth, box = $('.veil') || document.body, k = n => { const b = n.closest('.fitb'); return b ? +b.dataset.k || 1 : 1; };
    if (document.documentElement.scrollWidth > W + 1) P.bad(`الصفحة أعرض من الشاشة بـ ${document.documentElement.scrollWidth - W}: ${[...document.querySelectorAll('.scr *')].filter(n => { const r = n.getBoundingClientRect(); return r.width && (r.left < -1 || r.right > W + 1) && !n.closest('svg'); }).slice(-3).map(nm).join(' | ')}`);
    for (const n of box.querySelectorAll('button,a[href],input,textarea')) {
      const r = vis(n); if (!r || n.closest('.toast')) continue; if (r.left < -2 || r.right > W + 2) P.bad('زر خارج الشاشة: ' + nm(n));
      const key = n.matches('.k,.sw,.wb1,.tab'), h = n.matches('.k') ? 39 : n.matches('.sw,.wb1') ? (innerHeight < 600 ? 28 : 34) : n.matches('.lev') ? 34 : 43.5; /* حول الرافعة عشر نقاط تُلمس أيضًا */ if (r.height < h || (!key && r.width < Math.min(h, 43.5))) P.bad(`زر صغير ${Math.round(r.width)}×${Math.round(r.height)}: ${nm(n)}`);
    }
    const WF = getComputedStyle(document.documentElement).getPropertyValue('--wd').split(',')[0].replace(/['"]/g, '').trim(); /* خط الواجهة يفصل الشدة عن حركتها */
    const T = [], walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT); let t; while ((t = walk.nextNode())) {
      if (!t.data.trim()) continue; const n = t.parentElement; if (!n || n.closest('svg,script,style,.toast,.flyl,option,textarea,.crate,.bwd')) continue; if (!vis(n)) continue; if (/\u0651[\u064b-\u0650]|[\u064b-\u0650]\u0651/.test(t.data) && !getComputedStyle(n).fontFamily.includes(WF)) P.bad('شدة وحركة بخط الواجهة: ' + t.data.trim().slice(0, 30));
      const g = document.createRange(); g.selectNodeContents(t); const R = [...g.getClientRects()].filter(x => x.width > 1); if (!R.length) continue; const fs = parseFloat(getComputedStyle(n).fontSize) * k(n); if (fs < P.min) { P.min = fs; P.minAt = P.where + ' «' + t.data.trim().slice(0, 20) + '»'; }
      if (fs < (o.min || 12.4)) P.bad(`خط صغير ${fs.toFixed(1)}: ${t.data.trim().slice(0, 26)}`);
      const L = Math.min(...R.map(x => x.left)), Z = Math.max(...R.map(x => x.right)); if (L < -2 || Z > W + 2) P.bad('كلام خارج الشاشة: ' + t.data.trim().slice(0, 30));
      const c = n.closest('.plt,button,.dlg,.op,.chip,.tag,.pan1 small'); if (c && !c.closest('.press') && !c.matches('.pan1 small')) { const b = c.getBoundingClientRect(); if (L < b.left - 3 || Z > b.right + 3) P.bad(`كلام يخرج من إطاره: ${t.data.trim().slice(0, 30)} في ${nm(c)}`); }
      for (const r of R) T.push([n, t.data.trim(), r.left, r.top + r.height * .3, r.right, r.bottom - r.height * .26]);
    }
    if (o.over !== 0) for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = T[i], b = T[j]; if (a[0] === b[0] || a[0].closest('.wd,.pw') && a[0].closest('.wd,.pw') === b[0].closest('.wd,.pw')) continue; const x = Math.min(a[4], b[4]) - Math.max(a[2], b[2]), y = Math.min(a[5], b[5]) - Math.max(a[3], b[3]); if (x > 4 && y > 4 && !a[0].closest('.vrd') && !b[0].closest('.vrd')) { const c = n => { for (let q = n; q; q = q.parentElement) { const s = getComputedStyle(q); if (s.position === 'sticky' || s.position === 'fixed') return true; } return false; }; if (c(a[0]) === c(b[0])) P.bad(`كلام فوق كلام: «${a[1].slice(0, 18)}» و«${b[1].slice(0, 18)}»`); } }
    const s = document.documentElement.scrollHeight - innerHeight; if (s > P.over) P.over = s; return s;
  };
  const tap = (s, h = P.q.h) => { const b = typeof s === 'string' ? h.querySelector(s) : s; if (!b) { P.bad('زر غير موجود: ' + s); return null; } if (b.disabled) { P.bad('زر معطّل: ' + nm(b)); return null; } b.click(); return b; };
  P.tap = tap;
  const mags = async (x, right) => { const h = P.q.h; if (!await P.until(() => h.querySelector('.mags .mag') && h._pick, 5000, 'حروف المغناطيس')) return; if (!right) { const b = [...h.querySelectorAll('.mags .mag')].find(b => b.dataset.l !== x.c); b.click(); await P.until(() => h.querySelector('.fb.no'), 4000, 'دليل الخطأ'); P.look(); } tap(`.mags .mag[data-l="${x.c}"]`); };
  const type = async (want, right, h = P.q.h) => { const p = h.querySelector('.pad')._pad; if (!right) { const c = [...want], j = c.length > 3 ? c.length - 2 : 0; c.splice(j, 1); p.set(c.join('')); p.ok(); await P.until(() => h.querySelector('.difw'), 3000, 'تصحيح الكتابة'); P.look(); await w(30); } p.set(''); for (const c of want) p.key(c); if (p.own && p.v !== want) P.bad(`اللوحة كتبت «${p.v}» بدل «${want}»`); p.ok(); };
  const two = async (good, wrong, right, h = P.q.h) => { if (!right) { tap(typeof wrong === 'function' ? wrong() : wrong); await w(20); } tap(typeof good === 'function' ? good() : good); };
  const SOLVE = {
    pick: mags, ya: mags,
    async proof(x, right) { await two('[data-a="pf"][data-k="1"]', '[data-a="pf"][data-k="0"]', right); await mags(x, true); },
    async spell(x, right) { await two(`[data-a="sp"][data-l="${x.c}"]`, () => [...P.q.h.querySelectorAll('[data-a="sp"]')].find(b => b.dataset.l !== x.c), right); },
    async find(m, right) { const h = P.q.h, G = { maq: ['avy', 'amy', 'aln'], mem: ['amy'], wasl: ['bs', 'bl'] }[m].flatMap(k => POOL[k]).map(o => m === 'maq' ? WD(o, { plain: 1 }) : HOLE(o)).map(s => el(s).outerHTML), B = [...h.querySelectorAll('[data-a="fd"]')], ok = b => G.includes(b.querySelector('.wd').outerHTML), R = B.filter(ok); if (R.length !== 4) P.bad(`${m}: الكلمات الصحيحة ${R.length}`); if (!right) tap(B.find(b => !R.includes(b))); for (const b of R) { tap(b); await w(4); } },
    async hear(x, right) { await two(`[data-a="hq"][data-l="${x.c}"]`, () => [...P.q.h.querySelectorAll('[data-a="hq"]')].find(b => b.dataset.l !== x.c), right); },
    async stop(x, right) { if (!right) tap('.op2[data-k="0"]'); for (const n of ['r', 'g']) tap(`.op2[data-n="${n}"][data-k="1"]`); },
    async strong(x, right) { if (!P.q.h.querySelector('.wq')) return mags(x, right); await two('.wq[data-k="1"]', '.wq[data-k="0"]', right); await mags(x, true); },
    async fix(x, right) { const h = P.q.h, W = parts(x.txt), B = [...h.querySelectorAll('.sw')], k = B.findIndex((b, i) => b.textContent !== (ST.set.tash ? W[i].w : bare(W[i].w))); if (k < 0) return P.bad('لا خطأ في الجملة: ' + x.w); if (!right) { tap(B[k ? 0 : 1]); await w(10); } tap(B[k]); await mags(wordIn(x, W[k].w), true); },
    async gap(x, right) { await two('[data-a="gp"][data-i="0"]', '[data-a="gp"][data-i="1"]', right); },
    async build(x, right) { await two('[data-a="bd"][data-l="ت"]', '[data-a="bd"][data-l="ه"]', right); },
    async write(x, right) { await type(bare(x.w), right); }, async writex(x, right) { await type(bare(x.z), right); }, async writeS(x, right) { await type(bare(x.w), right); },
  };
  P.solve = async right => { const { k, x, h } = P.q; P.look(); await SOLVE[k](x, right); await P.until(() => h.querySelector('.nxt') || !h.isConnected, 9000, `زر التالي بعد ${k} ${x.w || x.z || x}`); if (h.isConnected) P.look(); return h; };
  /* يلعب قائمة أسئلة حتى آخرها؛ كل كم سؤال يخطئ (0: لا يخطئ) */
  P.run = async (every, max = 80) => { let n = 0, back = 0, last = null, slips = 0, wrong = 0; while (n < max) { await P.until(() => $('.stage .finb,.v-fin') || (P.q && P.q.h !== last && P.q.h.isConnected), 6000, 'السؤال التالي'); if ($('.stage .finb,.v-fin')) break; const q = P.q, was = P.where; last = q.h; const again = !!$('.rt1', q.h); if (again) back++; P.where = `${was} ${q.k} ${q.x.w || q.x.z || q.x}`; const right = again || !every || n % every !== 1; if (!right) { wrong++; if (q.k !== 'writeS') slips++; } await P.solve(right); P.where = was; n++; const b = $('.nxt button', q.h); if (b) b.click(); await w(5); } if (n >= max) P.bad('الأسئلة لا تنتهي'); return { n, back, slips, wrong }; };
};

const errs = (p, w) => { p.on('pageerror', e => note(w(), 'خطأ في الصفحة: ' + e.message + ' ' + ((e.stack || '').split('\n')[1] || '').trim())); p.on('console', m => { if (m.type() === 'error' && !/404|Failed to load/.test(m.text())) note(w(), 'console: ' + m.text().slice(0, 160)); }); };
const open = async (b, size, o = {}) => { const [width, height] = size.split('x').map(Number), c = o.ctx || await b.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion: o.still ? 'reduce' : 'no-preference' }), p = await c.newPage(); p.where = size; errs(p, () => p.where); if (o.init) await p.addInitScript(o.init); await p.goto(base + '/robo-imla.html'); await p.evaluate(inside, { fast: o.fast || 30, real: o.real }); return p; };
/* ما وجده الفحص داخل الصفحة، والأسطر التي ليست في قائمة التسجيل */
const take = async (p, w, part) => { const r = await p.evaluate(() => { const r = { out: PLY.out.splice(0), n: PLY.n, said: [...PLY.said], min: PLY.min, minAt: PLY.minAt, over: PLY.over }; PLY.n = 0; PLY.said.clear(); return r; }); r.out.forEach(m => note(w, m)); r.said.filter(t => !LINES.includes(t)).forEach(t => note(w, 'سطر ليس في قائمة التسجيل: ' + t)); count[part] = (count[part] || 0) + r.n; return r; };
const pool = async (n, jobs) => { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < jobs.length) await jobs[i++](); })); };
const shot = async (p, n) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, n + '.png') }); } };
const doors = () => DOOR ? [...DOOR] : ['A', 'B', 'C', 'D'];
const SEED = `for(const l of LESSONS.slice(0,9)){ST.s[l.id]={st:1+l.i%3,p:80,n:1,d:day()}};ST.bot={head:1,arms:1,feet:1,eyes:1,ant:1,body:1,col:1};[2,1,3].forEach((n,i)=>{ST.day[later(-i)]={m:8+i*5,a:30,ok:24}});RULES.forEach((r,i)=>{if(i%3)ST.r[r[0]]={a:20,ok:Math.min(20,9+i)}});ST.t=[{d:day(),s:17,of:20,b:{A:[5,5],B:[4,5],C:[4,5],D:[4,5]}}];WORDS.slice(40,48).forEach((o,i)=>{ST.q[o.id]={b:0,d:day(),n:1+i}});ST.q[LINES[3].id]={b:0,d:day(),n:1};ST.q[GAPS[2].id]={b:0,d:day(),n:1};ST.q[JOINS[1].id]={b:0,d:day(),n:1};SV.save();`;

const RUN = {
  /* كل كلمة في جهازها وفي ثلاثة أسئلة: هل تتسع لها الشاشة؟ */
  async words(b) {
    const S = SIZE ? [SIZE] : ['360x640', '390x844', '820x1180', '1080x740']; await pool(4, S.map(s => async () => {
      const p = await open(b, s); p.where = s; await p.evaluate(async doors => {
        const P = PLY; document.head.append(el('<style>*,*:before,*:after{animation:none!important}</style>')); for (const d of doors) {
          go('lab', d); await P.w(20); const h = $('.dvh'); for (const o of WORDS.filter(o => o.t === d && o.L !== 'yy')) { P.where = `الجهاز ${o.w}`; device(o, h); $('.dv', h).classList.add('on', 's1', 's2', 's3', 's4', 'grn'); P.look({ over: 0 }); const D = $('.dv', h); if (D.scrollWidth > D.clientWidth + 2) P.bad(`الجهاز أعرض من مكانه بـ ${D.scrollWidth - D.clientWidth}`); const R = $('.road', h); if (R) { const w = $('.cab', h).getBoundingClientRect(), z = $('.two', h).getBoundingClientRect(), q = R.getBoundingClientRect(); if (w.right > q.right + 2 || z.left < q.left - 2) P.bad('الشاحنة أطول من الطريق'); } }
          go('door', d); const st = el('<div class="stage qs"></div>'); $('.scr').replaceChildren(st); for (const o of WORDS.filter(o => o.t === d)) for (const k of o.L === 'yy' ? ['ya'] : ['pick', 'spell', 'write']) { P.where = `${k} ${o.w}`; const h = el('<section class="qhost"></section>'); st.replaceChildren(h); Q[k](o, h, { hint: 1, quiet: 1, first() { }, word() { }, done() { } }); P.look({ over: 0 }); }
        }
      }, doors()); await take(p, s, 'words'); await p.context().close();
    }));
  },
  /* كل مشهد في كل محطة، وكل كلمة في المختبر */
  async scenes(b) {
    const S = { A: ['390x664', '1180x820'], B: ['375x553', '820x1180'], C: ['390x844', '1080x740'], D: ['360x640', '1024x768'] };
    await pool(4, doors().flatMap(d => (SIZE ? [SIZE] : S[d]).map(s => async () => {
      const p = await open(b, s), ids = await p.evaluate(d => DR[d].st.filter(l => l.sc.length).map(l => l.id), d); let worst = 0;
      for (const id of ids) {
        p.where = `${s} ${id}`; await p.evaluate(async id => {
          const P = PLY, l = LS[id]; for (let i = 0; i < l.sc.length; i++) {
            const k = l.sc[i].v[0]; P.where = `${id}.${i} ${k}`; if (!i) { ST.at = null; go('st', id); } else $('.ctl [data-a="sh:1"]').click(); await P.until(() => SHOW && SHOW.i === i && $('.ctl .bt.beat'), 14000, 'انتهاء المشهد'); await P.w(30);
            P.look({ min: innerHeight < 600 ? 9 : innerWidth < 700 ? 10.5 : 12.4 }); const L = $$('.labr .chip'); if (k.endsWith('lab')) { if (L.length < 4) P.bad('كلمات المختبر قليلة'); for (const c of L) { const n = L.indexOf(c); $$('.labr .chip')[n].click(); await P.until(() => $$('.labr .chip')[n].classList.contains('done') && $('.lns').textContent.trim(), 14000, 'كلمة المختبر ' + c.getAttribute('aria-label')); P.look({ min: innerHeight < 600 ? 9 : innerWidth < 700 ? 10.5 : 12.4 }); } } else if ($('.bin .lev')) { $('.bin .lev').click(); await P.until(() => $('.ctl .bt.beat') || 1, 100, ''); }
          } $('.ctl [data-a="sh:-1"]').click(); await P.w(20); if (SHOW.i !== l.sc.length - 2 && l.sc.length > 1) P.bad('زر السابق لا يعمل'); $('.ctl [data-a="sh:1"]').click(); await P.w(20); $('.ctl [data-a="sh:1"]').click(); await P.until(() => $('.stage.qs .qhost'), 3000, 'التدريب بعد الشرح');
        }, id); const r = await take(p, s, 'scenes'); worst = Math.max(worst, r.over); await shot(p, `scene-${id}-${s}`);
      } if (worst > 24) note(s, `شاشات الشرح تحتاج إلى تمرير ${worst}`); await p.context().close();
    })));
  },
  /* كل محطة: يجيب كل أسئلتها حتى النجوم والقطعة الجديدة */
  async train(b) {
    await pool(4, doors().map((d, j) => async () => {
      const s = SIZE || ['390x664', '360x640', '820x1180', '1180x820'][j], p = await open(b, s), ids = await p.evaluate(d => DR[d].st.map(l => l.id), d);
      for (const [n, id] of ids.entries()) {
        p.where = `${s} ${id}`; const r = await p.evaluate(async ([id, every]) => {
          const P = PLY; P.where = id; ST.at = { st: id, i: 90 }; P.q = null; go('st', id); const r = await P.run(every); await P.until(() => $('.v-fin'), 4000, 'شاشة النجوم'); await P.w(40); P.look(); const x = ST.s[id]; if (!x) P.bad('لم تُحفظ النجوم'); else if (every ? x.st > 2 : x.st !== 3) P.bad(`النجوم ${x.st} والنسبة ${x.p}`); if (every && r.back !== r.slips) P.bad(`أخطأ ${r.slips} وعاد إليه ${r.back}`); const l = LS[id], pt = partOf(l); if (!$('.gift')) P.bad('لا قطعة جديدة'); if (!hasPart(pt[0], pt[1])) P.bad('القطعة لم تُفتح'); if (ST.at) P.bad('المكان لم يُمسح'); return r;
        }, [id, n % 2 ? 0 : 3]); if (r.n < 6) note(id, 'أسئلة قليلة: ' + r.n); await take(p, s, 'train'); await shot(p, `fin-${id}`);
      } await p.context().close();
    }));
  },
  /* كل نوع من الأسئلة بكلمات كثيرة، في أضيق شاشة وأوسعها */
  async kinds(b) {
    const S = SIZE ? [SIZE] : ['360x640', '1080x740']; await pool(4, S.flatMap(s => [0, 1].map(half => async () => {
      const p = await open(b, s); p.where = s; await p.evaluate(async half => {
        const P = PLY, W = o => WORDS.filter(o), long = A => [...A].sort((a, b) => b.w.length - a.w.length), few = (A, n) => [...long(A).slice(0, n), ...mixUp(A).slice(0, n)];
        const L = [...'ABCD'].flatMap(d => { const X = W(o => o.t === d && o.L !== 'yy'); return few(X, 4).map(o => ['pick', o]).concat(few(X, 3).map(o => ['spell', o]), few(X, 2).map(o => ['write', o])); }).concat(few(POOL.yy, 3).map(o => ['ya', o]), few(W(o => o.t === 'A' && 'vtnp'.includes(o.k) && o.ev && o.L !== 'yy'), 5).map(o => ['proof', o]), few(W(o => o.t === 'B' && !'3456'.includes(o.k)), 5).map(o => ['hear', o]), few(W(o => o.t === 'C'), 5).map(o => ['stop', o]), few(W(o => o.t === 'D'), 6).map(o => ['strong', o]), [['find', 'maq'], ['find', 'mem'], ['find', 'wasl']], long(LINES).slice(0, 6).concat(mixUp(LINES).slice(0, 6)).map(x => ['fix', x]), GAPS.map(x => ['gap', x]), JOINS.map(x => ['build', x]), JOINS.slice(0, 5).map(x => ['writex', x]), long(LINES).slice(0, 3).map(x => ['writeS', x])).filter((_, i) => i % 2 === half);
        for (const [i, [k, x]] of L.entries()) { P.where = `${k} ${x.w || x.z || x}`; ST.at = null; go('door', 'A'); const h = el('<section class="qhost"></section>'), st = el('<div class="stage qs"></div>'); $('.scr').replaceChildren(st); st.append(h); let done = 0, first = null; Q[k](x, h, { st: x.st, hint: 1, first: ok => { if (first !== null && k !== 'fix') P.bad('حُسبت أول محاولة مرتين'); first = ok; }, word() { }, done: a => { done++; h.append(el('<div class="nxt"><button class="bt g">التالي</button></div>')); } }); const right = i % 3 !== 1; await P.w(10); await P.solve(right); if (first !== right) P.bad(`أول محاولة ${first} والمتوقع ${right}`); if (done !== 1) P.bad('انتهى ' + done + ' مرة'); }
      }, half); await take(p, s, 'kinds'); await p.context().close();
    })));
  },
  /* غرفة الإملاء: كلمات وجمل وورق، ولوحة الجهاز، والكتابة من لوحة خارجية */
  async write(b) {
    const J = [['w:ABCD', '360x640', 3], ['w:D', '1180x820', 0], ['s:ABCD', '390x664', 2], ['s:C', '820x1180', 0]]; await Promise.all(J.map(async ([a, s, every]) => {
      const p = await open(b, SIZE || s); p.where = `إملاء ${a} ${s}`; await p.evaluate(async ([a, every]) => { const P = PLY; P.where = 'إملاء ' + a; P.q = null; go('dic', a); const r = await P.run(every); await P.w(30); P.look(); const n = a[0] === 'w' ? 8 : 4; if (r.n !== n + r.slips) P.bad(`عدد الأسئلة ${r.n}`); if (ST.dic !== n - r.wrong) P.bad('عدد الصحيح المحفوظ ' + ST.dic); }, [a, every]); await take(p, s, 'write'); await p.context().close();
    }));
    const p = await open(b, '390x664'); p.where = 'إملاء الورق'; await p.evaluate(async () => { const P = PLY; P.where = 'إملاء الورق'; go('dic', 'p:ABCD'); for (let i = 0; i < 8; i++) { P.look(); $('[data-a="pn:1"]').click(); await P.w(10); } P.look(); for (let j = 0; j < 8; j++) $(`[data-a="${j % 3 ? 'py' : 'px'}:${j}"]`).click(); await P.w(30); P.look(); $('[data-a="pdone"]').click(); await P.w(20); P.look(); if (ST.dic !== 5) P.bad('الصحيح ' + ST.dic); if (Object.keys(ST.q).length !== 3) P.bad('الأخطاء المحفوظة ' + Object.keys(ST.q).length); });
    await take(p, 'الورق', 'write'); await p.evaluate(async () => { const P = PLY; P.where = 'لوحة خارجية'; ST.set.kb = 0; go('dic', 'w:A'); await P.w(30); }); const keys = L => p.evaluate(L => L.forEach(k => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }))), L); await keys([...'رمى']); let v = await p.evaluate(() => $('.pad')._pad.v); if (v !== 'رمى') note('لوحة خارجية', 'كتبت ' + v); await keys(['Backspace', 'ى', 'Shift']); v = await p.evaluate(() => $('.pad')._pad.v); if (v !== 'رمى') note('لوحة خارجية', 'المسح: ' + v); await keys(['Enter']); await p.waitForTimeout(60); if (!await p.evaluate(() => !!$('.difw,.fb'))) note('لوحة خارجية', 'زر الإدخال لا يصحّح');
    await p.evaluate(async () => { ST.set.kb = 1; go('dic', 'w:A'); await PLY.w(120); PLY.where = 'لوحة الجهاز'; PLY.look(); }); await p.fill('.wi', 'كَلِمه '); await p.press('.wi', 'Enter'); await p.waitForTimeout(80); if (!await p.evaluate(() => !!$('.difw'))) note('لوحة الجهاز', 'لم تُصحّح'); await take(p, 'لوحة الجهاز', 'write'); await p.context().close();
  },
  async games(b) {
    const G = { belt: '360x640', goal: '390x664', hunt: '820x1180', pair: '390x844', dash: '1180x820', duel: '768x1024' }; await pool(4, Object.entries(G).flatMap(([g, s]) => [[g, s, 'ABCD', 0], [g, g === 'duel' ? '390x844' : s === '360x640' ? '1080x740' : '360x640', one4(g), 1]]).map(([g, s, d, slip]) => async () => {
      const p = await open(b, SIZE || s, { fast: g === 'belt' ? 6 : 20 }); p.where = `لعبة ${g} ${s}`; await p.evaluate(async ([g, d, slip]) => {
        const P = PLY; P.where = `لعبة ${g} ${d}`; GSEL.d = d; let cur = null; const bag0 = bagOf; go('game', g); P.look(); $('[data-a="gstart"]').click(); await P.w(20); const st = $('.gst'), word = () => { const h = $$('.wd', st); for (const n of h) { if (!$('.slot', n)) continue; const s = n.outerHTML; const o = WORDS.find(o => el(HOLE(o)).outerHTML === s && d.includes(o.t) && $$('.mag,.tg', st).some(b => b.dataset.l === o.c)); if (o) return o; } return null; }; let n = 0;
        const end = () => $('.stage .finb'); if (g === 'belt') { while (!end() && n < (slip ? 4 : 30)) { const a = $('.crate.act', st); if (!a || !$('.mags', st)) { await P.w(12); continue; } const o = word(); if (!o) { await P.w(12); continue; } if (n % 4 === 0) P.look({ over: 0 }); $(`.mag[data-l="${o.c}"]`, st).click(); n++; await P.w(60); } const t = performance.now(); while (!end() && performance.now() - t < 16000) await P.w(30); if (n < 3) P.bad('الحزام لم يقبل شيئًا'); }
        if (g === 'goal') { let last = null; while (!end() && n < 14) { const o = await P.until(() => end() || (word() !== last || n === 0) && word(), 6000, 'الركلة'); if (end() || !o) break; last = o; P.look({ over: 0 }); const k = slip && n % 3 === 1; [...st.querySelectorAll('.tg')].find(b => k ? b.dataset.l !== o.c : b.dataset.l === o.c).click(); n++; await P.until(() => end() || word() !== o && word(), 6000, 'الركلة التالية'); } }
        if (g === 'hunt') { for (let pg = 0; pg < 3 && !end(); pg++) { await P.until(() => end() || st._gh && $('.wall', st), 6000, 'اللوحة'); if (end()) break; P.look(); if (slip) { const T = $$('.sw', st).slice(0, 9); for (const b of T) { if (end() || !st._gh) break; b.click(); await P.w(15); } break; } for (const b of $$('.sw', st)) { const x = LINES.find(x => parts(x.txt).length === $$('.sw', b.parentNode).length && parts(x.txt).filter((q, i) => q.w === $$('.sw', b.parentNode)[i].textContent).length >= parts(x.txt).length - 1); const i = $$('.sw', b.parentNode).indexOf(b); if (x && parts(x.txt)[i].w !== b.textContent) { b.click(); n++; await P.w(8); } } await P.until(() => end() || !st._gh || $$('.sw', st).length === 0, 200, 'x').catch(() => 0); await P.w(160); P.out = P.out.filter(m => !m.endsWith('لم يحدث: x')); } }
        if (g === 'pair') { const C = () => $$('.card', st), key = c => c.querySelector('.fr').innerHTML; const seen = {}; let guard = 0; const T = C(), W = T.map((c, j) => [c, j]); P.look({ over: 0 }); while (!end() && guard++ < 60) { const open = C().filter(c => !c.classList.contains('done')); if (!open.length) { await P.w(30); continue; } const a = open[0]; for (const b of open.slice(1)) { if (a.classList.contains('done')) break; a.click(); await P.w(6); b.click(); await P.w(1); await P.until(() => a.classList.contains('done') || (!a.classList.contains('up') && !b.classList.contains('up')), 4000, 'البطاقتان'); await P.w(12); } } }
        if (g === 'dash') { while (!end() && n < 400) { const o = word(); if (!o) { await P.w(8); continue; } if (n < 3) P.look({ over: 0 }); const k = slip && n % 4 === 1; const b = $$('.mag', st).find(b => k ? b.dataset.l !== o.c : b.dataset.l === o.c); if (b) b.click(); n++; await P.w(14); } }
        if (g === 'duel') { while (!end() && n < 60) { const o = word(); if (!o || $('.win', st)) { await P.w(8); continue; } if (n < 2) P.look({ over: 0 }); const i = n % 3 ? 0 : 1; if (slip && n % 4 === 1) { [...$$(`.s${1 - i} .mag`, st)].find(b => b.dataset.l !== o.c).click(); await P.w(5); if (!$(`.s${1 - i} .mw`, st).classList.contains('frz')) P.bad('الخطأ لم يوقف اللاعب'); } $(`.s${i} .mag[data-l="${o.c}"]`, st).click(); n++; await P.until(() => end() || word() !== o || !$('.mag', st), 4000, 'الجولة'); await P.w(20); } }
        await P.until(end, 12000, 'نهاية اللعبة'); await P.w(40); P.look(); if (!ST.g[g] || ST.g[g].n !== 1) P.bad('اللعبة لم تُحفظ'); if (!slip && g !== 'duel' && !ST.g[g].hi) P.bad('بلا نتيجة');
      }, [g, d, slip]); await take(p, s, 'games'); await shot(p, `game-${g}-${s}`); await p.context().close();
    }));
  },
  async exam(b) {
    const J = [['ABCD', '390x664', 0], ['ABCD', '1180x820', 4], ['D', '360x640', 0], ['B', '820x1180', 3]]; await Promise.all(J.map(async ([d, s, every]) => {
      const p = await open(b, SIZE || s); p.where = `اختبار ${d}`; await p.evaluate(async ([d, every]) => {
        const P = PLY; P.where = 'اختبار ' + d; go('exam', d); let last = null, wrong = 0; for (let n = 0; n < 20; n++) { await P.until(() => P.q && P.q.h !== last && P.q.h.isConnected, 4000, 'السؤال ' + n); const { k, x, h } = P.q; last = h; P.look(); if ($('.hint[data-a^="devhint"]', h)) P.bad('مساعدة في الاختبار'); const right = !every || n % every !== 1; if (!right) wrong++; if (k === 'write') { const p1 = $('.pad', h)._pad; p1.set(right ? bare(x.w) : 'كلمة'); p1.ok(); } else { if (k === 'pick') $$('.mag', h).find(b => (b.dataset.l === x.c) === right).click(); if (k === 'spell') $$('.op', h).find(b => (b.dataset.l === x.c) === right).click(); if (k === 'gap') $(`[data-a="gp"][data-i="${right ? 0 : 1}"]`, h).click(); await P.until(() => !$('.nxt .bt', h).disabled, 2000, 'زر التالي'); if ($('.fb', h)) P.bad('ظهر التصحيح في الاختبار'); $('.nxt .bt', h).click(); } }
        await P.until(() => $('.v-result'), 4000, 'النتيجة'); await P.w(60); P.look(); const t = ST.t[ST.t.length - 1]; if (!t || t.of !== 20 || t.s !== 20 - wrong) P.bad(`الدرجة ${t && t.s} والمتوقع ${20 - wrong}`); if ($$('.crl li').length !== 20) P.bad('التصحيح ناقص'); if (!every) { $('[data-a^="crt"]').click(); await P.w(80); P.look(); if (!$('.cert')) P.bad('لا شهادة'); $('[data-x]').click(); } if ([...d].reduce((a, k) => a + t.b[k][1], 0) !== 20) P.bad('توزيع الأبواب');
      }, [d, every]); await take(p, s, 'exam'); await shot(p, `result-${d}-${s}`); await p.context().close();
    }));
  },
  /* اسأل روبو: كلمات القوائم كلها، ثم كل طريق في شجرة الأسئلة */
  async ask(b) {
    const p = await open(b, SIZE || '390x664', { fast: 60 }), q = await open(b, '1080x740', { fast: 60 }); await Promise.all([(async () => {
      p.where = 'اسأل روبو'; await p.evaluate(async () => {
        const P = PLY; P.where = 'اسأل'; for (const o of WORDS.filter(o => o.L !== 'yy')) { const A = findW(o.s); if (!A.some(x => x.w === o.w || x.s === o.s)) P.bad('لا يعرف ' + o.w); const c = WRONG[o.t][o.c].map(z => bare(swap(o.w, o.i, z))); for (const s of c) if (!findW(s).some(x => x.s === o.s) && !WORDS.some(x => x.s === s)) P.bad(`لا يعرف ${o.s} إذا كُتبت ${s}`); }
        go('ask'); await P.w(10); P.look(); for (const t of ['رمي', 'مدرسه', 'إسم', 'الشجره', 'سأل', 'انت']) { P.where = 'اسأل ' + t; const pd = $('.pad')._pad; pd.set(t); pd.ok(); await P.until(() => $('.askr .res .wd'), 3000, 'الجواب'); if ($('.askr .lns')) await P.until(() => $('.askr .lns').textContent.trim(), 9000, 'سطر الجهاز'); P.look(); $('[data-a="ar"]').click(); await P.w(10); }
      });
    })(), (async () => {
      q.where = 'شجرة الأسئلة'; await q.evaluate(async () => {
        const P = PLY; let ends = 0; const walk = (x, path, s, k) => { if (typeof x === 'function') return P.bad('دالة لم تُحسب ' + path); if (x.c) { ends++; if (!LNAME[x.c]) P.bad('حرف غير معروف ' + path); if (!x.w || (!WHY[x.w] && !/\s/.test(x.w))) P.bad('نتيجة بلا سبب ' + path + ' ' + x.w); return; } if (!x.q || !x.o || !x.o.length) return P.bad('سؤال ناقص ' + path); x.o.forEach(([a, y]) => walk(y, path + ' ← ' + a, s, k)); };
        for (const s of ['بنفسجى', 'كندا', 'استكشفوا', 'مدينتنا', 'طمأنينة', 'سماء', 'هيئات', 'مروءات', 'توأم', 'يبدأ', 'شاطئ', 'دعا', 'قرى']) for (const [k, i] of spotsOf(s)) walk(TREE[k](s, i), s, s, k); if (ends < 60) P.bad('نهايات قليلة ' + ends);
        for (const t of ['بنفسجى', 'طمأنينة', 'استكشاف', 'سماء', 'قلم', 'هيئات', 'ويا']) { P.where = 'اسأل ' + t; go('ask'); await P.w(10); const pd = $('.pad')._pad; pd.set(t); pd.ok(); await P.w(20); P.look(); const tabs = Math.max(1, $$('.tab').length); if ($('.nd')) for (let i = 0; i < tabs; i++) { if ($$('.tab')[i]) $$('.tab')[i].click(); for (let g = 0; g < 7 && $('.nd .op'); g++) { P.look(); const B = $$('.nd .op'); B[(g + i) % B.length].click(); await P.w(30); } if (!$('.nd .fb')) P.bad('لم يصل إلى حرف'); P.look(); } }
      });
    })()]); await take(p, 'اسأل', 'ask'); await take(q, 'اسأل', 'ask'); await p.context().close(); await q.context().close();
  },
  /* كل صفحة بستة مقاسات */
  async pages(b) {
    const S = SIZE ? [SIZE] : ['360x640', '390x844', '744x1133', '1180x820', '844x390', '1440x900']; await pool(4, S.map(s => async () => {
      const p = await open(b, s); p.where = s; const L = ['home', 'door:A', 'door:B', 'door:C', 'door:D', 'lab:A', 'lab:B', 'lab:C', 'lab:D', 'cards:A', 'cards:B', 'cards:C', 'cards:D', 'dict', 'play', 'bot', 'bot:col', 'test', 'grown', 'rev', 'ask', ...['belt', 'goal', 'hunt', 'pair', 'dash', 'duel'].map(g => 'game:' + g)];
      for (const seed of [0, 1]) { if (seed) await p.evaluate(x => { (0, eval)(x); }, SEED); for (const n of L) { p.where = `${s} ${n}`; await p.evaluate(async ([n, seed]) => { const P = PLY; P.where = n + (seed ? ' (بعد التقدم)' : ''); const [a, ...r] = n.split(':'); go(a, r.join(':') || undefined); await P.w(a === 'home' ? 150 : 40); P.look({ over: a === 'home' ? 0 : 1 }); if (a === 'lab') { $('.lev') ? $('.lev').click() : 0; await P.until(() => $('.lns').textContent.trim(), 9000, 'المختبر'); await P.w(60); P.look(); } }, [n, seed]); if (seed) await shot(p, `${n.replace(':', '-')}-${s}`); } }
      await p.evaluate(async () => { const P = PLY; P.where = 'المراجعة'; P.q = null; go('rev'); const r = await P.run(4); if (r.n < 11) P.bad('أسئلة المراجعة ' + r.n); await P.w(30); P.look(); }); await take(p, s, 'pages'); await p.context().close();
    }));
  },
  /* الحفظ: إعادة الفتح، والرمز، وحفظ تالف، ونافذتان، والمراجعة على أيام، والمسح */
  async save(b) {
    const c = await b.newContext({ viewport: { width: 390, height: 664 } }), p = await open(b, '390x664', { ctx: c }); p.where = 'الحفظ'; const ok = (x, m) => { count.save = (count.save || 0) + 1; if (!x) note('الحفظ', m); };
    await p.evaluate(x => { (0, eval)(x); }, SEED); const a = await p.evaluate(() => JSON.stringify(ST)); await p.reload(); ok(a === await p.evaluate(() => JSON.stringify(ST)), 'تغيّر بعد إعادة الفتح'); const code = await p.evaluate(() => SV.code()); ok(await p.evaluate(x => JSON.stringify(SV.read(x)) === JSON.stringify(ST), 'نص قبله ' + code + '\n'), 'الرمز لا يعيد ما فيه'); ok(await p.evaluate(x => SV.read(x.slice(0, 60)) === null && SV.read('') === null && SV.read('IMLA1:abc') === null, code), 'رمز ناقص قُبل');
    for (const x of ['{', 'null', '[]', '"x"', '{"v":1,"s":{"a1":5,"zz":{"st":9}},"q":{"x":1,"L2":null},"day":{"k":1},"t":[1,null,{}],"at":{"st":"q"},"set":{"vo":"a"},"bot":[1],"g":{"belt":null}}']) { await p.evaluate(x => localStorage.setItem(KEY, x), x); await p.reload(); ok(await p.evaluate(() => !!$('.v-home .go1') && ST.v === 1 && typeof ST.set.vo === 'number'), 'حفظ تالف أوقف البرنامج: ' + x.slice(0, 20)); for (const g of ['door:A', 'grown', 'test', 'bot', 'play', 'rev']) await p.evaluate(g => ACT.go(g), g); }
    await p.evaluate(x => localStorage.setItem(KEY, x), a); await p.reload(); const q = await c.newPage(); errs(q, () => 'النافذة الثانية'); await q.goto(base + '/robo-imla.html'); await q.evaluate(() => { ST.s.d6 = { st: 3, p: 99, n: 1, d: day() }; SV.save(); }); await p.waitForTimeout(120); ok(await p.evaluate(() => !!ST.s.d6), 'النافذة الأولى لم تأخذ ما كتبته الثانية'); await q.close();
    /* المراجعة: كلمة أخطأ فيها تعود الآن ثم بعد ١ و٣ و٧ و١٤ و٣٠ */
    ok(await p.evaluate(() => { ST = FRESH(); const id = WORDS[5].id, t0 = Date.parse('2027-01-10T12:00:00'), D = [], at = n => { NOW = t0 + n * 864e5; }; at(0); note(id, false, 'a3'); let n = 0; while (ST.q[id] && n < 90) { at(n); if (due().includes(id)) { D.push(n); note(id, true, 'a3'); } n++; } NOW = null; return D.join() === '0,1,4,11,25,55'; }), 'أيام المراجعة ليست كما يجب');
    ok(await p.evaluate(() => { ST = FRESH(); const id = WORDS[5].id; NOW = Date.parse('2027-01-10T12:00:00'); note(id, false, 'a3'); note(id, true, 'a3'); NOW += 864e5; note(id, false, 'a3'); const x = ST.q[id].b === 0 && ST.q[id].n === 2 && due().includes(id); NOW = null; return x; }), 'الخطأ في المراجعة لا يعيدها إلى الأول');
    await p.evaluate(x => localStorage.setItem(KEY, x), a); await p.reload(); await p.evaluate(inside, { fast: 30 }); await p.evaluate(() => go('grown')); await p.evaluate(async () => { ACT.wip(); await PLY.w(30); PLY.where = 'المسح'; PLY.look(); const m = $('.dlg').textContent.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).match(/(\d) × (\d)/); $('.one1').value = '1'; $('[data-ok]').click(); await PLY.w(10); if (!Object.keys(ST.s).length) PLY.bad('مُسح بجواب خطأ'); $('.one1').value = String(m[1] * m[2]).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]); $('[data-ok]').click(); await PLY.w(10); if (Object.keys(ST.s).length) PLY.bad('لم يُمسح'); });
    await p.evaluate(x => { go('grown'); ACT.pas(); $('textarea').value = x; $('.dlg [data-ok]').click(); }, code); await p.waitForTimeout(100); ok(await p.evaluate(x => JSON.stringify(ST.s) === JSON.stringify(JSON.parse(x).s) && !!$('.v-home'), a), 'لصق الرمز لم ينقل التقدّم'); await take(p, 'الحفظ', 'save');
    /* بلا حفظ (تصفح خاص) وبلا حركة */
    const r = await open(b, '390x664', { still: 1, init: () => { try { Object.defineProperty(window, 'localStorage', { get() { throw new Error('no'); } }); } catch (e) { } } }); r.where = 'بلا حفظ'; await r.evaluate(async () => { const P = PLY; P.where = 'بلا حفظ وبلا حركة'; go('st', 'a1'); await P.w(200); ST.at = { st: 'a1', i: 90 }; P.q = null; go('st', 'a1'); await P.run(3); P.look(); }); await take(r, 'بلا حفظ', 'save'); await r.context().close(); await c.close();
  },
  /* الصوت: كل تسجيل في الحزم يعمل وسطره مما يقوله البرنامج، والإملاء يختار ما له صوت، والشرح يقول كلماته، ويتوقف عند الخروج */
  async voice(b) {
    const f = path.join(ROOT, 'robo-imla/voices/packs.json'); if (!fs.existsSync(f)) return console.log('الصوت: لم يُسجَّل بعد، فلا شيء يُفحص'); const j = JSON.parse(fs.readFileSync(f, 'utf8')); const p = await open(b, '390x664', { real: 1 }); p.where = 'الصوت';
    const [have, lost] = await p.evaluate(async L => { await VO.loading; const K = new Set(L.map(VO.key)); return [L.filter(t => VO.idx && VO.idx.c[VO.key(t)]).length, Object.keys(VO.idx ? VO.idx.c : {}).filter(k => !K.has(k)).length]; }, LINES); if (have < 500) note('الصوت', `${have} سطرًا فقط له تسجيل`); if (lost) note('الصوت', `${lost} تسجيلات لأسطر لا يقولها البرنامج (شغّل tools/imla-voices.py)`); console.log(`  الصوت: ${have} من ${LINES.length} سطرًا له تسجيل، والباقي مكتوب`); count.voice = have;
    for (const n in j.packs) if (!fs.existsSync(path.join(ROOT, 'robo-imla/voices', j.packs[n].split('?')[0]))) note('الصوت', 'حزمة غير موجودة ' + n); await p.mouse.click(5, 300); const badDec = await p.evaluate(async L => { const R = []; VO.unlock(); for (const t of L) { const k = VO.key(t); if (!VO.idx.c[k]) continue; const b = await VO.clip(k); if (!b || b.duration < .2 || b.duration > 25) R.push(t + ' ' + (b && b.duration)); } return R; }, LINES); if (badDec.length) note('الصوت', `${badDec.length} مقاطع لا تعمل: ${badDec.slice(0, 5).join(' | ')}`);
    const r = await p.evaluate(async () => {
      const mute = []; for (const a of ['w:A', 'w:B', 'w:C', 'w:D', 'w:ABCD', 's:A', 's:B', 's:C', 's:D', 's:ABCD']) for (let i = 0; i < 4; i++) { go('home'); PLY.q = null; go('dic', a); if (!PLY.q || !VO.has(PLY.q.x.w)) mute.push(a + ' ' + (PLY.q && PLY.q.x.w)); }
      for (const l of LESSONS) if (l.tk.some(t => t[0] === 'writeS')) for (let i = 0; i < 6; i++) { const t = tasksOf(l).filter(t => t[0] === 'writeS'); if (!t.length || t.some(([, x]) => !VO.has(x.w))) mute.push(l.id + ' ' + t.map(([, x]) => x.w)); }
      FAST = 1; go('home'); VO.log.length = 0; go('st', 'a1'); let on = false; for (let i = 0; i < 60 && !on; i++) { await PLY.w(100); on = !!(VO.job && VO.job.s); } const x = VO.log.length; go('home'); await PLY.w(100); return [on, x, !!VO.job, mute];
    }); if (!r[0] || !r[1]) note('الصوت', 'لا يُسمع شيء في الدرس'); if (r[2]) note('الصوت', 'يتكلم بعد الخروج'); if (r[3].length) note('الصوت', `إملاء بلا صوت: ${r[3].slice(0, 6).join(' | ')}`); await take(p, 'الصوت', 'voice'); await p.context().close();
  },
};
const one4 = g => ({ belt: 'A', goal: 'D', hunt: 'C', pair: 'D', dash: 'B', duel: 'D' })[g];

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); base = 'http://127.0.0.1:' + server.address().port; const t0 = Date.now(), b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const n of PARTS) if (!RUN[n]) { console.log('لا جزء اسمه ' + n + '، الأجزاء: ' + ALL.join(' ')); process.exit(2); }
  await pool(PARTS.length > 2 ? 3 : 2, PARTS.map(n => async () => { const t = Date.now(); try { await RUN[n](b); } catch (e) { note(n, 'توقّف: ' + e.message.split('\n')[0] + ' ' + ((e.stack || '').split('\n').find(x => /imla-play/.test(x)) || '').trim()); } console.log(`  ${n}: ${count[n] || 0} شاشة، ${((Date.now() - t) / 1000).toFixed(0)} ثانية`); }));
  await b.close(); server.close(); console.log(`${Object.values(count).reduce((a, x) => a + x, 0)} فحصًا في ${((Date.now() - t0) / 1000).toFixed(0)} ثانية`); if (bad.length) { console.log(`وُجد ${bad.length}`); process.exit(1); } console.log('سليم');
})();
