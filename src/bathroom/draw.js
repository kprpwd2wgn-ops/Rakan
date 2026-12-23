// رسوم الحمام من المقاسات (G من geom.py): تستعملها الصفحة وملف الطباعة. الوحدة سنتيمتر، والنص بحجم ثابت بالبكسل.
// m هو النموذج: a المغسلة فوق خزانة الجهاز، b المغسلة خلف الباب، c الباب من الغرفة والمغسلة مكان الباب القديم.
const n1 = v => String(Math.round(v * 10) / 10);

function txt(x, y, s, o = {}) {        // نص عربي داخل SVG: يُكتب من اليمين، ويُدار إذا لزم
  const r = o.rot ? ` transform="rotate(${o.rot} ${x} ${y})"` : '';
  return `<text x="${x}" y="${y}" dy="${o.dy ?? '.36em'}" text-anchor="${o.at || 'middle'}" direction="${/[؀-ۿ]/.test(s) ? 'rtl' : 'ltr'}" class="${o.c || 't'}"${r}>${s}</text>`;
}

// خط قياس: طرفاه نقطتان مثل نقطة جهاز القياس بالليزر، والرقم على بطاقة في وسطه
function dim(x1, y1, x2, y2, s, o = {}) {
  const v = Math.abs(x2 - x1) < Math.abs(y2 - y1), fs = 13, w = s.length * fs * .6 + 8, h = fs + 5;
  const mx = o.x ?? (x1 + x2) / 2, my = o.y ?? (y1 + y2) / 2, rot = v && w > 20;
  const [bw, bh] = rot ? [h, w] : [w, h];
  return `<g class="dim"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><circle cx="${x1}" cy="${y1}" r="2.4"/><circle cx="${x2}" cy="${y2}" r="2.4"/><rect x="${mx - bw / 2}" y="${my - bh / 2}" width="${bw}" height="${bh}" rx="3" class="tag"/>${txt(mx, my, s, { rot: rot ? -90 : 0, c: 'n' })}</g>`;
}
const low = (d, s, at) => d < s.length * 7.8 + 14 ? { y: at + 16 } : {};      // الرقم الأعرض من مسافته ينزل تحت الخط
const chain = (pts, at, horiz, fix = {}) => pts.map((p, i) => i ? (horiz ? dim(pts[i - 1][0], at, p[0], at, n1(p[1] - pts[i - 1][1]), fix[i] || low(p[0] - pts[i - 1][0], n1(p[1] - pts[i - 1][1]), at)) : dim(at, pts[i - 1][0], at, p[0], n1(p[1] - pts[i - 1][1]), fix[i])) : '').join('');

// أشكال القطع من فوق (بالسنتيمتر داخل <g scale>)
const TUBP = (() => { const r = G.tub.arc[2], t = G.tub; return `M0 0H${t.w}V${t.a}A${r} ${r} 0 0 1 ${t.b} ${t.l}H0Z`; })();
const LEDGEP = (() => { const r = G.tub.arc[2], t = G.tub, l = G.ledge; return `M${t.w} 0H${G.W}V${l.end}H${l.x}V${l.y0}A${r} ${r} 0 0 0 ${t.w} ${t.a}Z`; })();
const TUBIN = 'M9 30Q9 9 30 9H116Q135.5 9 135.5 30V57Q135.5 66 131.5 74Q111 122 73 137.5Q67 140 58 140H30Q9 140 9 119Z';
const wcTop = (c, d = G.wc.d, w = G.wc.w) => {
  const x = G.W - d, a = 27, h = w / 2, tk = G.wc.tank_d;
  return `<path d="M${G.W - tk + 1} ${c - h}H${x + a}A${a} ${h} 0 0 0 ${x + a} ${c + h}H${G.W - tk + 1}Z"/><path d="M${G.W - tk - 3} ${c - h + 3.5}H${x + a}A${a - 4} ${h - 3.5} 0 0 0 ${x + a} ${c + h - 3.5}H${G.W - tk - 3}Z" class="in"/><rect x="${G.W - tk}" y="${c - h}" width="${tk}" height="${w}" rx="2.5"/><circle cx="${G.W - tk / 2}" cy="${c}" r="2.4" class="in"/>`;
};
const basinTop = (b, g = '') => `<g${{ L: '', R: ` transform="translate(${G.W} 0) scale(-1 1)"`, F: ` transform="matrix(0 -1 1 0 0 ${G.L})"` }[b.side]}${g}><rect x="0" y="${b.y0}" width="${b.d}" height="${b.w}" rx="4.5"/><rect x="7.7" y="${b.y0 + 2}" width="${b.d - 9.5}" height="${b.w - 4}" rx="4" class="in"/><path d="M4 ${b.y0 + b.w / 2}h8.5" class="tap"/></g>`;
const winTop = `<rect x="${G.window.x - G.window.d / 2}" y="-12.4" width="${G.window.d}" height="12.8" class="glass2"/><path d="M${G.window.x - G.window.d / 2} -6H${G.window.x + G.window.d / 2}" class="pane"/>`;
const walls = `<path d="M-12 -12H${G.W + 12}V${G.L + 12}H-12ZM0 0V${G.L}H${G.W}V0Z" fill-rule="evenodd" class="wall"/>${winTop}`;
function roomDoor(swing, d = G.rdoor) {      // باب الغرفة في الجدار الأيسر: الفتحة وقائما الإطار، والدرفة مفتوحة على الغرفة (المفصلات جهة الجاكوزي)
  const j = 4.4, y1 = d.y + d.w;
  return `<rect x="-12.4" y="${d.y - j}" width="12.8" height="${d.w + 2 * j}" class="gap"/><path d="M-13 ${d.y - j}h14v${j}h-14zM-13 ${y1}h14v${j}h-14z" class="porc"/>`
    + (swing ? `<path d="M${-12 - d.w} ${d.y}A${d.w} ${d.w} 0 0 0 -12 ${y1}" class="swing"/><rect x="${-12 - d.w}" y="${d.y}" width="${d.w}" height="3.6" class="leaf"/>` : '');
}
const shut = `<rect x="${G.door.x}" y="${G.L + .3}" width="${G.door.w}" height="11.4" class="shut"/>`;      // مكان الباب القديم بعد إغلاقه
function door(hinge) {                 // hinge: مفصلة الباب من اليسار L أو من جهة الكرسي R؛ بلا قيمة = فتحة الباب فقط
  const d = G.door, y = G.L + 12, L = hinge === 'L', h = L ? d.x : d.x + d.w, e = L ? d.x + d.w : d.x;
  return `<rect x="${d.x}" y="${G.L - .4}" width="${d.w}" height="12.8" class="gap"/>` + (hinge ? `<path d="M${h} ${y + d.w}A${d.w} ${d.w} 0 0 ${L ? 0 : 1} ${e} ${y}" class="swing"/><rect x="${L ? h : h - 3.6}" y="${y}" width="3.6" height="${d.w}" class="leaf"/>` : '');
}

