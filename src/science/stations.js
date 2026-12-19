/* روبو يشرح العلوم — stations and stickers, as in روبو يشرح We Can! 3.
   Each lesson is cut into short parts (L.parts, made by src/science/content.py). A part is played in the player, then
   comes a gift with a sticker for the album (gold when every answer in it was right). No games between them: she had
   them taken out of the English one on 19 Dec 2026. */

/* ---------- a part's progress: sv.p[part] = {ok, qs, t} once its scenes are done, got: 1 once its sticker is won ---------- */
const partRec = (L, i) => { const sv = lsOf(L.id); return sv.p && sv.p[i]; };
const partGot = (L, i) => { const r = partRec(L, i); return !!(r && r.got); };
const partsGot = L => L.parts ? L.parts.filter((_, i) => partGot(L, i)).length : 0;
const nextPart = L => L.parts.findIndex((_, k) => !partGot(L, k));
// a lesson cut into fewer stations after a change: all of them won, so it is done
function migrate() {
  UNITS.forEach(u => u.lessons.forEach(L => {
    const sv = ST.ls[L.id];
    if (!L.parts || !sv || !sv.p) return;
    if (!sv.d && L.parts.length && L.parts.every((_, i) => partGot(L, i))) lessonDone(L);
  }));
  save();
}
const PART_ICON = { terms: '📖', facts: '💡', quiz: '🎯', think: '🤔', tab: '📋', seq: '🔄', exp: '🧪' };
// a part that starts with a heading shows the heading's picture on the map
function partIcon(L, p) {
  if (p.k === 'title') { const h = L.scenes.slice(p.a, p.b).find(s => s.k === 't'); if (h && h.p) return pic(h.p); }
  return PART_ICON[p.k] || '📘';
}
const stickerHTML = s => pic(s);
// what a sticker stands for: the term, fact or step its picture came from (shown, and said again when it is opened)
function stickerLine(L, p) {
  for (const s of L.scenes) {
    if (s.k === 'w' && s.p === p.s) return { h: `<b>${seg(s.e)}</b> · ${seg(s.a)}`, t: plain(s.e) + ': ' + plain(s.a), say: [R(s.e), 200, R(s.a)] };
    if (s.k === 'f' && s.p === p.s) return { h: seg(s.a), t: plain(s.a), say: [R(s.a)] };
    if ((s.k === 'seq' || s.k === 'exp') && s.rows) { const r = s.rows.find(x => x.p === p.s); if (r) return { h: seg(r.x), t: plain(r.x), say: [R(r.x)] }; }
  }
  return null;
}
function lessonDone(L) {
  const sv = lsOf(L.id), ps = L.parts.map((_, i) => sv.p[i] || {});
  const ok = ps.reduce((a, r) => a + (r.ok || 0), 0), qs = ps.reduce((a, r) => a + (r.qs || 0), 0);
  const stars = qs ? (ok / qs >= .85 ? 3 : ok / qs >= .6 ? 2 : 1) : 3;
  sv.s = Math.max(sv.s || 0, stars); sv.d = true; sv.t = Date.now(); sv.q = [ok, qs]; sv.at = 0;
  return { stars, ok, qs };
}

