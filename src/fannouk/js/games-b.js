/* games-b.js — the race, the flight, word problems, hunting multiples, number locks */
(() => {
'use strict';
const F = window.F, A = F.art, {$, $$, el} = F, Q = F.Q;

/* ---------- race: every right answer is a burst of speed ---------- */
const CLOTH = ['#e8384f', '#12a5b5', '#2fae6a', '#e08a1c'], COAT = ['tan', 'cream', 'brown', 'black'];
const PLACE = ['المركز الأول', 'المركز الثاني', 'المركز الثالث', 'المركز الرابع'];
F.games.race = (root, s) => {
  const sc = F.now, w = F.worlds[s.w], sky = w.k === 'clouds', G = F.frame(root, s, {total: 12}), deck = G.deck = F.deckFor(s), total = G.total;
  const prop = {oasis: ['palm', '-112 -212 250 220'], dunes: ['tent', '-134 -92 268 100'], clouds: ['cloud', '-118 -84 232 92']}[w.k] || ['palm', '-112 -212 250 220'];
  const rider = (i, me) => sky ? `<span class="bal">${A.prop('balloon', '-82 -176 164 206', ...[['#ff5c4d', '#ffd34d'], ['#12a5b5', '#eaf8f9'], ['#2fae6a', '#ffe08e'], ['#e08a1c', '#fff3d8']][i])}<span class="pas">${me ? A.fannouk({crop: 'bust', mood: 'joy'}) : A.animal(['', 'hedgehog', 'hoopoe', 'turtle'][i])}</span></span>` : A.camel({coat: COAT[i], cloth: CLOTH[i], rider: me ? 'me' : 'robot', cls: 'run'});
  G.play.innerHTML = `<div class="race ${sky ? 'sky' : ''}"><div class="passing">${F.range(0, 4).map(() => `<span>${A.prop(...prop)}</span>`).join('')}</div><div class="course">${sky ? '' : F.range(0, 4).map(i => `<i style="top:${i * 25}%"></i>`).join('')}</div><div class="fin" hidden>${A.prop('flag', '-10 -90 80 96')}</div><div class="racers"></div><div class="place"></div></div>`;
  const host = F.fit($('.race', root)), box = $('.racers', root), course = $('.course', root), pass = $$('.passing span', root), fin = $('.fin', root), W = () => host.clientWidth, lanes = [1, 0, 2, 3];
  const R = [0, 1, 2, 3].map(i => { const e = el(`<div class="racer" style="--l:${lanes[i]};z-index:${lanes[i] + 2}">${rider(i, !i)}</div>`); box.append(e); return {e, i, pos: 0, f: [1, .93, .82, .7][i], a: Math.random() * 6}; }), me = R[0];
  let v = 1, dist = 0, over = false, rush = 0, since = 0, place = 0;
  const goal = r => r === me ? G.ok + .3 * (G.n - G.ok) : (G.n + (over ? 0 : Math.min(1, since / 9) * .8)) * r.f;
  sc.loop((dt, t) => {
    since += dt; rush = Math.max(0, rush - dt); const want = over ? 3.4 : rush ? 2.7 : 1; v += (want - v) * Math.min(1, dt * 4); dist += v * dt * W() * .42;
    R.forEach(r => { r.pos += (goal(r) - r.pos) * Math.min(1, dt * 1.7); });
    R.forEach(r => { const x = -(r.pos - me.pos) * W() * .13 + Math.sin(t * 1.3 + r.a) * 6, y = sky ? Math.sin(t * 1.6 + r.a) * 9 : 0; r.e.style.transform = `translate(${x}px,${y}px)`; });
    course.style.backgroundPositionX = dist + 'px'; $$('i', course).forEach(i => { i.style.backgroundPositionX = dist + 'px'; });
    const span = W() * 1.5; pass.forEach((p, i) => { p.style.transform = `translateX(${(dist * .45 + i * span / 5) % span - span * .25}px)`; });
    const now = R.filter(r => r !== me && r.pos > me.pos + .02).length; if (now !== place || !$('.place', root).textContent) { if (now < place) F.sfx('star'); place = now; $('.place', root).textContent = PLACE[now]; }
  });
  const spur = () => { rush = 1.1; F.sfx('gallop'); me.e.classList.add('spur'); sc.after(1100, () => me.e.classList.remove('spur')); };
  const ask = async () => {
    if (!sc.live) return; if (G.n >= total) return end();
    since = 0; const r = await G.ask(deck.next()); if (r.ok) spur(); ask();
  };
  G.pace = 420;
  const end = async () => {
    over = true; G.ans.replaceChildren(); G.board('إلى خط النهاية!'); fin.hidden = false; F.sfx('gallop'); F.anim(fin, [{left: '-30%'}, {left: '46%'}], 1900, {easing: 'linear', fill: 'forwards'});
    await sc.wait(1900); if (!sc.live) return; const fl = R.map(goal), rank = fl.filter((x, i) => i && x > fl[0]).length; F.confetti(80);
    G.finish({title: rank ? `${PLACE[rank]}!` : 'المركز الأول!', extra: [10, 6, 3, 1][rank]});
  };
  ask();
};

/* ---------- flight: three lanes rushing towards you, drawn on a canvas ---------- */
const sled = () => `<g transform="translate(40 0) scale(.92)">${A.fannoukBack()}</g><path d="M34 262 L266 262 L250 296 L50 296 Z" fill="#e8384f"/><path d="M200 262 L266 262 L250 296 L196 296 Z" fill="#b4233a"/><path d="M52 296 L44 318 M248 296 L256 318" stroke="#8a5930" stroke-width="10" stroke-linecap="round"/><path d="M26 320 L78 320 M222 320 L274 320" stroke="#5f3a20" stroke-width="12" stroke-linecap="round"/>`;
const cart = () => `<g transform="translate(40 -10) scale(.92)">${A.fannoukBack()}</g><path d="M36 214 L264 214 L244 304 L56 304 Z" fill="#b8683c"/><path d="M190 214 L264 214 L244 304 L184 304 Z" fill="#8a4b2b"/><path d="M36 214 L264 214 M46 258 L254 258" stroke="#ffc93c" stroke-width="10"/><circle cx="86" cy="308" r="20" fill="#3a4650"/><circle cx="214" cy="308" r="20" fill="#3a4650"/><circle cx="86" cy="308" r="8" fill="#a9bcc4"/><circle cx="214" cy="308" r="8" fill="#a9bcc4"/>`;
const rocket = () => `<path d="M126 236 Q150 330 174 236 Z" fill="#ffb22e"/><path d="M136 236 Q150 292 164 236 Z" fill="#fff0a8"/><path d="M98 170 C66 190 56 226 60 252 L104 236 Z" fill="#e8384f"/><path d="M202 170 C234 190 244 226 240 252 L196 236 Z" fill="#b4233a"/><path d="M150 14 C104 50 92 110 96 170 L104 240 L196 240 L204 170 C208 110 196 50 150 14 Z" fill="#f2f6f8"/><path d="M150 14 C196 50 208 110 204 170 L196 240 L160 240 C182 170 182 80 150 14 Z" fill="#c7d5dd"/><path d="M150 14 C130 30 116 50 108 74 L192 74 C184 50 170 30 150 14 Z" fill="#e8384f"/><circle cx="150" cy="128" r="40" fill="#0f7e91"/><circle cx="150" cy="128" r="32" fill="#bff1f6"/><g transform="translate(116 97) scale(.285)">${A.fannouk({raw: true, mood: 'joy', wear: {}})}</g><path d="M104 214 L196 214" stroke="#ffc93c" stroke-width="10"/>`;
const VIEW = {
  dunes: {sky: ['#ff9b6a', '#ffce8a', '#ffe9b8'], g: ['#efb45f', '#e6a850'], far: '#e2a45a', side: [['palm', 250, 220, 125, 212], ['tent', 268, 100, 134, 92]], who: ['falcon', 320, 200], line: 'rgba(255,255,255,.45)', y: .3},
  rocks: {sky: ['#3fb6c6', '#a9e0dc', '#ffe6bd'], g: ['#dc8a58', '#d07c4b'], far: '#c46a42', side: [['mesa', 200, 176, 100, 170], ['arch', 400, 240, 206, 232]], who: ['falcon', 320, 200], line: 'rgba(255,255,255,.4)', y: .3},
  cave: {sky: ['#0d2430', '#15404c', '#1d5f69'], g: ['#23525c', '#1f4852'], far: '#17404a', side: [['crystal', 130, 130, 65, 122], ['crystal', 130, 130, 65, 122, '#ff9fb0', '#d9607a', '#ffe0e6']], who: ['cart', 300, 330], line: '#c08850', y: 0, rail: 1},
  snow: {sky: ['#4fa9d8', '#a9ddf2', '#eaf7fd'], g: ['#ffffff', '#e8f3fa'], far: '#cfe3f0', side: [['pine', 130, 170, 65, 164], ['snowman', 116, 146, 58, 140]], who: ['sled', 300, 330], line: 'rgba(79,140,180,.35)', y: 0},
  space: {sky: ['#081428', '#0e2a4a', '#164a6e'], g: ['rgba(38,120,160,.42)', 'rgba(24,84,124,.42)'], far: null, side: [['planet', 200, 124, 100, 62, '#ff8f6b', '#d95f47', '#ffbd9e'], ['planet', 200, 124, 100, 62, '#7fd6df', '#3f9fb5', '#c3f1f5', '#ffe08e'], ['star', 88, 88, 44, 44]], who: ['rocket', 300, 300], line: 'rgba(127,227,232,.6)', y: .16, stars: 1},
};
const picture = (body, w, h, k = 1.4) => new Promise(r => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; c.getContext('2d').drawImage(im, 0, 0, w * k, h * k); r({c, w, h}); }; im.onerror = () => r(null); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`); });
F.games.fly = (root, s) => {
  const sc = F.now, w = F.worlds[s.w], V = VIEW[w.k] || VIEW.dunes, G = F.frame(root, s, {total: 10, bg: '<canvas class="air" aria-hidden="true"></canvas>'}), deck = G.deck = F.deckFor(s), cv = $('.air', root), g = cv.getContext('2d');
  G.play.innerHTML = `<div class="lanes" dir="ltr">${[-1, 0, 1].map(l => `<button data-l="${l}" aria-label="ممر"></button>`).join('')}</div>`;
  let W = 0, H = 0, dpr = 1, lane = 0, lx = 0, vx = 0, off = 0, v = 5, phase = 'free', left = 1.2, gate = null, chosen = false, hold = 0, extra = 0, shake = 0, flash = 0;
  let sides = [], pearls = [], bits = [], who = null, sprites = [], pearlPic = null;
  const D = 4, COL = [['#ff5c4d', '#b9382c'], ['#ffc93c', '#c98608'], ['#12a5b5', '#0a6f7d']];
  const size = () => { W = root.clientWidth; H = root.clientHeight; dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; };
  size(); sc.on(window, 'resize', size);
  const P = z => D / (D + z), hz = () => H * .4, lw = () => Math.min(W * .325, 270, H * .36), body = () => Math.min(W * .4, H * .26, 250),  Y = p => hz() + (H * .8 - hz()) * p, X = (l, p) => W / 2 + l * lw() * p;
  const vb = {falcon: A.falconBack, cart, sled, rocket}[V.who[0]];
  Promise.all([picture(vb(), V.who[1], V.who[2]), ...V.side.map(([k, sw, sh, ox, oy, ...a]) => picture(`<g transform="translate(${ox} ${oy})">${A.props[k](...a)}</g>`, sw, sh, 1)), picture(`<g transform="translate(30 30)">${A.props.pearl()}</g>`, 60, 60)]).then(r => { who = r.shift(); pearlPic = r.pop(); sprites = r.filter(Boolean); });
  for (let z = 2; z < 34; z += 2.6) sides.push({z, x: (Math.random() < .5 ? -1 : 1) * F.between(2.1, 3.4), k: F.rand(V.side.length)});
  const stars = V.stars ? F.range(1, 90).map(() => ({a: Math.random() * 6.283, r: Math.random(), s: F.between(.6, 2)})) : [];
  const spray = (x, y, c, n = 22) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, q = F.between(80, 420); bits.push({x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 120, t: F.between(.4, .9), r: F.between(3, 8), c: F.pick(c)}); } };
  const ask = () => { const q = deck.next(); G.board(q); gate = {z: 16, vals: F.choices(q, 3), q, at: performance.now()}; phase = 'gate'; chosen = false; $('.lanes', root).classList.toggle('teachme', G.n === 0); };
  const go = (l, wait = .1) => { if (sc.paused) return; const same = l === lane; lane = l; if (phase === 'gate' && performance.now() - gate.at > 220) { if (!chosen || same) F.sfx('whoosh'); chosen = true; hold = wait; $('.lanes', root).classList.remove('teachme'); } else if (!same) F.sfx('flip'); };
  $$('[data-l]', root).forEach(b => b.onclick = () => go(+b.dataset.l));
  sc.on(document, 'keydown', e => { if (e.key === 'ArrowLeft') go(Math.max(-1, lane - 1), .55); else if (e.key === 'ArrowRight') go(Math.min(1, lane + 1), .55); else if (e.key === 'ArrowUp' || e.key === ' ') go(lane); });
  const pass = async () => {
    const pick = gate.vals[lane + 1], q = gate.q, ms = performance.now() - gate.at, x = X(lane, 1), y = Y(1) - H * V.y; phase = 'free'; left = 2.3; const gone = gate; gate = null;
    if (pick === q.ans) {
      flash = 1; spray(x, y, ['#fff', '#ffc93c', COL[lane + 1][0]]); G.fill(pick); G.right(q, ms); v = 13;
      if (G.n >= G.total) { left = 99; await sc.wait(1100); return G.finish({title: 'هبوط ناجح!', extra}); }
      const l = F.rand(3) - 1; for (let i = 0; i < 5; i++) pearls.push({z: 7 + i * 1.3, l});
    } else { shake = 1; spray(x, y, ['#9db4bf', '#fff'], 12); G.fill(q.ans); await G.wrong(q, pick); if (!sc.live) return; left = 1; if (G.n >= G.total) return G.finish({title: 'هبوط ناجح!', extra}); }
  };
  /* a hoop in the air, or a sign over two posts on the ground; both stay above the player until the last moment */
  const ring = (l, z, val, i) => {
    const p = P(z), x = X(l, p), r = lw() * .43 * p, [a, b] = COL[i], near = F.clamp(z / 1.5, 0, 1);
    const y = V.y ? Y(p) - H * V.y * p - H * (V.stars ? .19 : .13) * near : Y(p) - (body() * 1.12 + lw() * .43) * p;
    if (!V.y) { g.strokeStyle = b; g.lineWidth = r * .2; g.lineCap = 'round'; for (const k of [-.92, .92]) { g.beginPath(); g.moveTo(x + r * k, y + r * .3); g.lineTo(x + r * k * 1.12, Y(p)); g.stroke(); } }
    g.lineWidth = r * .27; g.strokeStyle = b; g.beginPath(); g.ellipse(x + r * .06, y + r * .07, r, r, 0, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,255,255,.94)'; g.beginPath(); g.arc(x, y, r * .9, 0, 7); g.fill(); g.strokeStyle = a; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
    g.fillStyle = '#123047'; g.font = `800 ${r * (String(val).length > 2 ? .78 : .98)}px "Baloo Bhaijaan 2",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(F.num(val), x, y + r * .06);
  };
  sc.loop((dt, t) => {
    hold = Math.max(0, hold - dt); const zoom = chosen && !hold, want = phase === 'gate' ? (zoom ? 17 : F.clamp((gate.z - 1.4) * 2, .05, 8)) : 7.5; v += (want - v) * Math.min(1, dt * (phase === 'gate' ? 9 : 3.4)); off += v * dt;
    if (phase === 'free') { left -= dt; if (left <= 0 && left > -50) ask(); }
    if (gate) { gate.z -= v * dt; if (!zoom) gate.z = Math.max(1.2, gate.z); if (gate.z <= .05) pass(); }
    const px = lx; lx += (lane - lx) * Math.min(1, dt * 11); vx += ((lx - px) / Math.max(dt, .001) - vx) * .3;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); shake = Math.max(0, shake - dt * 2.4); if (shake) g.translate(Math.sin(t * 70) * shake * 9, 0);
    /* sky */
    const sk = g.createLinearGradient(0, 0, 0, hz() * 1.15); sk.addColorStop(0, V.sky[0]); sk.addColorStop(.6, V.sky[1]); sk.addColorStop(1, V.sky[2]); g.fillStyle = sk; g.fillRect(-20, 0, W + 40, H);
    if (V.stars) { g.fillStyle = '#fff'; for (const q of stars) { q.r += dt * v * .035 * (.2 + q.r); if (q.r > 1) q.r = .03; const R = q.r * Math.max(W, H) * .9; g.globalAlpha = Math.min(1, q.r * 2.4); g.fillRect(W / 2 + Math.cos(q.a) * R, hz() + Math.sin(q.a) * R, q.s * (1 + q.r * 2), q.s * (1 + q.r * 2)); } g.globalAlpha = 1; }
    else { g.fillStyle = V.far; const sh = lx * -14; g.beginPath(); g.moveTo(-40, hz() + 4); for (let x = -40; x <= W + 60; x += 20) g.lineTo(x, hz() - 16 - Math.abs(Math.sin((x + sh) * .011) * 34 + Math.sin((x + sh) * .027) * 13)); g.lineTo(W + 60, hz() + 4); g.fill(); }
    /* ground bands */
    const st = 2.2, o = off % (st * 2); for (let k = 26; k >= -2; k--) { const z2 = (k + 1) * st - o, z1 = k * st - o; if (z2 <= -3) continue; const y1 = Y(P(Math.max(-3, z1))), y2 = Y(P(z2)); g.fillStyle = V.g[(k + 100) % 2]; g.fillRect(-20, y2, W + 40, y1 - y2 + 1); }
    const yb = Y(P(-3)); g.strokeStyle = V.line; for (const l of V.rail ? [-1.24, -.76, -.24, .24, .76, 1.24] : [-1.5, -.5, .5, 1.5]) { g.lineWidth = 1; g.fillStyle = V.line; const a = P(60), b = P(-3), q = V.rail ? .035 : .018; g.beginPath(); g.moveTo(X(l - q, a), Y(a)); g.lineTo(X(l + q, a), Y(a)); g.lineTo(X(l + q, b), yb); g.lineTo(X(l - q, b), yb); g.fill(); }
    /* everything with depth, far to near */
    const list = [];
    for (const q of sides) { q.z -= v * dt; if (q.z < -2.4) { q.z += 34; q.x = (Math.random() < .5 ? -1 : 1) * F.between(2.1, 3.4); q.k = F.rand(V.side.length); } list.push([q.z, () => { const im = sprites[q.k]; if (!im) return; const p = P(q.z), h = lw() * 1.25 * p * (im.h / 200), ww = h * im.w / im.h, fl = V.stars ? H * .22 * p * Math.sin(q.x * 9) : 0; g.globalAlpha = F.clamp((32 - q.z) / 6, 0, 1); g.drawImage(im.c, X(q.x, p) - ww / 2, Y(p) - h - fl, ww, h); g.globalAlpha = 1; }]); }
    pearls = pearls.filter(q => { q.z -= v * dt; if (q.z < .1 && !q.got) { q.got = 1; if (q.l === lane) { extra++; F.sfx('coin'); spray(X(lane, 1), Y(1) - H * V.y, ['#fff', '#ffe9ef'], 5); return false; } } return q.z > -2; });
    for (const q of pearls) list.push([q.z, () => { const p = P(q.z), r = lw() * .15 * p; if (pearlPic) g.drawImage(pearlPic.c, X(q.l, p) - r, Y(p) - H * V.y * p - r * (V.y ? 1 : 2.4), r * 2, r * 2); }]);
    if (gate) list.push([gate.z, () => gate.vals.forEach((val, i) => ring(i - 1, gate.z, val, i))]);
    list.sort((a, b) => b[0] - a[0]).forEach(q => q[1]());
    /* the player */
    if (who) {
      const sz = body(), ww = who.w > who.h ? sz * 1.18 : sz * .95, hh = ww * who.h / who.w, x = X(lx, 1), foot = Y(1) + H * .03, y = V.y ? Y(1) - H * V.y + Math.sin(t * 3) * 8 + hh * .5 + H * .03 : foot;
      if (!V.stars) { g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(x, foot, ww * (V.y ? .36 : .46), ww * .07, 0, 0, 7); g.fill(); }
      const flap = V.who[0] === 'falcon' ? 1 + Math.sin(t * (zoom ? 16 : 7)) * .07 : 1; g.save(); g.translate(x, y - hh / 2); g.rotate(F.clamp(vx * .05, -.3, .3)); g.scale(1, flap); g.drawImage(who.c, -ww / 2, -hh / 2, ww, hh); g.restore();
    }
    bits = bits.filter(b => (b.t -= dt) > 0); for (const b of bits) { b.vy += 700 * dt; b.x += b.vx * dt; b.y += b.vy * dt; g.globalAlpha = Math.min(1, b.t * 2.4); g.fillStyle = b.c; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); } g.globalAlpha = 1;
    if (v > 9) { g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { const a = i * .7 + off, R = Math.max(W, H) * .42; g.beginPath(); g.moveTo(W / 2 + Math.cos(a) * R, hz() + Math.sin(a) * R); g.lineTo(W / 2 + Math.cos(a) * R * 1.25, hz() + Math.sin(a) * R * 1.25); g.stroke(); } }
  });
  G.air = {get gate() { return gate; }, get phase() { return phase; }, go};
};

