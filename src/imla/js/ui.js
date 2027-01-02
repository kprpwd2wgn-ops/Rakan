/* ===== مكوّنات الشاشة: التنقل، والأزرار، والنوافذ، والكلمة الملوّنة، والقصاصات ===== */
const ICO = {
  back: 'M9 5l7 7-7 7', next: 'M15 5l-7 7 7 7', close: 'M6 6l12 12M18 6 6 18', check: 'M5 13l5 5L20 7', again: 'M4 12a8 8 0 1 1 2.6 5.9M4 19v-5h5',
  say: 'M4 9.5v5h3.500L12 18.5v-13L7.500 9.5ZM15.500 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11', mute: 'M4 9.5v5h3.500L12 18.5v-13L7.500 9.5ZM16 9.5l5 5M21 9.5l-5 5',
  turtle: 'M4 15a7 6 0 0 1 14 0ZM18 13.5c2-1.5 3.5-.5 3.5 1 0 1.2-1.2 1.5-3.5 1.5M6.500 15.5v2.500M15 15.5v2.500', gear: 'M12 8.5a3.500 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM12 2.5v3M12 18.5v3M2.500 12h3M18.500 12h3M5.300 5.3l2.100 2.1M16.600 16.6l2.100 2.1M18.700 5.3l-2.1 2.1M7.400 16.6l-2.1 2.1',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.7.6 1 1.3 1 2.1h5c0-.8.3-1.5 1-2.1A6 6 0 0 0 12 3Z', pencil: 'M4 20l1-4.5L16.500 4l3.500 3.5L8.500 19ZM14 6.5l3.500 3.5', ball: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 8l3.800 2.8-1.5 4.4H9.700l-1.5-4.4ZM12 3v5M20.500 10.5l-4.7.3M17.500 19l-3.2-3.8M6.500 19l3.200-3.8M3.500 10.5l4.700.3',
  sheet: 'M6 3h9l4 4v14H6ZM15 3v4h4M9 11h7M9 14.5h7M9 18h4', test: 'M6 4h12v17H6ZM9.500 4V2.500h5V4M9 10l1.500 1.5L13 9M9 16l1.500 1.5L13 15M15 10.5h1M15 16.5h1', ask: 'M4 5h16v11h-8l-4.5 4v-4H4ZM10 9.2a2 2 0 1 1 2.5 1.9c-.4.2-.5.5-.5.9M12 13.8v.1', grown: 'M8 11a3.200 3.2 0 1 0 0-6.4A3.200 3.2 0 0 0 8 11ZM2.500 19.5c0-3.6 2.3-6 5.5-6s5.500 2.4 5.5 6M17 13.5a2.300 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6ZM15.500 19.5c.1-2.3.800-3.8 2-3.8 2.1 0 4 1.6 4 3.8', bot: 'M5 9h14v10H5ZM12 9V5M12 5a1.300 1.3 0 1 0-.1 0M9 13v2M15 13v2M2.500 12.5v3M21.500 12.5v3',
  del: 'M9 6h11v12H9l-6-6ZM12 9.5l5 5M17 9.5l-5 5', print: 'M7 9V3h10v6M7 17H4V9h16v8h-3M7 14h10v7H7Z', copy: 'M8 8h12v12H8ZM16 8V4H4v12h4', lever: 'M12 20V9M12 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM5 20h14', cap: 'M2.500 9.5 12 5l9.500 4.5L12 14ZM6.500 11.5V16c3 2.5 8 2.5 11 0v-4.5M21.500 9.5V15', keys: 'M3 6h18v12H3ZM6.500 10h.1M10 10h.1M14 10h.1M17.500 10h.1M7.500 14.5h9', eye: 'M2.500 12S6 6 12 6s9.500 6 9.5 6-3.5 6-9.5 6S2.500 12 2.5 12ZM12 9.5a2.500 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z', star: 'M12 3.5l2.700 5.5 6 .9-4.3 4.2 1 6-5.4-2.8L6.600 20.1l1-6L3.300 9.9l6-.9Z',
};
const ico = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO[n]}"/></svg>`;
const starRow = (n, of = 3) => `<span class="stars" role="img" aria-label="${AR(n)} من ${AR(of)} نجوم">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
const bt = (t, a, c = '', i = '') => `<button class="bt ${c}" data-a="${a}">${i ? ico(i) : ''}<span>${t}</span></button>`;

/* ---------- الكلمة الكبيرة وحرفها المقصود بلونه ---------- */
/* o.put حرف آخر مكانه، o.plain بلا لون، o.tash=0 بلا تشكيل، o.at مكان آخر غير i */
const WD = (o, p = {}) => { const w = p.tash === 0 ? bare(o.w) : o.w, i = p.at == null ? o.i : p.at, c = cut(w, i, p.put), k = p.put || o.c; return `<span class="wd ${p.cls || ''}">${c.a}<b class="x" style="--c:${p.plain ? 'inherit' : colOf(k, o.t)}">${c.x}</b>${c.b}</span>`; };
/* الكلمة وفي مكان الحرف فراغ (خانة) */
const HOLE = (o, p = {}) => { const w = p.tash === 0 ? bare(o.w) : o.w, h = hole(w, o.i); return `<span class="wd ${p.cls || ''}">${h.a}<b class="slot" data-slot></b>${h.b}</span>`; };
/* كلمة الدليل، وحرفها المهم بلونه: يَدْعُو الواو، يَرْمِي الياء، غرفةُ النوم التاء */
const EV = (o, p = {}) => {
  const t = p.ev || o.ev; if (!t) return ''; const W = t.split(' '), L = chop(W[0]); let i = -1, col = '';
  if (o.t === 'A') { for (let j = L.length - 1; j > 0; j--) if ('وي'.includes(L[j].c) && !(o.k === 'v' && j < L.length - 1)) { i = j; break; } col = i < 0 ? '' : colOf(L[i].c === 'و' ? 'ا' : 'ى', 'A'); }
  else if (o.t === 'B') { i = 1; col = colOf(o.c, 'B'); } else if (o.t === 'C') { i = L.length - 1; col = colOf(o.c, 'C'); }
  if (i < 0) return `<span class="wd ${p.cls || ''}">${t}</span>`; const c = cut(W[0], i); return `<span class="wd ${p.cls || ''}">${c.a}<b class="x" style="--c:${col}">${c.x}</b>${c.b}${W.length > 1 ? ` <i class="nx">${W.slice(1).join(' ')}</i>` : ''}</span>`;
};
/* نص فيه كلمة واحدة بأي لون: hi('رَمَى', 'ى') يلوّن آخر حرف منه */
const hiAt = (w, i, col) => { const c = cut(w, i); return `<span class="wd">${c.a}<b class="x" style="--c:${col}">${c.x}</b>${c.b}</span>`; };
const emo = (e, c = '') => e ? `<span class="emo ${c}" aria-hidden="true">${e}</span>` : '';
/* قطعة المغناطيس وعليها حرف */
const MAG = (c, t, a = '', cls = '') => `<button class="mag ${cls}" style="--c:${colOf(c, t)};--d:${dark(colOf(c, t))}" ${a ? `data-a="${a}"` : ''} data-l="${c}" aria-label="${LNAME[c] || c}"><span class="${c === 'ئ' ? 'nb' : ''}">${c}</span></button>`;
const LNAME = { 'ا': 'ألف', 'ى': 'ألف مقصورة', 'ي': 'ياء', 'أ': 'ألف فوقها همزة', 'إ': 'ألف تحتها همزة', 'ت': 'تاء مفتوحة', 'ة': 'تاء مربوطة', 'ه': 'هاء', 'ؤ': 'همزة على واو', 'ئ': 'همزة على نبرة', 'ء': 'همزة على السطر', 'آ': 'ألف عليها مدّة' };
const LSHORT = { A: { 'ا': 'ممدودة', 'ى': 'مقصورة' }, B: { 'ا': 'وصل', 'أ': 'قطع، فوق', 'إ': 'قطع، تحت' }, C: { 'ت': 'مفتوحة', 'ة': 'مربوطة', 'ه': 'هاء' }, D: { 'أ': 'ألف', 'ؤ': 'واو', 'ئ': 'نبرة', 'ء': 'السطر' } };

/* ---------- التنقل ---------- */
const SCR = {}, ACT = {}; let CUR = null, TRAIL = [];
const app = () => $('#app');
const leave = () => { VO.stop(); if (CUR && CUR.off) { const f = CUR.off; CUR.off = null; try { f(); } catch (e) { console.warn(e); } } $$('.pop').forEach(x => x.remove()); };
const go = (name, arg, o = {}) => {
  leave(); if (CUR && !o.swap && !o.back && !(CUR.name === name && CUR.arg === arg)) TRAIL.push([CUR.name, CUR.arg]); if (TRAIL.length > 30) TRAIL.shift(); if (name === 'home') TRAIL = [];
  const root = el(`<main class="scr v-${name}" data-scr="${name}"></main>`); app().replaceChildren(root); CUR = { name, arg, root, off: null }; scrollTo(0, 0); const f = SCR[name](root, arg, o); if (CUR.root === root && typeof f === 'function') CUR.off = f; return root;
};
const back1 = () => { const p = TRAIL.pop(); p ? go(p[0], p[1], { back: 1 }) : go('home', null, { back: 1 }); };
ACT.back = () => back1(); ACT.go = a => { const [n, ...r] = a.split(':'); go(n, r.join(':') || undefined); };
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a, i = a.indexOf(':'), n = i < 0 ? a : a.slice(0, i); if (!b.dataset.q) SFX.tap(); if (ACT[n]) ACT[n](i < 0 ? '' : a.slice(i + 1), b, e); });
const top1 = (t, o = {}) => `<header class="top">${o.noback ? '' : `<button class="rnd" data-a="${o.back || 'back'}" aria-label="رجوع">${ico('back')}</button>`}<h1>${t || ''}</h1>${o.x || ''}</header>`;
/* زر الصوت في أعلى الشاشة */
const voBt = () => `<button class="rnd" data-a="vo" aria-label="صوت روبو">${ico(ST.set.vo ? 'say' : 'mute')}</button>`;
ACT.vo = (a, b) => { ST.set.vo = ST.set.vo ? 0 : 1; SV.save(); $$('[data-a="vo"]').forEach(x => { x.innerHTML = ico(ST.set.vo ? 'say' : 'mute'); }); if (!ST.set.vo) VO.stop(); toast(ST.set.vo ? 'روبو يتكلم' : 'روبو صامت، اقرأ أنت'); };

/* ---------- النوافذ والرسائل ---------- */
const dlg = (html, o = {}) => { const v = el(`<div class="veil" role="dialog" aria-modal="true"><div class="dlg ${o.cls || ''}"><i class="scw a"></i><i class="scw b"></i><div class="in">${html}</div></div></div>`), was = document.activeElement; v.shut = () => { v.remove(); document.removeEventListener('keydown', k); if (o.done) o.done(); if (was && was.focus && document.contains(was)) was.focus({ preventScroll: true }); }; const k = e => { if (e.key === 'Escape' && !o.keep) v.shut(); }; document.addEventListener('keydown', k); v.addEventListener('click', e => { if (e.target === v && !o.keep) v.shut(); if (e.target.closest('[data-x]')) v.shut(); }); document.body.append(v); const f = $('button', v); if (f) f.focus({ preventScroll: true }); return v; };
const askYes = (t, sub, yes, no = 'لا') => new Promise(r => { let ok = false; const v = dlg(`<h2 class="cen">${t}</h2><p class="cen mut">${sub || ''}</p><div class="bts"><button class="bt" data-y>${yes}</button><button class="bt w" data-x>${no}</button></div>`, { done: () => r(ok) }); $('[data-y]', v).onclick = () => { ok = true; v.shut(); }; });
const TOASTS = []; let toasting = false;
const toast = (t, ms = 2000) => { TOASTS.push([t, ms]); if (!toasting) runToast(); };
const runToast = () => { const x = TOASTS.shift(); if (!x) { toasting = false; return; } toasting = true; const n = el(`<div class="toast" role="status"><span>${x[0]}</span></div>`); document.body.append(n); setTimeout(() => { n.classList.add('out'); setTimeout(() => { n.remove(); runToast(); }, 280); }, x[1]); };
const popAt = (node, html) => { $$('.pop').forEach(x => x.remove()); const p = el(`<div class="pop" role="tooltip">${html}</div>`); document.body.append(p); const r = node.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight; p.style.left = clamp(r.left + r.width / 2 - w / 2, 10, innerWidth - w - 10) + 'px'; p.style.top = (r.top - h - 12 > 8 ? r.top - h - 12 : Math.min(innerHeight - h - 8, r.bottom + 12)) + 'px'; const off = e => { if (!e || !p.contains(e.target)) { p.remove(); document.removeEventListener('pointerdown', off, true); } }; setTimeout(() => document.addEventListener('pointerdown', off, true), 30); return p; };

/* ---------- القصاصات: براغٍ وصواميل ونجوم ---------- */
const FX = {
  p: [], cv: null, on: false,
  burst(x, y, n = 50, o = {}) {
    if (still()) return; if (!this.cv) { this.cv = el('<canvas id="fx" aria-hidden="true"></canvas>'); document.body.append(this.cv); }
    const cols = o.cols || ['#FF7A2F', '#FFC531', '#1C6FD6', '#C0308F', '#087F55', '#46566B']; for (let i = 0; i < n; i++) { const a = o.up ? -Math.PI / 2 + (Math.random() - .5) * 1.5 : Math.random() * 6.283, v = (o.v || 520) * (.35 + Math.random() * .8); this.p.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up ? 200 : 120), r: Math.random() * 6.283, vr: (Math.random() - .5) * 12, s: 6 + Math.random() * 8, c: one(cols), k: Math.random() * 3 | 0, t: 0, l: 1.3 + Math.random() }); }
    if (!this.on) { this.on = true; this.last = performance.now(); requestAnimationFrame(this.run); }
  },
  rain(n = 120) { for (let i = 0; i < 5; i++) setTimeout(() => this.burst(innerWidth * (.1 + i * .2), innerHeight * .35, n / 5, { up: 1, v: 620 }), i * 110); },
  run: ms => { const F = FX, dt = Math.min(.04, (ms - F.last) / 1000), d = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight, cv = F.cv; F.last = ms; if (cv.width !== W * d || cv.height !== H * d) { cv.width = W * d; cv.height = H * d; } const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); F.p = F.p.filter(p => p.t < p.l && p.y < H + 30); for (const p of F.p) { p.t += dt; p.vy += 900 * dt; p.vx *= .985; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; c.save(); c.globalAlpha = Math.min(1, (p.l - p.t) * 2.5); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.c; const s = p.s; if (p.k === 0) { c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(Math.cos(i * 1.047) * s, Math.sin(i * 1.047) * s); c.closePath(); c.arc(0, 0, s * .4, 0, 6.283, true); c.fill('evenodd'); } else if (p.k === 1) { c.fillRect(-s * .3, -s, s * .6, s * 2); c.fillRect(-s * .7, -s, s * 1.4, s * .55); } else { c.beginPath(); for (let i = 0; i < 10; i++) { const q = i / 10 * 6.283, r = i % 2 ? s * .45 : s; c.lineTo(Math.cos(q) * r, Math.sin(q) * r); } c.fill(); } c.restore(); } if (F.p.length) requestAnimationFrame(F.run); else { F.on = false; c.clearRect(0, 0, W, H); } },
};
const burstAt = (n, k = 40, o) => { const r = n.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top + r.height / 2, k, o); };

/* ---------- سطر روبو على الشاشة: كل كلمة في عنصر ليتبعها الضوء مع الصوت ---------- */
const lineHTML = t => { const W = []; const html = t.split(' ').map(s => { W.push(bare(s).replace(/[^\u0621-\u064a]/g, '').length + .8 + (/[.؟!]/.test(s) ? 6 : /[،:؛]/.test(s) ? 3.5 : 0)); return `<span>${ST.set.tash ? s : bare(s)}</span>`; }).join(' '); return { html, W }; };
/* سطر لا تسجيل له: تمشي الإضاءة عليه بسرعة القراءة، والكلمة التي لها تسجيل (من ex) تُسمع حين يصل إليها. يرجع false إذا تغيّرت الشاشة */
let PACE = 0;
const pace = async (node, text, ex) => {
  const me = ++PACE, S = $$('span', node), T = text.split(' '), ok = () => me === PACE && node.isConnected, said = new Set(); node.classList.add('go');
  for (let i = 0; i < S.length && ok(); i++) {
    S.forEach((s, j) => { s.classList.toggle('rd', j < i); s.classList.toggle('on', j === i); }); const w = T[i].replace(/[.،؟!:؛«»]/g, '');
    if (ex && ex.has(w) && !said.has(w) && VO.has(w)) { said.add(w); if (await VO.say(w) === 'stop') ex = null; else await wait(140); }
    else await wait(170 + bare(w).length * 62 + (/[.؟!]/.test(T[i]) ? 380 : /[،:؛]/.test(T[i]) ? 200 : 0));
  }
  const r = ok(); if (node.isConnected) { node.classList.remove('go'); S.forEach(s => s.classList.remove('on', 'rd')); } return r;
};
const sayLine = async (node, text, ex) => {
  const { W } = lineHTML(text), S = $$('span', node), sum = W.reduce((a, b) => a + b, 0), cum = []; W.reduce((a, b, i) => cum[i] = a + b, 0); let last = -1;
  const off = () => { node.classList.remove('go'); S.forEach(s => s.classList.remove('on', 'rd')); };
  const r = await VO.say(text, { at: (t, d) => { if (!node.isConnected) return; if (t > 1e8) return off(); node.classList.add('go'); const x = clamp((t - .08) / Math.max(.3, d - .25), 0, 1) * sum; let i = cum.findIndex(v => x < v); if (i < 0) i = S.length - 1; if (i !== last) { S.forEach((s, j) => { s.classList.toggle('rd', j < i); s.classList.toggle('on', j === i); }); last = i; } } }); off();
  return r === 'none' ? pace(node, text, ex) : r !== 'stop';
};
/* لمسة على كلمة تنطقها */
ACT.say = (a, b) => { const o = BYID[a]; const t = o ? o.w : a; if (b) { b.classList.add('saying'); } VO.say(t).then(r => { if (b) b.classList.remove('saying'); if (r === 'none' && ST.set.vo) toast('لا تسجيل لهذه الكلمة، اقرأها أنت'); }); };