/* ---------- the lesson map: its parts on a winding path ---------- */
const DECO = { 0: '🔬🧪🔭🧲', 1: '🌱🌻🐞🍀', 2: '🐣🐸🦋🐢', 3: '🦅🐍🦊🌿', 4: '🌳♻️🌊💧', 5: '🌋⛰️🏜️💨', 6: '🦕🐚☀️🌾' };
const emojis = s => s.match(/(?:\p{Extended_Pictographic}\uFE0F?(?:\u200D\p{Extended_Pictographic}\uFE0F?)*)/gu) || [];
function lessonMap(L) {
  const u = L.u, sv = lsOf(L.id), parts = L.parts, n = parts.length, nx = nextPart(L), done = partsGot(L);
  const deco = emojis(DECO[u.n] || '⭐');
  const rows = parts.map((p, i) => {
    const r = partRec(L, i), got = partGot(L, i), waiting = r && !got;
    const st = got ? 'done' : i === nx ? 'next' : 'todo';
    return `<div class="mrow ${st}${i % 2 ? ' alt' : ''}">
      <div class="mnode">${i === nx ? `<div class="mhere">${ROBO()}</div>` : ''}<button class="mbtn" data-p="${i}" aria-label="المحطة ${i + 1}">${waiting ? '🎁' : partIcon(L, p)}</button><span class="mnum">${num(i + 1)}</span>
        ${got ? `<span class="mstk${r.gold ? ' gold' : ''}">${stickerHTML(p.s)}</span>` : ''}</div>
      <button class="mlab" data-p="${i}"><b>${seg(p.t)}</b>
        <small>${got ? '✔ تمّت' : waiting ? '🎁 ملصقك ينتظرك' : i === nx ? '▶ ابدأ من هنا' : ''}</small></button></div>`;
  }).join('');
  const allDone = done === n;
  app.innerHTML = topBar(esc(uname(u)), 'خريطة الدرس') + `
    <div class="lhead" style="background:${u.color}"><span class="li">${KIND_ICON[L.kind] || '📘'}</span><div><div class="lar">${seg(L.a)}</div>
      <div class="lmeta">${pages(L.page) ? '📖 ' + pages(L.page) + ' · ' : ''}🚩 ${num(done)} من ${num(n)} محطات</div></div></div>
    <div class="lmap" id="lmap"><svg id="mpath" aria-hidden="true"></svg>
      ${deco.map((d, i) => `<span class="deco" style="top:${8 + i * 23}%;${i % 2 ? 'left' : 'right'}:${2 + (i * 7) % 9}px">${d}</span>`).join('')}
      ${rows}
      <div class="mrow mend ${allDone ? 'done' : ''}"><div class="mnode"><button class="mbtn" id="mend" aria-label="نهاية الدرس">🏆</button></div>
        <div class="mlab"><b>نهاية الدرس</b><small>${allDone ? starRow(sv.s) : 'أنهِ كل المحطات لتجمع النجوم'}</small></div></div>
    </div>`;
  const path = () => {
    const box = document.getElementById('lmap'), svg = document.getElementById('mpath');
    if (!box || !svg) return;
    const b = box.getBoundingClientRect(), pts = [...box.querySelectorAll('.mbtn')].map(el => { const r = el.getBoundingClientRect(); return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2]; });
    svg.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`);
    let d = '', dd = '';
    pts.forEach((q, i) => { if (!i) return; const p0 = pts[i - 1], my = (p0[1] + q[1]) / 2, s2 = `M${p0[0]} ${p0[1]}C${p0[0]} ${my} ${q[0]} ${my} ${q[0]} ${q[1]}`; d += s2; if (i - 1 < n && partGot(L, i - 1) && (i >= n || partGot(L, i))) dd += s2; });
    svg.innerHTML = `<path d="${d}" class="pbase"/><path d="${dd}" class="pdone"/><path d="${d}" class="pdots"/>`;
  };
  requestAnimationFrame(path);
  window.onresize = () => { if (SC.name === 'map') path(); };
  const open = i => {
    sfx('tap');
    const r = partRec(L, i);
    if (r && !r.got) go('reward', { L, si: i, ok: r.ok || 0, qs: r.qs || 0, gold: !!r.pg });
    else go('player', { L, si: i });
  };
  app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => open(+b.dataset.p));
  document.getElementById('mend').onclick = () => { sfx('tap'); if (allDone) go('end', Object.assign({ L }, { stars: sv.s, ok: sv.q ? sv.q[0] : 0, qs: sv.q ? sv.q[1] : 0 })); else toast('🚩 أكمل المحطات أولًا'); };
  const here = app.querySelector('.mrow.next');
  if (here) setTimeout(() => { if (SC.name === 'map') here.scrollIntoView({ block: 'center', behavior: REDUCED ? 'auto' : 'smooth' }); }, 350);
  if (VO.idx) VO.pack(L.id);
}

/* Robo jumps at a right answer and shakes his head at a wrong one */
let GT = 0;   // the screen being shown: leaving it stops what it was about to do
function react(k) { document.querySelectorAll('.cast .robo').forEach(r => { r.classList.remove('yay', 'oops'); void r.getBoundingClientRect(); r.classList.add(k); setTimeout(() => r.classList.remove(k), 800); }); }

/* the gift and its sticker */
function reward(g) {
  const L = g.L, p = L.parts[g.si], sv = lsOf(L.id), n = L.parts.length;
  sv.p = sv.p || {};
  const r = sv.p[g.si] || (sv.p[g.si] = { ok: g.ok || 0, qs: g.qs || 0 });
  r.got = 1; r.t = Date.now(); if (g.gold) r.gold = 1; delete r.pg;
  const all = L.parts.every((_, i) => partGot(L, i)), res = all ? lessonDone(L) : null;
  tick(); save();
  const nx = nextPart(L), w = stickerLine(L, p), gold = !!r.gold;
  app.innerHTML = `<div class="stage full"><div class="card rewc">
    <h2>🎉 أنهيت المحطة ${num(g.si + 1)}!</h2><div class="rsub">${all ? 'وأنهيت كل محطات الدرس! 🏆' : `بقي ${num(n - partsGot(L))} من ${num(n)} محطات`}</div>
    <button class="gift" id="gift" aria-label="افتح الهدية">🎁</button>
    <div class="stkbig${gold ? ' gold' : ''}" id="stk" hidden><div class="s">${stickerHTML(p.s)}</div></div>
    <div class="rword" id="rword" hidden>${w ? w.h : ''}${gold ? '<div class="rgold">✨ ملصق ذهبي ✨</div>' : ''}</div>
    <div class="btns" id="rbtns" hidden>${all ? `<button class="big-btn" id="rend">🏆 نتيجة الدرس</button>` : nx >= 0 ? `<button class="big-btn" id="rnext">المحطة التالية ⬅</button>` : ''}
      <button class="small-btn" id="rmap">🗺️ خريطة الدرس</button></div></div></div>`;
  let opened = false;
  const open = () => {
    if (opened || SC.name !== 'reward') return; opened = true;
    const gift = document.getElementById('gift'); gift.classList.add('open'); sfx('pop');
    setTimeout(() => { if (SC.name !== 'reward') return; gift.hidden = true; document.getElementById('stk').hidden = false; document.getElementById('rword').hidden = false; document.getElementById('rbtns').hidden = false; FX.confetti(); sfx('win'); }, 380);
    if (w) VO.say([400, w.say]);
  };
  document.getElementById('gift').onclick = () => open();
  const gt = GT;
  setTimeout(() => { if (gt === GT) open(); }, 1800);
  const b = id => document.getElementById(id);
  if (b('rnext')) b('rnext').onclick = () => { sfx('tap'); go('player', { L, si: nx }, false); };
  if (b('rend')) b('rend').onclick = () => { sfx('tap'); go('end', Object.assign({ L }, res), false); };
  b('rmap').onclick = () => { sfx('tap'); back(); };
}

/* ---------- the album ---------- */
function album() {
  const all = UNITS.flatMap(u => u.lessons.filter(L => L.parts).flatMap(L => L.parts.map((p, i) => ({ u, L, p, i }))));
  const got = all.filter(x => partGot(x.L, x.i)), golds = got.filter(x => partRec(x.L, x.i).gold).length;
  app.innerHTML = topBar('🎖️ ملصقاتي', 'كل محطة تنهيها تعطيك ملصقًا') + `<div class="alb">
    <div class="acount"><b>${num(got.length)}</b> من ${num(all.length)} ملصقًا${golds ? ` · ✨ ${num(golds)} ذهبي` : ''}<div class="bar"><i style="width:${Math.round(100 * got.length / all.length)}%"></i></div></div>
    ${UNITS.map(u => { const xs = all.filter(x => x.u === u); return `<h3><span class="ab" style="background:${u.color}">${u.icon}</span>${esc(ufull(u))}<small>${num(xs.filter(x => partGot(x.L, x.i)).length)} / ${num(xs.length)}</small></h3>
      <div class="agrid">${xs.map(x => partGot(x.L, x.i) ? `<button class="astk${partRec(x.L, x.i).gold ? ' gold' : ''}" data-k="${all.indexOf(x)}">${stickerHTML(x.p.s)}</button>` : '<span class="astk off">?</span>').join('')}</div>`; }).join('')}
  </div>`;
  app.querySelectorAll('.astk[data-k]').forEach(b => b.onclick = () => {
    const x = all[+b.dataset.k], w = stickerLine(x.L, x.p);
    b.classList.remove('yay'); void b.offsetWidth; b.classList.add('yay'); burstAt(b);
    if (VO.idx) VO.pack(x.L.id);
    if (w) { toast(w.t); VO.say(w.say); } else sfx('pop');
  });
}
