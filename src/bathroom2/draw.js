// رسوم الحمام من المقاسات (G من geom.py): تستعملها الصفحة وملف الطباعة. الوحدة سنتيمتر، والنص بحجم ثابت بالبكسل.
const n1 = v => String(Math.round(v * 10) / 10);

function txt(x, y, s, o = {}) {        // نص داخل SVG: العربي يُكتب من اليمين، ويُدار إذا لزم
  const r = o.rot ? ` transform="rotate(${o.rot} ${x} ${y})"` : '';
  return `<text x="${x}" y="${y}" dy="${o.dy ?? '.36em'}" text-anchor="${o.at || 'middle'}" direction="${/[؀-ۿ]/.test(s) ? 'rtl' : 'ltr'}" class="${o.c || 't'}"${r}>${s}</text>`;
}
// اسم على بطاقة: يُقرأ فوق الصورة أيضًا
const label = (x, y, s, w = s.length * 7.2 + 16) => `<rect x="${x - w / 2}" y="${y - 11}" width="${w}" height="22" rx="3" class="tag"/>${txt(x, y, s)}`;

// خط قياس: طرفاه نقطتان مثل نقطة جهاز القياس بالليزر، والرقم على بطاقة في وسطه
function dim(x1, y1, x2, y2, s, o = {}) {
  const v = Math.abs(x2 - x1) < Math.abs(y2 - y1), fs = 13, w = s.length * fs * .6 + 8, h = fs + 5;
  const mx = o.x ?? (x1 + x2) / 2, my = o.y ?? (y1 + y2) / 2, rot = v && w > 20, [bw, bh] = rot ? [h, w] : [w, h];
  return `<g class="dim"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><circle cx="${x1}" cy="${y1}" r="2.4"/><circle cx="${x2}" cy="${y2}" r="2.4"/><rect x="${mx - bw / 2}" y="${my - bh / 2}" width="${bw}" height="${bh}" rx="3" class="tag"/>${txt(mx, my, s, { rot: rot ? -90 : 0, c: 'n' })}</g>`;
}
const wide = s => s.length * 7.8 + 14;
// سلسلة مقاسات بين نقاط [الموضع على الرسم، القيمة]: الرقم الأعرض من مسافته يخرج عن الخط إلى جهة out
const chain = (pts, at, horiz, out = 16) => pts.map((p, i) => {
  if (!i) return ''; const q = pts[i - 1], s = n1(p[1] - q[1]), tight = Math.abs(p[0] - q[0]) < (horiz ? wide(s) : s.length < 3 ? 22 : wide(s));
  return horiz ? dim(q[0], at, p[0], at, s, tight ? { y: at + out } : {}) : dim(at, q[0], at, p[0], s, tight ? { x: at + out } : {});
}).join('');
const size = (svg, w, h, o) => { svg.setAttribute('viewBox', `0 0 ${w} ${h}`); if (o.scale) { svg.setAttribute('width', w); svg.setAttribute('height', h); } };
const many = (a, b, step, f) => { let s = ''; for (let v = a; v < b - .01; v += step) s += f(v); return s; };

