/* toys.js — multiplication and division you can touch: shells to open, rows to add, doubles, fair shares, bags, hops.
   Every toy gets a host element, its options, and c = {sc, eq(parts, labels), count(n), done(), button(text, fn)}. */
(() => {
'use strict';
const F = window.F, A = F.art, {$, $$, el} = F;

/* ---------- small things to count, drawn once as background pictures ---------- */
const raw = {
  drop: '<path d="M0 -40 C16 -16 27 0 27 15 C27 31 14 40 0 40 C-14 40 -27 31 -27 15 C-27 0 -16 -16 0 -40 Z" fill="#45b3e0"/><path d="M0 -40 C16 -16 27 0 27 15 C27 31 14 40 0 40 C18 20 14 -10 0 -40 Z" fill="#2688ba"/><ellipse cx="-11" cy="10" rx="5" ry="9" fill="#fff" opacity=".75"/>',
  gem: '<path d="M-22 -26 L22 -26 L38 -4 L0 38 L-38 -4 Z" fill="#59d6cf"/><path d="M22 -26 L38 -4 L0 38 L12 -4 Z" fill="#2a9fae"/><path d="M-22 -26 L22 -26 L12 -4 L-12 -4 Z" fill="#c9fbf6"/><path d="M-12 -4 L12 -4 L0 38 Z" fill="#7be8e0"/>',
  berry: '<circle r="32" fill="#5676d6"/><path d="M8 -32 C34 -10 24 24 -10 32 L34 34 L34 -30 Z" fill="#3b56ad" clip-path="circle(32px at 0 0)"/><path d="M0 -20 l5 9 l10 1 l-8 7 l2 10 l-9 -5 l-9 5 l2 -10 l-8 -7 l10 -1 Z" fill="#26397c"/><ellipse cx="-15" cy="-12" rx="6" ry="4.500" fill="#fff" opacity=".6"/>',
  bird: '<circle r="32" fill="#ffd257"/><path d="M10 -31 C36 -10 26 24 -8 31 C20 36 36 20 34 -4 Z" fill="#e8a72a"/><ellipse cx="0" cy="12" rx="17" ry="14" fill="#fff3cf"/><circle cx="-11" cy="-7" r="5" fill="#2a2233"/><circle cx="11" cy="-7" r="5" fill="#2a2233"/><circle cx="-9.500" cy="-9" r="1.800" fill="#fff"/><circle cx="12.500" cy="-9" r="1.800" fill="#fff"/><path d="M-6 0 L6 0 L0 8 Z" fill="#ff7a3c"/>',
};
const P = (k, ...a) => A.props[k](...a);
const IT = {pearl: ['-30 -30 60 60', P('pearl')], date: ['-40 -40 80 80', P('date')], star: ['-44 -44 88 88', P('star')], gem: ['-42 -36 84 84', raw.gem], berry: ['-36 -36 72 72', raw.berry], drop: ['-44 -44 88 88', raw.drop], bird: ['-36 -36 72 72', raw.bird]};
const sheet = document.createElement('style');
sheet.textContent = Object.entries(IT).map(([k, [vb, body]]) => `.it-${k}{background-image:url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${body}</svg>`)}")}`).join('\n');
document.head.append(sheet);
F.it = (k, cls = '') => `<i class="it it-${k} ${cls}"></i>`;
const COLS = [1, 1, 2, 3, 2, 3, 3, 4, 4, 3, 5, 4, 4];
const pile = F.pile = (n, it) => n ? `<span class="pile" style="--c:${COLS[n] || Math.ceil(Math.sqrt(n * 1.3))};--m:${Math.max(2, COLS[n] || 5)}">${F.it(it).repeat(n)}</span>` : '<span class="pile none">فارغة</span>';

/* a copy of an item flies from one place to another, then fn runs */
F.flyTo = (html, from, to, ms = 420, fn = () => {}) => {
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), e = el(html);
  const s = Math.max(18, Math.min(a.width, a.height, 44));
  Object.assign(e.style, {position: 'fixed', left: a.left + a.width / 2 - s / 2 + 'px', top: a.top + a.height / 2 - s / 2 + 'px', width: s + 'px', height: s + 'px', zIndex: 80, pointerEvents: 'none', margin: 0});
  document.body.append(e);
  const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
  const an = e.animate([{transform: 'none'}, {transform: `translate(${dx * .5}px,${dy * .5 - 46}px) scale(1.15)`, offset: .5}, {transform: `translate(${dx}px,${dy}px)`}], {duration: F.calm ? 1 : ms, easing: 'ease-in-out'});
  const end = () => { e.remove(); fn(); }; an.onfinish = end; an.oncancel = end;
};
const nudge = (e, on = true) => e?.classList.toggle('nudge', on);
const dots = (n, cls = '') => `<i class="${cls}"></i>`.repeat(n);
/* rows of dots that size themselves to the host */
const grid = (r, c, cls = () => '', o = {}) => `<div class="ag" style="--r:${r + (o.pad || 0)};--c:${c + (o.padc || 0)}">${F.range(0, r - 1).map(i => `<div class="rw ${cls(i)}" data-r="${i}">${o.cells ? o.cells(i) : dots(c)}</div>`).join('')}</div>`;