/* ---------- word problems: which operation, then the answer ---------- */
const N = {
  ريال: ['ريال واحد', 'ريالان', 'ريالين', 'ريالات', 'ريالًا', 'ريال'], تمرة: ['تمرة واحدة', 'تمرتان', 'تمرتين', 'تمرات', 'تمرة', 'تمرة'], سلة: ['سلة واحدة', 'سلّتان', 'سلّتين', 'سلال', 'سلة', 'سلة'], صندوق: ['صندوق واحد', 'صندوقان', 'صندوقين', 'صناديق', 'صندوقًا', 'صندوق'],
  رف: ['رف واحد', 'رفّان', 'رفّين', 'رفوف', 'رفًا', 'رف'], فانوس: ['فانوس واحد', 'فانوسان', 'فانوسين', 'فوانيس', 'فانوسًا', 'فانوس'], كوب: ['كوب واحد', 'كوبان', 'كوبين', 'أكواب', 'كوبًا', 'كوب'], ضيف: ['ضيف واحد', 'ضيفان', 'ضيفين', 'ضيوف', 'ضيفًا', 'ضيف'],
  خيمة: ['خيمة واحدة', 'خيمتان', 'خيمتين', 'خيام', 'خيمة', 'خيمة'], مستكشف: ['مستكشف واحد', 'مستكشفان', 'مستكشفين', 'مستكشفين', 'مستكشفًا', 'مستكشف'], حجر: ['حجر كريم', 'حجران كريمان', 'حجرين كريمين', 'أحجار كريمة', 'حجرًا كريمًا', 'حجر كريم'], صخرة: ['صخرة واحدة', 'صخرتان', 'صخرتين', 'صخور', 'صخرة', 'صخرة'],
  مرة: ['مرة واحدة', 'مرتان', 'مرتين', 'مرات', 'مرة', 'مرة'], قارورة: ['قارورة ماء', 'قارورتا ماء', 'قارورتي ماء', 'قوارير ماء', 'قارورة ماء', 'قارورة ماء'], فريق: ['فريق واحد', 'فريقان', 'فريقين', 'فرق', 'فريقًا', 'فريق'], رجل: ['رجل ثلج', 'رجلا ثلج', 'رجلي ثلج', 'رجال ثلج', 'رجل ثلج', 'رجل ثلج'],
  يوم: ['يوم واحد', 'يومان', 'يومين', 'أيام', 'يومًا', 'يوم'], متزلج: ['متزلج واحد', 'متزلجان', 'متزلجين', 'متزلجين', 'متزلجًا', 'متزلج'], كرة: ['كرة ثلج', 'كرتا ثلج', 'كرتي ثلج', 'كرات ثلج', 'كرة ثلج', 'كرة ثلج'], طفل: ['طفل واحد', 'طفلان', 'طفلين', 'أطفال', 'طفلًا', 'طفل'],
  قمر: ['قمر واحد', 'قمران', 'قمرين', 'أقمار', 'قمرًا', 'قمر'], كوكب: ['كوكب واحد', 'كوكبان', 'كوكبين', 'كواكب', 'كوكبًا', 'كوكب'], رائد: ['رائد فضاء', 'رائدا فضاء', 'رائدي فضاء', 'رواد فضاء', 'رائد فضاء', 'رائد فضاء'], مركبة: ['مركبة واحدة', 'مركبتان', 'مركبتين', 'مركبات', 'مركبة', 'مركبة'],
  نجمة: ['نجمة واحدة', 'نجمتان', 'نجمتين', 'نجمات', 'نجمة', 'نجمة'], رحلة: ['رحلة واحدة', 'رحلتان', 'رحلتين', 'رحلات', 'رحلة', 'رحلة'], بطارية: ['بطارية واحدة', 'بطاريتان', 'بطاريتين', 'بطاريات', 'بطارية', 'بطارية'],
};
const cnt = (n, k, c) => { const [one, two, twog, few, many, hundred] = N[k]; return F.count(n, {one, two, twog, few, many, hundred}, c); };
/* a groups of b make c; for division d is what we divide by */
F.stories = {
  souq: {m: [(a, b) => `في الدكان ${cnt(a, 'سلة', 'n')}، وفي كل سلة ${cnt(b, 'تمرة', 'n')}. كم تمرة في السلال كلها؟`, (a, b) => `ثمن الفانوس ${cnt(b, 'ريال', 'n')}. كم ريالًا ثمن ${cnt(a, 'فانوس', 'g')}؟`, (a, b) => `رتّب التاجر الأكواب على ${cnt(a, 'رف', 'g')}، في كل رف ${cnt(b, 'كوب', 'n')}. كم كوبًا رتّب؟`],
    d: [(c, d) => `وزّع التاجر ${cnt(c, 'تمرة', 'g')} على ${cnt(d, 'ضيف', 'g')} بالتساوي. كم تمرة لكل ضيف؟`, (c, d) => `معنا ${cnt(c, 'ريال', 'n')}، وثمن الكوب ${cnt(d, 'ريال', 'n')}. كم كوبًا نشتري؟`, (c, d) => `عند التاجر ${cnt(c, 'فانوس', 'n')}، ويضع في كل صندوق ${cnt(d, 'فانوس', 'g')}. كم صندوقًا يحتاج؟`], art: ['basket', '-62 -64 124 74']},
  rocks: {m: [(a, b) => `في الوادي ${cnt(a, 'خيمة', 'n')}، وفي كل خيمة ${cnt(b, 'مستكشف', 'n')}. كم مستكشفًا في الوادي؟`, (a, b) => `في كل صندوق ${cnt(b, 'حجر', 'n')}. كم حجرًا في ${cnt(a, 'صندوق', 'g')}؟`, (a, b) => `يقفز الوعل ${cnt(b, 'صخرة', 'g')} في كل مرة. كم صخرة يقفز في ${cnt(a, 'مرة', 'g')}؟`],
    d: [(c, d) => `معنا ${cnt(c, 'قارورة', 'n')} لرحلة فيها ${cnt(d, 'مستكشف', 'n')}. كم قارورة لكل مستكشف؟`, (c, d) => `وجدنا ${cnt(c, 'حجر', 'g')}، ونضع في كل صندوق ${cnt(d, 'حجر', 'g')}. كم صندوقًا نحتاج؟`, (c, d) => `توزّع ${cnt(c, 'مستكشف', 'n')} على ${cnt(d, 'فريق', 'g')} بالتساوي. كم مستكشفًا في كل فريق؟`], art: ['chest', '-72 -104 144 114', true]},
  snow: {m: [(a, b) => `نصنع كل يوم ${cnt(b, 'رجل', 'g')}. كم رجل ثلج نصنع في ${cnt(a, 'يوم', 'g')}؟`, (a, b) => `في المخيم ${cnt(a, 'خيمة', 'n')}، وفي كل خيمة ${cnt(b, 'متزلج', 'n')}. كم متزلجًا في المخيم؟`, (a, b) => `ثمن كوب الشوكولاتة الساخنة ${cnt(b, 'ريال', 'n')}. كم ريالًا ثمن ${cnt(a, 'كوب', 'g')}؟`],
    d: [(c, d) => `صنعنا ${cnt(c, 'كرة', 'g')}، ووزعناها على ${cnt(d, 'طفل', 'g')} بالتساوي. كم كرة لكل طفل؟`, (c, d) => d === 7 ? `تستمر الرحلة ${cnt(c, 'يوم', 'g')}، وفي كل أسبوع ٧ أيام. كم أسبوعًا تستمر؟` : `معنا ${cnt(c, 'ريال', 'n')}، وثمن الكوب ${cnt(d, 'ريال', 'n')}. كم كوبًا نشتري؟`, (c, d) => `في المخيم ${cnt(c, 'متزلج', 'n')}، وكل عربة تحمل ${cnt(d, 'متزلج', 'g')}. كم عربة نحتاج؟`], art: ['snowman', '-58 -140 116 146']},
  space: {m: [(a, b) => `حول كل كوكب ${cnt(b, 'قمر', 'n')}. كم قمرًا حول ${cnt(a, 'كوكب', 'g')}؟`, (a, b) => `في كل مركبة ${cnt(b, 'رائد', 'n')}. كم رائد فضاء في ${cnt(a, 'مركبة', 'g')}؟`, (a, b) => `نجمع ${cnt(b, 'نجمة', 'g')} في كل رحلة. كم نجمة نجمع في ${cnt(a, 'رحلة', 'g')}؟`],
    d: [(c, d) => `وزّعنا ${cnt(c, 'نجمة', 'g')} على ${cnt(d, 'كوكب', 'g')} بالتساوي. كم نجمة لكل كوكب؟`, (c, d) => `في المحطة ${cnt(c, 'رائد', 'n')}، وكل مركبة تحمل ${cnt(d, 'رائد', 'g')}. كم مركبة نحتاج؟`, (c, d) => `مع الروبوت ${cnt(c, 'بطارية', 'n')}، ويستهلك ${cnt(d, 'بطارية', 'g')} كل يوم. كم يومًا تكفيه؟`], art: ['planet', '-100 -62 200 124', '#7fd6df', '#3f9fb5', '#c3f1f5', '#ffe08e']},
};
F.games.shop = (root, s) => {
  const sc = F.now, w = F.worlds[s.w], S = F.stories[w.k] || F.stories.souq, G = F.frame(root, s, {total: 8, hint: false}), deck = G.deck = F.deckFor({...s, kinds: ['mul', 'div'], ks: [2, 10]}); let slip = 0, k = F.rand(6), ops = F.shuffle(['mul', 'div', 'mul', 'div', 'mul', 'div', 'mul', 'div']);
  root.classList.add('worded');
  G.play.innerHTML = `<div class="lcard card sadu"><div class="wart">${A.prop(...S.art)}</div><p class="story"></p><div class="build"></div><button class="btn plain draw">${A.icon('bulb')} ارسمها لي</button></div>`;
  const story = $('.story', root), build = $('.build', root), draw = $('.draw', root);
  const ask = async () => {
    if (!sc.live) return; if (G.n >= G.total) { G.ok = Math.max(0, G.ok - Math.floor(slip / 2)); return G.finish({title: 'مسائل محلولة!'}); }
    let q, tries = 0; do { q = deck.next(); } while (q.kind !== ops[G.n % ops.length] && !q.again && ++tries < 30);
    const mul = q.kind === 'mul', list = mul ? S.m : S.d; k++;
    story.innerHTML = F.t(mul ? list[k % 3](q.a, q.b) : list[k % 3](q.c, q.a)); story.classList.remove('in'); void story.offsetWidth; story.classList.add('in'); build.innerHTML = '<p class="askop">نضرب أم نقسم؟</p>'; draw.hidden = false; draw.disabled = false;
    draw.onclick = () => { F.sfx('tap'); draw.hidden = true; build.innerHTML = F.picture(q, F.clamp(Math.min((build.clientWidth - 60) / 210, (build.clientHeight - 90) / 225), .5, 1.9)).replace(/<div class="lab">[\s\S]*?<\/div>/, ''); };
    await new Promise(done => {
      G.ans.innerHTML = `<div class="opsel"><button class="btn sea big" data-o="mul"><b>×</b> نضرب</button><button class="btn sun big" data-o="div"><b>÷</b> نقسم</button></div>`; G.q = q;
      $$('[data-o]', G.ans).forEach(b => b.onclick = async () => {
        if (sc.paused) return; const ok = b.dataset.o === q.kind; $$('[data-o]', G.ans).forEach(x => { x.disabled = true; });
        if (ok) F.sfx('good'); else { slip++; F.sfx('bad'); G.tellHint(mul ? 'هنا مجموعات متساوية ونريد المجموع كله، إذن نضرب.' : 'هنا نعرف المجموع ونقسمه بالتساوي، إذن نقسم.'); await sc.wait(2600); }
        if (sc.live) done();
      });
    });
    const pic = $('.arrbox', build); build.innerHTML = F.eq(q.parts) + (pic ? pic.outerHTML : ''); G.pace = 900; G.onAnswer = () => { const x = $('.slot', build); if (x) { x.textContent = F.num(q.ans); x.className = 'slot ok'; } };
    await G.ask(q, {board: false}); G.onAnswer = null; ask();
  };
  ask();
};