// ---------------------------------------------------------------- المخطط من فوق
function drawPlan(svg, m, o = {}) {
  if (!o.scale && svg.clientWidth < 40) return;
  const M = G.models[m], b = M.basin, left = b.side === 'L', d = G.door, l = G.ledge, c = G.wc.c, dv = G.device, W = G.W, L = G.L;
  const C = m === 'c', rd = G.rdoor, out = C ? rd.w : 0, mL = C ? 4 : 50, mR = C ? 54 : 30, mT = 48, k = o.scale || (svg.clientWidth - mL - mR) / (W + 24 + out);
  const X = x => mL + (x + 12 + out) * k, Y = y => mT + (y + 12) * k, w = mL + mR + (W + 24 + out) * k, h = C ? Y(L + 12) + 34 : Y(L + 12 + d.w) + 8;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`); if (o.scale) { svg.setAttribute('width', w); svg.setAttribute('height', h); }
  const line = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const fix = o.photo
    ? `<image href="${o.photo}" x="0" y="0" width="${W}" height="${L}" preserveAspectRatio="none"/>`
    : `<rect width="${W}" height="${L}" class="floor"/>${line(4, i => `<path d="M0 ${L - 30 * i - 30}H${W}" class="grout"/>`)}${line(5, i => `<path d="M${W - 30 * i - 30} 0V${L}" class="grout"/>`)}
      <path d="${LEDGEP}" class="slab"/><path d="${TUBP}" class="porc"/><path d="${TUBIN}" class="water"/><circle cx="66" cy="70" r="3.2" class="porc"/>
      <path d="M104 5V19" class="tap"/>${[92, 116, 127].map(x => `<circle cx="${x}" cy="5" r="2.3" class="chr"/>`).join('')}
      <g class="porc">${basinTop(b)}${wcTop(c)}</g><circle cx="${W - 5}" cy="${G.shattaf.y}" r="2.2" class="chr"/><path d="M${W} ${G.shattaf.y}h-5" class="tap"/><rect x="111" y="202.6" width="10" height="10" class="chr"/>`;
  const wy = X(W + 6), hx = X(M.hinge === 'L' ? d.x + 27 : d.x + d.w - 27), fr = left ? b.d : 0, py = L - (L - b.y1) / 2;
  const right = m !== 'a' ? [0, l.end, G.wc.y0, G.wc.y1, L] : [0, b.y0, b.y1, G.wc.y0, G.wc.y1, L], lft = left ? [0, G.tub.l, b.y0, b.y1, L] : [0, G.tub.l, L];
  if (C) {
    const fy = L - b.d - M.front, by = Y(L + 12) + 17, rx = X(-12 - rd.w / 2);
    svg.innerHTML = `<g transform="translate(${X(0)} ${Y(0)}) scale(${k})">${walls}${fix}${shut}${roomDoor(true)}<rect x="${dv.x}" y="${dv.y}" width="${dv.d}" height="${dv.w}" class="dev"/></g>`
      + txt(wy, Y(dv.y + dv.w / 2), 'الجهاز', { rot: -90, c: 'w' }) + txt(wy, Y(G.shattaf.y), 'شطاف', { rot: -90, c: 'w' }) + txt(wy, Y(c + 5), 'كرسي', { rot: -90, c: 'w' }) + txt(X(G.window.x), Y(-6), 'شباك', { c: 's i' })
      + txt(X(64), Y(43), 'جاكوزي', { c: 'big' }) + txt(X(64), Y(43) + 24, `${n1(G.tub.l)} × ${n1(G.tub.w)}`, { c: 'n ink' })
      + txt(X(-6), Y(rd.y + rd.w / 2), 'الباب ' + n1(rd.w), { rot: -90 }) + txt(rx - 3, Y(rd.y + 25), 'يفتح على', { c: 's' }) + txt(rx - 3, Y(rd.y + 25) + 15, 'الغرفة', { c: 's' })
      + txt(X(b.c), Y(L + 6), 'مغسلة', { c: 'w' }) + txt(X(27), Y(L + 6), 'باب مغلق', { c: 'w' })
      + dim(X(0), 14, X(W), 14, n1(W)) + chain([0, G.tub.w, W].map(x => [X(x), x]), 36, true, { 2: { x: X(W) + 20 } })
      + dim(w - 13, Y(0), w - 13, Y(L), n1(L)) + chain(right.map(y => [Y(y), y]), w - 37, false)
      + dim(X(-12) - 16, Y(0), X(-12) - 16, Y(G.tub.l), n1(G.tub.l))
      + dim(X(13), Y(G.tub.l), X(13), Y(L), n1(L - G.tub.l), { y: Y(L) - 23 }) + dim(X(0) + 3, Y(c), X(W - G.wc.d) - 2, Y(c), n1(W - G.wc.d), { x: X(42) }) + dim(X(b.c), Y(fy), X(b.c), Y(L - b.d), n1(M.front), { y: (Y(fy) + Y(c)) / 2 })
      + chain([0, b.y0, b.y1, W].map(x => [X(x), x]), by, true);
    return;
  }
  svg.innerHTML = `<g transform="translate(${X(0)} ${Y(0)}) scale(${k})">${walls}${fix}${door(M.hinge)}<rect x="${dv.x}" y="${dv.y}" width="${dv.d}" height="${dv.w}" class="dev"/></g>`
    // أسماء القطع على الجدار بجانب كل قطعة
    + txt(wy, Y(left ? dv.y + dv.w / 2 : 58), left ? 'الجهاز' : 'الجهاز تحت المغسلة', { rot: -90, c: 'w' }) + txt(left ? X(-6) : wy, Y(b.c), 'مغسلة', { rot: -90, c: 'w' })
    + txt(wy, Y(G.shattaf.y), 'شطاف', { rot: -90, c: 'w' }) + txt(wy, Y(c), 'كرسي', { rot: -90, c: 'w' }) + txt(X(G.window.x), Y(-6), 'شباك', { c: 's i' })
    + txt(X(64), Y(43), 'جاكوزي', { c: 'big' }) + txt(X(64), Y(43) + 24, `${n1(G.tub.l)} × ${n1(G.tub.w)}`, { c: 'n ink' })
    + txt(X(d.x + d.w / 2), Y(L + 6), 'الباب ' + n1(d.w)) + txt(hx, Y(L + 34), 'يفتح', { c: 's' }) + txt(hx, Y(L + 34) + 15, 'للخارج', { c: 's' })
    // المقاسات
    + dim(X(0), 14, X(W), 14, n1(W)) + chain([0, G.tub.w, W].map(x => [X(x), x]), 36, true, { 2: { x: X(W) + 20 } })
    + dim(14, Y(0), 14, Y(L), n1(L)) + chain(lft.map(y => [Y(y), y]), 37, false, left ? { 2: { x: 27 } } : {})
    + chain(right.map(y => [Y(y), y]), w - 14, false)
    + dim(X(fr) + 3, Y(c), X(W - G.wc.d) - 2, Y(c), n1(W - G.wc.d - fr))
    + (left ? `<path d="M${X(fr)} ${Y(b.y1)}V${Y(py)}M${X(d.x + d.w)} ${Y(L)}V${Y(py)}" class="axis"/>` + dim(X(fr), Y(py), X(d.x + d.w), Y(py), n1(d.x + d.w - fr)) : '');
}

// ---------------------------------------------------------------- الجدران (الارتفاعات). side: 'R' الأيمن، 'L' الأيسر؛ u من يسار الناظر إلى الجدار
function drawWall(svg, m, side, o = {}) {
  if (!o.scale && svg.clientWidth < 40) return;
  const M = G.models[m], b = M.basin, q = G.wc, mi = G.mirror, s = G.shattaf, l = G.ledge, rd = m === 'c' && side === 'L' ? G.rdoor : null, top = rd ? 216 : b.side === side ? 204 : 118, L = G.L, U = y => side === 'R' ? y : L - y;
  const mL = 40, mR = 40, mT = 8, mB = 46, k = o.scale || (svg.clientWidth - mL - mR) / L, X = u => mL + u * k, Y = z => mT + (top - z) * k;
  const w = mL + mR + L * k, h = Y(0) + mB, has = b.side === side, bc = U(b.c), z = v => top - v;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`); if (o.scale) { svg.setAttribute('width', w); svg.setAttribute('height', h); }
  const r = mi.w / 2, b0 = bc - b.w / 2, b1 = bc + b.w / 2, foot = side === 'R' ? l.h : 0;
  const sink = has ? `<rect x="${bc - r}" y="${z(mi.bottom + mi.h)}" width="${mi.w}" height="${mi.h}" rx="${r}" class="mir"/>
    <path d="M${bc} ${z(foot || b.rim - b.h - 14)}V${z(b.rim - b.h)}${foot ? '' : `M${bc - 2.6} ${z(b.rim - b.h - 8)}v8h5.2v-8z`}" class="tap"/>
    <path d="M${b0} ${z(b.rim)}H${b1}V${z(b.rim - 4)}Q${b1} ${z(b.rim - b.h)} ${b1 - 9} ${z(b.rim - b.h)}H${b0 + 9}Q${b0} ${z(b.rim - b.h)} ${b0} ${z(b.rim - 4)}Z" class="porc"/><path d="M${bc} ${z(b.rim)}v-11" class="tap"/>` : '';
  const art = side === 'R'
    ? `<path d="M0 ${z(0)}V${z(G.tub.h)}H${l.y0}V${z(0)}Z" class="porc"/><path d="M0 ${z(53.5)}H${l.y0}" class="grout"/>
      <rect x="${l.y0}" y="${z(l.h)}" width="${l.end - l.y0}" height="${l.h}" class="slab"/><path d="M${l.y0} ${z(l.h - 2.2)}H${l.end}" class="grout"/>
      ${Array.from({ length: 11 }, (_, i) => `<path d="M${l.y0 + 5} ${z(12 + i * 3.6)}H${l.end - 4}" class="slat"/>`).join('')}
      ${has ? '' : [0, 1, 2].map(i => `<rect x="${110 + i % 2}" y="${z(l.h + 5 * i + 5)}" width="27" height="4.7" rx="2.2" class="porc"/>`).join('')}
      <path d="M${s.y} ${z(s.h + 8)}V${z(s.h - 3)}" class="tap"/><path d="M${s.y} ${z(s.h - 3)}C${s.y - 5} ${z(30)} ${s.y - 5} ${z(9)} ${s.y} ${z(9)}S${s.y + 3} ${z(18)} ${s.y + 3} ${z(s.valve)}" class="hose"/><circle cx="${s.y}" cy="${z(s.h)}" r="1.8" class="chr"/><circle cx="${s.y + 3}" cy="${z(s.valve)}" r="1.8" class="chr"/>
      <path d="M${q.c - 12} ${z(0)}C${q.c - 12} ${z(18)} ${q.c - 17.5} ${z(26)} ${q.c - 17.5} ${z(39)}H${q.c + 17.5}C${q.c + 17.5} ${z(26)} ${q.c + 12} ${z(18)} ${q.c + 12} ${z(0)}Z" class="porc"/>
      <rect x="${q.y0}" y="${z(q.tank)}" width="${q.w}" height="${q.tank - q.seat - 2}" rx="2.4" class="porc"/><path d="M${q.y0} ${z(q.tank - 2.6)}H${q.y1}" class="grout"/><rect x="${q.y0}" y="${z(q.seat + 2.4)}" width="${q.w}" height="4.8" rx="2.2" class="porc"/>`
    : `<path d="M${L} ${z(0)}V${z(G.tub.h)}H${U(G.tub.l)}V${z(0)}Z" class="porc"/><path d="M${L} ${z(53.5)}H${U(G.tub.l)}" class="grout"/>` + (rd ? `<rect x="0" y="${z(rd.h + 4.4)}" width="${U(G.tub.l)}" height="${rd.h + 4.4}" class="slab"/>
      <rect x="${U(rd.y + rd.w)}" y="${z(rd.h)}" width="${rd.w}" height="${rd.h}" class="porc"/>${[[18, 74], [104, 88]].map(([v, t]) => `<rect x="${U(rd.y + rd.w) + 10}" y="${z(v + t)}" width="${rd.w - 20}" height="${t}" class="grout"/>`).join('')}<path d="M${U(rd.y + rd.w) + 5} ${z(100)}h11" class="tap"/>` : '');
  const lev = (v, u, right) => { const x0 = right ? w - mR + 4 : mL - 4; return `<g class="lev"><line x1="${x0}" y1="${Y(v)}" x2="${X(u)}" y2="${Y(v)}"/><circle cx="${X(u)}" cy="${Y(v)}" r="2.2"/></g>${txt(right ? x0 + 4 : x0 - 4, Y(v), n1(v), { at: right ? 'start' : 'end', c: 'n' })}`; };
  const by = Y(0) + 20, stops = side === 'R' ? [0, ...(has ? [b.c] : []), s.y, q.c, L] : rd ? [0, U(G.tub.l), L] : [0, bc, U(G.tub.l), L], axes = side === 'R' ? [...(has ? [b.c] : []), q.c] : rd ? [] : [bc];
  svg.innerHTML = `<g transform="translate(${mL} ${mT}) scale(${k})"><rect width="${L}" height="${top}" class="tile"/>${top > 120 ? `<path d="M0 ${z(120)}H${L}" class="grout"/>` : ''}${[37.9, 97.9, 157.9].map(y => `<path d="M${U(y)} 0V${top}" class="grout"/>`).join('')}${sink}${art}<path d="M-1 ${top}H${L + 1}" class="ground"/></g>`
    + txt(X(side === 'R' ? 50 : U(75)), Y(28), 'جاكوزي', { c: 't i' }) + (rd ? '' : txt(X(U(L)) + (side === 'R' ? -6 : 6), Y(top - 9), m === 'c' ? 'جهة المغسلة' : 'جهة الباب', { c: 's i', at: side === 'R' ? 'start' : 'end' }))
    + (rd ? txt(X(U(rd.y + rd.w / 2)), Y(156), 'باب الغرفة', { c: 's i' }) + dim(X(U(rd.y + rd.w)), Y(128), X(U(rd.y)), Y(128), n1(rd.w)) + lev(rd.h, U(rd.y + rd.w) + 6, false) : '')
    + (has ? txt(X(bc), Y(mi.bottom + mi.h / 2), 'مرآة', { c: 't i' }) + txt(X(bc), Y(mi.bottom + mi.h / 2) + 18, `${mi.w} × ${mi.h}`, { c: 'n ink' }) + txt(X(bc), Y(b.rim - 6.4), 'مغسلة', { c: 's i' })
      + lev(b.rim, b0, false) + lev(mi.bottom, bc - 8, false) + lev(mi.bottom + mi.h, bc, false) : '')
    + (side === 'R' ? txt(X((l.y0 + l.end) / 2), Y(5.4), 'الجهاز', { c: 's i' }) + txt(X(q.c), Y((q.tank + q.seat) / 2 - 1), 'كرسي', { c: 's i' }) + txt(X(157), Y(has ? 97 : 89), 'شطاف', { c: 's i' })
      + lev(G.tub.h, 2, false) + lev(q.tank, q.y1, true) + lev(s.h, s.y, true) + lev(q.seat, q.y1, true) : lev(G.tub.h, L - 2, true))
    + chain(stops.map(u => [X(u), u]), by, true) + axes.map(u => `<path d="M${X(u)} ${Y(0)}V${by}" class="axis"/>`).join('');
}