const T = F.toys = {};

/* n shells (baskets, hands, camels…) with k in each; opening one adds k to the total */
T.groups = (h, o, c) => {
  const {n, k, it = 'pearl', box = 'shell', pic} = o; let open = 0;
  const lid = {shell: () => A.prop('shell', '-46 -62 92 70'), basket: () => A.prop('basket', '-62 -64 124 74'), chest: () => A.prop('chest', '-72 -104 144 114')}[box];
  h.innerHTML = `<div class="nests n${n}">${F.range(1, n).map(i => `<button class="nest ${pic ? 'pic' : ''}" aria-label="المجموعة ${i}">${pic ? pic(i) : lid()}</button>`).join('')}</div>`;
  const bs = $$('.nest', h); nudge(bs[0]);
  bs.forEach(b => b.onclick = () => {
    if (b.classList.contains('open')) return;
    b.classList.add('open'); open++; F.sfx('pop'); bs.forEach(x => nudge(x, false)); nudge(bs.find(x => !x.classList.contains('open')));
    if (pic) b.append(el(`<span class="tag popin">${F.num(k)}</span>`)); else b.innerHTML = pile(k, it);
    c.count(open * k);
    const sum = []; F.range(1, open).forEach(i => sum.push(...(i > 1 ? ['+'] : []), k));
    if (open < n) c.eq(n > 6 ? [open, '×', k] : sum);
    else { c.eq(n > 6 ? [n, '×', k, '=', n * k] : [...sum, '=', n * k]); c.sc.after(n === 1 ? 300 : 1100, () => { if (o.mul) c.eq([n, '×', k, '=', n * k], [F.count(n, GROUP, 'n').replace(/^\S+ /, ''), 'في كل منها', 'المجموع']); c.done(); }); }
  });
};
const GROUP = {one: 'مجموعة', two: 'مجموعتان', twog: 'مجموعتين', few: 'مجموعات', many: 'مجموعة', hundred: 'مجموعة'};

/* 2 + 2 + 2 squeezed into 3 × 2 */
T.morph = (h, o, c) => {
  const {n, k} = o;
  h.innerHTML = `<div class="morph" dir="${F.dir()}">${F.range(1, n).map(i => `${i > 1 ? '<i>+</i>' : ''}<button class="tile">${F.num(k)}</button>`).join('')}</div><div class="nests n${n}">${F.range(1, n).map(() => `<span class="nest open">${pile(k, o.it || 'pearl')}</span>`).join('')}</div>`;
  const m = $('.morph', h); nudge(m);
  let used = 0; m.onclick = () => {
    if (used++) return; nudge(m, false); F.sfx('whoosh'); m.classList.add('squeeze');
    c.sc.after(420, () => { m.classList.remove('squeeze'); m.innerHTML = `<b class="popin">${F.num(n)}</b><i class="popin">×</i><b class="popin">${F.num(k)}</b>`; F.sfx('good'); c.eq([n, '×', k, '=', n * k], ['مجموعات', 'في كل منها', 'المجموع']); c.done(); });
  };
};