// ---------------------------------------------------------------- القطع من فوق
const wcTop = (() => {
  const q = G.wc, c = q.c, x = G.W - q.d, a = 27, h = q.w / 2, t = q.tank_d;
  return `<path d="M${G.W - t + 1} ${c - h}H${x + a}A${a} ${h} 0 0 0 ${x + a} ${c + h}H${G.W - t + 1}Z"/><path d="M${G.W - t - 3} ${c - h + 3.5}H${x + a}A${a - 4} ${h - 3.5} 0 0 0 ${x + a} ${c + h - 3.5}H${G.W - t - 3}Z" class="in"/><rect x="${G.W - t}" y="${c - h}" width="${t}" height="${q.w}" rx="2.5"/><circle cx="${G.W - t / 2}" cy="${c}" r="2.4" class="in"/>`;
})();
const basinTop = (() => { const b = G.basin, x = G.W - b.d; return `<rect x="${x}" y="${b.y0}" width="${b.d}" height="${b.w}" rx="1.5"/><rect x="${x + 4.6}" y="${b.c - 29}" width="${b.d - 17.6}" height="58" rx="5" class="in"/><path d="M${G.W - 6} ${b.c}h-13" class="tap"/>`; })();
const winTop = G.windows.map(w => `<rect x="${G.W - .4}" y="${w.y0}" width="12.8" height="${w.w}" class="glass2"/><path d="M${G.W + 6} ${w.y0}v${w.w}" class="pane"/>`).join('');
const nicheTop = `<rect x="${G.niche.x0}" y="${-G.niche.d}" width="${G.niche_w}" height="${G.niche.d + .4}" class="floor"/>`;
const walls = n => `<path d="M-12 -12H${G.W + 12}V${G.L + 12}H-12ZM0 0V${G.L}H${G.W}V0Z" fill-rule="evenodd" class="wall"/>${winTop}${n ? nicheTop : ''}`;
const doorTop = (() => { const d = G.door, L = G.L; return `<rect x="${d.x}" y="${L - .4}" width="${d.w}" height="12.8" class="gap"/><path d="M${d.x + d.w} ${L}A${d.w} ${d.w} 0 0 0 ${d.x} ${L - d.w}" class="swing"/><rect x="${d.x}" y="${L - d.w}" width="3.6" height="${d.w}" class="leaf"/>`; })();
const showerTop = (() => {
  const g = G.glass, h = G.head, r = G.drain;
  return `<rect width="${G.W}" height="${g.y}" class="wet"/>${many(10, g.y, 10, v => `<path d="M0 ${v}H${G.W}" class="grout"/>`)}${many(9.6, G.W, 10, v => `<path d="M${v} 0V${g.y}" class="grout"/>`)}
    <rect x="${r.x0}" y="${r.y - r.w / 2}" width="${r.x1 - r.x0}" height="${r.w}" class="chr"/><circle cx="${h.x}" cy="${h.arm}" r="${h.d / 2}" class="head"/><path d="M${h.x} 0V${h.arm}" class="tap thin"/><rect x="${h.x - 15.5}" y="1.5" width="31" height="6" rx="3" class="chr"/>`;
})();
const glassTop = `<path d="M0 ${G.glass.y + .5}H${G.glass.x}" class="bar"/><rect x="${G.glass.x}" y="${G.glass.y - .3}" width="${G.glass.w}" height="1.9" class="pane2"/>`;
const smallTop = `<circle cx="${G.W - 5}" cy="${G.shattaf.y}" r="2.2" class="chr"/><path d="M${G.W} ${G.shattaf.y}h-5" class="tap"/><rect x="${G.W - 12}" y="${G.paper.y - 5}" width="10" height="10" rx="2" class="porc"/><path d="M6.6 ${G.towel.y0}V${G.towel.y1}M0 ${G.towel.y0 + 2}h6.6M0 ${G.towel.y1 - 2}h6.6" class="tap thin"/><rect x="${G.fdrain.x - 5}" y="${G.fdrain.y - 5}" width="10" height="10" class="chr"/>`;