/* ---------- hunt: open every number of the table, and only those ---------- */
F.games.hunt = (root, s) => {
  const sc = F.now, w = F.worlds[s.w], G = F.frame(root, s, {total: 24}), t = F.pick(w.t); let round = 0, slip = 0;
  const forest = w.k === 'forest';
  const deal = () => {
    round++; const ks = F.shuffle(F.range(1, 10)).slice(0, 8), good = ks.map(k => k * t), top = 10 * t, pool = F.shuffle(F.range(Math.max(2, t - 1), top + 1).filter(x => x % t)), bad = pool.slice(0, pool.length < 12 ? 8 : 12), all = F.shuffle([...good, ...bad]); let left = good.length;
    G.board(F.t(`{افتح|افتحي} كل الأعداد التي في جدول ${F.num(t)}`)); G.q = Q.mul(t, ks[0]);
    G.play.innerHTML = `<div class="tiles">${all.map(v => `<button class="tile2" data-v="${v}">${forest ? A.prop('chest', '-72 -104 144 114') : A.prop('shell', '-46 -62 92 70')}<b>${F.num(v)}</b></button>`).join('')}</div>`; F.grid($('.tiles', G.play), all.length, 132);
    $$('.tile2', G.play).forEach(b => b.onclick = async () => {
      if (sc.paused || b.classList.contains('open') || b.classList.contains('no')) return; const v = +b.dataset.v;
      if (v % t === 0) {
        b.classList.add('open'); const q = Q.mul(v / t, t); b.innerHTML = `${F.it(forest ? 'gem' : 'pearl')}<b>${F.num(v)}</b>`; F.float(G.play, F.eq([v / t, '×', t], 'sm'), b.offsetLeft + b.offsetWidth / 2, b.offsetTop + 10); G.right(q, 6000);
        if (--left === 0) { await sc.wait(900); if (!sc.live) return; if (G.n >= G.total) { G.ok = Math.max(1, G.total - slip * 2); G.finish({title: 'لم يفلت منا شيء!'}); } else deal(); }
      } else {
        slip++; G.run = 0; F.sfx('bad'); b.classList.add('no'); const lo = Math.floor(v / t); G.tellHint(F.t(`${F.num(v)} ليس في جدول ${F.num(t)}: [${t} × ${lo} = ${t * lo}]، وبعده [${t} × ${lo + 1} = ${t * (lo + 1)}].`));
      }
    });
  };
  deal();
};