/* add one row at a time */
T.rows = (h, o, c) => {
  const {r, c: k} = o; let n = 0;
  h.innerHTML = grid(r, k, () => 'off'); c.button('{أضف|أضيفي} صفًا', () => {
    const w = $$('.rw', h)[n]; if (!w) return; w.classList.remove('off'); n++; F.sfx('pop'); c.count(n * k); c.eq([n, '×', k, '=', n * k], n === r ? ['صفوف', 'في كل صف', 'المجموع'] : null); if (n === r) c.done();
  });
};
/* turn the array: 3 rows of 4 become 4 rows of 3 */
T.turn = (h, o, c) => {
  const {r, c: k} = o, m = Math.max(r, k); let used = 0;
  h.innerHTML = `<div class="spin">${grid(r, k, () => '', {pad: m - r, padc: m - k})}</div>`; c.eq([r, '×', k, '=', r * k]);
  c.button('{أدِرها|أديريها}', () => { if (used++) return; F.sfx('whoosh'); $('.spin', h).classList.add('go'); c.sc.after(750, () => { c.eq([k, '×', r, '=', r * k]); F.sfx('good'); c.done(); }); });
};
/* the easy road: some rows you know, then the rest */
T.split = (h, o, c) => {
  const {c: k, p: [a, b]} = o, n = a + b; let used = 0;
  h.innerHTML = `<div class="withlab">${grid(n, k, i => i >= a ? 'b off' + (i === a ? ' gapt' : '') : '', {pad: .4})}<div class="sidelab"><span style="flex:${a}">${F.q(`${a} × ${k} = ${a * k}`)}</span><span class="b off" style="flex:${b}">${F.q(`${b} × ${k} = ${b * k}`)}</span></div></div>`;
  c.eq([a * k]);
  c.button(b === 1 ? '{أضف|أضيفي} صفًا' : b === 2 ? '{أضف|أضيفي} صفّين' : `{أضف|أضيفي} ${F.num(b)} صفوف`, () => {
    if (used++) return; $$('.off', h).forEach((e, i) => c.sc.after(i * 90, () => { e.classList.remove('off'); F.sfx('pop'); }));
    c.sc.after(500, () => c.eq([a * k, '+', b * k, '=', n * k])); c.count(n * k); c.sc.after(1900, () => { c.eq([n, '×', k, '=', n * k]); F.sfx('good'); c.done(); });
  });
};
/* ten rows, then one row fewer */
T.minus = (h, o, c) => {
  const k = o.c; let used = 0;
  h.innerHTML = grid(10, k, i => i === 9 ? 'last' : ''); c.eq([10, '×', k, '=', 10 * k]);
  c.button('{احذف|احذفي} صفًا', () => { if (used++) return; $('.last', h).classList.add('x'); F.sfx('whoosh'); c.sc.after(400, () => c.eq([10 * k, '−', k, '=', 9 * k])); c.count(9 * k); c.sc.after(1900, () => { c.eq([9, '×', k, '=', 9 * k]); F.sfx('good'); c.done(); }); });
};
/* ten rows cut in two */
T.half = (h, o, c) => {
  const k = o.c; let used = 0;
  h.innerHTML = grid(10, k, i => i >= 5 ? 'lower' + (i === 5 ? ' gapt' : '') : '', {pad: .4}); c.eq([10, '×', k, '=', 10 * k]);
  c.button('{خذ|خذي} النصف', () => { if (used++) return; $$('.lower', h).forEach(e => e.classList.add('x')); F.sfx('whoosh'); c.count(5 * k); c.sc.after(600, () => { c.eq([5, '×', k, '=', 5 * k]); F.sfx('good'); c.done(); }); });
};

/* hop along the multiples; with a goal it counts how many hops a division needs */
T.line = (h, o, c) => {
  const {t, goal} = o, n = goal ? goal / t : o.n, all = n + 1, per = all <= 6 ? all : Math.ceil(all / 2), lines = Math.ceil(all / per); let at = 0;
  const pos = i => { const row = Math.floor(i / per), k = i % per, x = (row % 2 ? per - 1 - k : k), fx = per === 1 ? .5 : .08 + x / (per - 1) * .84; return {x: 100 * (F.isAr() ? 1 - fx : fx), y: 100 * (row + .74) / lines - (k % 2 ? 7 : 0)}; };
  const ps = F.range(0, n).map(pos);
  h.innerHTML = `<div class="hops"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${ps.map(p => `${p.x},${p.y}`).join(' ')}" fill="none" stroke="#9ec9d3" stroke-width="3" stroke-dasharray="6 6" vector-effect="non-scaling-stroke"/></svg>${ps.map((p, i) => `<button class="stone ${i ? '' : 'on'}" data-i="${i}" style="left:${p.x}%;top:${p.y}%">${i ? '' : F.num(0)}</button>`).join('')}<span class="hopper" style="left:${ps[0].x}%;top:${ps[0].y}%">${A.fannouk({mood: 'joy'})}</span></div>`;
  const st = $$('.stone', h), me = $('.hopper', h); nudge(st[1]);
  if (goal) { c.eq([goal, '÷', t, '=', null]); st[n].classList.add('flag'); st[n].textContent = F.num(goal); }
  const jump = () => {
    if (at >= n || c.busy) return; c.busy = 1; const a = ps[at], b = ps[++at]; nudge(st[at], false); F.sfx('jump');
    const W = h.clientWidth / 100, H = h.clientHeight / 100;
    me.style.left = b.x + '%'; me.style.top = b.y + '%';
    const an = me.animate([{transform: `translate(${(a.x - b.x) * W}px,${(a.y - b.y) * H}px)`}, {transform: `translate(${(a.x - b.x) * W / 2}px,${(a.y - b.y) * H / 2 - 44}px)`, offset: .5}, {transform: 'none'}], {duration: F.calm ? 1 : 340, easing: 'ease-in-out'});
    an.onfinish = () => { c.busy = 0; F.sfx('land'); st[at].classList.add('on'); st[at].textContent = F.num(at * t); c.count(goal ? at : at * t); if (!goal) c.eq([at, '×', t, '=', at * t]); if (at === n) { if (goal) c.eq([goal, '÷', t, '=', n]); c.done(); } else nudge(st[at + 1]); };
  };
  h.onclick = jump; c.button('{اقفز|اقفزي}', jump);
};