// ---------------------------------------------------------------- المخطط من فوق
function drawPlan(svg, o = {}) {
  if (!o.scale && svg.clientWidth < 40) return;
  const { W, L, basin: b, glass: g, wc: q, door: d } = G, mL = 34, mR = 40, mT = 30, k = o.scale || (svg.clientWidth - mL - mR) / (W + 24);
  const X = x => mL + (x + 12) * k, Y = y => mT + (y + 12) * k, w = mL + mR + (W + 24) * k, h = Y(L + 12) + 4;
  size(svg, w, h, o);
  const fix = o.photo ? `<image href="${o.photo}" x="0" y="0" width="${W}" height="${L}" preserveAspectRatio="none"/>`
    : `<rect width="${W}" height="${L}" class="floor"/>${many(g.y + 60, L, 60, v => `<path d="M0 ${v}H${W}" class="grout"/>`)}${many(G.tile.x0, W, 60, v => `<path d="M${v} ${g.y}V${L}" class="grout"/>`)}${showerTop}${smallTop}<g class="porc">${basinTop}${wcTop}</g>`;
  svg.innerHTML = `<g transform="translate(${X(0)} ${Y(0)}) scale(${k})">${walls(!o.photo)}${fix}${glassTop}${doorTop}</g>`
    + G.windows.map(v => txt(X(W + 6), Y(v.c), 'شباك', { rot: -90, c: 's i' })).join('')
    + label(X(W / 2), Y(72), 'مروش') + txt(X(W - b.d / 2 - 4), Y(b.c + 17), 'مغسلة', { c: 't i' }) + txt(X(W - 40), Y(q.c), 'كرسي', { c: 't i' }) + txt(X(d.x + d.w / 2), Y(L + 6), 'الباب ' + n1(d.w))
    + (o.photo ? '' : txt(X(W - 27), Y(G.shattaf.y), 'شطاف', { c: 's i' }))
    + dim(X(0), 14, X(W), 14, n1(W)) + dim(14, Y(0), 14, Y(L), n1(L))
    + chain([0, g.y, b.y0, b.y1, q.y0, q.y1, L].map(v => [Y(v), v]), w - 28, false, 14)
    + chain([0, g.x, W].map(v => [X(v), v]), Y(g.y - 13), true) + dim(X(0), Y(b.c), X(W - b.d), Y(b.c), n1(G.basin_front)) + dim(X(0), Y(q.c), X(W - q.d), Y(q.c), n1(G.wc_front));
}

// ---------------------------------------------------------------- الجدران (الارتفاعات)
// خط ارتفاع من قطعة إلى هامش الرسم، ورقمه عن الأرض
const level = (X, Y, w, v, u, right, mg = 34) => { const x0 = right ? w - mg + 2 : mg - 2; return `<g class="lev"><line x1="${x0}" y1="${Y(v)}" x2="${X(u)}" y2="${Y(v)}"/><circle cx="${X(u)}" cy="${Y(v)}" r="2.2"/></g>${txt(right ? x0 + 4 : x0 - 4, Y(v), n1(v), { at: right ? 'start' : 'end', c: 'n' })}`; };
const win = (z, w) => `<rect x="${w.y0}" y="${z(w.z + w.h)}" width="${w.w}" height="${w.h}" class="frame"/><rect x="${w.y0 + 6}" y="${z(w.z + w.h - 6)}" width="${w.w - 12}" height="${w.h - 12}" class="glass2"/><rect x="${w.y0 - 1.6}" y="${z(w.z)}" width="${w.w + 3.2}" height="2.2" class="slab"/>`;

