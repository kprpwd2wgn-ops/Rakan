/* ===== سماء الصحابة: عشر كوكبات، وكل صحابي نجم يضيء حين يُعرف ===== */
const SHAPE = {
  khulafa: [[[50, 14], [50, 84], [16, 42], [84, 42]], [[0, 1], [2, 0], [3, 0], [2, 3]]],
  ashara: [[[50, 8], [86, 24], [78, 62], [50, 90], [22, 62], [14, 24]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]]],
  sabiqun: [[[50, 6], [28, 28], [72, 28], [34, 54], [66, 54], [20, 86], [80, 86]], [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4], [3, 5], [4, 6], [5, 6]]],
  usud: [[[86, 8], [68, 26], [50, 44], [32, 60], [12, 46], [50, 80], [16, 76], [80, 58]], [[0, 1], [1, 2], [2, 3], [3, 6], [4, 3], [3, 5], [2, 7]]],
  rayat: [[[18, 88], [18, 50], [18, 12], [80, 16], [62, 34], [82, 54]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 1]]],
  ansar: [[[50, 6], [14, 34], [86, 34], [18, 88], [82, 88], [38, 88], [38, 58], [64, 58]], [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 5], [5, 6], [6, 7], [7, 4]]],
  ilm: [[[50, 28], [50, 84], [12, 16], [12, 70], [88, 16], [88, 70], [31, 40], [69, 40]], [[0, 6], [6, 2], [2, 3], [3, 1], [0, 7], [7, 4], [4, 5], [5, 1], [0, 1]]],
  bahith: [[[50, 6], [70, 30], [90, 48], [70, 66], [50, 90], [30, 66], [10, 48], [30, 30]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0]]],
  nisa: [[[62, 5], [36, 11], [17, 27], [11, 47], [17, 68], [36, 84], [62, 91], [46, 68], [38, 48], [46, 28], [82, 48]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 0]]],
  sighar: [[[50, 6], [82, 32], [50, 62], [18, 32], [62, 80], [40, 93]], [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3], [2, 4], [4, 5]]],
};
const nLit = g => g.h.filter(id => ST.h[id]).length;
const const1 = (g, nw) => { const [P0, E] = SHAPE[g.id], full = nLit(g) === g.h.length; return `<div class="cst ${full ? 'full' : ''}" id="g-${g.id}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${E.map(([a, b]) => `<line x1="${P0[a][0]}" y1="${P0[a][1]}" x2="${P0[b][0]}" y2="${P0[b][1]}" class="${ST.h[g.h[a]] && ST.h[g.h[b]] ? 'lit' : ''}"/>`).join('')}</svg>${g.h.map((id, i) => { const h = HE[id], d = ST.h[id]; return `<button class="str ${d ? 'lit' : ''} ${nw === id ? 'new' : ''}" data-a="go:he:${id}" style="left:${P0[i][0]}%;top:${P0[i][1]}%"><span>${d ? ob(h.ic) : ''}</span><b>${h.t}</b></button>`; }).join('')}</div>`; };
SCR.sky = (root, gid) => {
  CUR.amb = 'wind'; const all = Object.keys(ST.h).length; root.innerHTML = `<canvas class="bg"></canvas>${top1('سماء الصحابة')}<div class="scroll skyw"><p class="skyi">${all ? (all === DATA.he.length ? 'السماء كلها مضيئة! ما شاء الله!' : `أضأتَ ${cnt(all, 'نجمًا', 'نجمين', 'نجوم', 'نجمًا')} من ${AR(DATA.he.length)}. المس نجمًا لتسمع قصته.`) : 'السماء مظلمة، وكل نجم ينتظر أن تعرف صاحبه. المس نجمًا!'}</p><div class="skyg">${GR.map(g => `<section><h2>${ob(g.ic)}<span>${g.t}<small>${g.sub}</small></span><em>${AR(nLit(g))}/${AR(g.h.length)}</em></h2>${const1(g)}</section>`).join('')}</div></div>`;
  stage($('canvas', root), 'heaven:deep'); if (gid) setTimeout(() => { const n = $('#g-' + gid, root); if (n) n.scrollIntoView({ block: 'center' }); }, 0); else if (CUR.y) $('.scroll', root).scrollTop = CUR.y;
};
/* ---------- قصة صحابي ---------- */
SCR.he = (root, id) => {
  const h = HE[id]; if (!h) return go('sky', null, { swap: 1 }); const p = new Player(root, h.b, { t: h.t, v: h.b[0].v, fin: r => heEnd(root, h, r) });
  $('.view', root).append(el(`<div class="plate">${ob(h.ic)}<span><b>${h.t}</b><small>${h.ti}</small></span></div>`)); return () => p.off();
};
const heEnd = (root, h, r) => {
  const was = ST.h[h.id], isDay = DAY.is('h', h.id), g = h.g, full0 = nLit(g) === g.h.length, got = was ? (r.st > was.st ? 4 : 2) : 5 + r.st; ST.h[h.id] = { st: Math.max(r.st, was ? was.st : 0), d: day(), m: was ? was.m : 0 }; const n = earn(got); if (isDay) { DAY.next(); ST.ms = { h: h.id, d: day() }; } SV.save(); const full = !full0 && nLit(g) === g.h.length;
  prize(root, { h: was ? 'نجمٌ مضيء!' : 'أضاء نجم جديد!', t: `${h.t}: ${h.ti}`, ic: h.ic, st: r.st, n, html: `<div class="mini-sky">${const1(g, h.id)}</div>${full ? `<p class="gold">اكتملت كوكبة «${g.t}»!</p>` : ''}<div class="quality"><p><b>${ob('star')}الخُلُق</b>${h.trait}</p><p><b>${ob('hands')}المهمة</b>${h.mission}</p></div>`, bts: isDay ? bt('أكمل رحلة اليوم', 'go:day', 'big', 'next') : bt('أعود إلى السماء', 'go:sky:' + g.id, 'big', 'star') + (() => { const nx = g.h.find(x => !ST.h[x]); return nx ? bt('التالي: ' + HE[nx].t, 'go:he:' + nx, 'w') : ''; })() });
  if (full) setTimeout(() => FX.rain(160), 2200);
};
