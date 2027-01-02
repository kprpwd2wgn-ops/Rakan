/* ===== مكوّنات الشاشة: الأيقونات، والتنقل، والأزرار، والنوافذ، والقصاصات ===== */
const ICO = {
  back: 'M9 5l7 7-7 7', next: 'M15 5l-7 7 7 7', close: 'M6 6l12 12M18 6 6 18', check: 'M5 13l5 5L20 7', again: 'M4 12a8 8 0 1 1 2.6 5.9M4 19v-5h5', gear: 'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M18.700 5.300l-2.100 2.100M7.400 16.600l-2.100 2.100',
  say: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500ZM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11', mute: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500ZM16 9.500l5 5M21 9.500l-5 5', home: 'M4 12 12 5l8 7M6.500 10.500V19h11v-8.500',
  minus: 'M6 12h12', plus: 'M6 12h12M12 6v12', swap: 'M7 8h11l-3.500-3.500M17 16H6l3.500 3.500', eye: 'M2.500 12S6 6 12 6s9.500 6 9.500 6-3.500 6-9.500 6S2.500 12 2.500 12ZM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5Z', har: 'M8 7l8-3M6 14a6 6 0 0 0 12 0',
  bulb: 'M9 17h6M10 20h4M9 17c0-2-3-3.500-3-7.500a6 6 0 0 1 12 0c0 4-3 5.500-3 7.500', dice: 'M5 5h14v14H5ZM9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01', search: 'M10.500 4.500a6 6 0 1 0 0 12 6 6 0 0 0 0-12ZM15 15l5 5', grown: 'M8 11a3.200 3.200 0 1 0 0-6.400A3.200 3.200 0 0 0 8 11ZM2.500 19.500c0-3.600 2.300-6 5.500-6s5.500 2.400 5.500 6M17 13.500a2.300 2.300 0 1 0 0-4.600 2.300 2.300 0 0 0 0 4.600ZM15.500 19.500c.1-2.300.8-3.800 2-3.800 2.100 0 4 1.600 4 3.800',
  play: 'M8 5.500v13l10.500-6.500Z', hand: 'M9 11V5.500a1.500 1.500 0 0 1 3 0V10m0 0V4.500a1.500 1.500 0 0 1 3 0V11m0-4.500a1.500 1.500 0 0 1 3 0V15a5.500 5.500 0 0 1-5.500 5.500h-1c-2 0-3.300-.8-4.500-2.500L4.500 14.500a1.500 1.500 0 0 1 2.300-1.900L9 14.500', lock: 'M6 11h12v9H6ZM8.500 11V8a3.500 3.500 0 0 1 7 0v3', brush: 'M14 4l6 6-8 7-5-5ZM7 12c-3 1-2 4-5 6 3 2 8 1 10-1', clock: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM12 8v4.500l3 2', heart: 'M12 19.500S4 14.500 4 9.200A4.200 4.200 0 0 1 12 7a4.200 4.200 0 0 1 8 2.200c0 5.300-8 10.300-8 10.300Z', leaf: 'M5 19C4 9 10 4 20 4c0 10-5 16-15 15ZM5 19c3-5 6-8 10-10', copy: 'M9 9h10v11H9ZM15 9V4H5v11h4',
};
const ico = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO[n]}"/></svg>`;
const STAR = '<svg class="st" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.200l2.900 6.300 6.900.800-5.100 4.700 1.400 6.800L12 17.400 5.900 20.800l1.400-6.800L2.200 9.300l6.900-.800Z"/></svg>';
const starRow = (n, of = 3) => `<span class="stars" role="img" aria-label="${AR(n)} من ${AR(of)} نجوم">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">${STAR}</i>`).join('')}</span>`;
const bt = (t, a, c = '', i = '') => `<button class="bt ${c}" data-a="${a}">${i ? ico(i) : ''}<span>${t}</span></button>`;
/* كلمة بخط النسخ الكبير */
const wd = (t, c = '') => `<b class="nsk ${c}">${t}</b>`;
const tk = t => ST.set.tash ? t : bare(t);
/* الكلمات الطويلة («اِسْتَيْقِظُوا» والهاتف على جنبه): إذا كان أطول الخيارات، أو أطول صيغ الفعل الثلاث، أوسع من مكانه صغر خطها كلها معًا؛
   وإن لم تسع الصيغَ ثلاثةُ أعمدة صارت ثلاثة صفوف. يعمل وحده على كل ما يُضاف إلى الصفحة قبل أن يُرسم، وحين يُدار الجهاز */
const GRP = '.qo,.trio', snug = G => {
  const W = $$('.nsk', G), B = $$('.qb,.tf', G), size = f => W.forEach(n => { n.style.fontSize = f ? f + 'px' : ''; }); if (!W.length) return; G.classList.remove('stk'); size();
  const over = () => B.some(b => b.scrollWidth > b.clientWidth + 1 || $$('.nsk', b).some(n => n.offsetWidth > b.clientWidth - 4));
  for (let f = parseFloat(getComputedStyle(W[0]).fontSize); f > 21 && over(); f -= 2) size(f - 2); if (G.matches('.trio') && over()) { size(); G.classList.add('stk'); }
};
new MutationObserver(L => { const S = new Set(); L.forEach(m => m.addedNodes.forEach(n => { if (!(n instanceof HTMLElement)) return; const g = n.closest(GRP); g ? S.add(g) : $$(GRP, n).forEach(x => S.add(x)); })); S.forEach(snug); }).observe(document.body, { childList: true, subtree: true });
addEventListener('resize', () => $$(GRP).forEach(snug));
/* وسم الزمن: لون واسم */
const chip = (t, x = '') => `<span class="chip" data-t="${t}">${TN[t]}${x}</span>`;

/* ---------- التنقل ---------- */
const SCR = {}, ACT = {}; let CUR = null, TRAIL = [], ALIVE = [];
const app = () => $('#app');
/* مسرح يُطفأ وحده حين نترك الشاشة */
const stageIn = (host, o) => { const s = new Stage(host, o); ALIVE.push(s); return s; };
const leave = () => { VO.stop(); if (CUR && CUR.off) { const f = CUR.off; CUR.off = null; try { f(); } catch (e) { console.warn(e); } } ALIVE.forEach(s => s.end()); ALIVE = []; $$('.pop').forEach(x => x.remove()); };
const go = (name, arg, o = {}) => {
  leave(); if (CUR && !o.swap && !o.back && !(CUR.name === name && CUR.arg === arg)) TRAIL.push([CUR.name, CUR.arg]); if (TRAIL.length > 30) TRAIL.shift(); if (name === 'home') TRAIL = [];
  const root = el(`<main class="scr v-${name}" data-scr="${name}"></main>`); app().replaceChildren(root); CUR = { name, arg, root, off: null }; scrollTo(0, 0); const f = SCR[name](root, arg, o); if (CUR.root === root && typeof f === 'function') CUR.off = f; document.body.classList.toggle('big', !!ST.set.big); return root;
};
const back1 = () => { const p = TRAIL.pop(); p ? go(p[0], p[1], { back: 1 }) : go('home', null, { back: 1 }); };
ACT.back = () => back1(); ACT.go = a => { const [n, ...r] = a.split(':'); go(n, r.join(':') || undefined); };
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a, i = a.indexOf(':'), n = i < 0 ? a : a.slice(0, i); if (!b.dataset.q) SFX.tap(); if (ACT[n]) ACT[n](i < 0 ? '' : a.slice(i + 1), b, e); });
const pill = () => `<span class="pill" data-p="s" aria-label="النجوم">${STAR}<b>${AR(stars())}</b></span>`;
const top1 = (t, o = {}) => `<header class="top">${o.noback ? '' : `<button class="rnd" data-a="${o.back || 'back'}" aria-label="رجوع">${ico('back')}</button>`}<h1>${t || ''}</h1>${o.x || ''}${o.pills === 0 ? '' : pill()}</header>`;
const refresh = () => $$('[data-p="s"] b').forEach(b => { const v = AR(stars()); if (b.textContent !== v) { b.textContent = v; b.parentNode.classList.remove('bump'); void b.offsetWidth; b.parentNode.classList.add('bump'); } });

/* ---------- النوافذ والرسائل ---------- */
const dlg = (html, o = {}) => { const v = el(`<div class="veil" role="dialog" aria-modal="true"><div class="dlg ${o.cls || ''}">${html}</div></div>`), was = document.activeElement; v.shut = () => { v.remove(); document.removeEventListener('keydown', k); if (o.done) o.done(); if (was && was.focus && document.contains(was)) was.focus({ preventScroll: true }); }; const k = e => { if (e.key === 'Escape' && !o.keep) v.shut(); }; document.addEventListener('keydown', k); v.addEventListener('click', e => { if ((e.target === v && !o.keep) || e.target.closest('[data-x]')) v.shut(); }); document.body.append(v); const f = $('button', v); if (f && !o.nofocus) f.focus({ preventScroll: true }); return v; };
const ask = (t, sub, yes, no = 'لا') => new Promise(r => { let ok = false; const v = dlg(`<h2 class="cen">${t}</h2><p class="cen mut">${sub || ''}</p><div class="bts"><button class="bt g" data-y>${yes}</button><button class="bt w" data-x>${no}</button></div>`, { done: () => r(ok) }); $('[data-y]', v).onclick = () => { ok = true; v.shut(); }; });
const TOASTS = []; let toasting = false;
const toast = (t, icon, ms = 2600) => { TOASTS.push([t, icon, ms]); if (!toasting) runToast(); };
const runToast = () => { const x = TOASTS.shift(); if (!x) { toasting = false; return; } toasting = true; const n = el(`<div class="toast" role="status">${x[1] ? ico(x[1]) : ''}<span>${x[0]}</span></div>`); document.body.append(n); setTimeout(() => { n.classList.add('out'); setTimeout(() => { n.remove(); runToast(); }, 280); }, x[2]); };

/* ---------- القصاصات: أوراق شجر ---------- */
const FX = {
  p: [], cv: null, on: false,
  burst(x, y, n = 50, o = {}) {
    if (calm()) return; if (!this.cv) { this.cv = el('<canvas id="fx"></canvas>'); document.body.append(this.cv); } const cols = ['#F28C28', '#27B583', '#9464DB', '#8CCB3F', '#FFC62E', '#E4577A'];
    for (let i = 0; i < n; i++) { const a = o.up ? -Math.PI / 2 + (Math.random() - .5) * 1.5 : Math.random() * TAU, v = (o.v || 480) * (.35 + Math.random() * .8); this.p.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up ? 200 : 120), r: Math.random() * TAU, vr: (Math.random() - .5) * 11, s: 7 + Math.random() * 9, c: one(cols), t: 0, l: 1.500 + Math.random() * 1.200 }); }
    if (!this.on) { this.on = true; this.last = performance.now(); requestAnimationFrame(this.run); }
  },
  rain(n = 110) { for (let i = 0; i < 5; i++) setTimeout(() => this.burst(innerWidth * (.1 + i * .2), innerHeight * .4, n / 5, { up: 1, v: 620 }), i * 110); },
  run: ms => { const F0 = FX, dt = Math.min(.04, (ms - F0.last) / 1000), d = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight, cv = F0.cv; F0.last = ms; if (cv.width !== W * d || cv.height !== H * d) { cv.width = W * d; cv.height = H * d; } const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); F0.p = F0.p.filter(p => p.t < p.l && p.y < H + 30); for (const p of F0.p) { p.t += dt; p.vy += 850 * dt; p.vx *= .985; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; c.save(); c.globalAlpha = Math.min(1, (p.l - p.t) * 2.500); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.c; c.beginPath(); const s = p.s; c.moveTo(-s, 0); c.quadraticCurveTo(0, -s * .9, s, 0); c.quadraticCurveTo(0, s * .9, -s, 0); c.fill(); c.restore(); } if (F0.p.length) requestAnimationFrame(F0.run); else { F0.on = false; c.clearRect(0, 0, W, H); } },
};
const burstAt = (n, k = 34, o) => { const r = n.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top + r.height / 2, k, o); };

/* ---------- كلام يُقال ويُكتب ---------- */
/* زر سماع: يظهر فقط حين يكون للسطر مقطع مسجّل */
const ear = (t, c = '') => `<button class="ear ${c}" data-a="hear:${esc(t)}" data-q="1" aria-label="اسمع"${VO.has(t) ? '' : ' hidden'}>${ico('say')}</button>`;
/* علامة صغيرة على الكلمة التي تُسمع باللمس */
const spk = t => `<i class="spk" data-w="${esc(t)}"${VO.has(t) ? '' : ' hidden'}>${ico('say')}</i>`;
ACT.hear = (t, b) => { b.classList.add('on'); VO.say(t).then(() => b.classList.remove('on')); };
VO.ready(() => $$('.ear[hidden],.spk[hidden]').forEach(b => { if (VO.has(b.dataset.w || b.dataset.a.slice(5))) b.hidden = false; }));
/* سطر شرح لا تسجيل له: يمشي الضوء على كلماته بسرعة القراءة، والفعل الذي فيه مثالًا يُسمع حين يصل إليه. يرجع stop إذا تغيّر ما على الشاشة */
const PLAIN = ['يَبْدَأُ', 'بَدَأَ', 'يَعُودُ', 'يَبْقَى']; /* كلمات من كلام الشرح نفسه، لا أمثلة */
let STEP = 0;
const walk = async (n, text) => {
  const me = ++STEP, T = text.split(' '), here = () => me === STEP && n.isConnected && !document.hidden; n.innerHTML = T.map(x => `<span>${esc(tk(x))}</span>`).join(' '); const S = [...n.children]; n.classList.add('wlk'); await wait(260);
  for (let i = 0; i < T.length && here(); i++) {
    S.forEach((s, j) => s.classList.toggle('on', j === i)); const w = T[i].replace(/[.،؟!:؛«»]/g, ''), eg = !PLAIN.includes(w);
    const C = eg ? $$('.lc,.tf', n.closest('.scr') || n).filter(x => x.dataset.a === 'hear:' + w) : []; C.forEach(x => x.classList.add('lit')); /* بطاقة المثال تضيء مع كلمته */
    const r = eg && VO.has(w) && ST.set.vo ? await VO.say(w) : ''; if (r !== 'stop') await wait(r === 'end' ? 160 : 190 + bare(w).length * 62 + (/[.؟!]$/.test(T[i]) ? 300 : /[،:؛]$/.test(T[i]) ? 180 : 0));
    C.forEach(x => x.classList.remove('lit')); if (r === 'stop') break;
  }
  const ok = here(); if (me === STEP) { n.classList.remove('wlk'); S.forEach(s => s.classList.remove('on')); } return ok ? 'end' : 'stop';
};
/* يقول السطر إن كان مسجّلًا؛ وإلا قال جملته القصيرة (pre، وعنصرها tag) ثم مشى عليه الضوء (on: عنصره على الشاشة)، أو انتظر وقت قراءته (read) */
const tell = async (t, o = {}) => {
  const me = ++STEP, r = await VO.say(t); if (r !== 'none') return r;
  const pre = async () => { if (!o.pre || !VO.has(o.pre)) return r; o.tag.classList.add('lit'); const q = await VO.say(o.pre); o.tag.classList.remove('lit'); return q; };
  if (o.read) return (await Promise.all([pre(), wait(clamp(bare(t).length * 55, 900, 3600))]))[0];
  const q = await pre(); return q === 'stop' || me !== STEP ? 'stop' : o.on && !calm() ? walk(o.on, t) : q;
};
/* الجملة وفيها الفعل ملوّن بلون زمنه */
const sent = (v, t, o = {}) => { const s = v['s' + t], w = bare(v[t]), T = s.split(' '), nz = x => bare(x).replace(/[.،!؟]/g, ''), i = T.findIndex(x => nz(x) === w); return T.map((x, j) => j === i ? (o.gap ? `<span class="gap" data-t="${t}">${o.gap === 1 ? '<i></i>' : o.gap}</span>${/[.،!؟]$/.test(x) ? x.slice(-1) : ''}` : `<b class="vb" data-t="${t}">${tk(x)}</b>`) : tk(x)).join(' '); };