// جدار الشباكين كما يراه الواقف أمامه: المروش عن يساره والباب عن يمينه
function drawWall(svg, o = {}) {
  if (!o.scale && svg.clientWidth < 40) return;
  const { L, H, basin: b, glass: g, wc: q, mirror: m, shattaf: s, paper: p, head: e } = G, mg = 34, mT = 34, k = o.scale || (svg.clientWidth - 2 * mg) / L, X = u => mg + u * k, Y = v => mT + (H - v) * k, w = 2 * mg + L * k, z = v => H - v, by = Y(0) + 20;
  size(svg, w, Y(0) + 46, o);
  const mid = (b.cab + b.rim - b.h) / 2;
  const art = `${many(60, L, 60, v => `<path d="M${v} 0V${H}" class="grout"/>`)}<path d="M0 ${z(120)}H${L}" class="grout"/>${G.windows.map(v => win(z, v)).join('')}
    <path d="M6.6 ${z(G.mixer)}V${z(e.z + 2)}Q6.6 ${z(e.z + 6)} 11 ${z(e.z + 6)}H${e.arm - 3}Q${e.arm} ${z(e.z + 6)} ${e.arm} ${z(e.z + 2)}" class="tap thin"/><rect x="${e.arm - e.d / 2}" y="${z(e.z + 2.4)}" width="${e.d}" height="2.4" class="chr"/><rect x="0" y="${z(G.mixer + 2.5)}" width="9.5" height="5" rx="2.4" class="chr"/>
    <rect x="${g.y - .4}" y="${z(g.h)}" width="2.2" height="${g.h}" class="pane2"/>
    <rect x="${b.c - m.w / 2}" y="${z(m.bottom + m.h)}" width="${m.w}" height="${m.h}" rx="8" class="mir"/>
    <rect x="${b.y0 + .4}" y="${z(b.rim - b.h)}" width="${b.w - .8}" height="${b.rim - b.h - b.cab}" class="wood"/><path d="M${b.y0 + .4} ${z(mid)}H${b.y1 - .4}" class="slot"/><rect x="${b.y0}" y="${z(b.rim)}" width="${b.w}" height="${b.h}" rx="1.2" class="porc"/><path d="M${b.c} ${z(b.rim)}v-13" class="tap"/>
    <path d="M${s.y} ${z(s.h + 8)}V${z(s.h - 3)}" class="tap"/><path d="M${s.y} ${z(s.h - 3)}C${s.y - 5} ${z(32)} ${s.y - 5} ${z(11)} ${s.y} ${z(11)}S${s.y + 3} ${z(20)} ${s.y + 3} ${z(s.valve)}" class="hose"/><circle cx="${s.y}" cy="${z(s.h)}" r="1.8" class="chr"/><circle cx="${s.y + 3}" cy="${z(s.valve)}" r="1.8" class="chr"/>
    <path d="M${q.c - 12} ${z(0)}C${q.c - 12} ${z(18)} ${q.c - 17.5} ${z(26)} ${q.c - 17.5} ${z(39)}H${q.c + 17.5}C${q.c + 17.5} ${z(26)} ${q.c + 12} ${z(18)} ${q.c + 12} ${z(0)}Z" class="porc"/><rect x="${q.y0}" y="${z(q.tank)}" width="${q.w}" height="${q.tank - q.seat - 2}" rx="2.4" class="porc"/><path d="M${q.y0} ${z(q.tank - 2.6)}H${q.y1}" class="grout"/><rect x="${q.y0}" y="${z(q.seat + 2.4)}" width="${q.w}" height="4.8" rx="2.2" class="porc"/>
    <circle cx="${p.y}" cy="${z(p.h)}" r="5.4" class="porc"/><path d="M${p.y - 8} ${z(p.h)}h13" class="tap thin"/>`;
  const hx = b.y1 + 21, axes = [b.c, q.c];
  svg.innerHTML = `<g transform="translate(${mg} ${mT}) scale(${k})"><rect width="${L}" height="${H}" class="tile"/>${art}<path d="M-1 ${H}H${L + 1}" class="ground"/></g>`
    + level(X, Y, w, m.bottom, b.c - m.w / 2 + 2, false, mg) + level(X, Y, w, b.rim, b.y0, false, mg) + level(X, Y, w, b.cab, b.y0, false, mg)
    + level(X, Y, w, G.windows[1].z + G.windows[1].h, G.windows[1].y1, true, mg) + level(X, Y, w, G.windows[1].z, G.windows[1].y1, true, mg) + level(X, Y, w, q.seat, q.y1, true, mg)
    + `<path d="M${X(hx)} ${Y(s.h)}H${X(s.y)}" class="axis"/>` + dim(X(hx), Y(0), X(hx), Y(s.h), n1(s.h)) + dim(X(g.y + 8), Y(0), X(g.y + 8), Y(g.h), n1(g.h), { y: Y(163) })
    + txt(X(64), Y(60), 'مروش', { c: 't i' }) + txt(X(b.c), Y(m.bottom + m.h / 2) - (k > .9 ? 9 : 8), 'مرآة', { c: 't i' }) + txt(X(b.c), Y(m.bottom + m.h / 2) + 9, `${m.w} × ${m.h}`, { c: 'n ink' })
    + txt(X(b.c), Y((mid + b.rim - b.h) / 2), 'مغسلة', { c: 's i' }) + txt(X(q.c + 2), Y(q.tank) - 11, 'كرسي', { c: 's i' }) + txt(X(hx + 6), Y(s.h) - 11, 'شطاف', { c: 's i' }) + G.windows.map(v => txt(X(v.c), Y(v.z + v.h / 2), 'شباك', { c: 's i' })).join('')
    + chain([0, G.windows[0].y0, G.windows[0].y1, G.windows[1].y0, G.windows[1].y1, L].map(v => [X(v), v]), 16, true, 16)
    + chain([0, g.y, b.c, s.y, q.c, L].map(v => [X(v), v]), by, true) + axes.map(u => `<path d="M${X(u)} ${Y(0)}V${by}" class="axis"/>`).join('');
}

