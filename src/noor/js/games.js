/* ===== الألعاب: الإطار المشترك =====
   كل لعبة في GM: الاسم t، والرسمة ic، ومشهد البداية v، وطريقة اللعب how (سطور قصيرة)، والمعلومة fact [النص، المصادر]، والمراحل lv إن وُجدت،
   ثم init(g) وstep(g, dt) وdraw(g, c)، واللمس down وmove وup وswipe وkey، وbot(g) يلعب به اللاعب الآلي في التجربة.
   ch: لعبة رحلة (تظهر محطةً فيها)، وغيرها من ألعاب الساحة. تنتهي بـ g.end({ st: النجوم، score: النقاط، sub: سطر }). */
const GM = {}; let G = null, LV = {};
const GAMES = () => Object.keys(GM);
const FT = "Rakkas, 'Noto Naskh Arabic', serif", FB = "'Noto Naskh Arabic', serif";
const txt = (c, s, x, y, size, col, o = {}) => { c.save(); c.font = `${o.w || 400} ${size}px ${o.f || FT}`; c.textAlign = o.a || 'center'; c.textBaseline = 'middle'; c.direction = 'rtl'; if (o.max) { const w = c.measureText(s).width; if (w > o.max) { c.translate(x, y); c.scale(o.max / w, o.max / w); x = y = 0; } } if (o.st) { c.lineWidth = o.sw || size * .24; c.strokeStyle = o.st; c.lineJoin = 'round'; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); c.restore(); };
/* رسمة تُحفظ صورةً: spr('rock', 120, 90, c => …) والأصل عند منتصف أسفلها */
const SPR = {}; const spr = (k, w, h, f, q = 2) => SPR[k] || (SPR[k] = (() => { const i = canvas(w * q, h * q), c = i.getContext('2d'); c.scale(q, q); c.translate(w / 2, h); f(c); i.w = w; i.h = h; return i; })());
const putS = (c, i, x, y, s = 1) => c.drawImage(i, x - i.w * s / 2, y - i.h * s, i.w * s, i.h * s);
/* أسئلة للألعاب: من القصص التي أكملها أولًا، ثم من غيرها */
const known = q => q.from ? doneSt(q.from) : q.he ? !!ST.h[q.he.id] : true;
const quizFor = (n, ok = () => true) => { const A = mixUp(Object.values(QS).filter(q => q.k === 'q' && ok(q))), K = A.filter(known), U = A.filter(q => !known(q)); return [...K, ...U].slice(0, n); };

