/* ===== مكوّنات الشاشة: التنقل، والأزرار، والنوافذ، وهدى الهدهدة، والقصاصات ===== */
const ICO = {
  back: 'M9 5l7 7-7 7', next: 'M15 5l-7 7 7 7', close: 'M6 6l12 12M18 6 6 18', check: 'M5 13l5 5L20 7', again: 'M4 12a8 8 0 1 1 2.6 5.9M4 19v-5h5', gear: 'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1',
  say: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5ZM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11', mute: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5ZM16 9.5l5 5M21 9.5l-5 5', pause: 'M8.5 5v14M15.5 5v14', src: 'M4 5.5c3-1.3 5.5-1.3 8 .5v13c-2.5-1.8-5-1.8-8-.5ZM20 5.5c-3-1.3-5.5-1.3-8 .5v13c2.5-1.8 5-1.8 8-.5Z', lock: 'M6 11h12v9H6ZM8.5 11V8a3.5 3.5 0 0 1 7 0v3', home: 'M4 12 12 5l8 7M6.5 10.5V19h11v-8.5', eye: 'M2.5 12S6 6 12 6s9.5 6 9.5 6-3.500 6-9.500 6S2.500 12 2.500 12ZM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5Z', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', grown: 'M8 11a3.200 3.200 0 1 0 0-6.400A3.200 3.200 0 0 0 8 11ZM2.500 19.500c0-3.600 2.300-6 5.500-6s5.500 2.400 5.500 6M17 13.500a2.300 2.300 0 1 0 0-4.600 2.300 2.300 0 0 0 0 4.600ZM15.500 19.500c.1-2.300.8-3.800 2-3.800 2.100 0 4 1.600 4 3.800',
};
const ico = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO[n]}"/></svg>`;
const ob = (n, c) => OBJ.svg(n, c);
const starRow = (n, of = 3) => `<span class="stars" role="img" aria-label="${AR(n)} من ${AR(of)} نجوم">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
const bt = (t, a, c = '', i = '') => `<button class="bt ${c}" data-a="${a}">${i ? (ICO[i] ? ico(i) : ob(i)) : ''}<span>${t}</span></button>`;

/* هدى: هدهدة بحقيبة أخبار؛ يرتفع تاجها حين تفرح أو تتكلم */
const HUDA = (cls = '', dir = 1) => `<svg class="huda ${cls}" viewBox="0 0 120 120" aria-hidden="true"${dir < 0 ? ' style="transform:scaleX(-1)"' : ''}><g class="bob" stroke="#2b1b17" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<path d="M84 82 112 102 104 108 78 96Z" fill="#2b1b17"/><path d="M98 91l-6 9" stroke="#fff" stroke-width="5"/>
<path d="M62 106v9M72 106v9M56 116h11M67 116h11" stroke="#7b5136" stroke-width="3.4"/>
<g class="crest" fill="#e39a66">${[[-38, -14], [-18, -8], [2, -2], [22, 8], [44, 18]].map(([r, f], i) => `<path style="--r:${r - 6}deg;--f:${28 + f * .5}deg" d="M57 40Q53 22 62 ${i === 2 ? 4 : 8}q9 14 5 32Z"/>`).join('')}</g>
<g class="crest" fill="#2b1b17" stroke="none">${[[-38, -14], [-18, -8], [2, -2], [22, 8], [44, 18]].map(([r, f], i) => `<path style="--r:${r - 6}deg;--f:${28 + f * .5}deg" d="M58 17q0-5 4-${i === 2 ? 13 : 9}q4 4 5 9Z"/>`).join('')}</g>
<path d="M50 58Q34 104 66 108 98 106 92 72 84 54 66 52Z" fill="#e8a978"/><path d="M50 62Q40 100 62 106 58 82 62 58Z" fill="#f7d3b0" stroke="none"/>
<path d="M66 62Q100 62 98 98 78 100 68 84Z" fill="#2b1b17"/><path d="M71 70q17 0 25 10M71 78q14 0 24 10M75 87q9 2 19 8" stroke="#fff8ea" stroke-width="4.6" fill="none"/>
<path d="M36 44Q18 44 3 58q18-7 35-4Z" fill="#3b2a26"/><circle cx="52" cy="46" r="17" fill="#e8a978"/>
<circle cx="47" cy="44" r="4.300" fill="#160d10" stroke="none"/><circle cx="45.600" cy="42.500" r="1.500" fill="#fff" stroke="none"/><path class="lid" d="M42 40.500h10v8H42Z" fill="#e8a978" stroke="none"/><circle cx="52" cy="54" r="3.500" fill="#e0785a" stroke="none" opacity=".55"/>
<path d="M56 60Q72 74 60 92" fill="none" stroke="#7f151d" stroke-width="3.400"/><path d="M46 88h25v18q-12 5-25 0Z" fill="#b3262e"/><path d="M46 88h25l-12.500 10Z" fill="#f2a21b"/></g></svg>`;

/* ---------- التنقل ---------- */
const SCR = {}, ACT = {}; let CUR = null, TRAIL = [], STAGES = [];
const app = () => $('#app');
const stage = (cv, spec, o = {}) => { const s = new Stage(cv); s.lite = !!ST.set.lite; if (spec) s.show(view(spec), true); Object.assign(s, o); STAGES.push(s); return s; };
const leave = () => { VO.stop(); if (CUR && CUR.off) { const f = CUR.off; CUR.off = null; try { f(); } catch (e) { console.warn(e); } } STAGES.forEach(s => { s.dead = true; }); STAGES = []; $$('.pop').forEach(x => x.remove()); };
/* go('ch', 'badr') يفتح شاشة؛ وback() يعود إلى التي قبلها */
const go = (name, arg, o = {}) => {
  leave(); if (CUR && !o.swap && !o.back && !(CUR.name === name && CUR.arg === arg)) TRAIL.push([CUR.name, CUR.arg]); if (TRAIL.length > 30) TRAIL.shift(); if (name === 'camp') TRAIL = [];
  const root = el(`<main class="scr v-${name}" data-scr="${name}"></main>`); app().replaceChildren(root); CUR = { name, arg, root, off: null }; const f = SCR[name](root, arg, o); if (CUR.root === root && typeof f === 'function') CUR.off = f; document.body.classList.toggle('big', !!ST.set.big);
  AMB.set(CUR.amb || ''); return root;
};
const back1 = () => { const p = TRAIL.pop(); p ? go(p[0], p[1], { back: 1 }) : go('camp', null, { back: 1 }); };
ACT.back = () => back1(); ACT.go = a => { const [n, ...r] = a.split(':'); go(n, r.join(':') || undefined); };
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a, i = a.indexOf(':'), n = i < 0 ? a : a.slice(0, i); if (!b.dataset.q) SFX.tap(); if (ACT[n]) ACT[n](i < 0 ? '' : a.slice(i + 1), b, e); });
const top1 = (t, o = {}) => `<header class="top">${o.noback ? '' : `<button class="rnd" data-a="back" aria-label="رجوع">${ico('back')}</button>`}<h1>${t || ''}</h1>${o.x || ''}${o.pills === 0 ? '' : pills()}</header>`;
const pills = () => `<span class="pill" data-p="s" aria-label="النجوم">${ob('star')}<b>${AR(stars())}</b></span><span class="pill" data-p="t" aria-label="التمر">${ob('date')}<b>${AR(ST.t)}</b></span>`;
const refresh = () => { const f = (k, v) => $$(`[data-p="${k}"] b`).forEach(b => { if (b.textContent !== AR(v)) { b.textContent = AR(v); b.parentNode.classList.remove('bump'); void b.offsetWidth; b.parentNode.classList.add('bump'); } }); f('s', stars()); f('t', ST.t); };

/* ---------- النوافذ والرسائل ---------- */
const dlg = (html, o = {}) => { const v = el(`<div class="veil" role="dialog" aria-modal="true"><div class="dlg ${o.cls || ''}"><div class="in">${html}</div></div></div>`), was = document.activeElement; v.shut = () => { v.remove(); document.removeEventListener('keydown', k); if (o.done) o.done(); if (was && was.focus && document.contains(was)) was.focus({ preventScroll: true }); }; const k = e => { if (e.key === 'Escape' && !o.keep) v.shut(); }; document.addEventListener('keydown', k); v.addEventListener('click', e => { if (e.target === v && !o.keep) v.shut(); if (e.target.closest('[data-x]')) v.shut(); }); document.body.append(v); const f = $('button', v); if (f) f.focus({ preventScroll: true }); return v; };
const ask = (t, sub, yes, no = 'لا') => new Promise(r => { let ok = false; const v = dlg(`<h2 class="cen">${t}</h2><p class="cen mut">${sub || ''}</p><div class="bts"><button class="bt g" data-y>${yes}</button><button class="bt w" data-x>${no}</button></div>`, { done: () => r(ok) }); $('[data-y]', v).onclick = () => { ok = true; v.shut(); }; });
const TOASTS = []; let toasting = false;
const toast = (t, icon, ms = 2600) => { TOASTS.push([t, icon, ms]); if (!toasting) runToast(); };
const runToast = () => { const x = TOASTS.shift(); if (!x) { toasting = false; return; } toasting = true; const n = el(`<div class="toast" role="status">${x[1] ? ob(x[1]) : ''}<span>${x[0]}</span></div>`); document.body.append(n); setTimeout(() => { n.classList.add('out'); setTimeout(() => { n.remove(); runToast(); }, 280); }, x[2]); };
const popAt = (node, html) => { $$('.pop').forEach(x => x.remove()); const p = el(`<div class="pop" role="tooltip">${html}</div>`); document.body.append(p); const r = node.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight; p.style.left = clamp(r.left + r.width / 2 - w / 2, 12, innerWidth - w - 12) + 'px'; p.style.top = (r.top - h - 12 > 8 ? r.top - h - 12 : Math.min(innerHeight - h - 8, r.bottom + 12)) + 'px'; const off = e => { if (!e || !p.contains(e.target)) { p.remove(); document.removeEventListener('pointerdown', off, true); } }; setTimeout(() => document.addEventListener('pointerdown', off, true), 30); return p; };

/* ---------- القصاصات: مثلثات السدو ونجوم ---------- */
const FX = {
  p: [], cv: null, on: false,
  burst(x, y, n = 60, o = {}) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; if (!this.cv) { this.cv = el('<canvas id="fx"></canvas>'); document.body.append(this.cv); }
    const cols = o.cols || ['#B3262E', '#F2A21B', '#FFF8EA', '#1F7A54', '#234A7A', '#FFD27A']; for (let i = 0; i < n; i++) { const a = o.up ? -Math.PI / 2 + (Math.random() - .5) * 1.5 : Math.random() * TAU, v = (o.v || 520) * (.35 + Math.random() * .8); this.p.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up ? 200 : 120), r: Math.random() * TAU, vr: (Math.random() - .5) * 12, s: 6 + Math.random() * 9, c: one(cols), k: Math.random() * 3 | 0, t: 0, l: 1.5 + Math.random() * 1.2 }); }
    if (!this.on) { this.on = true; this.last = performance.now(); requestAnimationFrame(this.run); }
  },
  rain(n = 120) { for (let i = 0; i < 5; i++) setTimeout(() => this.burst(innerWidth * (.1 + i * .2), innerHeight * .35, n / 5, { up: 1, v: 620 }), i * 110); },
  run: ms => { const F0 = FX, dt = Math.min(.04, (ms - F0.last) / 1000), d = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight, cv = F0.cv; F0.last = ms; if (cv.width !== W * d || cv.height !== H * d) { cv.width = W * d; cv.height = H * d; } const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); F0.p = F0.p.filter(p => p.t < p.l && p.y < H + 30); for (const p of F0.p) { p.t += dt; p.vy += 900 * dt; p.vx *= .985; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; c.save(); c.globalAlpha = Math.min(1, (p.l - p.t) * 2.5); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.c; c.beginPath(); const s = p.s; if (p.k === 0) { c.moveTo(0, -s); c.lineTo(s, s * .8); c.lineTo(-s, s * .8); } else if (p.k === 1) { c.moveTo(0, -s); c.lineTo(s * .7, 0); c.lineTo(0, s); c.lineTo(-s * .7, 0); } else for (let i = 0; i < 10; i++) { const q = i / 10 * TAU, r = i % 2 ? s * .45 : s; c.lineTo(Math.cos(q) * r, Math.sin(q) * r); } c.fill(); c.restore(); } if (F0.p.length) requestAnimationFrame(F0.run); else { F0.on = false; c.clearRect(0, 0, W, H); } },
};
const burstAt = (n, k = 40, o) => { const r = n.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top + r.height / 2, k, o); };
/* تمر يطير إلى العدّاد */
const flyDates = (from, n) => { const to = $('[data-p="t"]'); if (!to || !n) return refresh(); const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(); for (let i = 0; i < Math.min(8, n); i++) { const d = el(`<span style="position:fixed;z-index:66;left:0;top:0;font-size:30px;pointer-events:none">${ob('date')}</span>`); $('svg', d).style.fontSize = '32px'; document.body.append(d); const x0 = a.left + a.width / 2 - 16, y0 = a.top + a.height / 2 - 16, x1 = b.left + b.width / 2 - 16, y1 = b.top + b.height / 2 - 16, mx = (x0 + x1) / 2 + (Math.random() - .5) * 160; let an; try { an = d.animate([{ transform: `translate(${x0}px,${y0}px) scale(.4)`, opacity: 0 }, { transform: `translate(${mx}px,${(y0 + y1) / 2 - 60}px) scale(1.15)`, opacity: 1, offset: .5 }, { transform: `translate(${x1}px,${y1}px) scale(.6)`, opacity: .9 }], { duration: 760, delay: i * 70, easing: 'ease-in-out', fill: 'both' }); an.onfinish = () => { d.remove(); if (!i) refresh(); }; } catch (e) { d.remove(); refresh(); } } setTimeout(() => { SFX.coin(); refresh(); }, 700); };

/* ---------- النص المشكول على الشاشة ---------- */
const RAD = { '(ر)': 'رضي الله عنه', '(رها)': 'رضي الله عنها', '(رهما)': 'رضي الله عنهما', '(رهم)': 'رضي الله عنهم' };
const tk = t => ST.set.tash ? t : bare(t);
/* كل كلمة في span ليتبعها الضوء مع الصوت؛ وw وزنها من الحروف والسكتات */
const words = t => {
  const W = []; let html = '';
  const push = (s, cls = '', extra = 0) => { const n = bare(s).replace(/[^\u0621-\u064a]/g, '').length + extra; W.push(n + (/[.؟!]/.test(s) ? 6 : /[،:؛]/.test(s) ? 3.5 : 0) + .8); html += `<span class="${cls}">${tk(s)}</span> `; };
  t.replace(/\{([^|}]*)\|([^}]*)\}/g, (_, a, b) => `\u0001${a.replace(/ /g, '\u0003')}\u0002${b.replace(/ /g, '\u0003')}\u0001`).split(' ').forEach(s => {
    if (s.includes('\u0001')) { const [pre, mid, post] = s.split('\u0001'), [a, b] = mid.split('\u0002'), A = a.replace(/\u0003/g, ' '); W.push(bare(A).length + (/[.؟!]/.test(post) ? 6 : /[،:]/.test(post) ? 3.5 : 0) + .8); html += `<span>${pre}<button class="gl" data-a="gl:${esc(b.replace(/\u0003/g, ' '))}" data-w="${esc(bare(A))}">${tk(A)}</button>${post}</span> `; }
    else { const m = /^\((ر|رها|رهما|رهم)\)(.*)$/.exec(s); if (m) { W.push(13); html += `<span class="rad">${RAD['(' + m[1] + ')']}${m[2]}</span> `; } else if (s.startsWith('ﷺ')) { W.push(19); html += `<span class="sl">${s}</span> `; } else push(s); }
  }); return { html, W };
};
ACT.gl = (a, b) => { popAt(b, `<b>${b.dataset.w}</b>${a}`); };
const plain = t => t.replace(/\{([^|}]*)\|[^}]*\}/g, '$1').replace(/\((ر|رها|رهما|رهم)\)/g, m => RAD[m]);
/* سطر يُقال ويُضاء */
const sayLine = async (node, who, text, W) => { const S = $$('span', node), sum = W.reduce((a, b) => a + b, 0), cum = []; W.reduce((a, b, i) => cum[i] = a + b, 0); let last = -1; const r = await VO.say(who, text, { at: (t, d) => { if (!node.isConnected) return; if (t > 1e8) { node.classList.remove('go'); S.forEach(s => s.classList.remove('on', 'rd')); return; } node.classList.add('go'); const x = clamp((t - .08) / Math.max(.3, d - .25), 0, 1) * sum; let i = cum.findIndex(v => x < v); if (i < 0) i = S.length - 1; if (i !== last) { S.forEach((s, j) => { s.classList.toggle('rd', j < i); s.classList.toggle('on', j === i); }); last = i; const p = node.closest('.body'); if (p && S[i]) { const a = S[i].getBoundingClientRect(), b = p.getBoundingClientRect(); if (a.bottom > b.bottom - 12) p.scrollBy({ top: a.bottom - b.bottom + 60, behavior: 'smooth' }); } } } }); node.classList.remove('go'); S.forEach(s => s.classList.remove('on', 'rd')); return r; };