/* rows double: 1, 2, 4, 8 */
T.double = (h, o, c) => {
  const {n, times} = o, max = 2 ** times; let r = 1;
  h.innerHTML = `${grid(max, n, i => i ? 'off' : '', {pad: .3})}<div class="trail" dir="${F.dir()}"><b>${F.num(n)}</b></div>`; c.eq([n]);
  c.button('{ضاعف|ضاعفي}', () => {
    if (r >= max || c.busy) return; c.busy = 1; const rw = $$('.rw', h); rw.forEach(x => x.classList.remove('b'));
    F.range(r, 2 * r - 1).forEach((i, j) => c.sc.after(j * 70, () => { rw[i].classList.remove('off'); rw[i].classList.add('b'); F.sfx('pop'); }));
    const was = r * n; r *= 2;
    c.sc.after(420, () => { $('.trail', h).append(el(`<i>+</i>`), el(`<span></span>`)); $('.trail', h).innerHTML = F.range(0, Math.log2(r)).map(i => `<b class="${2 ** i === r ? 'popin' : ''}">${F.num(2 ** i * n)}</b>`).join('<i class="arrow"></i>'); c.eq([was, '+', was, '=', 2 * was]); c.count(2 * was); c.busy = 0; if (r === max) c.sc.after(1200, () => { c.eq([max, '×', n, '=', max * n]); F.sfx('good'); c.done(); }); });
  });
};
/* halves: 24, 12, 6 */
T.halve = (h, o, c) => {
  const {n, times} = o, max = 2 ** times, k = n / max; let r = max;
  h.innerHTML = `${grid(max, k, () => '', {pad: .3})}<div class="trail" dir="${F.dir()}"><b>${F.num(n)}</b></div>`; c.eq([n, '÷', max, '=', null]);
  c.button('{خذ|خذي} النصف', () => {
    if (r <= 1 || c.busy) return; c.busy = 1; const rw = $$('.rw', h); F.range(r / 2, r - 1).forEach(i => rw[i].classList.add('x')); F.sfx('whoosh'); r /= 2;
    c.sc.after(320, () => { $('.trail', h).innerHTML = F.range(0, Math.log2(max / r)).map(i => `<b class="${n / 2 ** i === r * k ? 'popin' : ''}">${F.num(n / 2 ** i)}</b>`).join('<i class="arrow"></i>'); c.count(r * k); c.busy = 0; if (r === 1) c.sc.after(700, () => { c.eq([n, '÷', max, '=', k]); F.sfx('good'); c.done(); }); });
  });
};

