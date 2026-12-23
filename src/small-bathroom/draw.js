// رسوم الحمام الجديد من المقاسات (G من geom.py): تستعملها الصفحة وملف الطباعة. الوحدة سنتيمتر، والنص بحجم ثابت بالبكسل.
// المرسوم كله رسمة الأم (النموذج a: الكرسي على الجدار الأيسر بجانب المغسلة). النموذج b في geom.py فكرة ثانية لم تطلبها، فليست في الصفحة.
const n1 = v => String(Math.round(v * 10) / 10);
const W = G.W, L = G.L, F = G.FIN, T = G.BLOCK + G.FIN, TL = 20 + F, GY = G.gy, GL = G.glass, SH = G.shower, HU = G.hung, BA = G.basin, MI = G.mirror, WI = G.window, DO = G.door, M = G.models.a;
const loop = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

function txt(x, y, s, o = {}) {        // نص عربي داخل SVG: يُكتب من اليمين، ويُدار إذا لزم
  const r = o.rot ? ` transform="rotate(${o.rot} ${x} ${y})"` : '';
  return `<text x="${x}" y="${y}" dy="${o.dy ?? '.36em'}" text-anchor="${o.at || 'middle'}" direction="${/[؀-ۿ]/.test(s) ? 'rtl' : 'ltr'}" class="${o.c || 't'}"${r}>${s}</text>`;
}
// خط قياس: طرفاه نقطتان مثل نقطة جهاز القياس بالليزر، والرقم على بطاقة في وسطه (أو في المكان o.x وo.y)
function dim(x1, y1, x2, y2, s, o = {}) {
  const v = Math.abs(x2 - x1) < Math.abs(y2 - y1), fs = 13, w = s.length * fs * .6 + 8, h = fs + 5;
  const mx = o.x ?? (x1 + x2) / 2, my = o.y ?? (y1 + y2) / 2, rot = v && w > 20 && !o.flat, [bw, bh] = rot ? [h, w] : [w, h];
  return `<g class="dim"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><circle cx="${x1}" cy="${y1}" r="2.4"/><circle cx="${x2}" cy="${y2}" r="2.4"/><rect x="${mx - bw / 2}" y="${my - bh / 2}" width="${bw}" height="${bh}" rx="3" class="tag"/>${txt(mx, my, s, { rot: rot ? -90 : 0, c: 'n' })}</g>`;
}
// سلسلة قياسات متتالية: pts = [[المكان على الرسم، المقاس]…]؛ الرقم الأعرض من مسافته يخرج بجانب الخط (side: إزاحته)
const chain = (pts, at, horiz, side = 16) => pts.slice(1).map((p, i) => {
  const a = pts[i][0], b = p[0], s = n1(p[1] - pts[i][1]), tight = Math.abs(b - a) < s.length * 7.8 + 14;
  return horiz ? dim(a, at, b, at, s, tight ? { y: at + side } : {}) : dim(at, a, at, b, s, tight ? { x: at + side, flat: 1 } : {});
}).join('');
const size = (svg, w, h, o) => { svg.setAttribute('viewBox', `0 0 ${w} ${h}`); if (o.scale) { svg.setAttribute('width', w); svg.setAttribute('height', h); } };
const R = (x, y, w, h, c, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${r ? ` rx="${r}"` : ''}${c ? ` class="${c}"` : ''}/>`;

// ---------------------------------------------------------------- القطع من فوق (بالسنتيمتر داخل <g scale>)
const wcTop = `<g class="porc"><path d="M0 ${M.wc.y0}H22A26 18 0 0 1 22 ${M.wc.y1}H0Z"/><path d="M4.2 ${M.wc.y0 + 3.4}H22A22.6 14.6 0 0 1 22 ${M.wc.y1 - 3.4}H4.2Z" class="in"/></g>`;
const basinTop = `<g class="porc">${R(0, M.basin.y0, BA.d, BA.w, '', 4.5)}${R(7.7, M.basin.y0 + 2, BA.d - 9.5, BA.w - 4, 'in', 4)}</g><path d="M4 ${M.basin.c}h8.5" class="tap"/>`;
const showerTop = R(0, 0, W, GY, 'water') + `<path d="${loop(8, i => `M${i * 10 + 10} 0V${GY}`)}${loop(7, i => `M0 ${i * 10 + 10}H${W}`)}" class="wetl"/>` + R(W / 2 - SH.drain_w / 2, SH.drain_y - 1.5, SH.drain_w, SH.drain_d, 'chr', 1)
  + `<circle cx="${SH.head_x}" cy="${SH.set_y}" r="12" class="head"/><path d="M6.5 ${SH.set_y}H${SH.head_x - 12}" class="pipe"/>${R(4.4, SH.set_y - 13.5, 4.2, 27, 'chr', 1.6)}<path d="M0 ${GY + .4}H${GL.w}" class="glass"/>`;
const drainTop = R(G.drain.a[0] - 5, G.drain.a[1] - 5, 10, 10, 'chr', 1);
const shatTop = `<path d="M0 ${M.shat.p}h7" class="pipe"/><circle cx="7" cy="${M.shat.p}" r="2" class="chr"/>`;
const niche = `<rect x="${-F - HU.niche_d}" y="${M.wc.c - HU.niche_w / 2}" width="${HU.niche_d}" height="${HU.niche_w}" class="niche"/>`;
const floor = R(0, 0, W, L, 'floor') + `<path d="${loop(4, i => `M0 ${GY + 30 * i + 30}H${W}`)}${loop(2, i => `M${30 * i + 30} ${GY}V${L}`)}" class="grout"/>`;
// جدار بلك من فوق: كل بلكة 40 سم وفيها ثلاث فتحات
const blocks = (x, y0, y1, w) => { let s = ''; for (let y = y0; y < y1 - 2; y += 40) { const h = Math.min(39, y1 - y), n = Math.max(1, Math.round(h / 13)), c = h / n; s += R(x, y, w, h, 'blk') + loop(n, i => R(x + 2, y + i * c + 1.6, w - 4, c - 3.2, 'cell')); } return s; };
// الجدران والشباك وفتحة الباب ودرفته المفتوحة للخارج
function shell(swing = true) {
  const e = DO.frame, d = DO.w, p = M.door.p0, q = M.door.p1;
  return `<path d="M${-TL} ${-T}H${W + F}V${L + T}H${-TL}ZM${-F} ${-F}V${L + F}H${W + F}V${-F}Z" fill-rule="evenodd" class="wall"/>` + blocks(W + F, -T, L + T, G.BLOCK)
    + `<path d="M${-F} ${-F}H${W + F}V${L + F}H${-F}ZM0 0V${L}H${W}V0Z" fill-rule="evenodd" class="fin"/>` + R(WI.x - WI.w / 2, -T - .3, WI.w, T + .6, 'glass2')
    + R(p - e, L - .3, d + 2 * e, T + .9, 'gap') + R(p - e, L, e, T, 'frm') + R(q, L, e, T, 'frm') + (swing ? `<path d="M${p} ${L + T + d}A${d} ${d} 0 0 0 ${q} ${L + T}" class="swing"/>` + R(p, L + T, 3.6, d, 'leaf') : '');
}

// ---------------------------------------------------------------- المخطط من فوق
function drawPlan(svg, o = {}) {
  if (!o.scale && svg.clientWidth < 40) return;
  const cw = svg.clientWidth, mL = 58, mR = 30, mT = 50, wide = TL + W + T, k = o.scale || Math.min((cw - mL - mR) / wide, 2.35), w = o.scale ? mL + mR + wide * k : cw, x0 = (w - mL - mR - wide * k) / 2;
  const X = x => x0 + mL + (x + TL) * k, Y = y => mT + (y + T) * k, h = Y(L + T + DO.w) + 8, d = M.door, b = M.basin, q = M.wc; size(svg, w, h, o);
  const side = (y, s) => txt(X(-F - (y === q.c ? HU.niche_d / 2 : 10)), Y(y), s, { rot: -90, c: 'w' }), stops = [0, GY, q.y0, q.y1, b.y0, b.y1, L];
  svg.innerHTML = `<g transform="translate(${X(0)} ${Y(0)}) scale(${k})">${shell()}${o.photo ? `<image href="${o.photo}" width="${W}" height="${L}" preserveAspectRatio="none"/>` : floor + showerTop + drainTop + wcTop + basinTop + shatTop}${niche}</g>`
    + side(SH.set_y, 'خلاط') + side(q.c, 'صندوق الماء') + side(b.c, 'مغسلة') + txt(X(WI.x), Y(-F - G.BLOCK / 2), 'شباك', { c: 's i' }) + txt(X(W / 2 + 8), Y(GY - 25), 'مروش', { c: 'big' }) + txt(X(24), Y(q.c), 'كرسي', { c: 't i' })
    + txt(X(d.p0 + DO.w / 2), Y(L + T / 2), 'الباب ' + n1(DO.w)) + txt(X(d.p0 + 26), Y(L + T + 20), 'يفتح', { c: 's' }) + txt(X(d.p0 + 26), Y(L + T + 20) + 15, 'للخارج', { c: 's' }) + txt(X(W + T) + 14, Y(GY + 45), 'جدار البلك الجديد', { rot: -90, c: 's' })
    // العرض مع البلك ثم الصافي، والطول بدون البلك ثم مكان كل قطعة
    + dim(X(-F), 14, X(W + T), 14, n1(G.OUT_W)) + dim(X(0), 37, X(W), 37, n1(W)) + dim(X(W + F), 37, X(W + T), 37, n1(G.BLOCK), { x: X(W + T) + 15 })
    + dim(x0 + 10, Y(-F), x0 + 10, Y(L + F), n1(G.IN_L)) + chain(stops.map(y => [Y(y), y]), x0 + 34, false, 14)
    + chain([0, GL.w, W].map(x => [X(x), x]), Y(GY - 8), true) + dim(X(HU.d), Y(q.c), X(W), Y(q.c), n1(M.use.front)) + dim(X(BA.d), Y(b.c), X(W), Y(b.c), n1(M.use.sink));
}

// ---------------------------------------------------------------- الجدران كما يراها من في الداخل. wall: L الأيسر · N جدار الشباك · D جدار الباب
function drawWall(svg, wall, o = {}) {
  if (!o.scale && svg.clientWidth < 40) return;
  const long = wall === 'L', len = long ? L : W, top = 240, e = DO.frame, mS = 40, mE = long ? mS : 8, mT = 8, mB = 46, cw = svg.clientWidth, k = o.scale || Math.min((cw - mS - mE) / len, 2.3), w = o.scale ? mS + mE + len * k : cw, x0 = mS + (w - mS - mE - len * k) / 2;
  const X = u => x0 + u * k, Y = z => mT + (top - z) * k, h = Y(0) + mB, z = v => top - v, by = Y(0) + 20; size(svg, w, h, o);
  // أرقام الارتفاع على الجانبين؛ المتقاربة تتباعد حتى لا تتداخل
  const levels = (list, right) => { let last = -1e9; return list.sort((p, r) => r[0] - p[0]).map(([v, u]) => { const y = Y(v), ty = Math.max(y, last + 15), ex = right ? X(len) + 6 : X(0) - 6; last = ty;
    return `<g class="lev"><path d="M${right ? ex + 3 : ex - 3} ${ty}L${ex} ${y}H${X(u)}"/><circle cx="${X(u)}" cy="${y}" r="2.2"/></g>${txt(right ? ex + 7 : ex - 7, ty, n1(v), { at: right ? 'start' : 'end', c: 'n' })}`; }).join(''); };
  let art, over, stops, axes = [];
  if (long) {
    const U = y => L - y, bc = U(M.basin.c), su = U(SH.set_y), gu = U(GY), wu = U(M.wc.c), hu = U(M.shat.p), r = MI.w / 2, pz = HU.plate + 8.2;
    art = R(gu, 0, GY, top, 'wetw') + `<path d="M${L - 120} 0V${top}" class="grout"/><path d="M${su} ${z(SH.mixer)}V${z(SH.head + 9)}" class="pipe"/><ellipse cx="${su}" cy="${z(SH.head)}" rx="12" ry="1.6" class="chr"/>${R(su - 13.5, z(SH.mixer + 2.2), 27, 4.4, 'chr', 2)}<path d="M${gu} ${z(0)}V${z(GL.h)}" class="glass"/>`
      + `<rect x="${wu - HU.niche_w / 2}" y="${z(HU.niche_h)}" width="${HU.niche_w}" height="${HU.niche_h}" class="dev"/>` + R(wu - 12.3, z(pz), 24.6, 16.4, 'chr', 1.6) + R(wu - 10.6, z(pz - 1.7), 12.2, 13, 'porc', 1) + R(wu + 2.3, z(pz - 1.7), 8.3, 13, 'porc', 1)
      + `<g class="porc"><path d="M${wu - 9} ${z(HU.low)}C${wu - 14} ${z(16)} ${wu - 17.6} ${z(27)} ${wu - 17.6} ${z(39)}H${wu + 17.6}C${wu + 17.6} ${z(27)} ${wu + 14} ${z(16)} ${wu + 9} ${z(HU.low)}Z"/>${R(wu - 18, z(HU.lid), 36, 5.2, '', 2.4)}</g>` + R(U(M.paper.p) - 5, z(77), 10, 10, 'porc', 2)
      + `<path d="M${hu} ${z(G.shat.h + 8)}V${z(G.shat.h - 3)}" class="tap"/><path d="M${hu} ${z(G.shat.h - 3)}C${hu + 3.6} ${z(30)} ${hu + 3.6} ${z(9)} ${hu} ${z(9)}S${hu - 3} ${z(18)} ${hu - 3} ${z(G.shat.valve)}" class="hose"/><circle cx="${hu}" cy="${z(G.shat.h)}" r="1.8" class="chr"/><circle cx="${hu - 3}" cy="${z(G.shat.valve)}" r="1.8" class="chr"/>`
      + R(bc - r, z(MI.bottom + MI.h), MI.w, MI.h, 'mir', r) + `<path d="M${bc} ${z(BA.waste)}V${z(BA.rim - BA.h)}" class="tap"/><path d="M${bc - 20} ${z(BA.rim)}h40v4q0 9 -9 9h-22q-9 0 -9 -9Z" class="porc"/><path d="M${bc} ${z(BA.rim)}v-11" class="tap"/>`;
    over = txt(X(su + 14), Y(160), 'مروش', { c: 't i' }) + txt(X(bc), Y(MI.bottom + MI.h / 2), 'مرآة', { c: 't i' }) + txt(X(bc), Y(MI.bottom + MI.h / 2) + 17, `${MI.w} × ${MI.h}`, { c: 'n ink' }) + txt(X(bc), Y(BA.rim - 6.4), 'مغسلة', { c: 's i' })
      + txt(X(wu), Y(26), 'كرسي', { c: 's i' }) + txt(X(hu - 6) - 4, Y(40), 'شطاف', { c: 's i', at: 'start' }) + txt(X(wu), Y(HU.niche_h) - 10, 'صندوق الماء', { c: 's i' }) + txt(X(0) + 5, Y(top - 8), 'جهة الباب', { c: 's i', at: 'end' }) + txt(X(L) - 5, Y(top - 8), 'جهة الشباك', { c: 's i', at: 'start' })
      + levels([[GL.h, gu], [MI.bottom + MI.h, bc], [MI.bottom, bc], [BA.rim, bc - 20], [G.shat.h, hu]], false) + levels([[SH.head, su + 12], [SH.mixer, su + 13], [HU.plate, wu + 12], [HU.seat, wu + 18]], true);
    stops = [0, bc, hu, wu, gu, su, L]; axes = [bc, hu, wu, su];
  } else if (wall === 'N') {
    const x1 = WI.x - WI.w / 2; art = R(0, 0, W, top, 'wetw') + R(x1, z(WI.z + WI.h), WI.w, WI.h, 'glass2') + R(x1 + 4, z(WI.z + WI.h - 4), WI.w - 8, WI.h - 8, 'glass2') + R(W / 2 - SH.drain_w / 2, z(1.6), SH.drain_w, 1.6, 'chr');
    over = txt(X(WI.x), Y(WI.z + WI.h / 2), 'شباك', { c: 't i' }) + txt(X(W / 2), Y(11), 'صفاية', { c: 's i' }) + levels([[WI.z, x1], [WI.z + WI.h, x1]], false); stops = [0, x1, x1 + WI.w, W];
  } else {
    const o1 = DO.w + 2 * e, oh = DO.h + e; art = R(0, z(oh), o1, oh, 'frm') + R(e, z(DO.h), DO.w, DO.h, 'panel') + R(e + 11, z(DO.h - 13), DO.w - 22, 88, 'panel') + R(e + 11, z(92), DO.w - 22, 74, 'panel') + `<path d="M${e + 7} ${z(100)}h11" class="tap"/>`;
    over = txt(X(o1 / 2), Y(150), 'الباب', { c: 't i' }) + txt(X(o1 / 2), Y(150) + 17, `${DO.w} × ${DO.h}`, { c: 'n ink' }) + levels([[oh, 2]], false); stops = [0, o1, W];
  }
  svg.innerHTML = `<g transform="translate(${X(0)} ${mT}) scale(${k})">${R(0, 0, len, top, 'tile')}<path d="${loop(3, i => `M0 ${z(60 * i + 60)}H${len}`)}" class="grout"/>${art}<path d="M-1 ${top}H${len + 1}" class="ground"/></g>${over}`
    + chain(stops.map(u => [X(u), u]), by, true) + axes.map(u => `<path d="M${X(u)} ${Y(0)}V${by}" class="axis"/>`).join('');
}

// ---------------------------------------------------------------- المتر: مقطع عند الكرسي. c = {block, sides, std}: سماكة البلك، وعدد جدرانه داخل المتر، وهل الكرسي عادي
function meter(c) {
  const w = G.OUT_W - c.block * c.sides - 2 * F, d = c.std ? G.wc.d : HU.d, knee = w - (c.std ? W - G.std.knee : G.knee);
  return { w, d, knee, front: w - d, leaf: Math.min(70, w - 15), ok: knee >= 17 ? 'good' : knee >= 12 ? 'tight' : knee >= 7 ? 'edge' : 'no' };
}
function drawMeter(svg, c, o = {}) {
  if (!o.scale && svg.clientWidth < 40) return;
  const m = meter(c), mS = 4, mT = 52, mB = 32, top = 138, lw = 17, all = 100 + lw, cw = Math.min(svg.clientWidth || 1e9, 560), k = o.scale || (cw - 2 * mS) / all, w = o.scale ? 2 * mS + all * k : svg.clientWidth, x0 = (w - all * k) / 2 + lw * k;
  const X = x => x0 + x * k, Y = z => mT + (top - z) * k, h = Y(-7) + mB, z = v => top - v, two = c.sides === 2, n0 = (two ? c.block : 0) + F, n9 = n0 + m.w, bad = m.ok === 'no', s = c.std ? 15.5 : 0, out = m.front <= 0, leg = 64.6 + s; size(svg, w, h, o);
  const cut = x => R(x, 0, c.block, top, 'blk') + loop(7, i => R(x + 2.2, Math.max(0, z(20 * i + 17.4)), c.block - 4.4, i === 6 ? 15.4 : 14.8, 'cell') + `<path d="M${x} ${z(20 * i)}h${c.block}" class="joint"/>`);
  const wc = c.std ? `<path d="M4 ${top}H44C47 ${z(20)} 58 ${z(28)} 59 ${z(39.6)}H4Z"/>${R(0, z(80), 16.5, 46, '', 1.6)}<path d="M18 ${z(39.8)}H58Q60 ${z(39.8)} 60 ${z(42.3)}T57 ${z(44.6)}H18Z"/>`
    : `<path d="M0 ${z(39.4)}V${z(9)}H18C30 ${z(12)} 45 ${z(24)} 47 ${z(39.4)}Z"/><path d="M4 ${z(39.6)}H46Q48 ${z(39.6)} 48 ${z(42)}T45 ${z(44.4)}H4Z"/>`;
  const nd = two ? Math.min(HU.niche_d, c.block - 1) : HU.niche_d, tank = c.std ? '' : `<rect x="${-F - nd}" y="${z(HU.niche_h)}" width="${nd}" height="${HU.niche_h - 4}" class="niche"/>` + R(0, z(HU.plate + 8.2), 1.4, 16.4, 'chr');
  // شخص جالس من الجنب: خطوط سميكة مدوّرة، وركبته على مسافة G.knee من الجدار
  const man = `<g transform="translate(${s} 0)" class="man${bad ? ' hit' : ''}"><circle cx="21" cy="${z(122)}" r="9.5"/><path d="M17 ${z(57)}L19 ${z(98)}" stroke-width="20"/><path d="M18 ${z(54)}L60 ${z(53)}" stroke-width="14"/><path d="M61.5 ${z(51)}L58 ${z(8)}" stroke-width="10"/><path d="M58 ${z(4)}H70" stroke-width="7"/><path d="M21 ${z(96)}L25 ${z(72)}L46 ${z(64)}" stroke-width="7.5"/></g>`;
  svg.innerHTML = `<g transform="translate(${X(0)} ${mT}) scale(${k})">${two ? '' : R(-lw, 0, lw, top, 'wall')}${R(n0, 0, m.w, top, 'tile')}<path d="M${n0} ${z(60)}H${n9}M${n0} ${z(120)}H${n9}" class="grout"/>${R(n0 - F, 0, F, top, 'fin')}${R(n9, 0, F, top, 'fin')}${(two ? [0, 100 - c.block] : [100 - c.block]).map(cut).join('')}`
    + `<g transform="translate(${n0} 0)">${tank}<g class="porc${out ? ' hit' : ''}">${wc}</g>${out ? '' : man}</g>${R(-lw, top, all, 7, 'slabc')}</g>` + dim(X(0), 13, X(100), 13, n1(G.OUT_W)) + dim(X(n0), 37, X(n9), 37, n1(m.w)) + (two ? [0, 100 - c.block] : [100 - c.block]).map(x => dim(X(x), Y(-7) + 14, X(x + c.block), Y(-7) + 14, n1(c.block))).join('')
    + (out ? '' : dim(X(n0 + m.d), Y(28), X(n9), Y(28), n1(m.front), (m.w - leg) * k > 28 ? { x: X(n0 + (leg + m.w) / 2) } : {})) + txt(X(n0 + (c.std ? 34 : 24)), Y(c.std ? 20 : 28), 'كرسي', { c: 's i' });
}

// ---------------------------------------------------------------- نقاط السباك على المخطط، بالأرقام نفسها التي في الجدول
function drawPoints(svg, o = {}) {
  if (!o.scale && svg.clientWidth < 40) return;
  const e = 4, wide = TL + W + T, k = o.scale || Math.min((svg.clientWidth - 2 * e) / wide, 2.6), w = o.scale ? 2 * e + wide * k : svg.clientWidth, x0 = (w - wide * k) / 2, X = x => x0 + (x + TL) * k, Y = y => e + (y + T) * k, h = Y(L + T) + e; size(svg, w, h, o);
  const at = G.points.map((p, i) => ({ i: i + 1, x: X(p.x), y: Y(p.y), px: X(p.x === 0 ? -F - 10 : p.x), py: Y(p.y) }));
  for (const [a, b] of [[2, 3], [6, 7]]) { at[a].py -= 10.5; at[b].py += 10.5; }      // نقطتان في المكان نفسه بارتفاعين مختلفين
  svg.innerHTML = `<g transform="translate(${X(0)} ${Y(0)}) scale(${k})">${shell(false)}${floor + showerTop + drainTop + wcTop + basinTop + shatTop}</g>`
    + at.map(p => `<g class="pt"><path d="M${p.px} ${p.py}L${p.x} ${p.y}"/><circle cx="${p.px}" cy="${p.py}" r="10"/>${txt(p.px, p.py, String(p.i), { c: 'pn' })}</g>`).join('') + txt(X(W / 2), Y(L + T / 2), 'الباب', { c: 's' }) + txt(X(WI.x), Y(-F - G.BLOCK / 2), 'شباك', { c: 's i' });
}

// ---------------------------------------------------------------- المقاسات على الصورة المجسّمة (A: مواضع النقاط على الصورة من الكاميرا نفسها)
function drawHero(svg, shown = true) {
  const w = svg.clientWidth, h = svg.clientHeight, fs = w < 520 ? 13 : 15, p = k => [A[k][0] * w, A[k][1] * h], pt = k => p(k).map(v => v.toFixed(1)).join(' '), u = M.use; if (w < 40) return;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const slant = (a, b, s) => {
    const [x1, y1] = p(a), [x2, y2] = p(b), bw = s.length * fs * .62 + 10, bh = fs + 7; let r = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI; if (r > 90) r -= 180; if (r < -90) r += 180;
    return `<g class="dim"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><circle cx="${x1}" cy="${y1}" r="3"/><circle cx="${x2}" cy="${y2}" r="3"/><g transform="translate(${(x1 + x2) / 2} ${(y1 + y2) / 2}) rotate(${r})"><rect x="${-bw / 2}" y="${-bh / 2}" width="${bw}" height="${bh}" rx="4" class="tag"/><text class="n" text-anchor="middle" dy=".36em" style="font-size:${fs}px">${s}</text></g></g>`;
  };
  const name = (k, dx, dy, s) => {
    const [x, y] = p(k), lx = x + dx * w, ly = y + dy * h, bw = s.length * fs * .56 + 26, bh = fs + 11;
    return `<g class="lab"><line x1="${x}" y1="${y}" x2="${lx}" y2="${ly}"/><circle cx="${x}" cy="${y}" r="3"/><rect x="${lx - bw / 2}" y="${ly - bh / 2}" width="${bw}" height="${bh}" rx="${bh / 2}"/><text x="${lx}" y="${ly}" dy=".36em" text-anchor="middle" direction="rtl" style="font-size:${fs}px">${s}</text></g>`;
  };
  // درفة الباب مفتوحة للخارج، وقوس فتحها
  const face = (...k) => `<path d="M${k.map(pt).join('L')}Z"/>`;
  const leaf = `<path d="M${Array.from({ length: 13 }, (_, i) => pt('arc' + String(i).padStart(2, '0'))).join('L')}" class="swing"/><g class="leaf3">${[[0, 3], [3, 2], [2, 1], [0, 1]].map(([i, j]) => face(`leaf${i}t`, `leaf${j}t`, `leaf${j}b`, `leaf${i}b`)).join('')}<g class="up">${face('leaf0t', 'leaf1t', 'leaf2t', 'leaf3t')}</g></g>`;
  svg.innerHTML = leaf + (!shown ? '' : slant('L0', 'L1', n1(G.IN_L)) + slant('W0', 'W1', n1(G.OUT_W)) + slant('N0', 'N1', n1(W)) + slant('F0', 'F1', n1(u.front)) + slant('P0', 'P1', n1(u.sink)) + slant('S0', 'S1', n1(GY))
    + name('shat', -.17, .10, 'شطاف') + name('glass', -.15, -.09, 'زجاج') + name('plate', -.13, -.10, 'زر الدفع'));
}