// جدار الشباك كما يراه الداخل من الباب: الشباك فوق حافة الجاكوزي (ارتفاعه وقطره بالتقريب)
function drawBack(svg, o = {}) {
  if (!o.scale && svg.clientWidth < 40) return;
  const g = G.window, t = G.tub, W = G.W, top = 204, r = g.d / 2, mL = 40, mR = 40, mT = 8, mB = 46, k = o.scale || (svg.clientWidth - mL - mR) / G.L;
  const w = o.scale ? mL + mR + W * k : svg.clientWidth, x0 = (w - W * k) / 2, X = x => x0 + x * k, Y = z => mT + (top - z) * k, h = Y(0) + mB, z = v => top - v, by = Y(0) + 20;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`); if (o.scale) { svg.setAttribute('width', w); svg.setAttribute('height', h); }
  const lev = (v, u) => `<g class="lev"><line x1="${X(0) - 4}" y1="${Y(v)}" x2="${X(u)}" y2="${Y(v)}"/><circle cx="${X(u)}" cy="${Y(v)}" r="2.2"/></g>${txt(X(0) - 7, Y(v), n1(v), { c: 'n', at: 'end' })}`;
  svg.innerHTML = `<g transform="translate(${X(0)} ${mT}) scale(${k})"><rect width="${W}" height="${top}" class="tile"/><path d="M0 ${z(120)}H${W}" class="grout"/>${[30, 90, 150].map(x => `<path d="M${x} 0V${top}" class="grout"/>`).join('')}
      <circle cx="${g.x}" cy="${z(g.z)}" r="${r}" class="glass2"/><circle cx="${g.x}" cy="${z(g.z)}" r="${r - 3}" class="glass2"/>
      <path d="M92 ${z(t.h)}v-5M116 ${z(t.h)}v-5M104 ${z(t.h)}v-12" class="tap"/><path d="M127 ${z(t.h)}v-15" class="tap"/>
      <rect x="${t.w}" y="${z(t.h)}" width="${W - t.w}" height="${t.h}" class="slab"/><path d="M0 ${z(0)}V${z(t.h)}H${t.w}V${z(0)}Z" class="porc"/><path d="M0 ${z(t.h - 4.5)}H${t.w}" class="grout"/></g><path d="M${X(0) - 1} ${Y(0)}H${X(W) + 1}" class="ground"/>`
    + txt(X(g.x), Y(g.z), 'شباك', { c: 't i' }) + txt(X(t.w / 2), Y(28), 'جاكوزي', { c: 't i' })
    + lev(t.h, 2) + lev(g.z - r, g.x) + lev(g.z + r, g.x)
    + chain([0, t.w, W].map(x => [X(x), x]), by, true, { 2: { x: X(W) + 18 } });
}

// جدار الباب القديم في c، كما يراه الواقف في الحمام: يساره الجدار الأيمن (الكرسي)، ويمينه باب الغرفة
function drawFront(svg, o = {}) {
  if (!o.scale && svg.clientWidth < 40) return;
  const b = G.models.c.basin, mi = G.mirror, q = G.wc, d = G.door, W = G.W, top = 212, r = mi.w / 2, mL = o.scale ? 6 : 40, mR = 40, mT = 8, mB = 46, k = o.scale || (svg.clientWidth - mL - mR) / G.L;
  const w = o.scale ? mL + mR + W * k : svg.clientWidth, x0 = o.scale ? mL : (w - W * k) / 2, X = u => x0 + u * k, Y = z => mT + (top - z) * k, h = Y(0) + mB, z = v => top - v, by = Y(0) + 20, c = W - b.c, u0 = c - b.w / 2, u1 = c + b.w / 2;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`); if (o.scale) { svg.setAttribute('width', w); svg.setAttribute('height', h); }
  const lev = (v, u) => `<g class="lev"><line x1="${X(W) + 4}" y1="${Y(v)}" x2="${X(u)}" y2="${Y(v)}"/><circle cx="${X(u)}" cy="${Y(v)}" r="2.2"/></g>${txt(X(W) + 8, Y(v), n1(v), { c: 'n', at: 'start' })}`;
  svg.innerHTML = `<g transform="translate(${X(0)} ${mT}) scale(${k})"><rect width="${W}" height="${top}" class="tile"/><path d="M0 ${z(120)}H${W}" class="grout"/>${[15.5, 75.5, 135.5].map(x => `<path d="M${x} 0V${top}" class="grout"/>`).join('')}
      <path d="M${W - d.x - d.w} ${z(0)}V${z(d.h)}H${W - d.x}V${z(0)}" class="ghost"/>
      <path d="M7 ${z(0)}V${z(24)}Q7 ${z(34)} 3 ${z(38)}H58Q56 ${z(24)} 44 ${z(14)}V${z(0)}Z" class="porc"/><rect x="0" y="${z(q.tank)}" width="${q.tank_d}" height="${q.tank - 36}" rx="2.4" class="porc"/><rect x="17" y="${z(q.seat + 2.4)}" width="${q.d - 17}" height="4.8" rx="2.2" class="porc"/>
      <rect x="${c - r}" y="${z(mi.bottom + mi.h)}" width="${mi.w}" height="${mi.h}" rx="${r}" class="mir"/>
      <path d="M${c} ${z(b.rim - b.h - 14)}V${z(b.rim - b.h)}M${c - 2.6} ${z(b.rim - b.h - 8)}v8h5.2v-8z" class="tap"/>
      <path d="M${u0} ${z(b.rim)}H${u1}V${z(b.rim - 4)}Q${u1} ${z(b.rim - b.h)} ${u1 - 8} ${z(b.rim - b.h)}H${u0 + 8}Q${u0} ${z(b.rim - b.h)} ${u0} ${z(b.rim - 4)}Z" class="porc"/><path d="M${c} ${z(b.rim)}v-11" class="tap"/></g><path d="M${X(0) - 1} ${Y(0)}H${X(W) + 1}" class="ground"/>`
    + txt(X(c), Y(mi.bottom + mi.h / 2), 'مرآة', { c: 't i' }) + txt(X(c), Y(mi.bottom + mi.h / 2) + 18, `${mi.w} × ${mi.h}`, { c: 'n ink' }) + txt(X(c), Y(b.rim - 6.4), 'مغسلة', { c: 's i' }) + txt(X(30), Y(56), 'كرسي', { c: 's i' })
    + txt(X(110.5), Y(38), 'الباب القديم', { c: 's i' }) + txt(X(110.5), Y(38) + 16, 'مغلق', { c: 's i' }) + lev(b.rim, u1) + lev(mi.bottom, c + 8) + lev(mi.bottom + mi.h, c)
    + chain([0, c, W].map(u => [X(u), u]), by, true) + `<path d="M${X(c)} ${Y(0)}V${by}" class="axis"/>`;
}