/* fair shares: every tap gives one to each friend */
const PALS = ['fennec', 'turtle', 'camel', 'hedgehog', 'dolphin', 'hoopoe', 'oryx', 'flamingo', 'ibex', 'falcon'];
T.share = (h, o, c) => {
  const {c: all, d, it = 'pearl'} = o, q = Math.floor(all / d), left = all % d; let given = 0;
  const who = o.who === 'cloud' ? () => A.prop('cloud', '-114 -84 220 96') : o.who === 'camel' ? () => A.animal('camel') : o.who === 'planet' ? i => A.prop('planet', '-96 -60 192 120', ...[['#ff8f6b', '#d95f47', '#ffbd9e'], ['#7fd6df', '#3f9fb5', '#c3f1f5', '#ffe08e'], ['#ffd257', '#e0a02a', '#fff0b5'], ['#9ad97b', '#5fa84a', '#cdf2b7']][i % 4]) : i => A.animal(PALS[i % PALS.length]);
  h.innerHTML = `<div class="share"><button class="heap" aria-label="توزيع">${F.it(it).repeat(all)}</button><div class="mates d${d}" style="--d:${d};--qc:${Math.max(2, COLS[q] || 4)};--qr:${Math.max(2, Math.ceil(q / Math.max(2, COLS[q] || 4)))}">${F.range(0, d - 1).map(i => `<div class="mate"><span class="pic">${who(i)}</span><span class="dish"></span></div>`).join('')}</div></div>`;
  const heap = $('.heap', h), dishes = $$('.dish', h); nudge(heap); if (!o.quiet) c.eq([all, '÷', d, '=', null]);
  const deal = () => {
    if (c.busy || given >= q) return; c.busy = 1; nudge(heap, false); given++; let landed = 0;
    dishes.forEach((dish, i) => c.sc.after(i * 90, () => { const x = heap.lastElementChild; F.sfx('drop'); const ghost = el(F.it(it, 'ghost')); dish.append(ghost); F.flyTo(F.it(it), x, ghost, 380, () => { ghost.classList.remove('ghost'); if (++landed === d) { c.busy = 0; c.count(given); o.onRound?.(given); if (given === q) end(); } }); x.remove(); }));
  };
  const end = () => { heap.classList.add(left ? 'left' : 'empty'); if (left) heap.append(el(`<span class="rest">الباقي ${F.num(left)}</span>`)); if (!o.quiet) { left ? c.eqHtml(`${F.eq([all, '÷', d, '=', q])}<span class="remn">والباقي ${F.num(left)}</span>`) : c.eq([all, '÷', d, '=', q], ['المجموع', 'أصدقاء', 'لكل واحد']); F.sfx('good'); } c.done(); };
  heap.onclick = deal; c.button?.('{وزّع|وزّعي} واحدة للجميع', deal); return {deal};
};
/* how many bags of d? */
T.bundle = (h, o, c) => {
  const {c: all, d, it = 'date'} = o, q = Math.floor(all / d), left = all % d; let n = 0;
  h.innerHTML = `<div class="bundle"><button class="heap" aria-label="ملء كيس">${F.it(it).repeat(all)}</button><div class="bags"></div></div>`; c.eq([all, '÷', d, '=', null]);
  const heap = $('.heap', h), bags = $('.bags', h); nudge(heap);
  const pack = () => {
    if (c.busy || n >= q) return; c.busy = 1; n++; nudge(heap, false);
    const bag = el(`<div class="bag">${''}</div>`); bags.append(bag); F.sfx('drop');
    F.range(1, d).forEach((_, i) => { const x = heap.lastElementChild, g = el(F.it(it, 'ghost')); bag.append(g); F.flyTo(F.it(it), x, g, 360 + i * 30, () => { g.classList.remove('ghost'); if (i === d - 1) { bag.classList.add('full'); F.sfx('pop'); c.busy = 0; c.count(n); if (n === q) { if (left) heap.append(el(`<span class="rest">الباقي ${F.num(left)}</span>`)); heap.classList.add(left ? 'left' : 'empty'); left ? c.eqHtml(`${F.eq([all, '÷', d, '=', q])}<span class="remn">والباقي ${F.num(left)}</span>`) : c.eq([all, '÷', d, '=', q], ['المجموع', 'في كل كيس', 'أكياس']); F.sfx('good'); c.done(); } } }); x.remove(); });
  };
  heap.onclick = pack; c.button('{املأ|املئي} كيسًا', pack);
};

/* three numbers, four sentences */
F.tri = (a, b, c, hide = '', cls = '') => { const n = (x, y, v, k) => `<g class="tn ${hide === k ? 'hide' : ''}" data-n="${k}"><circle cx="${x}" cy="${y}" r="38" fill="#fff" stroke="${k === 'c' ? '#ff5c4d' : '#12a5b5'}" stroke-width="8"/><text x="${x}" y="${y + 13}" text-anchor="middle" font-size="38" font-weight="800" fill="#123047">${hide === k ? '؟' : F.num(v)}</text></g>`; const ar = F.isAr();
  return `<svg class="tri ${cls}" viewBox="0 0 320 260" aria-hidden="true"><path d="M160 34 L286 214 L34 214 Z" fill="#fff6e0" stroke="#e6a94f" stroke-width="12" stroke-linejoin="round"/><text x="160" y="136" text-anchor="middle" font-size="40" font-weight="800" fill="#e6a94f">÷</text><text x="160" y="226" text-anchor="middle" font-size="40" font-weight="800" fill="#e6a94f">×</text>${n(160, 44, c, 'c')}${n(ar ? 278 : 42, 208, a, 'a')}${n(ar ? 42 : 278, 208, b, 'b')}</svg>`; };
T.family = (h, o, c) => {
  const {a, b} = o, m = a * b, list = a === b ? [[a, '×', b, '=', m], [m, '÷', a, '=', b]] : [[a, '×', b, '=', m], [b, '×', a, '=', m], [m, '÷', a, '=', b], [m, '÷', b, '=', a]]; let n = 0;
  h.innerHTML = `<button class="fam" aria-label="معادلة جديدة">${F.tri(a, b, m)}<span class="facts">${list.map(e => `<span class="off">${F.eq(e, 'sm')}</span>`).join('')}</span></button>`; const b0 = $('.fam', h); nudge(b0);
  const next = () => { const x = $$('.facts>span', h)[n]; if (!x) return; nudge(b0, false); x.classList.remove('off'); x.classList.add('popin'); F.sfx(n % 2 ? 'coin' : 'pop'); if (++n === list.length) { F.sfx('good'); c.done(); } };
  b0.onclick = next; c.button('{اكشف|اكشفي} معادلة', next);
};