// جدار المروش كما يراه الداخل من الباب، والحاجز الزجاجي أمامه
function drawShower(svg, o = {}) {
  if (!o.scale && svg.clientWidth < 40) return;
  const { W, H, niche: n, head: e, glass: g, drain: r } = G, mg = 34, mT = 34, k = o.scale || Math.min(1.5, (svg.clientWidth - 2 * mg) / W), full = o.scale ? 2 * mg + W * k : svg.clientWidth, x0 = (full - W * k) / 2, X = u => x0 + u * k, Y = v => mT + (H - v) * k, z = v => H - v, by = Y(0) + 20;
  size(svg, full, Y(0) + 32, o);
  const lv = (v, u, right) => { const a = right ? X(W) + 4 : X(0) - 4; return `<g class="lev"><line x1="${a}" y1="${Y(v)}" x2="${X(u)}" y2="${Y(v)}"/><circle cx="${X(u)}" cy="${Y(v)}" r="2.2"/></g>${txt(right ? a + 4 : a - 4, Y(v), n1(v), { at: right ? 'start' : 'end', c: 'n' })}`; };
  svg.innerHTML = `<g transform="translate(${X(0)} ${mT}) scale(${k})"><rect width="${W}" height="${H}" class="tile"/>${many(G.tile.x0, W, 60, v => `<path d="M${v} 0V${H}" class="grout"/>`)}<path d="M0 ${z(120)}H${W}" class="grout"/>
      <rect x="${n.x0}" y="${z(n.z1)}" width="${G.niche_w}" height="${G.niche_h}" class="slab"/>${[12, 20.5].map(v => `<rect x="${n.x0 + v - 3}" y="${z(n.z0 + 15)}" width="6" height="15" rx="1.6" class="chr"/>`).join('')}<rect x="${n.x0 + 27.3}" y="${z(n.z0 + 11.5)}" width="5.4" height="11.5" rx="1.6" class="porc"/>
      <path d="M${e.x} ${z(G.mixer)}V${z(e.z)}" class="tap thin"/><rect x="${e.x - 15.5}" y="${z(G.mixer + 2.5)}" width="31" height="5" rx="2.4" class="chr"/><rect x="${e.x - e.d / 2}" y="${z(e.z + 2.4)}" width="${e.d}" height="2.4" class="chr"/><circle cx="${e.x}" cy="${z(G.hand + 13)}" r="4.8" class="chr"/><path d="M${e.x + 1} ${z(G.hand - 4)}C${e.x + 12} ${z(G.hand - 60)} ${e.x + 12} ${z(56)} ${e.x + 5} ${z(56)}S${e.x} ${z(80)} ${e.x} ${z(G.mixer - 3)}" class="hose"/>
      <rect x="${r.x0}" y="${H - 2.4}" width="${r.x1 - r.x0}" height="2.4" class="chr"/>
      <rect x="${g.x}" y="${z(g.h)}" width="${g.w}" height="${g.h}" class="screen"/><path d="M0 ${z(g.h - 2.4)}H${g.x + 6}" class="tap thin"/><path d="M-1 ${H}H${W + 1}" class="ground"/></g>`
    + lv(n.z1, n.x0, false) + lv(n.z0, n.x0, false) + lv(e.z, e.x + e.d / 2, true) + lv(G.hand, e.x + 1, true) + lv(G.mixer, e.x + 15.5, true)
    + txt(X((n.x0 + n.x1) / 2), Y(n.z1) - 10, 'رف', { c: 's i' }) + txt(X(G.glass.x + g.w / 2), Y(30), 'حاجز زجاج', { c: 't i' }) + txt(X(G.glass.x / 2), Y(60), 'المدخل', { c: 's i' })
    + chain([0, g.x, W].map(v => [X(v), v]), 16, true) + `<path d="M${X(e.x)} ${Y(0)}V${by}" class="axis"/>` + chain([0, e.x, W].map(v => [X(v), v]), by, true);
}

