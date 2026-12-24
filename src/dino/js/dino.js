/* ===== الديناصورات =====
   ١٢ نوعًا، لكل جزيرة نوع، وفي كل نوع شيء عدده هو رقم الجزيرة (قرن واحد، عُرفان، ثلاثة قرون ...).
   لكل بيضة مسألة (a × b): النوع من الجزيرة التي تُفقس فيها، واللون والنقش من العدد الآخر، فلا يتشابه ديناصوران.
   DINO.svg({sp, pal, stage, mood, pose, hat, cls})  يعيد رسم SVG:
     sp النوع ١–١٢، pal اللون والنقش ١–١٨، stage ٠ بيضة، ١ صغير، ٢ ناشئ، ٣ كبير، ٤ أسطورة
     mood: happy, sleep, wow, sad ...   pose: رقم من ٠ إلى ١ لخطوة المشي (للصور الثابتة في الألعاب)، وبدونه يتحرك بالأنماط
   كل الرسوم تنظر إلى اليمين، والأرض عند y = 186 في صندوق 220 × 200 */
const DINO = (() => {
  const PAL = [null,
    { b: '#f4705f', d: '#8c2a2c', l: '#ffe3ca', p: '#db4c46', a: '#ffc34f' },
    { b: '#4db9ea', d: '#14567f', l: '#dff5ff', p: '#2b93cc', a: '#ff9f5e' },
    { b: '#80c34f', d: '#2f5f1f', l: '#f0f8ca', p: '#5ca336', a: '#ff8069' },
    { b: '#f8ac3e', d: '#8a4a0c', l: '#fff1c6', p: '#e68b1d', a: '#3fb8a6' },
    { b: '#a472e3', d: '#4a2486', l: '#f1e4ff', p: '#8652ca', a: '#ffd44f' },
    { b: '#38c2a6', d: '#0f5c51', l: '#dafaf1', p: '#1fa28a', a: '#ff91a9' },
    { b: '#f483b3', d: '#8b2a5b', l: '#ffe7f1', p: '#e05f97', a: '#6fc8f3' },
    { b: '#637fea', d: '#22347f', l: '#e2e9ff', p: '#4763d1', a: '#ffb250' },
    { b: '#dc9055', d: '#6d3b16', l: '#ffecd5', p: '#c17339', a: '#64c47c' },
    { b: '#cbd043', d: '#5e6111', l: '#fbfbd3', p: '#aab027', a: '#ef6e80' },
    { b: '#66758a', d: '#232c3b', l: '#e8eef5', p: '#4c5a6e', a: '#5cdbd2' },
    { b: '#ea4a5e', d: '#781026', l: '#ffe1d8', p: '#cb304a', a: '#ffd94f' },
    /* الأساطير الست في جزر الأبطال */
    { b: '#ff7a2f', d: '#5b1609', l: '#ffd65a', p: '#ffb52e', a: '#ffe27a', glow: '#ff9a3d' },   // الحمم
    { b: '#a9e6fb', d: '#2b6c97', l: '#ffffff', p: '#d8f6ff', a: '#6fc7ee', glow: '#bdf0ff' },   // الجليد
    { b: '#4b3a9c', d: '#1a1245', l: '#8d7be8', p: '#ffe9a3', a: '#ff8fd0', glow: '#9a86ff' },   // المجرّة
    { b: '#35c98b', d: '#0a5a40', l: '#d5ffe9', p: '#8af2c0', a: '#eafff4', glow: '#7dffc4' },   // الزمرّد
    { b: '#ff8fb8', d: '#7f2a63', l: '#fff3c9', p: '#8fdcff', a: '#ffe066', glow: '#ffc7e4' },   // قوس المطر
    { b: '#f5c542', d: '#7a4a05', l: '#fff4c4', p: '#ffe58a', a: '#ff6f61', glow: '#ffe27a' },   // الذهب
  ];
  const NAME = [null, 'مونوكلونيوس', 'ديلوفوصور', 'ترايسيراتوبس', 'براكيوصور', 'بليزوصور', 'ستيغوصور', 'تيرانودون', 'أنكيلوصور', 'سبينوصور', 'باراصورولوفوس', 'غاليميموس', 'تي ريكس'];
  let uid = 0;

  const f1 = n => Math.round(n * 10) / 10;
  const mix = (a, b, t) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), x = h(a), y = h(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

  /* النقش: يُقصّ على شكل الجسم */
  function marks(k, c) {
    const o = []; let s = k * 7919 + 13; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const each = (dx, dy, fn) => { for (let y = 6, j = 0; y < 200; y += dy, j++) for (let x = (j % 2) * dx / 2; x < 226; x += dx) fn(x, y, j); };
    switch (k) {
      case 1: o.push(`<path d="M-5 -5H230V60C170 86 70 78 -5 118Z" fill="${c}" opacity=".45"/>`); break;
      case 2: for (let x = -20; x < 240; x += 27) o.push(`<path d="M${x} -6q16 60 4 112l11 0q10 -56 -3 -112z" fill="${c}"/>`); break;
      case 3: each(46, 30, (x, y) => o.push(`<circle cx="${f1(x + r() * 8)}" cy="${f1(y + r() * 6)}" r="${f1(6 + r() * 5)}" fill="${c}"/>`)); break;
      case 4: each(32, 21, (x, y) => o.push(`<path d="M${x} ${y - 8}l7 8l-7 8l-7 -8z" fill="${c}"/>`)); break;
      case 5: each(20, 15, (x, y) => o.push(`<circle cx="${f1(x + r() * 4)}" cy="${f1(y + r() * 3)}" r="2.9" fill="${c}"/>`)); break;
      case 6: each(38, 27, (x, y) => o.push(`<circle cx="${x}" cy="${y}" r="8" fill="none" stroke="${c}" stroke-width="4.4"/>`)); break;
      case 7: for (let y = 0; y < 200; y += 23) { let p = `M-4 ${y}`; for (let x = -4; x < 230; x += 24) p += 'l12 11l12 -11'; o.push(`<path d="${p}" fill="none" stroke="${c}" stroke-width="6" stroke-linejoin="round"/>`); } break;
      case 8: for (let y = 4; y < 200; y += 22) { let p = `M-4 ${y}`; for (let x = -4; x < 230; x += 36) p += 'q9 -12 18 0t18 0'; o.push(`<path d="${p}" fill="none" stroke="${c}" stroke-width="6.5"/>`); } break;
      case 9: each(30, 24, (x, y) => o.push(`<path d="M${f1(x)} ${f1(y - 7)}l8 13h-16z" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>`)); break;
      case 10: each(44, 30, (x, y) => o.push(`<ellipse cx="${x}" cy="${y}" rx="${f1(11 + r() * 4)}" ry="${f1(7 + r() * 3)}" fill="${c}" transform="rotate(${f1(r() * 60 - 30)} ${x} ${y})"/><ellipse cx="${x + 1}" cy="${y}" rx="4" ry="2.6" fill="#fff" opacity=".35"/>`)); break;
      case 11: for (let x = -10; x < 240; x += 15) o.push(`<rect x="${x}" y="-5" width="6" height="210" rx="3" fill="${c}" transform="rotate(10 ${x} 100)"/>`); break;
      case 12: each(50, 32, (x, y, j) => o.push(j % 2 ? `<circle cx="${x}" cy="${y}" r="9" fill="${c}"/><circle cx="${x}" cy="${y}" r="4" fill="#fff" opacity=".28"/>` : `<circle cx="${x}" cy="${y}" r="4.5" fill="${c}"/>`)); break;
      case 13: for (let i = 0; i < 9; i++) o.push(`<path d="M${i * 28 - 8} ${20 + r() * 20}l${f1(8 + r() * 8)} ${f1(18 + r() * 10)}l-9 14l11 22l-5 26" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`); break;
      case 14: each(40, 30, (x, y) => o.push(`<path d="M${x} ${y - 9}v18M${x - 8} ${y - 4.5}l16 9M${x + 8} ${y - 4.5}l-16 9" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`)); break;
      case 15: each(26, 19, (x, y) => { const q = 1.6 + r() * 2.6, X = f1(x + r() * 12), Y = f1(y + r() * 9); o.push(`<path d="M${X} ${f1(Y - q * 2)}l${f1(q * .6)} ${f1(q * 1.4)}l${f1(q * 1.4)} ${f1(q * .6)}l${f1(-q * 1.4)} ${f1(q * .6)}l${f1(-q * .6)} ${f1(q * 1.4)}l${f1(-q * .6)} ${f1(-q * 1.4)}l${f1(-q * 1.4)} ${f1(-q * .6)}l${f1(q * 1.4)} ${f1(-q * .6)}z" fill="${c}"/>`); }); break;
      case 16: each(34, 26, (x, y) => o.push(`<path d="M${x} ${y - 11}l10 6v10l-10 6l-10 -6v-10z" fill="${c}" opacity=".55"/><path d="M${x} ${y - 11}l10 6l-10 5l-10 -5z" fill="#fff" opacity=".35"/>`)); break;
      case 17: ['#ff6b6b', '#ffb84d', '#ffe45e', '#6bdc8b', '#5bc0ff', '#a98bff'].forEach((q, i) => o.push(`<path d="M-10 ${34 + i * 17}Q110 ${-28 + i * 17} 230 ${50 + i * 17}" fill="none" stroke="${q}" stroke-width="17.5"/>`)); break;
      case 18: each(28, 18, (x, y) => o.push(`<path d="M${x - 11} ${y}a11 11 0 0 0 22 0" fill="none" stroke="${c}" stroke-width="3.6" stroke-linecap="round"/>`)); break;
    }
    return o.join('');
  }

  /* ---------- أجزاء مشتركة ---------- */
  const SW = 5;
  function kit(P, o) {
    const id = 'dn' + (++uid), sleep = o.mood === 'sleep', pose = o.pose, st = `stroke="${P.d}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round"`, far = mix(P.b, P.d, .26);
    const clips = [];
    // في الصور الثابتة تُكتب الزاوية نفسها، وفي الصفحة تُحرّكها الأنماط حول هذه النقطة
    const rot = (i, amp, x, y) => pose == null ? ` style="transform-origin:${x}px ${y}px"` : ` transform="rotate(${f1(Math.sin((pose + i) * Math.PI * 2) * amp)} ${x} ${y})"`;
    const k = {
      P, id, far, st, clips, rot, pose,
      shape: (d, fill, extra = '') => `<path d="${d}" fill="${fill || P.b}" ${st} ${extra}/>`,
      line: (d, w = 4, c) => `<path d="${d}" fill="none" stroke="${c || P.d}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,
      /* الجسم: لون، ثم نقش مقصوص، ثم بطن، ثم حد */
      hide(d, belly = '', pat = true) {
        const c = id + 'c' + clips.length; clips.push(`<clipPath id="${c}"><path d="${d}"/></clipPath>`);
        return `<path d="${d}" fill="${P.b}"/><g clip-path="url(#${c})">${pat ? marks(o.pal, P.p) : ''}<path d="${d}" fill="none" stroke="#fff" stroke-width="16" opacity=".2" transform="translate(-3 7)"/>${belly ? `<path d="${belly}" fill="${P.l}"/>` : ''}</g><path d="${d}" fill="none" ${st}/>`;
      },
      /* ساق مفتوحة من فوق، فتلتحم بالجسم بلا خط */
      leg(i, x, y, w, h, c, toes = 3, amp = 24) {
        const foot = w * 1.28, d = `M${f1(x - w / 2)} ${y}C${f1(x - w / 2 - 2)} ${f1(y + h * .5)} ${f1(x - w / 2)} ${f1(y + h * .7)} ${f1(x - w / 2 + 1)} ${f1(y + h - 8)}C${f1(x - w / 2 - 3)} ${y + h - 3} ${f1(x - w / 2)} ${y + h} ${f1(x - w / 2 + 5)} ${y + h}H${f1(x - w / 2 + foot - 4)}C${f1(x - w / 2 + foot + 3)} ${y + h} ${f1(x - w / 2 + foot + 2)} ${y + h - 11} ${f1(x - w / 2 + foot - 8)} ${y + h - 13}C${f1(x + w / 2)} ${f1(y + h * .68)} ${f1(x + w / 2 + 2)} ${f1(y + h * .4)} ${f1(x + w / 2 + 2)} ${y}`;
        let t = ''; for (let j = 0; j < toes; j++) t += `<path d="M${f1(x - w / 2 + foot - 5 - j * 7.5)} ${y + h - 1}q-3.4 -6 -6.4 0z" fill="${P.l}" stroke="${P.d}" stroke-width="1.6"/>`;
        return `<g class="dnl dnl${i % 2}"${rot(i * .5, amp, x, y)}><path d="${d}" fill="${c || P.b}" ${st}/>${t}</g>`;
      },
      tail: (d, x, y, c) => `<g class="dnt"${rot(.25, 4, x, y)}><path d="${d}" fill="${c || P.b}" ${st}/></g>`,
      eye(x, y, r = 11) {
        if (sleep) return `<path d="M${x - r} ${y}q${r} ${r * .9} ${r * 2} 0" fill="none" ${st}/>`;
        if (o.mood === 'happy') return `<path d="M${x - r * .85} ${y + 3}q${r * .85} ${-r * 1.35} ${r * 1.7} 0" fill="none" ${st}/>`;
        const w = o.mood === 'wow' ? 1.16 : 1, dy = o.mood === 'sad' ? 2 : 0;
        return `<g class="dne" style="transform-origin:${x}px ${y}px"><ellipse cx="${x}" cy="${y}" rx="${f1(r * w)}" ry="${f1(r * 1.12 * w)}" fill="#fff" stroke="${P.d}" stroke-width="3.4"/><ellipse cx="${x + 2.4}" cy="${y + 1 + dy}" rx="${f1(r * .64)}" ry="${f1(r * .78)}" fill="#1c1730"/><circle cx="${x + 5}" cy="${y - 3.4 + dy}" r="${f1(r * .27)}" fill="#fff"/><circle cx="${x}" cy="${y + 4.6 + dy}" r="${f1(r * .14)}" fill="#fff" opacity=".8"/></g>${o.mood === 'sad' ? `<path d="M${x - r} ${y - r - 2}l${r * 1.6} -5" ${st} fill="none" stroke-width="4"/>` : ''}`;
      },
      cheek: (x, y, r = 7) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .68}" fill="#ff5f7a" opacity=".34"/>`,
      nose: (x, y) => `<ellipse cx="${x}" cy="${y}" rx="2.2" ry="2.8" fill="${P.d}"/>`,
      smile: (d) => sleep ? '' : `<path d="${d}" fill="none" stroke="${P.d}" stroke-width="4" stroke-linecap="round"/>`,
      head: (x, y, s) => `<g class="dnh"${rot(.1, 3, x, y)}>${s}</g>`,
      horn: (d) => `<path d="${d}" fill="${P.a}" ${st}/>`,
    };
    return k;
  }

  /* ---------- الأنواع ---------- */
  const SP = {
    /* ١: وحيد القرن */
    1: k => ceratops(k, 1),
    /* ٣: ثلاثة قرون */
    3: k => ceratops(k, 3),
    /* ٢: عُرفان على الرأس */
    2(k) {
      const { P } = k;
      return k.tail('M92 152C58 160 24 144 8 110C5 101 14 97 20 104C38 126 62 118 90 96', 88, 124)
        + k.leg(1, 124, 138, 24, 48, k.far)
        + k.hide('M72 116C72 86 92 72 114 74C138 76 150 96 149 122C148 150 132 164 110 164C86 164 72 146 72 116Z', 'M100 172C100 140 116 108 160 98V176Z')
        + k.leg(0, 100, 138, 27, 48)
        + `<g class="dna">${k.line('M138 112q12 2 15 11', 9, P.d)}${k.line('M138 112q12 2 15 11', 4.5, P.b)}</g>`
        + k.head(108, 84,
          k.horn('M96 34C84 8 104 -6 124 6C116 12 116 24 122 32Z')
          + k.hide('M84 66C80 38 98 22 122 22C150 22 194 38 201 54C206 68 192 76 174 77C152 80 134 92 112 90C96 88 86 80 84 66Z', 'M118 96C128 78 166 74 206 68V100Z')
          + k.horn('M116 32C108 4 130 -8 150 6C141 12 139 22 143 32C134 36 124 36 116 32Z')
          + k.eye(130, 51, 11.5) + k.nose(191, 54) + k.smile('M196 67C176 72 160 72 146 66') + k.cheek(140, 72));
    },
    /* ٤: عنق طويل وأربع أرجل كالأعمدة */
    4(k) {
      return k.tail('M50 128C30 130 14 146 6 164C2 172 10 176 16 170C28 156 44 152 58 154', 52, 140)
        + k.leg(1, 64, 138, 22, 48, k.far) + k.leg(0, 128, 138, 22, 48, k.far)
        + k.hide('M34 132C34 104 62 94 92 96C112 97 122 90 126 70C130 48 132 34 146 22C158 12 188 14 198 30C205 42 198 54 184 56C170 58 164 62 162 76C160 98 160 118 152 136C144 156 118 162 88 161C56 161 34 154 34 132Z', 'M40 168C60 146 118 152 138 122C150 100 148 74 156 58L210 60V180H40Z')
        + k.leg(0, 78, 138, 25, 48) + k.leg(1, 142, 138, 25, 48)
        + k.head(150, 60, k.eye(164, 34, 10.5) + k.nose(192, 33) + k.smile('M196 45C188 50 180 50 173 47') + k.cheek(163, 52, 6)
          + k.horn('M142 26C140 12 150 6 158 10C156 15 156 18 158 21Z'));
    },
    /* ٥: زاحف بحري: أربع زعانف وذيل */
    5(k) {
      const { P } = k, fin = (d, x, y, i, c) => `<g class="dnl dnl${i}"${k.rot(i * .5, 16, x, y)}>${k.shape(d, c || P.b)}</g>`;
      return fin('M66 122C54 100 38 92 22 92C22 104 34 122 58 136Z', 64, 128, 1, k.far) + fin('M126 124C132 104 146 92 162 94C162 108 150 126 136 136Z', 130, 130, 0, k.far)
        + k.tail('M44 128C28 124 14 130 4 146C16 150 20 156 20 166C34 164 46 156 54 146', 48, 138)
        + k.hide('M34 142C34 116 62 104 94 106C116 107 126 98 128 78C130 54 134 40 146 28C160 16 192 20 202 38C208 52 198 62 184 63C170 65 166 72 165 86C163 112 160 130 146 146C128 164 98 170 74 168C48 166 34 158 34 142Z', 'M36 180C56 152 116 160 138 128C152 106 150 84 160 66L214 66V190H36Z')
        + fin('M70 148C54 158 42 174 42 188C60 190 84 176 96 158Z', 82, 152, 0) + fin('M122 146C130 164 146 178 164 180C166 166 154 146 142 136Z', 132, 144, 1)
        + k.head(150, 66, k.eye(167, 41, 11) + k.nose(196, 41) + k.smile('M200 53C190 58 182 58 174 54') + k.cheek(166, 59, 6.5));
    },
    /* ٦: ست صفائح على الظهر */
    6(k) {
      const plate = (x, y, s, a) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${k.horn('M-15 8C-22 -14 -8 -30 0 -36C8 -30 22 -14 15 8Z')}</g>`;
      return k.tail('M46 122C30 118 16 126 6 142C2 150 10 154 16 148C26 140 38 142 50 150', 50, 136)
        + k.horn('M20 134L8 120L28 128Z') + k.horn('M12 144L-2 136L12 134Z')
        + plate(42, 108, .62, -34) + plate(62, 92, .86, -18) + plate(86, 82, 1.08, -6) + plate(112, 82, 1.06, 6) + plate(134, 92, .84, 18) + plate(152, 106, .58, 32)
        + k.leg(1, 68, 142, 22, 44, k.far) + k.leg(0, 126, 142, 22, 44, k.far)
        + k.hide('M34 134C36 104 66 86 98 86C130 86 152 102 164 116C178 108 202 112 208 128C212 142 200 150 184 150C172 152 160 158 142 160C118 164 86 164 66 160C44 156 33 148 34 134Z', 'M40 172C70 150 130 158 164 138L214 146V184H40Z')
        + k.leg(0, 82, 142, 25, 44) + k.leg(1, 140, 142, 25, 44)
        + k.head(168, 134, k.eye(181, 126, 9.5) + k.nose(203, 128) + k.smile('M205 139C196 144 190 143 184 141') + k.cheek(172, 141, 5.5));
    },
    /* ٧: جناحان على شكل ٧ */
    7(k) {
      const { P } = k, wing = (d, x, i, c) => `<g class="dnw dnw${i}"${k.pose == null ? ` style="transform-origin:${x}px 104px"` : ` transform="rotate(${(i ? 1 : -1) * Math.round(Math.sin(k.pose * Math.PI * 2) * 26 + 6)} ${x} 116)"`}>${k.shape(d, c)}</g>`;
      return wing('M112 116C132 92 158 48 206 8C214 34 206 60 190 78C190 90 178 102 166 106C156 122 134 132 116 130Z', 116, 1, k.far) + k.line('M124 118C150 88 176 54 204 14', 3.4)
        + k.leg(1, 118, 146, 13, 36, k.far, 2, 10) + k.leg(0, 96, 146, 14, 36, null, 2, 10)
        + k.hide('M78 124C78 100 92 90 108 90C126 90 136 104 134 126C132 148 122 158 106 158C88 158 78 146 78 124Z', 'M96 170C96 142 106 116 140 108V170Z')
        + wing('M96 116C80 92 58 48 14 6C4 32 10 60 26 80C26 92 36 104 48 108C58 124 78 132 94 130Z', 92, 0, P.b) + k.line('M88 118C66 88 42 52 16 12', 3.4)
        + k.head(108, 92,
          k.horn('M96 66C78 56 62 34 60 20C80 24 106 36 120 48Z')
          + k.hide('M88 74C88 56 102 46 118 48C136 50 170 72 196 84C198 88 194 92 188 91C166 90 140 92 126 98C104 102 88 92 88 74Z', 'M104 110C116 88 150 88 200 90V112Z')
          + k.eye(116, 68, 10.5) + k.smile('M190 88C168 84 148 84 132 86') + k.cheek(118, 88, 6));
    },
    /* ٨: ثمانية أشواك وذيل كالمطرقة */
    8(k) {
      const { P } = k, sp = (x, y, a, s = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${k.horn('M-9 5C-6 -6 -3 -14 0 -20C3 -14 6 -6 9 5Z')}</g>`;
      return k.tail('M48 122C34 118 26 116 20 118C10 106 -2 116 2 128C-2 140 8 150 20 142C30 146 44 148 54 150', 52, 134)
        + k.leg(1, 66, 144, 22, 42, k.far) + k.leg(0, 128, 144, 22, 42, k.far)
        + sp(50, 114, -46) + sp(66, 99, -30, 1.15) + sp(84, 90, -14, 1.25) + sp(103, 87, 0, 1.3) + sp(122, 90, 14, 1.25) + sp(140, 99, 30, 1.15)
        + k.hide('M36 134C36 106 66 90 102 90C136 90 158 104 164 122C176 110 204 112 209 130C212 146 198 154 180 153C168 158 154 162 134 162C112 165 82 164 64 161C44 157 36 150 36 134Z', 'M40 176C72 154 130 160 166 142L214 148V184H40Z')
        + k.line('M56 126C80 112 126 112 150 126', 3.4) + k.line('M74 142C94 132 114 132 134 142', 3.4)
        + k.leg(0, 80, 144, 25, 42) + k.leg(1, 142, 144, 25, 42)
        + k.head(168, 136, sp(172, 114, -16, .8) + sp(190, 111, 14, .8) + k.eye(183, 130, 9.5) + k.nose(204, 132) + k.smile('M206 143C197 148 190 147 184 145') + k.cheek(173, 145, 5.5));
    },
    /* ٩: شراع فيه تسعة أعمدة */
    9(k) {
      const { P } = k; let ribs = '';
      const top = [[34, 96], [38, 74], [47, 55], [59, 40], [73, 31], [88, 30], [102, 36], [113, 47], [121, 62]], base = [[58, 130], [62, 122], [67, 115], [73, 109], [80, 104], [88, 100], [96, 97], [104, 94], [112, 92]];
      top.forEach((t, i) => ribs += k.line(`M${base[i][0]} ${base[i][1]}L${t[0]} ${t[1]}`, 4.2));
      return k.tail('M86 154C54 162 24 148 8 118C5 109 14 105 20 111C38 130 60 124 84 104', 84, 130)
        + `<path d="M52 134C30 112 26 78 48 48C62 28 86 20 104 32C120 42 128 60 124 92Z" fill="${P.a}" ${k.st}/>` + ribs
        + k.leg(1, 124, 140, 23, 46, k.far)
        + k.hide('M72 120C72 92 92 80 112 80C136 80 150 98 149 124C148 150 132 164 110 164C86 164 72 148 72 120Z', 'M102 172C102 142 118 112 160 104V176Z')
        + k.leg(0, 100, 140, 26, 46)
        + `<g class="dna">${k.line('M138 116q12 2 15 11', 9, P.d)}${k.line('M138 116q12 2 15 11', 4.5, P.b)}</g>`
        + k.head(116, 90, k.hide('M98 74C94 52 108 38 128 38C146 38 156 48 170 54C190 58 212 58 215 68C216 80 198 82 178 82C158 84 146 96 126 96C108 96 100 88 98 74Z', 'M120 102C134 82 170 80 220 74V104Z')
          + k.eye(133, 60, 11) + k.nose(208, 65) + k.smile('M211 75C188 74 168 76 150 74') + `<path d="M172 75l4 7l4 -7M186 75l4 6l4 -6" fill="#fff" stroke="${P.d}" stroke-width="2.4" stroke-linejoin="round"/>` + k.cheek(136, 81, 6.5));
    },
    /* ١٠: عشر بقع على العُرف والظهر */
    10(k) {
      const { P } = k; let dots = '';
      [[86, 12], [74, 18], [63, 26], [55, 36], [98, 22], [84, 98], [78, 112], [77, 127], [82, 141], [92, 153]].forEach(([x, y]) => dots += `<circle cx="${x}" cy="${y}" r="4.3" fill="#fff" stroke="${P.d}" stroke-width="2.4"/>`);
      return k.tail('M88 154C56 164 24 150 8 122C4 113 13 109 20 114C40 132 62 124 86 102', 86, 128)
        + k.leg(1, 124, 140, 24, 46, k.far)
        + k.hide('M70 120C70 90 92 76 114 76C138 78 150 98 149 124C148 150 132 164 110 164C84 164 70 148 70 120Z', 'M104 172C102 142 118 112 160 102V176Z')
        + k.leg(0, 100, 140, 27, 46)
        + `<g class="dna">${k.line('M136 114q13 4 14 15', 10, P.d)}${k.line('M136 114q13 4 14 15', 5.4, P.b)}</g>`
        + k.head(116, 88, k.horn('M112 40C96 32 72 38 54 50C44 44 46 28 56 20C74 4 104 2 134 26Z')
          + k.hide('M94 66C90 42 106 26 130 26C152 27 166 42 180 50C196 54 208 58 206 70C204 82 188 82 174 80C156 84 142 94 122 92C104 90 96 82 94 66Z', 'M118 100C128 80 164 76 212 72V104Z')
          + k.eye(133, 52, 11.5) + k.nose(194, 61) + k.smile('M202 73C186 74 172 74 158 70') + k.cheek(142, 75, 6.5)) + dots;
    },
    /* ١١: ساقان طويلتان كالرقم ١١ */
    11(k) {
      const { P } = k;
      return k.tail('M80 110C54 116 28 108 10 86C5 78 12 73 19 78C38 92 58 88 80 78', 80, 94)
        + k.leg(1, 116, 108, 15, 78, k.far, 2, 30)
        + k.hide('M64 98C66 76 88 66 108 70C122 72 128 62 130 48C132 30 138 18 152 14C168 10 184 20 187 30C196 34 206 38 205 44C202 50 188 50 178 48C164 50 158 56 157 70C155 96 146 118 120 124C92 128 64 120 64 98Z', 'M86 134C112 122 142 116 148 84C150 66 154 54 168 46L210 48V140H86Z')
        + k.leg(0, 97, 108, 17, 78, null, 2, 30)
        + `<g class="dna">${k.shape('M108 86C92 84 80 92 76 106C92 110 110 108 118 98Z', P.a)}</g>`
        + k.head(150, 50, k.horn('M148 16C140 4 148 -4 158 0C156 5 157 9 160 12Z') + k.eye(161, 29, 10) + k.smile('M203 44C194 43 186 42 178 39') + k.cheek(158, 46, 5.5));
    },
    /* ١٢: ملك الديناصورات، له اثنتا عشرة سنًا */
    12(k) {
      const { P } = k; let teeth = '';
      for (let i = 0; i < 6; i++) { const x = 139 + i * 10.6, y = 65.5 - i * .55; teeth += `<path d="M${f1(x)} ${f1(y)}l5 9l5 -9.3z"/>`; }
      for (let i = 0; i < 6; i++) { const x = 141 + i * 8.6, y = 88 - Math.abs(i - 1) * .9 - i * .9; teeth += `<path d="M${f1(x)} ${f1(y)}l4.2 -7.6l4.2 7.2z"/>`; }
      return k.tail('M88 156C54 164 22 148 6 114C3 105 12 101 19 107C38 128 62 122 86 100', 86, 128)
        + k.leg(1, 126, 140, 27, 46, k.far)
        + k.hide('M68 120C68 90 92 78 114 78C140 80 153 98 152 126C150 152 134 166 110 166C82 166 68 148 68 120Z', 'M102 174C100 146 116 116 162 104V178Z')
        + k.leg(0, 100, 140, 31, 46)
        + `<g class="dna">${k.line('M140 118q11 1 14 9', 9.6, P.d)}${k.line('M140 118q11 1 14 9', 5, P.b)}</g>`
        + k.head(110, 88,
          `<path d="M126 62L204 60C206 78 196 92 172 95C150 98 134 96 124 90Z" fill="#7c1b33" ${k.st}/><path d="M140 92C150 78 176 78 186 88C176 96 154 98 140 92Z" fill="#ff8297"/>`
          + k.hide('M118 80C132 96 162 92 184 84C192 82 198 76 202 74C204 90 190 104 166 106C140 110 118 104 110 92Z', '', false)
          + k.hide('M76 60C70 30 94 6 130 6C164 6 206 20 210 42C212 54 208 62 198 63C176 66 156 66 136 67C132 80 126 96 108 96C88 94 78 78 76 60Z', 'M94 104C104 78 116 84 136 66L126 110Z')
          + `<g fill="#fff" stroke="${P.d}" stroke-width="2" stroke-linejoin="round">${teeth}</g>`
          + k.eye(136, 38, 12.5) + k.nose(196, 34) + k.line('M120 20q14 -7 28 0', 4) + k.cheek(118, 66, 8));
    },
  };
  function ceratops(k, n) {
    const { P } = k, three = n === 3;
    const frill = three ? 'M112 122C94 102 92 66 112 46C120 34 134 38 138 46C148 34 164 36 168 46C180 40 192 50 190 62C196 84 184 108 168 120Z' : 'M114 122C98 104 98 72 116 56C132 44 158 44 172 58C186 74 184 104 168 120Z';
    const knobs = three ? [[103, 104], [99, 84], [103, 64], [116, 44], [140, 38], [166, 42], [188, 56]] : [[106, 104], [103, 84], [110, 64], [130, 50], [152, 48], [172, 60]];
    return k.tail('M44 126C28 124 14 134 6 150C3 158 11 161 17 155C28 146 40 148 52 152', 48, 140)
      + k.leg(1, 60, 142, 23, 44, k.far) + k.leg(0, 122, 142, 23, 44, k.far)
      + k.hide('M34 134C34 106 62 92 94 92C128 92 150 108 150 132C150 154 126 162 92 162C56 162 34 156 34 134Z', 'M36 176C60 152 116 160 152 138V184H36Z')
      + k.leg(0, 76, 142, 26, 44) + k.leg(1, 134, 142, 26, 44)
      + k.head(140, 116,
        knobs.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${P.a}" ${k.st}/>`).join('')
        + `<path d="${frill}" fill="${mix(P.a, P.b, .35)}" ${k.st}/>` + `<path d="${frill}" fill="${P.p}" opacity=".5" transform="translate(29 18) scale(.8)"/>`
        + (three ? k.horn('M160 78C166 52 184 34 202 28C204 50 194 74 180 88Z') : '')
        + k.hide('M116 114C112 90 130 74 152 74C176 74 190 86 194 100C202 104 212 110 210 122C208 134 196 134 188 131C178 142 160 146 144 142C126 138 118 128 116 114Z', 'M120 152C140 126 172 134 214 122V160H120Z')
        + (three ? k.horn('M134 84C134 56 146 34 162 22C170 44 164 70 154 84C148 88 140 88 134 84Z') + k.horn('M187 100C188 88 196 78 206 74C210 86 206 98 199 106Z')
          : k.horn('M182 94C180 70 190 46 206 30C218 52 214 84 202 104C196 104 188 100 182 94Z'))
        + k.eye(158, 101, 11.5) + k.nose(199, 115) + k.smile('M205 126C190 124 180 130 170 132') + k.cheek(150, 122, 7));
  }

  /* ---------- الزينة: على الرأس أو العنق ---------- */
  const TOP = { 1: [148, 72, -8], 2: [118, 26, -6], 3: [146, 72, -8], 4: [160, 17, 4], 5: [160, 23, 4], 6: [182, 112, 8], 7: [112, 47, -6], 8: [182, 114, 8], 9: [128, 38, 0], 10: [128, 27, 0], 11: [158, 14, 0], 12: [126, 7, -4] };
  const NECK = { 1: [128, 140, 1], 2: [118, 92, 1], 3: [128, 142, 1], 4: [148, 88, .86], 5: [148, 92, .9], 6: [160, 136, .7], 7: [110, 100, .8], 8: [162, 140, .7], 9: [122, 98, .95], 10: [122, 94, 1], 11: [146, 74, .72], 12: [116, 98, 1.1] };
  const EYES = { 1: [158, 101], 2: [130, 51], 3: [158, 101], 4: [164, 34], 5: [167, 41], 6: [181, 126], 7: [116, 68], 8: [183, 130], 9: [133, 60], 10: [133, 52], 11: [161, 29], 12: [136, 38] };
  const HATS = {
    crown: `<path d="M-24 2L-29 -23L-13 -11L0 -31L13 -11L29 -23L24 2Z" fill="#ffd23f" stroke="#8a5300" stroke-width="4" stroke-linejoin="round"/><path d="M-22 -3H22" stroke="#e59b12" stroke-width="5"/><circle cx="0" cy="-15" r="4" fill="#f2495c"/><circle cx="-14" cy="-6" r="2.6" fill="#36b3e8"/><circle cx="14" cy="-6" r="2.6" fill="#36b3e8"/>`,
    ranger: `<ellipse cx="0" cy="-2" rx="35" ry="8.5" fill="#b98144" stroke="#5a3410" stroke-width="4"/><path d="M-21 -4C-21 -29 -11 -31 0 -27C11 -31 21 -29 21 -4C10 1 -10 1 -21 -4Z" fill="#d79c58" stroke="#5a3410" stroke-width="4" stroke-linejoin="round"/><path d="M-21 -9C-8 -4 8 -4 21 -9V-3C8 2 -8 2 -21 -3Z" fill="#3d8b5a"/>`,
    cap: `<path d="M-22 0C-24 -24 -10 -31 2 -31C16 -31 24 -20 23 -3Z" fill="#3f8ff0" stroke="#123c7c" stroke-width="4" stroke-linejoin="round"/><path d="M6 -4C20 -10 38 -8 44 0C36 6 18 5 6 2Z" fill="#ffcf3f" stroke="#123c7c" stroke-width="4" stroke-linejoin="round"/><circle cx="1" cy="-31" r="3.6" fill="#ffcf3f" stroke="#123c7c" stroke-width="3"/>`,
    party: `<path d="M-17 2L0 -44L17 2Z" fill="#ff6f91" stroke="#7a1a44" stroke-width="4" stroke-linejoin="round"/><path d="M-12 -10L10 -16M-7 -24L6 -27" stroke="#ffe066" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="-45" r="7" fill="#ffe066" stroke="#7a1a44" stroke-width="3.4"/>`,
    helmet: `<path d="M-27 2C-30 -25 -13 -34 0 -34C15 -34 30 -23 27 2C10 -5 -10 -5 -27 2Z" fill="#f4502f" stroke="#6b1405" stroke-width="4" stroke-linejoin="round"/><path d="M-6 -33C-9 -20 -9 -10 -8 -3M7 -33C10 -20 10 -10 9 -3" stroke="#fff" stroke-width="5"/>`,
    beanie: `<path d="M-23 -4C-23 -28 -10 -33 0 -33C10 -33 23 -28 23 -4Z" fill="#7a5bd6" stroke="#2f1b73" stroke-width="4" stroke-linejoin="round"/><rect x="-26" y="-11" width="52" height="13" rx="6" fill="#ffb84d" stroke="#2f1b73" stroke-width="4"/><circle cx="0" cy="-37" r="8" fill="#ffb84d" stroke="#2f1b73" stroke-width="4"/>`,
    flower: `<g stroke="#8c2a5c" stroke-width="3"><circle cx="0" cy="-20" r="8" fill="#ff8fc0"/><circle cx="-10" cy="-12" r="8" fill="#ff8fc0"/><circle cx="10" cy="-12" r="8" fill="#ff8fc0"/><circle cx="-6" cy="-2" r="8" fill="#ff8fc0"/><circle cx="6" cy="-2" r="8" fill="#ff8fc0"/><circle cx="0" cy="-10" r="6.4" fill="#ffd84d"/></g>`,
    chef: `<path d="M-20 0V-13C-34 -16 -32 -38 -16 -36C-10 -48 10 -48 16 -36C32 -38 34 -16 20 -13V0Z" fill="#fff" stroke="#4b5872" stroke-width="4" stroke-linejoin="round"/><path d="M-20 -8H20" stroke="#c9d3e6" stroke-width="4"/>`,
    leaf: `<path d="M-2 2C-22 -4 -32 -20 -30 -34C-12 -34 2 -20 4 0C8 -18 22 -28 38 -26C36 -8 20 4 -2 2Z" fill="#5fc25a" stroke="#1d5c25" stroke-width="4" stroke-linejoin="round"/><path d="M-1 0C-10 -10 -18 -20 -26 -29M3 0C12 -10 22 -18 33 -22" stroke="#1d5c25" stroke-width="2.6"/>`,
  };
  const WEAR = {
    scarf: (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 6C-20 18 -20 30 -12 40L2 34C-4 26 -4 18 0 8Z" fill="#e23c55" stroke="#6d1024" stroke-width="4" stroke-linejoin="round"/><path d="M-32 -6C-20 8 16 10 34 -4C38 4 34 12 28 14C10 22 -18 20 -32 10C-38 4 -36 -2 -32 -6Z" fill="#ff5a6e" stroke="#6d1024" stroke-width="4" stroke-linejoin="round"/></g>`,
    bow: (x, y, s) => `<g transform="translate(${x + 14} ${y + 8}) scale(${s})"><path d="M0 0L-19 -12V12ZM0 0L19 -12V12Z" fill="#36a3f0" stroke="#0f3d78" stroke-width="4" stroke-linejoin="round"/><circle r="6" fill="#ffd23f" stroke="#0f3d78" stroke-width="3.4"/></g>`,
    medal: (x, y, s) => `<g transform="translate(${x + 8} ${y}) scale(${s})"><path d="M-17 -8L0 16L17 -8" fill="none" stroke="#2f7de0" stroke-width="7" stroke-linejoin="round"/><circle cy="24" r="13" fill="#ffd23f" stroke="#8a5300" stroke-width="4"/><path d="M0 16l2.6 5.4l6 .7l-4.4 4l1.2 5.9l-5.4 -3l-5.4 3l1.2 -5.9l-4.4 -4l6 -.7z" fill="#fff"/></g>`,
    glasses: null,
  };
  const HAT_LIST = [...Object.keys(HATS), 'scarf', 'bow', 'medal', 'glasses'];

  function wear(sp, hat, front) {
    if (!hat) return '';
    if (HATS[hat]) return front === 'head' ? `<g transform="translate(${TOP[sp][0]} ${TOP[sp][1]}) rotate(${TOP[sp][2]})">${HATS[hat]}</g>` : '';
    if (hat === 'glasses') return front === 'head' ? `<g transform="translate(${EYES[sp][0]} ${EYES[sp][1]})"><rect x="-17" y="-13" width="36" height="25" rx="10" fill="#1d2440" stroke="#0b0f20" stroke-width="3.4"/><path d="M-10 -6l9 -3M-9 1l5 -2" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/><path d="M-17 -4h-13" stroke="#0b0f20" stroke-width="4.4" stroke-linecap="round"/></g>` : '';
    return front === 'neck' ? WEAR[hat](...NECK[sp]) : '';
  }

  /* ---------- البيضة ---------- */
  function egg(o) {
    const P = PAL[o.pal] || PAL[1], id = 'eg' + (++uid), e = 'M110 26C146 26 170 82 170 120C170 158 144 182 110 182C76 182 50 158 50 120C50 82 74 26 110 26Z', cr = o.crack || 0;
    const zig = 'M46 112L66 102L82 118L100 98L116 116L134 100L150 118L174 104';
    return `<svg class="dino egg ${o.cls || ''}" viewBox="${o.tight ? '46 22 128 166' : '0 0 220 200'}" aria-hidden="true"><defs><clipPath id="${id}"><path d="${e}"/></clipPath></defs>${o.flat ? '' : '<ellipse cx="110" cy="184" rx="52" ry="9" fill="#0b1a1a" opacity=".16"/>'}<g class="eggb" style="transform-origin:110px 182px"><path d="${e}" fill="${o.dark ? '#cdd6d8' : mix(P.l, P.b, .18)}"/><g clip-path="url(#${id})">${o.dark ? '' : marks(o.pal, P.b)}<ellipse cx="84" cy="70" rx="15" ry="26" fill="#fff" opacity=".5" transform="rotate(24 84 70)"/><path d="M50 128C62 182 152 186 172 120V200H40Z" fill="#0b1a2a" opacity=".1"/></g>${cr ? `<path d="${zig}" fill="none" stroke="${P.d}" stroke-width="4.6" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="${cr >= 3 ? 'none' : cr * 58 + ' 400'}"/>` : ''}<path d="${e}" fill="none" stroke="${o.dark ? '#7f8e92' : P.d}" stroke-width="${SW}"/></g></svg>`;
  }
  /* نصفا القشرة: للفقس */
  function shell(pal, part) {
    const P = PAL[pal] || PAL[1], id = 'sh' + (++uid), up = part === 'top';
    const d = up ? 'M50 112C54 74 78 26 110 26C142 26 166 74 170 106L150 118L134 100L116 116L100 98L82 118L66 102Z' : 'M50 112L66 102L82 118L100 98L116 116L134 100L150 118L170 106C174 150 150 182 110 182C70 182 46 152 50 112Z';
    return `<svg class="dino" viewBox="0 0 220 200" aria-hidden="true"><defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="${mix(P.l, P.b, .18)}"/><g clip-path="url(#${id})">${marks(pal, P.b)}</g><path d="${d}" fill="none" stroke="${P.d}" stroke-width="${SW}" stroke-linejoin="round"/></svg>`;
  }

  /* الحجم في كل مرحلة، والرأس أكبر كلما كان أصغر */
  const SIZE = [0, .66, .84, 1, 1];
  function svg(o) {
    o = Object.assign({ sp: 12, pal: 1, stage: 3, mood: '', pose: null, hat: '', cls: '' }, o);
    if (!o.stage) return egg(o);
    const P = PAL[o.pal] || PAL[1], k = kit(P, o), S = SP[o.sp](k), z = SIZE[o.stage], gold = o.stage === 4, hat = o.hat || (gold ? 'crown' : '');
    // القبعة تُوضع داخل مجموعة الرأس حتى تتحرك معه: قبل آخر </g> للرأس
    let body = S;
    if (hat) { const i = lastHead(body); body = body.slice(0, i) + wear(o.sp, hat, 'head') + body.slice(i); body = body.replace('<g class="dnh"', wear(o.sp, hat, 'neck') + '<g class="dnh"'); }
    const shadow = o.sp === 5 ? '' : `<ellipse cx="104" cy="187" rx="${f1(66 * z)}" ry="${f1(8 * z)}" fill="#0b1a1a" opacity=".17"/>`;
    const glow = P.glow || gold ? `<ellipse cx="108" cy="104" rx="104" ry="96" fill="url(#${k.id}g)"/>` : '';
    return `<svg class="dino sp${o.sp} ${o.mood || ''} ${o.cls || ''}" viewBox="${o.tall ? '-6 -48 232 240' : '-6 -22 232 214'}" aria-hidden="true"><defs>${k.clips.join('')}${glow ? `<radialGradient id="${k.id}g"><stop offset=".35" stop-color="${P.glow || '#ffe27a'}" stop-opacity=".75"/><stop offset="1" stop-color="${P.glow || '#ffe27a'}" stop-opacity="0"/></radialGradient>` : ''}</defs>${glow}${o.flat ? '' : shadow}<g transform="translate(${f1(106 - 106 * z)} ${f1(187 - 187 * z)}) scale(${z})"><g class="dnb" style="transform-origin:106px 187px">${body}</g></g>${gold ? spark : ''}${o.mood === 'sleep' ? '<g class="dnz" fill="#5b6f8f" font-family="Marhey,sans-serif" font-weight="700"><text x="196" y="6" font-size="24">z</text><text x="212" y="-8" font-size="16">z</text></g>' : ''}</svg>`;
  }
  const spark = [[14, 40, 9], [206, 96, 7], [30, 6, 6]].map(([x, y, r], i) => `<path class="dns" style="animation-delay:${i * .5}s;transform-origin:${x}px ${y}px" d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="#fff3b0" stroke="#e0a100" stroke-width="1.6"/>`).join('');
  // آخر مجموعة رأس: نجد نهايتها بعدّ الأقواس
  function lastHead(s) {
    const i = s.lastIndexOf('<g class="dnh"'); if (i < 0) return s.length;
    const re = /<g[\s>]|<\/g>/g; re.lastIndex = i; let depth = 0, m;
    while ((m = re.exec(s))) { depth += m[0] === '</g>' ? -1 : 1; if (!depth) return m.index; }
    return s.length;
  }

  /* صور جاهزة للوحات الألعاب: أربع خطوات مشي، تُرسم مرة وتُحفظ */
  const shots = new Map();
  function sprite(o, h = 160) {
    const key = JSON.stringify([o.sp, o.pal, o.stage, o.mood, o.hat, h]);
    if (shots.has(key)) return shots.get(key);
    const H = o.hat ? h * 240 / 214 : h, r = { f: [], w: h * 232 / 214, h: H, ok: false }; shots.set(key, r);   // مع القبعة صورة أعلى، والديناصور بالحجم نفسه
    let left = 4; const q = Math.min(2, window.devicePixelRatio || 1);
    for (let i = 0; i < 4; i++) {
      const im = new Image(), s = svg({ ...o, pose: i / 4, flat: true, tall: !!o.hat }).replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(r.w * q)}" height="${Math.round(H * q)}" `);
      im.onload = im.onerror = () => { if (!--left) r.ok = true; };
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); r.f.push(im);
    }
    if (shots.size > 60) shots.delete(shots.keys().next().value);
    return r;
  }
  return { svg, egg, shell, sprite, PAL, NAME, HATS, HAT_LIST, mix };
})();