/* a clock counts in fives */
T.clock = (h, o, c) => {
  let n = 0; const at = (k, r) => [100 + Math.sin(k * Math.PI / 6) * r, 100 - Math.cos(k * Math.PI / 6) * r];
  h.innerHTML = `<div class="clockface"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="94" fill="#fff" stroke="#12a5b5" stroke-width="10"/>${F.range(1, 60).map(i => { const a = i * Math.PI / 30, r = i % 5 ? 83 : 80; return `<path d="M${100 + Math.sin(a) * r} ${100 - Math.cos(a) * r} L${100 + Math.sin(a) * 88} ${100 - Math.cos(a) * 88}" stroke="#9ec9d3" stroke-width="${i % 5 ? 1.5 : 3}"/>`; }).join('')}<path class="sweep" d="" fill="#ffc93c" opacity=".45"/><g class="hand"><path d="M100 104 L100 44" stroke="#ff5c4d" stroke-width="7" stroke-linecap="round"/></g><circle cx="100" cy="100" r="7" fill="#123047"/></svg>${F.range(1, 12).map(k => { const [x, y] = at(k, 66); return `<button data-k="${k}" style="left:${x / 2}%;top:${y / 2}%">${F.num(k)}</button>`; }).join('')}</div>`;
  $$('button', h).forEach(b => b.onclick = () => { const k = +b.dataset.k, [x, y] = at(k, 78); $('.hand', h).style.transform = `rotate(${k * 30}deg)`; $('.sweep', h).setAttribute('d', k === 12 ? 'M100 22 A78 78 0 1 1 99.9 22 Z' : `M100 100 L100 22 A78 78 0 ${k > 6 ? 1 : 0} 1 ${x} ${y} Z`); F.sfx('tick'); c.count(5 * k); c.eq([5, '×', k, '=', 5 * k]); b.classList.add('on'); if (++n === 3) c.done(); });
  nudge($('[data-k="3"]', h)); $('.clockface', h).addEventListener('click', () => nudge($('[data-k="3"]', h), false), {once: true});
};

/* the nine-finger trick: fold finger k; tens on one side, ones on the other */
T.fingers = (h, o, c) => {
  const len = [58, 84, 94, 86, 62], skin = ['#f3c39a', '#dd9f6f']; let used = new Set();
  const hand = (s) => `<g transform="translate(${s ? 178 : 0} 0)"><path d="M${s ? 14 : 22} 104 L${s ? 136 : 144} 104 C150 150 132 184 112 190 L48 190 C26 184 10 150 ${s ? 14 : 22} 104 Z" fill="${skin[0]}"/>${F.range(0, 4).map(i => { const L = len[s ? 4 - i : i] * (i === (s ? 0 : 4) ? .8 : 1), x = 18 + i * 25 + (s ? -2 : 4), k = i + 1 + (s ? 5 : 0); return `<g class="fg" data-k="${k}"><rect x="${x - 3}" y="0" width="28" height="112" fill="transparent"/><rect class="up" x="${x}" y="${112 - L}" width="22" height="${L + 10}" rx="11" fill="${skin[0]}"/><rect class="up" x="${x + 5}" y="${116 - L}" width="12" height="11" rx="5.500" fill="#ffe3cd"/><rect class="dn" x="${x}" y="98" width="22" height="30" rx="11" fill="${skin[1]}"/><text x="${x + 11}" y="156" text-anchor="middle" font-size="15" font-weight="800" fill="#8a5930">${F.num(k)}</text></g>`; }).join('')}</g>`;
  h.innerHTML = `<div class="hands"><svg viewBox="0 0 336 196">${hand(0)}${hand(1)}</svg><div class="tenone"><span><b data-t>${F.num(0)}</b>عشرات</span><span class="b"><b data-o>${F.num(0)}</b>آحاد</span></div></div>`;
  const fs = $$('.fg', h), hint = k => fs.forEach(f => f.classList.toggle('glow', +f.dataset.k === k)); hint(4);
  fs.forEach(f => f.addEventListener('click', () => { const k = +f.dataset.k; if (!used.size && k !== 4) return; fs.forEach(x => { const j = +x.dataset.k; x.classList.toggle('down', j === k); x.classList.toggle('ten', j < k); x.classList.toggle('one', j > k); }); hint(0); used.add(k); F.sfx('pop'); $('[data-t]', h).textContent = F.num(k - 1); $('[data-o]', h).textContent = F.num(10 - k); c.eq([9, '×', k, '=', 9 * k]); if (used.size === 3) c.done(); if (used.size === 1) c.say?.(o.mid); }));
};