// ---------------------------------------------------------------- الآن وبعد. what: now أو then
function drawMini(svg, what, o = {}) {
  if (!o.scale && svg.clientWidth < 40) return;
  const { W, L, now: N, wc: q, basin: b, door: d } = G, e = 3, k = o.scale || (svg.clientWidth - 2 * e) / (W + 24), X = x => e + (x + 12) * k, Y = y => e + (y + 12) * k, now = what === 'now', s = N.steps, a = N.basin, [rx, ry] = N.tub;
  size(svg, 2 * e + (W + 24) * k, 2 * e + (L + 24) * k, o);
  const tub = f => `M${W} ${N.deck}V${N.deck - ry * f}A${rx * f} ${ry * f} 0 0 0 ${W - rx * f} ${N.deck}Z`;
  const art = now ? `<rect width="${W}" height="${N.deck}" class="slab"/><path d="${tub(1)}" class="porc"/><path d="M${W - 10} ${N.deck - 10}V${N.deck - ry * .87}A${rx * .87 - 10} ${ry * .87 - 10} 0 0 0 ${W - rx * .87} ${N.deck - 10}Z" class="water"/>
      ${Array.from({ length: s.n }, (_, i) => `<rect x="${s.x0}" y="${N.deck + i * s.l / s.n}" width="${s.x1 - s.x0}" height="${s.l / s.n}" class="slab"/>`).join('')}<rect x="${a.x0}" y="${N.deck}" width="${a.x1 - a.x0}" height="${a.d}" rx="3" class="porc"/><rect x="${a.x0 + 7}" y="${N.deck + 8}" width="${a.x1 - a.x0 - 14}" height="${a.d - 13}" rx="5" class="water"/><g class="porc">${wcTop}</g>`
    : `${showerTop}<g class="porc">${basinTop}${wcTop}</g>${glassTop}`;
  const T = (x, y, t, c = 't i') => txt(X(x), Y(y), t, { c });
  svg.innerHTML = `<g transform="translate(${X(0)} ${Y(0)}) scale(${k})" class="mini">${walls(false)}<rect width="${W}" height="${L}" class="floor"/>${art}<rect x="${d.x}" y="${L - .4}" width="${d.w}" height="12.8" class="gap"/></g>` + txt(X(d.x + d.w / 2), Y(L + 6), 'باب', { c: 's' })
    + (now ? T(W - 62, N.deck - 62, 'جاكوزي') + T((s.x0 + s.x1) / 2, N.deck + s.l / 2, 'درج') + T((a.x0 + a.x1) / 2, N.deck + a.d / 2, 'مغسلة', 's i') : label(X(W / 2), Y(72), 'مروش') + T(W - 27, b.c, 'مغسلة', 's i')) + T(W - 40, q.c, 'كرسي', 's i');
}

// ---------------------------------------------------------------- المقاسات على الصور المجسّمة (A: مواضع النقاط على الصورة من الكاميرا نفسها)
function drawOver(svg, key, shown = true) {
  const w = svg.clientWidth, h = svg.clientHeight, fs = w < 520 ? 13 : 15, q = A[key], p = k => [q[k][0] * w, q[k][1] * h];
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const slant = (a, b, s, f = .5) => {        // f: مكان الرقم على الخط
    const [x1, y1] = p(a), [x2, y2] = p(b), bw = s.length * fs * .62 + 10, bh = fs + 6;
    let r = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI; if (r > 90.5) r -= 180; if (r < -90.5) r += 180; if (r > 89) r = -90;
    return `<g class="dim"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><circle cx="${x1}" cy="${y1}" r="3"/><circle cx="${x2}" cy="${y2}" r="3"/><g transform="translate(${x1 + (x2 - x1) * f} ${y1 + (y2 - y1) * f}) rotate(${r})"><rect x="${-bw / 2}" y="${-bh / 2}" width="${bw}" height="${bh}" rx="4" class="tag"/><text class="n" text-anchor="middle" dy=".36em" style="font-size:${fs}px">${s}</text></g></g>`;
  };
  const D = { long: [['T0', 'T1', G.L], ['S0', 'S1', G.glass.y], ['G0', 'G1', G.glass.h, .45], ['B0', 'B1', G.basin.w], ['V0', 'V1', G.basin.rim], ['Q0', 'Q1', G.wc.seat]],
    hero: [['L0', 'L1', G.L], ['W0', 'W1', G.W], ['G0', 'G1', G.glass.w], ['O0', 'O1', G.opening], ['F0', 'F1', G.basin_front], ['C0', 'C1', G.wc_front]] };
  svg.innerHTML = shown ? D[key].map(([a, b, v, f]) => slant(a, b, n1(v), f)).join('') : '';
}