SCR.games = root => {
  const A = GAMES().filter(g => !GM[g].ch), C = CH.map(c => c.game).filter(g => GM[g]), card = id => { const d = GM[id], s = ST.g[id]; return `<button class="gcd" data-a="go:game:${id}"><span class="gth"><canvas aria-hidden="true"></canvas>${ob(d.ic)}</span><b>${d.t}</b>${s ? starRow(s.st) : `<small>${d.ch ? CHI[d.ch].t : 'جديدة'}</small>`}</button>`; };
  root.innerHTML = `${top1('ساحة الألعاب')}<div class="scroll"><div class="gz"><button class="gbig" data-a="go:game:race"><canvas aria-hidden="true"></canvas><span><b>سباق الخيل</b><small>${ST.g.race ? `أعلى نتيجة ${AR(ST.g.race.hi)}` : 'اقفز، واختر الطريق، وسابق الريح!'}</small></span><em>${ST.g.race ? starRow(ST.g.race.st) : 'هيا!'}</em></button><h2>ألعاب الساحة</h2><div class="ggr">${A.filter(g => g !== 'race').map(card).join('')}</div><h2>ألعاب الرحلات</h2><div class="ggr">${C.map(card).join('')}</div><p class="mut cen">تكسب من الألعاب حتى ${AR(60)} تمرة في اليوم. كسبتَ اليوم ${AR(today().gt)}.</p></div></div>`; CUR.amb = 'wind';
  $$('.gcd', root).forEach(b => thumb($('canvas', b), GM[b.dataset.a.split(':')[2]].v)); mini($('.gbig canvas', root), (c, W, H, t) => { const s = H / 190; c.fillStyle = vgrad(c, 0, H, ['#2a2f5e', '#7d4a78', '#d9695c', '#ffb765']); c.fillRect(0, 0, W, H); blob(c, W * .2, H * .6, H * .13, H * .13, '#ffe3a8'); for (let k = 0; k < 3; k++) { c.fillStyle = ['#75465c', '#5a3550', '#8f5349'][k]; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 20; x += 20) { const u = (x + t * [12, 34, 120][k]) / [150, 230, 170][k] / s; c.lineTo(x, H * [.66, .78, .9][k] - (Math.sin(u) * .5 + Math.sin(u * 2.3 + k) * .3) * H * [.12, .08, .02][k]); } c.lineTo(W, H); c.fill(); } [['adham', .2, 1.3], ['ashhab', .02, 4]].forEach(([k, dx, ph]) => { c.save(); c.translate(W * (.52 + dx) + Math.sin(t * .7 + ph) * 14 * s, H * .9); c.scale(s * .86, s * .86); P.horse(c, { col: HORSES[k][0], mane: HORSES[k][1], gait: 2, ph, saddle: '#234a7a' }, t); c.restore(); }); c.save(); c.translate(W * .3 + Math.sin(t * .5) * 10 * s, H * .96); c.scale(s * 1.12, s * 1.12); const h = HORSES[(ST.horse || {}).c] || HORSES.kumayt; P.horse(c, { col: h[0], mane: h[1], gait: 2 }, t); c.restore(); });
};
SCR.game = (root, id) => playGame(id, { root });
const playGame = (id, o) => {
  const d = GM[id], root = o.root; if (!d) return go('games', null, { swap: 1 }); CUR.amb = AMB.of(d.v); if (LV[id] === undefined) LV[id] = 0; const isDay = o.st ? DAY.is('s', o.st.key) : DAY.is('g', id);
  root.innerHTML = `<canvas class="bg"></canvas>${top1(o.st ? o.st.ch.t : isDay ? 'لعبة اليوم' : 'ساحة الألعاب', { pills: 0 })}<div class="scroll gin"><div class="card wool"><div class="pad"><div class="gti">${ob(d.ic)}<h2>${d.t}</h2>${ST.g[id] ? `<small>أعلى نتيجة ${AR(ST.g[id].hi)}</small>` : ''}</div><ul class="how">${d.how.map(([i, t]) => `<li>${ob(i)}<span>${t}</span></li>`).join('')}</ul>${d.lv ? `<div class="chips lv" role="group" aria-label="المرحلة">${d.lv.map((x, i) => `<button class="chip ${i === LV[id] ? 'on' : ''}" data-l="${i}">${x}</button>`).join('')}</div>` : ''}<div class="cen">${bt('العب!', 'gplay', 'big beat')}</div>${d.fact ? `<div class="fct"><b>هل تعلم؟</b> ${plain(d.fact[0])}<button class="srcb" data-a="gsrc">${ico('src')}المصدر</button></div>` : ''}</div></div></div>`;
  stage($('canvas', root), d.v); $$('[data-l]', root).forEach(b => b.onclick = () => { LV[id] = +b.dataset.l; SFX.tap(); $$('[data-l]', root).forEach(x => x.classList.toggle('on', x === b)); });
  ACT.gplay = () => { STAGES.forEach(s => { s.dead = true; }); STAGES = []; root.classList.add('game'); if (G) G.off(); G = new Game(id, root, o); }; ACT.gsrc = (a, b) => popAt(b, `<b>من أين عرفنا هذا؟</b>${d.fact[1].map(src).join('<br>')}`);
  return () => { if (G) G.off(); G = null; };
};
class Game {
  constructor(id, root, o) {
    const d = this.d = GM[id]; Object.assign(this, { id, root, o, lv: LV[id] || 0, t: 0, score: 0, on: false, over: false, paused: false, sh: 0, bits: [], pops: [], fast: 1, auto: false, W: 0, H: 0 }); $$('.fin', root).forEach(x => x.remove());
    root.innerHTML = `<canvas class="${d.dom ? 'bg' : 'gcv'}"></canvas><header class="ghud"><button class="rnd" data-a="gx" aria-label="إيقاف">${ico('pause')}</button><div class="gch"></div></header><div class="gbar"><i></i></div><div class="gui"></div><div class="gmsg" aria-live="polite"></div>`;
    this.cv = $('canvas', root); this.gui = $('.gui', root); if (d.dom) stage(this.cv, d.bg || d.v); else { this.c = this.cv.getContext('2d'); this.touch(); }
    this.kd = e => { if (this.paused || $('.veil') || !this.on) return; const k = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', ' ': 'go', Enter: 'go' }[e.key]; if (k && d.key) { d.key(this, k); e.preventDefault(); } }; document.addEventListener('keydown', this.kd); this.hid = () => { if (document.hidden && this.on && !this.paused) this.pause(); }; document.addEventListener('visibilitychange', this.hid);
    this.size(); d.init(this); this.loop = this.loop.bind(this); this.last = performance.now(); requestAnimationFrame(this.loop); if (d.count === 0) this.on = true; else this.count();
  }
  off() { this.dead = true; this.on = false; document.removeEventListener('keydown', this.kd); document.removeEventListener('visibilitychange', this.hid); if (this.d.off) this.d.off(this); }
  async count() { for (const s of ['٣', '٢', '١']) { this.say(s, 620, 'cnt'); SFX.thud(); await wait(this.auto ? 60 : 640); while (this.paused && !this.dead) await wait(100); if (this.dead) return; } this.say(this.d.go || 'انطلق!', 700, 'cnt'); SFX.swish(); this.on = true; }
  size() { const r = this.cv.getBoundingClientRect(), W = Math.round(r.width) || innerWidth, H = Math.round(r.height) || innerHeight; if (W === this.W && H === this.H) return; this.W = W; this.H = H; if (!this.d.dom) { this.dpr = Math.min(devicePixelRatio || 1, W * H > 5e5 ? 1.6 : 2); if (ST.set.lite) this.dpr = 1; this.cv.width = Math.round(W * this.dpr); this.cv.height = Math.round(H * this.dpr); } if (this.d.size) this.d.size(this, W, H); }
  loop(ms) {
    if (this.dead) return; requestAnimationFrame(this.loop); let dt = Math.min(.05, (ms - this.last) / 1000); this.last = ms; if (document.hidden) return; this.size(); if (this.paused || $('.veil')) return;
    for (let i = 0; i < this.fast && !this.over; i++) { if (this.on) { this.t += dt; if (this.auto && this.d.bot) this.d.bot(this, dt); if (!this.over && this.d.step) this.d.step(this, dt); } } if (this.d.idle) this.d.idle(this, dt); if (this.d.dom) return;
    const c = this.c, d = this.dpr; c.setTransform(d, 0, 0, d, 0, 0); if (this.sh > 0) { this.sh = Math.max(0, this.sh - dt * 30); c.translate((Math.random() - .5) * this.sh, (Math.random() - .5) * this.sh); } this.d.draw(this, c, this.W, this.H, ms / 1000);
    this.bits = this.bits.filter(p => (p.t += dt) < p.l); for (const p of this.bits) { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; const u = p.t / p.l; c.globalAlpha = (1 - u) * p.a; c.fillStyle = p.c; if (p.sq) { c.save(); c.translate(p.x, p.y); c.rotate(p.r + p.t * 6); c.fillRect(-p.s / 2, -p.s / 2, p.s, p.s); c.restore(); } else { c.beginPath(); c.arc(p.x, p.y, p.s * (1 + u * p.gr), 0, TAU); c.fill(); } } c.globalAlpha = 1;
    this.pops = this.pops.filter(p => (p.t += dt) < 1.1); for (const p of this.pops) { const u = p.t / 1.1; c.globalAlpha = Math.min(1, (1 - u) * 2.4); txt(c, p.s, p.x, p.y - easeOut(u) * 58, p.z * back(Math.min(1, u * 5)), p.c, { st: 'rgba(30,14,18,.85)' }); } c.globalAlpha = 1;
  }
  /* ذرات: تراب أو شرر */
  puff(x, y, n = 8, o = {}) { if (this.bits.length > 260) return; for (let i = 0; i < n; i++) { const a = o.up ? -Math.PI / 2 + (Math.random() - .5) * (o.w || 1.6) : Math.random() * TAU, v = (o.v || 90) * (.4 + Math.random()); this.bits.push({ x: x + (Math.random() - .5) * (o.r || 8), y: y + (Math.random() - .5) * (o.r || 8), vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g || 0, s: (o.s || 6) * (.6 + Math.random() * .8), gr: o.gr === undefined ? 1.2 : o.gr, c: Array.isArray(o.c) ? one(o.c) : o.c || '#e6c08a', a: o.a || .7, l: (o.l || .6) * (.6 + Math.random() * .8), t: 0, sq: o.sq, r: Math.random() * 6 }); } }
  pop(x, y, s, c = '#FFE3A8', z = 30) { this.pops.push({ x, y, s, c, z, t: 0 }); }
  shake(k = 12) { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) this.sh = k; }
  say(s, ms = 900, cls = '') { const m = $('.gmsg', this.root); if (!m) return; m.innerHTML = `<span class="${cls}">${s}</span>`; clearTimeout(this.mt); this.mt = setTimeout(() => { if (m.isConnected) m.innerHTML = ''; }, ms); }
  /* عدّادات أعلى الشاشة */
  chip(k, icon, v = '') { $('.gch', this.root).append(el(`<span class="pill" data-k="${k}">${icon ? ob(icon) : ''}<b>${v}</b></span>`)); }
  set(k, v) { const b = $(`[data-k="${k}"] b`, this.root); if (!b) return; v = AR(v); if (b.textContent !== v) { b.textContent = v; const p = b.parentNode; p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); } }
  lives(n, of = 3) { let b = $('[data-k="lv"]', this.root); if (!b) { b = el('<span class="pill hp" data-k="lv"></span>'); $('.gch', this.root).append(b); } b.innerHTML = Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">${ob('heart')}</i>`).join(''); }
  bar(k) { const b = $('.gbar', this.root); b.classList.add('on'); const i = b.firstChild; i.style.width = clamp(k, 0, 1) * 100 + '%'; b.classList.toggle('low', k < .25); }
  touch() {
    const cv = this.cv, at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }; let p = null;
    cv.addEventListener('pointerdown', e => { if (this.paused || p) return; const [x, y] = at(e); p = { id: e.pointerId, x, y, x0: x, y0: y, mv: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (x) { } this.ptr = p; if (this.on && this.d.down) this.d.down(this, x, y); });
    cv.addEventListener('pointermove', e => { if (!p || e.pointerId !== p.id) return; const [x, y] = at(e); p.mv = Math.max(p.mv, Math.hypot(x - p.x0, y - p.y0)); const dx = x - p.x, dy = y - p.y; if (this.on && this.d.swipe) { const T = 26; if (Math.abs(dx) > T && Math.abs(dx) > Math.abs(dy)) { this.d.swipe(this, dx > 0 ? 'right' : 'left'); p.x = x; p.y = y; p.sw = 1; } else if (dy < -T - 6) { this.d.swipe(this, 'up'); p.x = x; p.y = y + 400; p.sw = 1; } } else { p.x = x; p.y = y; } if (this.on && this.d.move) this.d.move(this, x, y, dx, dy); });
    const up = e => { if (!p || e.pointerId !== p.id) return; const q = p, [x, y] = at(e); p = this.ptr = null; if (!this.on) return; if (this.d.up) this.d.up(this, x, y, e.type === 'pointercancel'); if (this.d.tap && !q.sw && q.mv < 16 && e.type === 'pointerup') this.d.tap(this, x, y); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  }
  pause() {
    if (this.over || this.paused) return; this.paused = true; const o = this.o; let k = ''; const v = dlg(`<div class="gti">${ob(this.d.ic)}<h2>توقّفنا قليلًا</h2></div><div class="gpz"><button class="bt big" data-r="on">أكمل اللعب</button><button class="bt w" data-r="new">من جديد</button><button class="bt w" data-r="out">${o.st ? 'صفحة الرحلة' : 'خروج'}</button></div>`, { done: () => { this.paused = false; this.last = performance.now(); if (k === 'new') ACT.gplay(); else if (k === 'out') o.st ? go('ch', o.st.ch.id) : back1(); } }); $$('[data-r]', v).forEach(b => b.onclick = () => { SFX.tap(); k = b.dataset.r; v.shut(); });
  }
  end(r) { if (this.over) return; this.over = true; this.on = false; setTimeout(() => { if (!this.dead) this.fin(r); }, r.wait === undefined ? 800 : r.wait); }
  fin(r) {
    const { id, d, root, o } = this, was = ST.g[id] || { hi: 0, n: 0, st: 0 }, sc = Math.max(0, Math.round(r.score === undefined ? this.score : r.score)), best = was.n > 0 && sc > was.hi; this.off(); ST.g[id] = { hi: Math.max(was.hi, sc), n: was.n + 1, st: Math.max(was.st, r.st) };
    const up = d.lv && r.st >= 2 && this.lv < d.lv.length - 1, more = up ? bt('المرحلة التالية', 'gnext', o.st ? 'w' : 'big', 'next') : bt('العب مرة أخرى', 'gagain', o.st ? 'w' : 'big', 'again'); ACT.gagain = () => ACT.gplay(); ACT.gnext = () => { LV[id]++; ACT.gplay(); };
    if (o.st) return stEnd(root, o.st, { ok: 0, all: 0, st: r.st, sub: r.sub, more });
    const isDay = DAY.is('g', id), n = earn(3 + r.st * 2, true); if (isDay) DAY.next(); SV.save(); prize(root, { h: best ? 'رقم قياسي جديد!' : r.h || ['حاول مرة أخرى!', 'لعبة جميلة!', 'رائع!', 'مذهل!'][r.st], t: d.t, ic: d.ic, st: r.st, n, sub: r.sub, html: `<p class="gsc">النتيجة <b>${AR(sc)}</b><small>أعلى نتيجة ${AR(ST.g[id].hi)}</small></p>${n ? '' : '<p class="mut2">كسبتَ تمر الألعاب كله اليوم، والقصص ما زال فيها تمر!</p>'}${r.html || ''}`, bts: (isDay ? bt('أكمل رحلة اليوم', 'go:day', 'big', 'next') + more.replace('big', 'w') : more) + bt('ساحة الألعاب', 'go:games', 'w') });
  }
}
ACT.gx = () => { if (G) G.pause(); };