/* a table that reveals its pattern line by line */
T.table = (h, o, c) => {
  let n = 0; const list = o.list, dig = v => { const s = F.num(v), k = s.length; return o.mark === 'digits' && k === 2 ? `<span class="tn1">${s[0]}</span><span class="tn2">${s[1]}</span>` : o.mark === 'ones' ? `${s.slice(0, -1)}<span class="tn2">${s.slice(-1)}</span>` : s; };
  h.innerHTML = `<button class="ptable n${list.length}" aria-label="كشف التالي">${list.map(([a, op, b, r]) => `<span class="off"><span class="eq" dir="${F.dir()}"><b class="${o.mark === 'ones' ? 'k2' : ''}">${o.mark === 'tens' ? dig2(a) : F.num(a)}</b><i>${op}</i><b class="${o.mark === 'ones' ? 'tn2' : ''}">${F.num(b)}</b><i>=</i><b class="${o.mark === 'tens' ? 'tn2' : ''}">${dig(r)}</b></span></span>`).join('')}</button>`;
  const b0 = $('.ptable', h); nudge(b0);
  const next = () => { const x = b0.children[n]; if (!x) return; nudge(b0, false); x.classList.remove('off'); F.sfx('pop'); c.count(list[n][3]); if (++n === list.length) { F.sfx('good'); c.done(); } };
  b0.onclick = next; c.button('{اكشف|اكشفي} التالي', next);
};
const dig2 = v => { const s = F.num(v); return `<span class="tn1">${s[0]}</span>${s.slice(1)}`; };