// كيف يدخل الجاكوزي. what: 'door' من الباب واقفًا على جنبه، 'tilt' يُنزَّل بين جداري العرض (المقطع من جهة الباب، والقاعدة أضيق من الحافة)؛
// وفي c: 'door2' من فتحة باب الغرفة قبل الإطار، 'tilt2' يُنزَّل على طول الحمام
function drawMove(svg, what, o = {}) {
  if (!o.scale && svg.clientWidth < 40) return;
  const two = what.endsWith('2'), W = what === 'tilt2' ? G.L : G.W, t = G.tub, tw = two ? t.l : t.w, d = two ? { w: G.L - t.l, h: G.rdoor.h + 4.4 } : G.door, e = 3, top = 214, k = o.scale || (svg.clientWidth - 2 * e) / (W + 24), w = 2 * e + (W + 24) * k, h = 8 + top * k, X = x => e + (x + 12) * k, Y = z => 4 + (top - z) * k;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`); if (o.scale) { svg.setAttribute('width', w); svg.setAttribute('height', h); }
  const sec = `M0 0H${tw}V4.5H${tw - 3}L${tw - 10} ${t.h}H10L3 4.5H0Z`, g = Math.atan2(t.h, tw - 10) * 180 / Math.PI, c = W / 2, z = v => top - v;
  const di = Math.hypot(tw - 10, t.h), x0 = (W - di) / 2, zc = 92;
  const art = what.startsWith('door')
    ? `<path d="M-12 0H${W + 12}V${top}H${c + d.w / 2}V${z(d.h)}H${c - d.w / 2}V${top}H-12Z" class="wall"/><path d="M${c - d.w / 2} ${z(d.h)}h${d.w}V${top}h-${d.w}Z" class="gap"/><g transform="translate(${c - t.h / 2} ${top - 1}) rotate(-90)"><path d="${sec}" class="porc"/></g>`
    : `<rect x="-12" width="12" height="${top}" class="wall"/><rect x="${W}" width="12" height="${top}" class="wall"/><rect width="${W}" height="${top}" class="tile"/><g transform="translate(${x0} ${z(zc)}) rotate(${-g})"><path d="${sec}" class="porc"/></g>`;
  svg.innerHTML = `<g transform="translate(${X(0)} 4) scale(${k})">${art}</g><path d="M${X(-12)} ${Y(0)}H${X(W + 12)}" class="ground"/>`
    + (what.startsWith('door') ? dim(X(c - d.w / 2), Y(182), X(c + d.w / 2), Y(182), n1(d.w)) + dim(X(c - t.h / 2), Y(74), X(c + t.h / 2), Y(74), n1(t.h))
      : dim(X(0), Y(182), X(W), Y(182), n1(W)) + dim(X(x0), Y(zc), X(x0 + di), Y(zc), (two ? Math.ceil(G.diag) : G.tilt) + ' على الأكثر'));
}

// ---------------------------------------------------------------- الآن وبعد الجاكوزي. what: now أو a أو b أو c
function drawMini(svg, what, o = {}) {
  if (!o.scale && svg.clientWidth < 40) return;
  const N = G.now, d = G.door, e = 3, k = o.scale || (svg.clientWidth - 2 * e) / (G.W + 24), X = x => e + (x + 12) * k, Y = y => e + (y + 12) * k;
  const w = 2 * e + (G.W + 24) * k, h = 2 * e + (G.L + 24) * k, now = what === 'now', b = now ? null : G.models[what].basin, nb = N.basin;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`); if (o.scale) { svg.setAttribute('width', w); svg.setAttribute('height', h); }
  const old = { side: 'R', w: nb.w, d: nb.d, y0: nb.c - nb.w / 2 };
  const art = now
    ? `<rect width="${N.shower.w}" height="${N.shower.l}" class="water"/><path d="M${N.shower.w} 0V${N.shower.l}H0" class="glass"/><circle cx="24" cy="24" r="8" class="chr"/><g class="porc">${wcTop(N.wc.c, N.wc.d, N.wc.w)}${basinTop(old)}</g>`
    : `<path d="${LEDGEP}" class="slab"/><path d="${TUBP}" class="porc"/><path d="${TUBIN}" class="water"/><g class="porc">${basinTop(b)}${wcTop(G.wc.c)}</g><g class="ghost">${wcTop(N.wc.c, N.wc.d, N.wc.w)}</g>`;
  const x = X(108), y1 = Y(N.wc.c), y2 = Y(G.wc.c - 3), my = (y1 + y2) / 2;
  svg.innerHTML = `<g transform="translate(${X(0)} ${Y(0)}) scale(${k})" class="mini">${walls}<rect width="${G.W}" height="${G.L}" class="floor"/>${art}${what === 'c' ? shut + roomDoor(false) : door()}</g>`
    + (what === 'c' ? txt(X(-6), Y(G.rdoor.y + G.rdoor.w / 2), 'باب', { c: 's', rot: -90 }) + txt(X(d.x + d.w / 2), Y(G.L + 6), 'مغلق', { c: 'w' }) : txt(X(d.x + d.w / 2), Y(G.L + 6), 'باب', { c: 's' }))
    + (now
      ? txt(X(N.shower.w / 2), Y(N.shower.l / 2 + 12), 'مروش', { c: 't i' }) + txt(X(G.W - 38), Y(N.wc.c), 'كرسي', { c: 't i' }) + txt(X(G.W - 21), Y(nb.c), 'مغسلة', { c: 's i' })
      : txt(X(46), Y(64), 'جاكوزي', { c: 't i' }) + `<g class="mv"><path d="M${x} ${y1}V${y2 - 7}"/><path d="M${x} ${y2}l-5.5 -9h11z" class="hd"/><circle cx="${x}" cy="${y1}" r="3"/></g><rect x="${x - 17}" y="${my - 10}" width="34" height="19" rx="3" class="tag"/>` + txt(x, my, n1(G.wc_moves), { c: 'n' }));
}