/* ---------- locks: type the missing number ---------- */
F.games.lock = (root, s) => {
  const sc = F.now, w = F.worlds[s.w], G = F.frame(root, s, {total: 12}), deck = G.deck = F.deckFor(s); let done = 0, busy = false;
  G.play.innerHTML = '<div class="vault"><div class="box"></div><div class="dials"></div></div>'; F.fit(G.play);
  const box = $('.box', root), dials = $('.dials', root);
  const fresh = () => { box.innerHTML = w.k === 'cave' ? A.prop('crystal', '-66 -124 132 132') : A.prop('chest', '-72 -112 144 122'); box.className = 'box popin'; dials.innerHTML = '<i></i><i></i><i></i>'; };
  const ask = () => { if (!sc.live) return; if (G.n >= G.total) return G.finish({title: 'انفتحت كل الأقفال!'}); if (done === 3) { done = 0; fresh(); } const q = deck.next(); G.board(q); G.padClear?.(); busy = false; };
  G.keypad(txt => { const x = $('.slot', G.qbox); if (x && !busy) x.textContent = txt ? F.num(txt) : ''; }, async v => {
    if (busy || sc.paused) return; busy = true; const q = G.q;
    if (v === q.ans) {
      G.fill(v); $$('i', dials)[done]?.classList.add('on'); done++; F.sfx('lock'); G.right(q);
      if (done === 3) { await sc.wait(420); box.innerHTML = w.k === 'cave' ? A.prop('crystal', '-66 -124 132 132', '#ffe08e', '#e0a02a', '#fff7d6') : A.prop('chest', '-72 -112 144 122', true); box.classList.add('opened'); F.sfx('open'); F.me.pearls += 3; F.float(G.play, `${F.num('+3')} ${A.pearl}`, G.play.clientWidth / 2, G.play.clientHeight * .3); F.confetti(26, .5, .45); await sc.wait(900); }
      else await sc.wait(560);
    } else { G.fill(v, 'no'); box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); await G.wrong(q, v); }
    ask();
  });
  fresh(); ask();
};
})();