// ---- قائمة الشراء: القطعة، ومقاسها، وملاحظة عن المقاس أو الكمية، ولونها وخامتها ----
const GOLD = 'ذهبي مطفي', area = v => `الكمية ${n1(v)} م²`;
const ITEMS = [
  ['حاجز الزجاج', `عرض ${G.glass.w}، ارتفاع ${G.glass.h}`, `أكبر عرض ${G.max.glass}`, `زجاج شفاف مقسّى، ومعدنه ${GOLD}`],
  ['المغسلة وخزانتها', `عرض ${G.basin.w}، عمق ${G.basin.d}`, `أكبر عرض ${G.max.basin[0]}، وعمق ${G.max.basin[1]}`, 'حوض أبيض، وخزانة معلّقة خشب بني'],
  ['خلاط المغسلة', 'بفتحة واحدة', '', GOLD],
  ['المرآة', `عرض ${G.mirror.w}، ارتفاع ${G.mirror.h}`, `أكبر عرض ${G.max.mirror[0]}`, 'إطار ذهبي رفيع، وإضاءة خلفها'],
  ['الكرسي', `عرض ${G.wc.w}، عمق ${G.wc.d}`, `أكبر عمق ${G.max.wc_d}`, 'أبيض'],
  ['الشطاف', `على ارتفاع ${G.shattaf.h}`, '', GOLD],
  ['حامل المناديل', `على ارتفاع ${G.paper.h}`, '', GOLD],
  ['رأس المروش', `قطره ${G.head.d}، على ارتفاع ${G.head.z}`, '', `${GOLD}، ومعه خلاط ودش يد`],
  ['صفاية المروش', `طول ${G.drain_w}، عرض ${G.drain.w}`, '', GOLD],
  ['صفاية الأرض', `${G.fdrain.s} في ${G.fdrain.s}`, 'قرب الكرسي', 'ستيل'],
  ['الرف في الجدار', `عرض ${G.niche_w}، ارتفاع ${G.niche_h}، عمق ${G.niche.d}`, '', 'ببلاط الجدار، وفي أعلاه إضاءة'],
  ['قضيب المناشف', `طول ${G.towel_w}، على ارتفاع ${G.towel.h}`, '', GOLD],
  ['إنارة السقف', `${G.lamps} سبوتات`, 'اثنان فوق المروش', 'أبيض دافئ، وفوق المروش IP65'],
  ['مروحة الشفط', `${G.fan} في ${G.fan}`, `قوتها ${G.air} م³ في الساعة`, 'أبيض'],
  ['بلاط الجدران', `${G.tile.w} في ${G.tile.h}`, area(G.tiles.walls10), 'حجر بيج فاتح'],
  ['بلاط الأرض', '60 في 60', area(G.tiles.dry10), 'الحجر نفسه، أغمق درجة'],
  ['بلاط أرض المروش', '10 في 10', area(G.tiles.shower10), 'بلون الأرض'],
];
const tie = s => s.replace(/(\d) في (?=\d)/g, '$1\u00a0في ').replace(/ (?=\d)/g, '\u00a0');        // الرقم مع كلمته في سطر واحد
const drawItems = el => { el.innerHTML = ITEMS.map(([a, b, c, d]) => `<tr><th scope="row">${a}</th><td>${tie(b)}${c && `<small>${tie(c)}</small>`}</td><td>${d}</td></tr>`).join(''); };