// باب أوسع؟ alt = false النموذج c كما هو، وtrue الجاكوزي نفسه مُدارًا ربع دورة إلى الزاوية اليمنى
function drawChoice(svg, alt, o = {}) {
  if (!o.scale && svg.clientWidth < 40) return;
  const W = G.W, L = G.L, a = G.alt, rd = alt ? { y: a.y, w: a.door } : G.rdoor, b = alt ? { ...a.basin, side: 'F', y0: a.basin.c - a.basin.w / 2 } : G.models.c.basin, front = alt ? a.front : G.models.c.front, wc = alt ? a.wc : G.wc.c;
  const e = 3, mT = 42, k = o.scale || (svg.clientWidth - 2 * e) / (W + 24), X = x => e + (x + 12) * k, Y = y => mT + (y + 12) * k, w = 2 * e + (W + 24) * k, h = Y(L + 12) + e, r = G.tub.arc[2];
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`); if (o.scale) { svg.setAttribute('width', w); svg.setAttribute('height', h); }
  const led = alt ? `M0 0H${a.gap}V${G.tub.a}A${r} ${r} 0 0 0 ${a.d} ${a.ly}V${a.end}H0Z` : LEDGEP;
  svg.innerHTML = `<g transform="translate(${X(0)} ${Y(0)}) scale(${k})" class="mini">${walls}<rect width="${W}" height="${L}" class="floor"/><path d="${led}" class="slab"/><g${alt ? ` transform="matrix(0 1 -1 0 ${W} 0)"` : ''}><path d="${TUBP}" class="porc"/><path d="${TUBIN}" class="water"/></g><g class="porc">${basinTop(b)}${wcTop(wc)}</g>${shut}${roomDoor(false, rd)}</g>`
    + txt(X(-6), Y(rd.y + rd.w / 2), 'باب ' + n1(rd.w), { rot: -90, c: 's' }) + txt(X(alt ? 94 : 60), Y(62), 'جاكوزي', { c: 't i' }) + txt(X(b.c), Y(L + 6), 'مغسلة', { c: 'w' }) + txt(X(W - 37), Y(wc), 'كرسي', { c: 's i' }) + txt(X(alt ? 12 : W - 13), Y(alt ? 126 : 124), 'الجهاز', { c: 's i', rot: -90 })
    + (alt ? chain([0, a.gap, W].map(x => [X(x), x]), 30, true, { 1: { x: X(0) + 8, y: 11 } }) : chain([0, G.tub.w, W].map(x => [X(x), x]), 30, true, { 2: { x: X(W) - 8, y: 11 } }))
    + dim(X(b.c), Y(L - b.d - front), X(b.c), Y(L - b.d), n1(front));
}

// ---------------------------------------------------------------- المقاسات على الصورة المجسّمة (A: مواضع النقاط على الصورة من الكاميرا نفسها)
function drawHero(svg, m, shown = true) {
  const w = svg.clientWidth, h = svg.clientHeight, fs = w < 520 ? 13 : 15, q = A[m], p = k => [q[k][0] * w, q[k][1] * h], pt = k => p(k).map(v => v.toFixed(1)).join(' ');
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const slant = (a, b, s) => {
    const [x1, y1] = p(a), [x2, y2] = p(b), bw = s.length * fs * .62 + 10, bh = fs + 7;
    let r = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI; if (r > 90) r -= 180; if (r < -90) r += 180;
    return `<g class="dim"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><circle cx="${x1}" cy="${y1}" r="3"/><circle cx="${x2}" cy="${y2}" r="3"/><g transform="translate(${(x1 + x2) / 2} ${(y1 + y2) / 2}) rotate(${r})"><rect x="${-bw / 2}" y="${-bh / 2}" width="${bw}" height="${bh}" rx="4" class="tag"/><text class="n" text-anchor="middle" dy=".36em" style="font-size:${fs}px">${s}</text></g></g>`;
  };
  const name = (k, dx, dy, s) => {
    const [x, y] = p(k), lx = x + dx * w, ly = y + dy * h, bw = s.length * fs * .56 + 20, bh = fs + 11;
    return `<g class="lab"><line x1="${x}" y1="${y}" x2="${lx}" y2="${ly}"/><circle cx="${x}" cy="${y}" r="3"/><rect x="${lx - bw / 2}" y="${ly - bh / 2}" width="${bw}" height="${bh}" rx="${bh / 2}"/><text x="${lx}" y="${ly}" dy=".36em" text-anchor="middle" direction="rtl" style="font-size:${fs}px">${s}</text></g>`;
  };
  // درفة الباب مفتوحة للخارج، وقوس فتحها
  const face = (...k) => `<path d="M${k.map(pt).join('L')}Z"/>`, near = m === 'a' ? [[0, 3], [3, 2]] : [[0, 3], [3, 2], [0, 1]];
  const leaf = m === 'c' ? '' : `<path d="M${Array.from({ length: 13 }, (_, i) => pt('arc' + String(i).padStart(2, '0'))).join('L')}" class="swing"/><g class="leaf3">${near.map(([i, j]) => face(`leaf${i}t`, `leaf${j}t`, `leaf${j}b`, `leaf${i}b`)).join('')}<g class="up">${face('leaf0t', 'leaf1t', 'leaf2t', 'leaf3t')}</g></g>`;
  svg.innerHTML = leaf + (shown ? slant('L0', 'L1', n1(G.L)) + slant('W0', 'W1', n1(G.W)) + slant('T0', 'T1', n1(G.tub.l)) + slant('U0', 'U1', n1(G.tub.w)) + (m === 'c' ? slant('D0', 'D1', n1(G.rdoor.w)) : slant('R0', 'R1', n1(G.front)))
    + (m === 'b' ? slant('Q0', 'Q1', n1(G.models.b.passage)) : '')
    + (m === 'a' ? name('dev', -.01, .115, 'الجهاز') + name('shat', .06, -.10, 'شطاف') + name('win', .10, .085, 'شباك')
      : m === 'c' ? name('room', -.01, .10, 'الغرفة') + name('bas', -.02, .16, 'مغسلة') + name('dev', .02, .115, 'الجهاز') + name('win', -.10, .085, 'شباك')
      : name('dev', .02, .115, 'الجهاز') + name('shat', .12, .13, 'شطاف') + name('win', -.10, .085, 'شباك')) : '');
}