/* 14 × 3 cut into 10 × 3 and 4 × 3 */
T.area = (h, o, c) => {
  const {a, b} = o, t = a - a % 10, u = a % 10; let used = 0;
  h.innerHTML = `<div class="areabox">${grid(b, a, () => '', {padc: 1, cells: () => dots(t) + dots(u, 'u')})}<div class="arealab"><span style="flex:${t}" class="off">${F.q(`${t} × ${b} = ${t * b}`)}</span><span class="b off" style="flex:${u + 2}">${F.q(`${u} × ${b} = ${u * b}`)}</span></div></div>`; c.eq([a, '×', b, '=', null]);
  c.button('{قسّم|قسّمي} العدد', () => { if (used++) return; $('.areabox', h).classList.add('cut'); F.sfx('whoosh'); const [x, y] = $$('.arealab span.off', h); c.sc.after(500, () => { x.classList.remove('off'); F.sfx('pop'); }); c.sc.after(1100, () => { y.classList.remove('off'); F.sfx('pop'); }); c.sc.after(1700, () => { c.eq([t * b, '+', u * b, '=', a * b]); c.count(a * b); }); c.sc.after(3000, () => { c.eq([a, '×', b, '=', a * b]); F.sfx('good'); c.done(); }); });
};
/* 52 ÷ 4 with tens and ones: share the tens, break what is left, share the ones */
T.chunk = (h, o, c) => {
  const {c: all, d} = o, tens = Math.floor(all / 10), q = all / d, qt = Math.floor(tens / d), rest = tens - qt * d, ones = all - qt * d * 10; let step = 0;
  const ten = '<i class="ten"></i>', one = '<i class="one"></i>';
  h.innerHTML = `<div class="chunk"><div class="heap2">${ten.repeat(tens)}<span class="ones">${one.repeat(all % 10)}</span></div><div class="mates d${d}" style="--d:${d}">${F.range(1, d).map(() => `<div class="mate"><span class="dish2"></span></div>`).join('')}</div></div>`; c.eq([all, '÷', d, '=', null]);
  const heap = $('.heap2', h), ds = $$('.dish2', h), O = $('.ones', h);
  const acts = [['{وزّع|وزّعي} العشرات', () => { F.range(1, qt).forEach(() => ds.forEach(x => { $('.ten', heap).remove(); x.append(el(ten)); })); F.sfx('whoosh'); c.eq([qt * d * 10, '÷', d, '=', qt * 10]); c.count(qt * 10); }],
    ...(rest ? [['فكّ العشرة', () => { $$('.ten', heap).forEach(x => { x.remove(); O.insertAdjacentHTML('beforeend', one.repeat(10)); }); F.sfx('pop'); }]] : []),
    ['{وزّع|وزّعي} الآحاد', () => { $$('.one', heap).forEach(x => x.remove()); ds.forEach(x => x.insertAdjacentHTML('beforeend', `<span class="ones">${one.repeat(ones / d)}</span>`)); F.sfx('pop'); c.eq([ones, '÷', d, '=', ones / d]); c.sc.after(1400, () => { c.eq([all, '÷', d, '=', q]); c.count(q); F.sfx('good'); c.done(); }); }]];
  const go = () => { if (c.busy || step >= acts.length) return; acts[step++][1](); c.busy = 1; c.sc.after(650, () => { c.busy = 0; if (acts[step]) c.button(acts[step][0], go); }); };
  c.button(acts[0][0], go);
};
/* 60 ÷ 10: the zero drops off */
T.dropzero = (h, o, c) => {
  let n = 0; h.innerHTML = `<div class="zeros">${o.list.map(v => `<div class="zr"><span class="eq md" dir="${F.dir()}"><b class="num">${F.num(v / 10)}<button class="z" aria-label="حذف الصفر">${F.num(0)}</button></b><i>÷</i><b>${F.num(10)}</b><i>=</i><b class="slot"></b></span></div>`).join('')}</div>`;
  const zs = $$('.z', h); nudge(zs[0]);
  zs.forEach((z, i) => z.onclick = () => { if (z.classList.contains('gone')) return; z.classList.add('gone'); nudge(z, false); F.sfx('pop'); const s = z.closest('.zr').querySelector('.slot'); s.textContent = F.num(o.list[i] / 10); s.className = 'slot ok popin'; nudge(zs.find(x => !x.classList.contains('gone'))); if (++n === zs.length) { F.sfx('good'); c.done(); } });
};
/* most of the ×7 table is already known */
T.known = (h, o, c) => {
  const t = o.t, old = [1, 2, 3, 4, 5, 6, 8, 9, 10]; let used = 0;
  h.innerHTML = `<div class="knowng">${F.range(1, 10).map(k => `<span class="kn" data-k="${k}">${F.eq([t, '×', k, '=', old.includes(k) ? t * k : null], 'sm', '؟')}</span>`).join('')}</div>`;
  c.button('{أضئ|أضيئي} ما نعرفه', () => { if (used++) return; old.forEach((k, i) => c.sc.after(i * 260, () => { $(`[data-k="${k}"]`, h).classList.add('lit'); F.sfx('coin'); })); c.sc.after(old.length * 260 + 300, () => { $(`[data-k="7"]`, h).classList.add('new'); F.sfx('star'); c.eq([7, '×', 7, '=', null]); c.done(); }); });
};
/* calendar weeks; with a goal, how many weeks make so many days */
T.weeks = (h, o, c) => {
  const n = o.goal ? o.goal / 7 : o.n, names = ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س']; let r = 0;
  h.innerHTML = `<div class="cal" style="--r:${n + 1}"><div class="cr hd">${names.map(x => `<b>${x}</b>`).join('')}</div>${F.range(0, n - 1).map(i => `<div class="cr off">${F.range(1, 7).map(d => `<span>${F.num(i * 7 + d)}</span>`).join('')}</div>`).join('')}</div>`;
  if (o.goal) c.eq([o.goal, '÷', 7, '=', null]);
  c.button('{أضف|أضيفي} أسبوعًا', () => { const w = $$('.cr.off', h)[0]; if (!w) return; w.classList.remove('off'); r++; F.sfx('pop'); c.count(o.goal ? r : r * 7); if (!o.goal) c.eq([r, '×', 7, '=', r * 7], r === n ? ['أسابيع', 'أيام', 'المجموع'] : null); if (r === n) { if (o.goal) c.eq([o.goal, '÷', 7, '=', n], ['يومًا', 'في الأسبوع', 'أسابيع']); F.sfx('good'); c.done(); } });
};
/* choose the picture that fits. opts: [{g: groups, k: each} …], first one is right */
T.pics = (h, o, c) => {
  const list = F.shuffle(o.opts.map((x, i) => ({...x, ok: !i})));
  h.innerHTML = `<div class="picq">${list.map(x => `<button class="pq">${x.set ? x.set.map(n => `<span class="nest open sm">${pile(n, o.it || 'pearl')}</span>`).join('') : `<span class="nest open sm">${pile(x.k, o.it || 'pearl')}</span>`.repeat(x.g)}</button>`).join('')}</div>`;
  if (o.eq) c.eq(o.eq);
  $$('.pq', h).forEach((b, i) => b.onclick = () => { if (h.dataset.over) return; if (list[i].ok) { h.dataset.over = 1; b.classList.add('ok'); F.sfx('good'); c.done(); } else { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); F.sfx('bad'); c.miss?.(); } });
};
F.handPic = () => `<svg viewBox="0 0 120 130" aria-hidden="true"><path d="M26 66 C22 100 36 124 62 124 C88 124 98 104 98 78 L98 64 L26 62 Z" fill="#f3c39a"/><path d="M80 62 C96 80 96 108 70 124 C92 122 99 102 99 78 L99 60 Z" fill="#dd9f6f"/>${[[24, 22, 50], [42, 8, 62], [60, 6, 64], [78, 18, 54]].map(([x, y, l]) => `<rect x="${x}" y="${y}" width="17" height="${l}" rx="8.500" fill="#f3c39a"/><rect x="${x + 4}" y="${y + 3}" width="9" height="8" rx="4" fill="#ffe3cd"/>`).join('')}<path d="M98 92 C112 84 116 70 114 58 C112 50 102 52 100 60 L92 78 Z" fill="#f3c39a"/></svg>`;
F.groupWord = GROUP;
})();
