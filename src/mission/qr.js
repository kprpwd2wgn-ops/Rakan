/* ===== رمز QR صغير يصنعه الجوال ليفتح الآيباد رابطه بالكاميرا (حتى ١٠٤ أحرف، تصحيح M) =====
   فُحص يوم ٢٢ ديسمبر ٢٠٢٦: ١٠٧ نصوص قرأها قارئ jsQR كلها، و٤٢ منها طابقت مولّدًا آخر. أعد الفحص إذا تغيّر هذا الملف. */
function QR(text) {
  const data = new TextEncoder().encode(text), n = data.length;
  const TOT = [26, 44, 70, 100, 134, 172], ECC = [10, 16, 26, 18, 24, 16], BLK = [1, 1, 1, 2, 2, 4];
  let v = 1; while (v <= 6 && TOT[v - 1] - ECC[v - 1] * BLK[v - 1] < n + 2) v++;
  if (v > 6) throw new Error('qr: too long');
  const ec = ECC[v - 1], nb = BLK[v - 1], cap = TOT[v - 1] - ec * nb, size = 17 + 4 * v;
  // البيانات: النوع (بايت)، الطول، الحروف، ثم الحشو
  const bits = []; const put = (x, k) => { while (k--) bits.push(x >> k & 1); };
  put(4, 4); put(n, 8); for (const b of data) put(b, 8);
  for (let i = 0; i < 4 && bits.length < cap * 8; i++) bits.push(0);
  while (bits.length % 8) bits.push(0);
  const cw = []; for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let p = 0; cw.length < cap; p ^= 1) cw.push(p ? 0x11 : 0xEC);
  // تصحيح الأخطاء (ريد-سولومون)
  const EXP = [], LOG = []; for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x > 255) x ^= 0x11d; }
  const mul = (a, b) => a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0;
  let gen = [1]; for (let i = 0; i < ec; i++) { const g = gen.concat(0); for (let j = 0; j < gen.length; j++) g[j + 1] ^= mul(gen[j], EXP[i]); gen = g; }
  const parity = d => { const r = d.concat(Array(ec).fill(0)); for (let i = 0; i < d.length; i++) { const f = r[i]; if (f) for (let j = 0; j < gen.length; j++) r[i + j] ^= mul(gen[j], f); } return r.slice(d.length); };
  const short = Math.floor(cap / nb), long = cap % nb, blocks = []; let at = 0;
  for (let i = 0; i < nb; i++) { const l = short + (i >= nb - long ? 1 : 0); blocks.push(cw.slice(at, at + l)); at += l; }
  const ecs = blocks.map(parity), all = [];
  for (let i = 0; i <= short; i++) for (const b of blocks) if (i < b.length) all.push(b[i]);
  for (let i = 0; i < ec; i++) for (const e of ecs) all.push(e[i]);
  // الشكل الثابت: المربعات الثلاثة، والخطان المنقّطان، ومربع المحاذاة
  const M = Array.from({ length: size }, () => Array(size).fill(null));
  const finder = (r, c) => { for (let i = -1; i <= 7; i++) for (let j = -1; j <= 7; j++) if (M[r + i] && M[r + i][c + j] !== undefined) M[r + i][c + j] = +(i >= 0 && i <= 6 && j >= 0 && j <= 6 && (i % 6 === 0 || j % 6 === 0 || (i > 1 && i < 5 && j > 1 && j < 5))); };
  finder(0, 0); finder(0, size - 7); finder(size - 7, 0);
  for (let i = 8; i < size - 8; i++) M[6][i] = M[i][6] = +(i % 2 === 0);
  if (v > 1) { const c = size - 7; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) M[c + i][c + j] = +(Math.max(Math.abs(i), Math.abs(j)) !== 1); }
  const F1 = [], F2 = []; for (let i = 0; i < 15; i++) { F1.push(i < 6 ? [8, i] : i < 8 ? [8, i + 1] : i === 8 ? [7, 8] : [14 - i, 8]); F2.push(i < 7 ? [size - 1 - i, 8] : [8, size - 15 + i]); }
  for (const [r, c] of [...F1, ...F2]) M[r][c] = 0; M[size - 8][8] = 1;
  const fixed = M.map(r => r.map(x => x !== null));
  // البتات تصعد وتنزل في أعمدة مزدوجة من اليمين
  let k = 0, up = true;
  for (let c = size - 1; c > 0; c -= 2) { if (c === 6) c--; for (let i = 0; i < size; i++) { const r = up ? size - 1 - i : i; for (const x of [c, c - 1]) if (!fixed[r][x]) { M[r][x] = k < all.length * 8 ? all[k >> 3] >> (7 - (k & 7)) & 1 : 0; k++; } } up = !up; }
  const MASK = [(r, c) => (r + c) % 2, r => r % 2, (r, c) => c % 3, (r, c) => (r + c) % 3, (r, c) => ((r >> 1) + Math.floor(c / 3)) % 2, (r, c) => r * c % 2 + r * c % 3, (r, c) => (r * c % 2 + r * c % 3) % 2, (r, c) => ((r + c) % 2 + r * c % 3) % 2];
  const made = m => {
    const Q = M.map((row, r) => row.map((x, c) => fixed[r][c] ? x : x ^ +(MASK[m](r, c) === 0)));
    let f = m << 10; for (let i = 4; i >= 0; i--) if (f >> (10 + i) & 1) f ^= 0x537 << i; f = (m << 10 | f) ^ 0x5412;
    for (let i = 0; i < 15; i++) { const b = f >> (14 - i) & 1; Q[F1[i][0]][F1[i][1]] = b; Q[F2[i][0]][F2[i][1]] = b; }
    return Q;
  };
  // أفضل قناع: أقل عقوبة (صفوف طويلة، مربعات متشابهة، شكل يشبه المربعات الثلاثة، توازن الأسود والأبيض)
  const cost = Q => {
    let p = 0, dark = 0; const T = Q[0].map((_, c) => Q.map(r => r[c]));
    for (const G of [Q, T]) for (const r of G) {
      const s = r.join(''); for (const m of s.match(/0{5,}|1{5,}/g) || []) p += m.length - 2;
      for (const pat of ['10111010000', '00001011101']) for (let i = s.indexOf(pat); i >= 0; i = s.indexOf(pat, i + 1)) p += 40;
    }
    for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) { dark += Q[r][c]; if (r && c && Q[r][c] === Q[r - 1][c] && Q[r][c] === Q[r][c - 1] && Q[r][c] === Q[r - 1][c - 1]) p += 3; }
    return p + 10 * Math.floor(Math.abs(dark * 20 / (size * size) - 10));
  };
  return [0, 1, 2, 3, 4, 5, 6, 7].map(made).reduce((a, b) => cost(b) < cost(a) ? b : a);
}
// رسم الرمز بخلايا متصلة. حوله هامش أبيض من خليتين، والبطاقة البيضاء تكمل الباقي
function qrSVG(text) {
  const q = QR(text), n = q.length; let d = '';
  q.forEach((r, y) => { for (let x = 0; x < n; x++) if (r[x]) { let w = 1; while (r[x + w]) w++; d += `M${x} ${y}h${w}v1h-${w}z`; x += w; } });
  return `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges" role="img" aria-label="رمز QR يفتح صفحة الآيباد"><path d="${d}" fill="#14173d"/></svg>`;
}
