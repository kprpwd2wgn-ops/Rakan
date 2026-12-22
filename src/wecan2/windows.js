/* روبو يشرح We Can! 3 — الجزء الثاني: the screens of its own. She asked (22 Dec 2026) that each lesson have a window of
   its own («كل درس له نافذه لوحده بحيث يختار الدرس ويفهمه ويعرف نطق كل كلمه فيه»): the home screen is a building with one
   window for every lesson, which lights up when the lesson is finished; a window opens on its lesson: Robo's stations,
   every word of the lesson with its sound, its spelling and its meaning, the lesson's whole text, its rules, sounds and
   poems, and a challenge. The player, the stations, the microphone and the review of mistakes are the first part's
   (src/wecan/app.js, stations.js, mic.js). The words of finished lessons come back after 1, 3, 7, 14 and 30 days. */

const LEX = BOOK.lex;
const LESSONS = UNITS.flatMap(u => u.lessons.filter(L => L.parts));
const KNOWN = ST.hw || (ST.hw = {});      // the words he has listened to: {word: times}
const BOX = ST.box || (ST.box = {});      // the words to keep in mind: {word: [how many right answers in a row, the day it is due]}
const dayNo = (t = Date.now()) => Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / 864e5);
const GAPS = [1, 3, 7, 14, 30];

/* ---------- the words of a lesson ---------- */
const lexKey = e => String(e).toLowerCase();
const meanOf = (L, k) => (L && L.wa && L.wa[k]) || (LEX[k] && LEX[k].a) || '';
// 7:30 -> ٧:٣٠ ; 5th -> ٥
const arNum = t => num(String(t).replace(/(st|nd|rd|th)$/, ''));
function lessonWords(L) {
  if (L.words) return L.words;
  const cards = [], one = new Set();
  L.scenes.forEach(s => { if (s.k === 'w' && !one.has(lexKey(s.e))) { one.add(lexKey(s.e)); cards.push({ e: s.e, a: s.a, p: s.p, x: s.x, g: 0 }); } });
  const rest = [], names = [];
  (L.ws || []).forEach(k => {
    const w = LEX[k]; if (!w || one.has(k)) return;
    const it = { e: w.e, a: w.d ? '' : meanOf(L, k), p: w.p || '', g: w.n || w.d ? 2 : 1, d: w.d ? arNum(w.e) : '' };
    (it.g === 2 ? names : rest).push(it);
  });
  return L.words = [...cards, ...rest, ...names];
}
const heard = w => KNOWN[lexKey(w.e)] || 0;
const heardIn = L => lessonWords(L).filter(heard).length;
const wsay = w => [E(w.e), 250, w.a ? R(w.a) : []];
function markHeard(w) { const k = lexKey(w.e); KNOWN[k] = (KNOWN[k] || 0) + 1; save(); }
// a word or a phrase with its letter teams in colour, and a dot between the chunks of a long word
const paint = (t, chunks) => t.split(/(\s+)/).map(x => /^[A-Za-z']+$/.test(x) ? PH.wordHTML(x, { colors: true, chunks }) : esc(x)).join('');

/* ---------- the first screen ---------- */
function splash2() {
  app.innerHTML = `<div class="splash sp2"><div class="spb">${tinyHouse()}</div>
    <div class="duo">${ROBO()}${OLLIE()}</div>
    <h1>روبو يشرح<span class="en">We Can! 3</span></h1><div class="sp2t">الجزء الثاني</div>
    <p>لكل درس نافذة. افتحها، افهم الدرس، واسمع كل كلمة فيه، ثم أضئ النافذة!</p>
    <button class="big-btn" id="start">ابدأ ▶</button>
    <div class="nomusic">🔊 أصوات حقيقية بلا موسيقى</div></div>`;
  document.getElementById('start').onclick = () => { UNMUTE.go(); VO.start(); EAR.init(); FX.init(); sfx('pop'); go('home'); if (!ST.hello) { ST.hello = true; save(); } };
}
const tinyHouse = () => `<svg viewBox="0 0 220 96" aria-hidden="true"><path d="M20 40 110 6l90 34z" fill="#e8590c"/><rect x="32" y="40" width="156" height="54" fill="#fff" stroke="#e5dcff" stroke-width="2"/>${
  [0, 1, 2, 3, 4].map(i => `<rect class="tw t${i}" x="${42 + i * 28}" y="52" width="22" height="28" rx="5" fill="#2b2a5e"/>`).join('')}</svg>`;

/* ---------- the building ---------- */
const partsAll = () => LESSONS.reduce((a, L) => a + L.parts.length, 0);
const litCount = () => UNITS.reduce((a, u) => a + u.lessons.filter(L => lsOf(L.id).d).length, 0);
const winAll = () => UNITS.reduce((a, u) => a + u.lessons.length, 0);
function winState(L) {
  if (lsOf(L.id).d) return 'lit';
  return L.parts && (partsGot(L) || heardIn(L) > 2) ? 'half' : 'dark';
}
const wIcon = L => L.kind === 'quiz' ? '🏆' : L.icon || KIND_ICON[L.kind] || '📘';
function windowBtn(L) {
  const s = lsOf(L.id), st = winState(L), n = L.parts ? L.parts.length : 0;
  return `<button class="win ${st}" data-l="${L.id}" aria-label="${esc(L.en)}"><span class="pane"><i class="cur l"></i><i class="cur r"></i><span class="em">${pic(wIcon(L))}</span>${st === 'half' && n ? `<span class="wbar"><i style="width:${Math.round(100 * partsGot(L) / n)}%"></i></span>` : ''}</span>
    <span class="wt en">${esc(L.en)}</span><span class="wa">${seg(L.a)}</span><span class="wp">${L.page ? 'ص ' + num(L.page) : 'أسئلة الوحدة كلها'}</span>${st === 'lit' ? starRow(s.s) : ''}</button>`;
}
function building(toUnit) {
  const lit = litCount(), all = winAll(), next = LESSONS.find(L => !lsOf(L.id).d);
  const due = dueMiss().length, miss = Object.keys(ST.miss).length, keep = dueWords().length, kept = Object.keys(BOX).length;
  const was = ST.lit || (ST.lit = {});
  app.innerHTML = `<div class="hero h2">${ROBO()}<div><h1>روبو يشرح <span class="en" style="white-space:nowrap">We Can! 3</span></h1><p>الجزء الثاني · أضأت ${num(lit)} من ${num(all)} نافذة</p><div class="bar"><i style="width:${Math.round(100 * lit / all)}%"></i></div></div><span class="starcount" style="margin-inline-start:auto;color:var(--ink)">⭐ ${num(totalStars())}</span></div>
    ${next ? `<button class="nextcard" id="cont" style="--c:${next.u.color}"><span class="ue">${pic(wIcon(next))}</span><span class="ut"><b>${partsGot(next) ? 'أكمل درسك' : 'درسك التالي'}</b><small class="en">Unit ${next.u.n} · ${esc(next.en)}</small></span><span class="us">▶</span></button>` : ''}
    ${kept ? `<button class="revcard keep${keep ? '' : ' wait'}" id="keep"><span class="ue">🧠</span><span class="ut"><b>ثبّت كلماتك</b><small>${keep ? 'جاهزة الآن: ' + wCount(Math.min(10, keep)) + (keep > 10 ? ' من ' + num(keep) : '') : 'لا كلمات تنتظرك اليوم'}</small></span><span class="us">${keep ? '▶' : '✔'}</span></button>` : ''}
    ${miss ? `<button class="revcard${due ? '' : ' wait'}" id="rev"><span class="ue">🔁</span><span class="ut"><b>مراجعة أخطائي</b><small>${due ? 'جاهزة الآن: ' + qCount(due) : 'تعود غدًا: ' + qCount(miss)}</small></span><span class="us">${due ? '▶' : '⏳'}</span></button>` : ''}
    <div class="tower"><div class="sky">${'<i></i>'.repeat(14)}<span class="moon">🌙</span></div><div class="roof"><span>We Can! 3</span></div>
      ${UNITS.map(u => `<section class="floor" id="fl${u.n}" style="--c:${u.color}"><header><span class="fi">${u.icon}</span><span class="fn"><b class="en">Unit ${u.n} · ${esc(u.en)}</b><small>${seg(u.a)}</small></span><span class="fc">💡 ${num(u.lessons.filter(L => lsOf(L.id).d).length)} من ${num(u.lessons.length)}</span></header>
        <div class="wins">${u.lessons.map(windowBtn).join('')}</div></section>`).join('')}
      <div class="ground"><span class="tr">🌳</span><span class="door">🚪</span>${ROBO()}<span class="tr">🌳</span></div></div>
    <div class="sec-title">📚 مكتبتي</div>
    <div class="lib">
      <button data-go="album"><span>🎖️</span>ملصقاتي<small>${num(stickerCount())} من ${num(partsAll())}</small></button>
      <button data-go="words"><span>🖼️</span>قاموسي المصوّر<small>كلمات الكتاب بالصور</small></button>
      <button data-go="chants"><span>📜</span>قصائد الكتاب<small>تُقرأ بلا موسيقى</small></button>
      <button data-go="rules"><span>🧠</span>القواعد<small>كل قاعدة بجدول</small></button>
      <button data-go="sounds"><span>🔤</span>الأصوات<small>كيف تُنطق الحروف</small></button>
      <button data-go="abc"><span>🔎</span>ابحث عن كلمة<small>${num(Object.keys(LEX).length)} كلمة</small></button>
    </div>
    <div class="settings">
      <button class="chip ${ST.set.sfx ? 'on' : ''}" data-set="sfx">🔊 المؤثرات</button>
      <button class="chip ${ST.set.auto ? 'on' : ''}" data-set="auto">▶ تشغيل تلقائي</button>
      <button class="chip ${ST.set.slow ? 'on' : ''}" data-set="slow">🐢 إنجليزي بطيء</button>
    </div>
    <button class="repbtn" data-go="report"><span>👪</span><span>تقرير للوالدين<small>أين وصل، ووقت التعلّم، والكلمات التي تحتاج تركيزًا</small></span></button>
    <a class="repbtn part1" href="${PART1}"><span>📘</span><span>الجزء الأول<small>روبو يشرح We Can! 3، الفصل الأول</small></span></a>`;
  const on = (id, f) => { const b = document.getElementById(id); if (b) b.onclick = () => { sfx('tap'); f(); }; };
  on('cont', () => go('window', next));
  on('rev', () => dueMiss().length ? startReview() : toast('⏳ أسئلة المراجعة تعود إليك غدًا'));
  on('keep', () => dueWords().length ? startKeep() : toast('✔ ثبّتَّ كلماتك اليوم، تعود إليك في وقتها'));
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { sfx('tap'); const L = LESSON[b.dataset.l]; go(L.parts ? 'window' : 'player', L); });
  app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { sfx('tap'); go(b.dataset.go); });
  app.querySelectorAll('[data-set]').forEach(b => b.onclick = () => { const k = b.dataset.set; ST.set[k] = !ST.set[k]; save(); b.classList.toggle('on', ST.set[k]); sfx('tap'); });
  // a window finished since he last looked lights up in front of him
  const fresh = UNITS.flatMap(u => u.lessons).filter(L => lsOf(L.id).d && !was[L.id]);
  if (fresh.length) {
    fresh.forEach(L => { was[L.id] = 1; }); save();
    const b = app.querySelector(`[data-l="${fresh[fresh.length - 1].id}"]`);
    if (b) { b.classList.add('newlit'); setTimeout(() => { if (SC.name !== 'home' && SC.name !== 'unit') return; b.scrollIntoView({ block: 'center', behavior: REDUCED ? 'auto' : 'smooth' }); setTimeout(() => { b.classList.remove('newlit'); burstAt(b); sfx('win'); }, 700); }, 250); }
  } else if (toUnit && toUnit.n) { const f = document.getElementById('fl' + toUnit.n); if (f) f.scrollIntoView({ block: 'start' }); }
}

/* ---------- a lesson's window ---------- */
function lessonWindow(L) {
  const u = L.u, s = lsOf(L.id), ws = lessonWords(L), n = L.parts.length, got = partsGot(L), nx = nextPart(L);
  const k = t => L.scenes.filter(x => x.k === t).length, chants = CHANTS.filter(c => c.lesson === L.id);
  const rules = k('tab'), snds = k('snd'), hw = heardIn(L);
  const tile = (id, ic, t, sub, cls = '') => `<button class="wtile ${cls}" id="${id}"><span>${ic}</span><b>${t}</b><small>${sub}</small></button>`;
  app.innerHTML = topBar('<span class="en">Unit ' + u.n + '</span>', seg(u.a)) + `
    <div class="bigwin ${winState(L)}" style="--c:${u.color}"><div class="glass"><span class="em">${pic(wIcon(L))}</span><div class="en t">${esc(L.en)}</div><div class="a">${seg(L.a)}</div>
      <div class="pg">${L.page ? '📖 ص ' + num(L.page) : ''}${L.wb ? ' · 📒 ص ' + num(L.wb) : ''}</div></div><i class="shut l"></i><i class="shut r"></i><div class="sill"></div></div>
    <button class="big-btn go1" id="w-go">${s.d ? '🗺️ محطات الدرس' : got ? '▶ أكمل من المحطة ' + num(nx + 1) : '▶ ابدأ مع روبو'}</button>
    <div class="wprog">${s.d ? '💡 نافذتك مضيئة! ' + starRow(s.s) : `🚩 ${num(got)} من ${num(n)} محطات`}<div class="bar"><i style="width:${Math.round(100 * got / n)}%"></i></div></div>
    <div class="wtiles">
      ${tile('w-words', '🔊', 'كل كلمات الدرس', `سمعت ${num(hw)} من ${num(ws.length)}`, 'hot')}
      ${tile('w-text', '📖', 'اقرأ الدرس كله', 'كل جملة، واضغط أي كلمة')}
      ${rules ? tile('w-rules', '🧠', 'القواعد', rules === 1 ? 'جدول واحد' : num(rules) + ' جداول') : ''}
      ${snds ? tile('w-snds', '🔤', 'أصوات الحروف', num(snds) + (snds > 10 ? ' صوتًا' : ' أصوات')) : ''}
      ${chants.length ? tile('w-chants', '📜', chants.length === 1 ? 'القصيدة' : 'القصائد', esc(chants.map(c => c.e).join(' · '))) : ''}
      ${tile('w-map', '🗺️', 'خريطة المحطات', `${num(n)} محطات وهدايا`)}
      ${tile('w-quiz', '🎯', 'تحدي الدرس', s.c ? 'أفضل نتيجة: ' + num(s.c[0]) + ' من ' + num(s.c[1]) : '١٠ أسئلة سريعة')}
    </div>`;
  const on = (id, f) => { const b = document.getElementById(id); if (b) b.onclick = () => { sfx('tap'); f(); }; };
  on('w-go', () => s.d ? go('map', L) : openStation(L, nx));
  on('w-words', () => go('lwords', L));
  on('w-text', () => go('ltext', L));
  on('w-map', () => go('map', L));
  on('w-rules', () => go('player', sub(L, 'القواعد', L.scenes.filter((x, i) => x.k === 'tab' || (x.k === 'say' && nearTab(L, i))))));
  on('w-snds', () => go('player', sub(L, 'أصوات الحروف', L.scenes.filter(x => x.k === 'snd'))));
  on('w-chants', () => chants.length === 1 ? go('reader', chants[0]) : go('chants', { L }));
  on('w-quiz', () => go('player', Object.assign(sub(L, 'تحدي الدرس', lessonChallenge(L)), { ch: 1 })));
  const w = app.querySelector('.bigwin'); requestAnimationFrame(() => requestAnimationFrame(() => w.classList.add('open')));
  if (VO.idx) VO.pack(L.id);
}
function openStation(L, i) {
  const r = partRec(L, i);
  if (r && !r.got) go('reward', { L, si: i, ok: r.ok || 0, qs: r.qs || 0, gold: !!r.pg });
  else go('player', { L, si: i });
}
// Robo's explanation that leads into a table (or follows it) belongs to the rules
const nearTab = (L, i) => [1, 2, -1].some(d => { const x = L.scenes[i + d]; return x && x.k === 'tab'; });
// a few of a lesson's scenes, or its challenge, played on their own: no stars, back to the window
const sub = (L, t, scenes) => ({ id: L.id, kind: 'sub', en: L.en, a: t, page: '', u: L.u, L, scenes });

/* ---------- every word of a lesson ---------- */
let AUTO = 0;
function wordTile(w, i) {
  return `<button class="wd${heard(w) ? ' hd' : ''}" data-i="${i}">${w.g === 0 || w.p ? `<span class="wp">${pic(w.p)}</span>` : ''}<span class="we${w.e.length > 13 ? ' sm' : ''}">${paint(w.e)}</span><span class="wa">${w.d ? w.d : seg(w.a)}</span></button>`;
}
function lessonWordsPage(L) {
  const ws = lessonWords(L), G = [['🖼️ كلمات الدرس', 0], ['🔤 بقية كلماته', 1], ['👤 أسماء وأماكن وأرقام', 2]];
  let hide = false;
  app.innerHTML = topBar('كل كلمات الدرس', `<span class="en">${esc(L.en)}</span>`) + `
    <div class="wtop"><div class="wcount" id="wc"></div><div class="toolbar"><button class="go-btn" id="wall">▶ اسمعها كلها</button><button class="small-btn" id="whide">🙈 أخفِ المعنى</button></div>
      <p class="hint2">اضغط أي كلمة لتسمعها وترى حروفها ومعناها.</p></div>
    ${G.map(([t, g]) => { const xs = ws.map((w, i) => [w, i]).filter(([w]) => w.g === g); return xs.length ? `<h3 class="wh">${t}<small>${num(xs.length)}</small></h3><div class="wds">${xs.map(([w, i]) => wordTile(w, i)).join('')}</div>` : ''; }).join('')}`;
  const count = () => { const c = document.getElementById('wc'); if (c) c.innerHTML = `سمعت <b>${num(heardIn(L))}</b> من ${num(ws.length)} كلمة<div class="bar"><i style="width:${Math.round(100 * heardIn(L) / ws.length)}%"></i></div>`; };
  const tiles = [...app.querySelectorAll('.wd')].sort((a, b) => a.dataset.i - b.dataset.i);
  const light = i => { tiles.forEach(x => x.classList.remove('on')); if (tiles[i]) tiles[i].classList.add('on'); };
  count();
  const wall = document.getElementById('wall');
  const stopAll = () => { AUTO++; wall.textContent = '▶ اسمعها كلها'; wall.classList.remove('stop'); };
  tiles.forEach((b, i) => b.onclick = () => { sfx('tap'); stopAll(); light(i); wordSheet(ws, i, L, k => { light(k); tiles[k].classList.add('hd'); count(); }); });
  document.getElementById('whide').onclick = e => { hide = !hide; app.classList.toggle('nomean', hide); e.currentTarget.textContent = hide ? '👁️ أظهر المعنى' : '🙈 أخفِ المعنى'; sfx('tap'); };
  // all of them one after the other, from the first one he has not heard yet
  wall.onclick = async () => {
    sfx('tap');
    if (wall.classList.contains('stop')) { VO.stop(); stopAll(); return; }
    const my = ++AUTO; wall.classList.add('stop'); wall.textContent = '⏸ توقّف';
    let i = ws.findIndex(w => !heard(w)); if (i < 0) i = 0;
    for (; i < ws.length; i++) {
      if (my !== AUTO || SC.name !== 'lwords') return;
      light(i); tiles[i].scrollIntoView({ block: 'center', behavior: REDUCED ? 'auto' : 'smooth' });
      if (!(await VO.say([...wsay(ws[i]), 450]))) { if (my === AUTO && SC.name === 'lwords') stopAll(); return; }
      markHeard(ws[i]); tiles[i].classList.add('hd'); count(); tick();
    }
    if (my === AUTO && SC.name === 'lwords') { stopAll(); light(-1); FX.confetti(); sfx('win'); toast('🎉 سمعت كل كلمات الدرس!'); }
  };
}

/* ---------- one word: its picture, letter teams, sound (fast, slow, letter by letter), meaning, an example, and the microphone ---------- */
const EX = {};
// a sentence of the lesson (else of the book) that holds the word
function exampleOf(e, L) {
  const key = (L ? L.id : '') + '|' + e.toLowerCase();
  if (key in EX) return EX[key];
  const re = new RegExp('(^|[^A-Za-z\'])' + e.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^A-Za-z\'])', 'i');
  const from = X => { const out = [];
    X.scenes.forEach(s => {
      if ((s.k === 's' || s.k === 'adv' || s.k === 'act') && re.test(s.e)) out.push([s.e, s.a]);
      if (s.k === 'chl') { const l = CHANTS[s.c].lines[s.i]; if (re.test(l[0])) out.push(l); }
      if (s.k === 'tab') s.rows.forEach(r => { if (re.test(r[0]) && r[0].split(/\s+/).length > 2) out.push(r); });
    });
    return out.filter(x => x[0].toLowerCase() !== e.toLowerCase()).sort((a, b) => Math.abs(a[0].split(/\s+/).length - 6) - Math.abs(b[0].split(/\s+/).length - 6))[0]; };
  let x = L ? from(L) : null;
  if (!x) for (const X of LESSONS) { if (X === L) continue; x = from(X); if (x) break; }
  return EX[key] = x || null;
}
// what the letters of a word do, in a few Arabic words shown on the card (made from PH.analyze, the reading program's rules)
const ALSO = (t, a) => ({ t, a });
const PH_AR = [
  [/^Short form: (.+) = (.+)\.$/, m => ALSO(m[1], `اختصار <b class="en">${m[2]}</b>`)], [/^Heart word/, () => ALSO('❤️', 'كلمة لا تتبع القواعد، نحفظ شكلها')],
  [/^tion says chun/, () => ALSO('tion', 'هنا نسمعها «تشُن»')], [/^tion at/, () => ALSO('tion', 'نسمعها «شُن»')], [/^sion/, () => ALSO('sion', 'نسمعها «شُن» أو «جُن»')], [/^ture/, () => ALSO('ture', 'نسمعها «تشَر»')],
  [/^ous/, () => ALSO('ous', 'نسمعها «أَس»')], [/^A consonant \+ le/, () => ALSO('le', 'نسمع لامًا خفيفة في آخرها')], [/^-ed here sounds like (\w+)/, m => ALSO('ed', 'نسمعها <b class="en">' + ({ t: '/t/', d: '/d/', id: '/id/' }[m[1]] || m[1]) + '</b>')],
  [/^In kn/, () => ALSO('kn', 'حرف <b class="en">k</b> ساكت')], [/^In wr/, () => ALSO('wr', 'حرف <b class="en">w</b> ساكت')], [/^In gn/, () => ALSO('gn', 'حرف <b class="en">g</b> ساكت')], [/^After m/, () => ALSO('mb', 'حرف <b class="en">b</b> ساكت')],
  [/^The t is quiet/, () => ALSO('t', 'حرف <b class="en">t</b> هنا ساكت')], [/^In alk/, () => ALSO('alk', 'حرف <b class="en">l</b> ساكت')], [/^The l is quiet/, () => ALSO('l', 'حرف <b class="en">l</b> هنا ساكت')],
  [/^eigh/, () => ALSO('eigh', 'مثل اسم الحرف <b class="en">A</b>')], [/^augh/, () => ALSO('augh', 'نسمعها <b class="en">aw</b>، و<b class="en">gh</b> ساكتان')], [/^ough/, () => ALSO('ough', 'لها أصوات كثيرة، نحفظها كلمة كلمة')], [/^igh/, () => ALSO('igh', 'مثل اسم الحرف <b class="en">I</b>، و<b class="en">gh</b> ساكتان')],
  [/^tch/, () => ALSO('tch', 'ثلاثة حروف، وصوت واحد: <b class="en">ch</b>')], [/^dge/, () => ALSO('dge', 'مثل <b class="en">j</b>')], [/^sh says/, () => ALSO('sh', 'مثل الشين')], [/^ch says k/, () => ALSO('ch', 'مثل الكاف في هذه الكلمة')], [/^ch says sh/, () => ALSO('ch', 'مثل الشين في هذه الكلمة')], [/^ch says ch/, () => ALSO('ch', 'صوت «تش»')],
  [/^th:/, () => ALSO('th', 'مثل الثاء أو الذال، واللسان بين الأسنان')], [/^wh/, () => ALSO('wh', 'مثل الواو')], [/^ph/, () => ALSO('ph', 'مثل الفاء')], [/^ck/, () => ALSO('ck', 'صوت واحد مثل الكاف')], [/^ng/, () => ALSO('ng', 'صوت يخرج من الأنف')], [/^nk/, () => ALSO('nk', 'نون من الأنف ثم كاف')], [/^qu/, () => ALSO('qu', 'كاف ثم واو')],
  [/^Before nd or ld, i/, () => ALSO('i', 'تقول اسمها <b class="en">I</b>')], [/^Before ld, o/, () => ALSO('o', 'تقول اسمها <b class="en">O</b>')], [/^In most/, () => ALSO('o', 'تقول اسمها <b class="en">O</b>')],
  [/^air/, () => ALSO('air', 'صوت واحد، مثل <b class="en">chair</b>')], [/^ear/, () => ALSO('ear', 'مثل <b class="en">hear</b> أو <b class="en">bear</b> أو <b class="en">learn</b>')], [/^eer/, () => ALSO('eer', 'مثل <b class="en">deer</b>')], [/^are/, () => ALSO('are', 'مثل <b class="en">share</b>')], [/^ore/, () => ALSO('ore', 'مثل <b class="en">more</b>')],
  [/^ai/, () => ALSO('ai', 'مثل اسم الحرف <b class="en">A</b>')], [/^ay/, () => ALSO('ay', 'مثل اسم الحرف <b class="en">A</b>')], [/^ee/, () => ALSO('ee', 'مثل اسم الحرف <b class="en">E</b>')], [/^ea/, () => ALSO('ea', 'مثل <b class="en">eat</b>، وأحيانًا مثل <b class="en">bread</b>')], [/^oa/, () => ALSO('oa', 'مثل اسم الحرف <b class="en">O</b>')], [/^oe/, () => ALSO('oe', 'مثل اسم الحرف <b class="en">O</b>')],
  [/^oi/, () => ALSO('oi', 'مثل <b class="en">boy</b>')], [/^oy/, () => ALSO('oy', 'مثل <b class="en">boy</b>')], [/^oo/, () => ALSO('oo', 'مثل <b class="en">moon</b> أو <b class="en">book</b>')], [/^ou/, () => ALSO('ou', 'مثل <b class="en">house</b> في كثير من الكلمات')], [/^ow/, () => ALSO('ow', 'مثل <b class="en">cow</b> أو <b class="en">snow</b>')], [/^au/, () => ALSO('au', 'مثل <b class="en">saw</b>')], [/^aw/, () => ALSO('aw', 'مثل <b class="en">saw</b>')],
  [/^ew/, () => ALSO('ew', 'مثل <b class="en">new</b>')], [/^ue/, () => ALSO('ue', 'مثل <b class="en">blue</b>')], [/^ui/, () => ALSO('ui', 'مثل <b class="en">fruit</b>')], [/^ie at the end of/, () => ALSO('ie', 'مثل اسم الحرف <b class="en">E</b>')], [/^ie at/, () => ALSO('ie', 'مثل اسم الحرف <b class="en">I</b>')], [/^ey/, () => ALSO('ey', 'مثل اسم الحرف <b class="en">E</b>')], [/^al says/, () => ALSO('al', 'مثل <b class="en">ball</b>')],
  [/^After w, ar/, () => ALSO('war', 'مثل <b class="en">warm</b>')], [/^After w, or/, () => ALSO('wor', 'مثل <b class="en">work</b>')], [/^Bossy r: ar/, () => ALSO('ar', 'مثل <b class="en">car</b>')], [/^Bossy r: or/, () => ALSO('or', 'مثل <b class="en">fork</b>')], [/^Bossy r: er/, () => ALSO('er · ir · ur', 'الثلاثة صوت واحد، مثل <b class="en">bird</b>')],
  [/^Magic e: .* make[s]? (\w)/, m => ALSO('e', `ساكتة في الآخر، وتجعل الحرف يقول اسمه <b class="en">${m[1]}</b>`)], [/^c says s/, () => ALSO('c', 'قبل <b class="en">e, i, y</b> مثل السين')], [/^g says j/, () => ALSO('g', 'هنا مثل <b class="en">j</b>')], [/^y at the end of a longer/, () => ALSO('y', 'في الآخر مثل اسم الحرف <b class="en">E</b>')], [/^y at the end of a short/, () => ALSO('y', 'في الآخر مثل اسم الحرف <b class="en">I</b>')],
];
function lettersOf(e) {
  const out = [];
  e.split(/\s+/).forEach(w => { const bare = w.replace(/[^A-Za-z']/g, ''); if (!bare) return;
    PH.analyze(bare).notes.forEach(n => { for (const [re, f] of PH_AR) { const m = n.t.match(re); if (m) { const x = f(m); if (!out.some(o => o.t === x.t && o.a === x.a)) out.push(x); break; } } }); });
  return out.slice(0, 4);
}
let SHEET = null;
function closeSheet() { const el = document.getElementById('sheet'); if (el) el.remove(); document.body.classList.remove('sheeton'); if (SHEET) { SHEET = null; VO.stop(); EAR.stop(); } }
function wordSheet(list, i, L, onSeen) {
  closeSheet(); AUTO++;
  const box = document.createElement('div'); box.id = 'sheet';
  document.body.appendChild(box); document.body.classList.add('sheeton');
  const my = SHEET = {};
  const draw = say => {
    const w = list[i], ex = exampleOf(w.e, L), notes = lettersOf(w.e), spell = w.e.replace(/[^A-Za-z]/g, ''), can = !w.d;
    box.innerHTML = `<div class="shb" id="shb"></div><div class="shc" role="dialog" aria-label="${esc(w.e)}">
      <div class="shtop"><button class="icon-btn" id="sx" aria-label="إغلاق">✖️</button><span class="shn">${num(i + 1)} من ${num(list.length)}</span></div>
      ${w.p ? `<div class="pic" id="sp">${pic(w.p)}</div>` : ''}
      <div class="shw${w.e.length > 14 ? ' xl' : w.e.length > 9 ? ' long' : ''}" id="sw">${paint(w.e, true)}</div>
      <div class="mean">${w.d ? w.d : seg(w.a)}</div>
      <div class="shb4"><button id="s1"><span>🔊</span>اسمع</button><button id="s2"><span>🐢</span>ببطء</button>${can ? `<button id="s3"><span>🔤</span>حروفها</button>` : ''}<button id="s4"><span>🎤</span>قلها أنت</button></div>
      <div class="shsp" id="ssp" hidden>${spell.split('').map(c => `<b>${esc(c)}</b>`).join('')}</div>
      <div class="heard" id="sh1" hidden></div>
      ${notes.length ? `<div class="shnotes">${notes.map(n => `<div><b class="en">${esc(n.t)}</b><span>${n.a}</span></div>`).join('')}</div>` : ''}
      ${w.x ? `<div class="tip">${seg(w.x)}</div>` : ''}
      ${ex ? `<button class="shex" id="sex"><span class="en" data-k>${kwords(ex[0])}</span><small>${seg(ex[1])}</small></button>` : ''}
      <div class="shnav"><button class="small-btn" id="sprev" ${i ? '' : 'disabled'}>➡ السابقة</button><button class="go-btn" id="snext">${i < list.length - 1 ? 'التالية ⬅' : '✔ انتهيت'}</button></div></div>`;
    const $ = id => box.querySelector('#' + id);
    const word = $('sw'), all = () => VO.say([() => word.classList.add('say'), ...wsay(w), () => word.classList.remove('say')]);
    const seen = () => { markHeard(w); if (onSeen) onSeen(i); tick(); };
    $('shb').onclick = $('sx').onclick = () => { sfx('tap'); closeSheet(); };
    word.onclick = $('s1').onclick = () => { all(); };
    if ($('sp')) $('sp').onclick = () => all();
    $('s2').onclick = () => VO.say([{ k: 'e', t: w.e, slow: .6 }]);
    if ($('s3')) $('s3').onclick = () => {
      const sp = $('ssp'); sp.hidden = false; const bs = [...sp.children];
      VO.say([...bs.flatMap((b, j) => [() => { bs.forEach(x => x.classList.remove('on')); b.classList.add('on'); }, { k: 'p', t: spell[j] }]), () => bs.forEach(x => x.classList.remove('on')), 150, E(w.e)]);
    };
    $('s4').onclick = () => sayIt(w, $('sh1'), $('s4'), my);
    if (ex) { const el = $('sex').querySelector('[data-k]'); $('sex').onclick = () => VO.say([EK(ex[0], el), 250, R(ex[1])]); }
    $('sprev').onclick = () => { if (i) { i--; sfx('tap'); draw(true); } };
    $('snext').onclick = () => { sfx('tap'); if (i < list.length - 1) { i++; draw(true); } else closeSheet(); };
    if (say) all().then(ok => { if (ok && SHEET === my) seen(); else if (SHEET === my) seen(); });
  };
  draw(true);
}
// he says the word; the page writes what the microphone heard
function sayIt(w, out, btn, my) {
  if (sayIt.on) { EAR.stop(); return; }
  out.hidden = false;
  const no = () => { const inLink = !!(window.claude && window.claude.use);
    out.innerHTML = inLink ? `🎤 المايك لا يعمل في هذا الرابط على هذا الجهاز. افتحوا البرنامج من هذا الرابط في Safari أو Chrome:<br><a class="en" href="${GH}" target="_blank" rel="noopener">${esc(GH.replace('https://', ''))}</a>`
      : '🎤 لا يعمل المايك هنا. اسمحوا به من إعدادات المتصفح، وفي الآيباد والآيفون فعّلوا «الإملاء»، أو افتحوا البرنامج في Safari أو Chrome.'; };
  if (!EAR.can()) return no();
  VO.stop(); sayIt.on = true; btn.classList.add('on'); out.textContent = 'أستمع… قل الكلمة الآن';
  const want = spoken(w.e).map(x => x.w).join(' ');
  EAR.listen(t => { if (SHEET === my) out.innerHTML = `<span class="en">${esc(t)}</span>`; }).then(r => {
    sayIt.on = false; btn.classList.remove('on');
    if (SHEET !== my) return;
    if (r.err === 'not_granted' || r.err === 'unavailable') return no();
    if (r.err) { out.textContent = 'لم أسمعك 🙉 اقترب، واضغط 🎤، وقلها بصوت واضح.'; return; }
    const ok = (r.alts || [r.text]).concat(r.text).some(t => (' ' + spoken(t).map(x => x.w).join(' ') + ' ').includes(' ' + want + ' '));
    out.innerHTML = `<span class="${ok ? 'okc' : 'noc'}">${ok ? '✔ أحسنت، سمعتها!' : '✘ سمعت:'}</span> <span class="en">${esc(r.text)}</span>`;
    if (ok) { sfx('ok'); burstAt(btn); VO.say(E(pick(PRAISE))); } else { sfx('pop'); VO.say([200, { k: 'e', t: w.e, slow: .7 }]); }
  });
}

/* ---------- the lesson's whole text: every sentence said, every word tapped ---------- */
const WTOK = /([A-Za-z]+(?:['’-][A-Za-z]+)*|\d[\d:,]*(?:st|nd|rd|th)?)/;
const wordsHTML = t => t.split(/\s+/).map(w => `<span class="kw" data-w="${esc((w.match(WTOK) || [''])[0])}">${esc(w)}</span>`).join(' ');
function lessonText(L) {
  const rows = [];
  L.scenes.forEach(s => {
    if (s.k === 't') rows.push({ h: s.e, a: s.a });
    else if (s.k === 's') rows.push({ e: s.e, a: s.a, who: s.who });
    else if (s.k === 'adv') rows.push({ e: s.e, a: s.a, who: '💡' });
    else if (s.k === 'act') rows.push({ e: s.e, a: s.a, who: '🎭' });
    else if (s.k === 'you') rows.push({ e: s.e, a: s.a, who: '❓' });
    else if (s.k === 'tab') { rows.push({ h: '', a: s.a, tab: 1 }); s.rows.forEach(r => rows.push({ e: r[0], a: r[1] })); }
    else if (s.k === 'ch0') rows.push({ h: CHANTS[s.c].e, a: CHANTS[s.c].a, ch: 1 });
    else if (s.k === 'chl') { const l = CHANTS[s.c].lines[s.i]; rows.push({ e: l[0], a: l[1], who: '📜' }); }
  });
  let mean = true;
  app.innerHTML = topBar('اقرأ الدرس كله', `<span class="en">${esc(L.en)}</span>`) + `
    <div class="toolbar"><button class="go-btn" id="tall">▶ اقرأه كله</button><button class="small-btn" id="tm">🙈 أخفِ المعنى</button></div>
    <p class="hint2">اضغط كلمة لتعرفها، أو ▶ لتسمع الجملة.</p>
    <div class="ltext">${rows.map((r, i) => r.h != null ? `<h3 class="${r.ch ? 'ch' : r.tab ? 'tb' : ''}">${r.h ? `<b class="en">${esc(r.h)}</b>` : ''}<span>${seg(r.a)}</span></h3>`
      : `<div class="lt1" data-i="${i}"><button class="lp1" aria-label="اسمع">▶</button><div class="lx1">${r.who ? `<span class="who">${/[A-Za-z]/.test(r.who) ? esc(r.who) + ' ' + (PEOPLE[r.who] || '') : r.who}</span>` : ''}<div class="en" data-k>${wordsHTML(r.e)}</div><small>${seg(r.a)}</small></div></div>`).join('')}</div>`;
  const els = new Map([...app.querySelectorAll('.lt1')].map(el => [+el.dataset.i, el]));
  const mark = i => { els.forEach(x => x.classList.remove('on')); const el = els.get(i); if (el) el.classList.add('on'); return el; };
  const line = (i, el) => [EK(rows[i].e, el.querySelector('[data-k]')), 200, mean ? R(rows[i].a) : []];
  const btn = document.getElementById('tall'), off = () => { AUTO++; btn.textContent = '▶ اقرأه كله'; btn.classList.remove('stop'); };
  els.forEach((el, i) => {
    el.querySelector('.lp1').onclick = () => { off(); mark(i); VO.say(line(i, el)); };
    el.querySelectorAll('.kw').forEach(k => k.onclick = () => {
      const w = k.dataset.w; if (!w) return;
      off(); sfx('tap');
      const all = lessonWords(L), key = lexKey(w.replace(/’/g, "'")); let at = all.findIndex(x => lexKey(x.e) === key);
      if (at < 0) { const x = LEX[key]; if (!x) { VO.say(E(w)); return; } return wordSheet([{ e: x.e, a: x.d ? '' : x.a, p: x.p || '', d: x.d ? arNum(x.e) : '', g: 1 }], 0, L); }
      wordSheet(all, at, L);
    });
  });
  document.getElementById('tm').onclick = e => { mean = !mean; app.classList.toggle('nomean', !mean); e.currentTarget.textContent = mean ? '🙈 أخفِ المعنى' : '👁️ أظهر المعنى'; sfx('tap'); };
  let at = 0;
  btn.onclick = async () => {
    sfx('tap');
    if (btn.classList.contains('stop')) { VO.stop(); off(); return; }
    const my = ++AUTO; btn.classList.add('stop'); btn.textContent = '⏸ توقّف';
    const keys = [...els.keys()];
    for (let j = Math.max(0, keys.findIndex(k => k >= at)); j < keys.length; j++) {
      if (my !== AUTO || SC.name !== 'ltext') return;
      const i = keys[j], el = mark(i); at = i; el.scrollIntoView({ block: 'center', behavior: REDUCED ? 'auto' : 'smooth' });
      if (!(await VO.say([...line(i, el), 350]))) { if (my === AUTO && SC.name === 'ltext') off(); return; }
      tick();
    }
    if (my === AUTO && SC.name === 'ltext') { at = 0; off(); mark(-1); sfx('win'); toast('🎉 قرأت الدرس كله!'); }
  };
}

/* ---------- a lesson's challenge: ten quick questions from its own words, sentences and rules ---------- */
function lessonChallenge(L) {
  const own = L.scenes.filter(s => s.k === 'q'), cards = lessonWords(L).filter(w => w.g === 0 && !/‹/.test(w.a));
  const out = [], put = (xs, n) => out.push(...mix(xs).slice(0, n));
  put(own.filter(s => 'ga'.includes(s.t)), 3);
  put(own.filter(s => s.t === 'l'), 2);
  const withPic = mix(cards.filter(w => isPic(w.p)));
  withPic.slice(0, 3).forEach(w => { const used = new Set([w.p]), no = mix(withPic.filter(x => x.e !== w.e)).filter(x => !used.has(x.p) && used.add(x.p)).slice(0, 3); if (no.length >= 2) out.push({ k: 'q', t: 'p', e: w.e, no: no.map(x => x.e) }); });
  mix(cards).slice(0, 2).forEach(w => out.push({ k: 'q', t: 'm', e: w.e }));
  mix(cards.filter(w => /^[a-z]{3,8}$/i.test(w.e))).slice(0, 2).forEach(w => out.push({ k: 'q', t: 'k', e: w.e }));
  put(own.filter(s => s.t === 'o'), 1);
  const seen = new Set();
  return mix(out.filter(q => { const k = q.t + q.e; return seen.has(k) ? false : seen.add(k); })).slice(0, 10).map(q => Object.assign({}, q));
}
// after a challenge or a few scenes played on their own
function subEnd({ L, ok, qs }) {
  const X = L.L, s = lsOf(X.id);
  if (L.ch) { if (!s.c || ok / qs >= s.c[0] / s.c[1]) s.c = [ok, qs]; save(); }
  app.innerHTML = `<div class="stage full"><div class="card endc"><div class="duo">${ROBO('talk')}${OLLIE()}</div>
    <div class="pic" style="font-size:72px">${!L.ch ? '👏' : ok === qs ? '🏆' : ok / qs >= .7 ? '🌟' : '💪'}</div>
    <h2>${!L.ch ? 'أحسنت!' : ok === qs ? 'رائع! كل إجاباتك صحيحة' : ok / qs >= .7 ? 'أحسنت!' : 'محاولة جيدة، أعدها لتتحسّن'}</h2>
    ${qs ? `<div style="font-weight:700;color:var(--soft)">أجبت صحيحًا ${num(ok)} من ${num(qs)}</div>` : ''}
    <div class="btns">${L.ch ? '<button class="big-btn" id="a1">🔁 تحدٍّ جديد</button>' : ''}<button class="small-btn" id="a2">🪟 نافذة الدرس</button></div></div></div>`;
  if (!L.ch || ok / qs >= .7) FX.confetti(); sfx('win');
  const a = document.getElementById('a1'); if (a) a.onclick = () => { sfx('tap'); go('player', Object.assign(sub(X, 'تحدي الدرس', lessonChallenge(X)), { ch: 1 }), false); };
  document.getElementById('a2').onclick = () => { sfx('tap'); back(); };
}

/* ---------- keeping words in mind: the words of a station come back after 1, 3, 7, 14 and 30 days ---------- */
const wCount = count3('كلمة واحدة', 'كلمتان', 'كلمات', 'كلمة');
function learnPart(L, i) {
  const p = L.parts[i]; if (!p) return;
  const t = dayNo();
  L.scenes.slice(p.a, p.b).forEach(s => { if (s.k === 'w' && !/‹/.test(s.a)) { const k = lexKey(s.e); if (!BOX[k]) BOX[k] = [0, t + 1]; } });
}
const dueWords = () => { const t = dayNo(); return Object.keys(BOX).filter(k => WORDS[k] && BOX[k][1] <= t); };
function startKeep(push = true) {
  const ks = dueWords().sort((a, b) => BOX[a][0] - BOX[b][0] || BOX[a][1] - BOX[b][1]).slice(0, 10);
  if (!ks.length) return;
  const qs = ks.map(k => {
    const w = WORDS[k], same = Object.values(WORDS).filter(x => x.e !== w.e && isPic(x.p) && x.p !== w.p), lv = BOX[k][0];
    if (lv >= 2 && /^[a-z]{3,8}$/i.test(w.e)) return { k: 'q', t: 'k', e: w.e, un: w.u, bx: k };
    if (isPic(w.p) && lv % 2 === 0) { const used = new Set([w.p]); return { k: 'q', t: 'p', e: w.e, un: w.u, bx: k, no: mix(same).filter(x => !used.has(x.p) && used.add(x.p)).slice(0, 3).map(x => x.e) }; }
    return { k: 'q', t: 'm', e: w.e, un: w.u, bx: k };
  });
  go('player', { id: 'keep', kind: 'keep', en: 'Word Keeper', a: 'ثبّت كلماتك', page: '', u: null, scenes: qs }, push);
}
function kept(s, ok) {
  const b = s.bx && BOX[s.bx]; if (!b || s.re) return;
  if (ok) { b[0] = Math.min(b[0] + 1, GAPS.length); b[1] = dayNo() + GAPS[Math.min(b[0], GAPS.length) - 1]; }
  else { b[0] = 0; b[1] = dayNo() + 1; }
}
function keepEnd(ok, qs) {
  const left = dueWords().length;
  app.innerHTML = `<div class="stage full"><div class="card endc"><div class="duo">${ROBO('talk')}${OLLIE()}</div><div class="pic" style="font-size:72px">🧠</div>
    <h2>${ok === qs ? 'ذاكرة رائعة!' : 'أحسنت!'}</h2><div style="font-weight:700;color:var(--soft)">تذكّرت ${num(ok)} من ${num(qs)}${left ? `، وبقي اليوم ${wCount(left)}` : ''}</div>
    <p class="hint2">الكلمة التي تتذكّرها تعود بعد أيام أكثر، حتى تثبت.</p>
    <div class="btns">${left ? '<button class="big-btn" id="k1">▶ المزيد</button>' : ''}<button class="small-btn" id="k2">🏠 الصفحة الرئيسية</button></div></div></div>`;
  FX.confetti(); sfx('win');
  const a = document.getElementById('k1'); if (a) a.onclick = () => { sfx('tap'); startKeep(false); };
  document.getElementById('k2').onclick = () => { sfx('tap'); nav.length = 0; go('home', null, false); };
}

/* ---------- any word of the book, found by its letters ---------- */
function findWord() {
  const all = Object.values(LEX).filter(w => !w.d).sort((a, b) => a.e.toLowerCase().localeCompare(b.e.toLowerCase()));
  const list = [...Object.values(WORDS).filter(w => /\s/.test(w.e)), ...all].map(w => ({ e: w.e, a: w.a, p: w.p || '', g: 1, d: '' }));
  app.innerHTML = topBar('ابحث عن كلمة', num(list.length) + ' كلمة وعبارة') + `<input id="fq" class="find en" type="search" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="apple" aria-label="اكتب الكلمة"><div class="wds" id="fr"></div>`;
  const q = document.getElementById('fq'), out = document.getElementById('fr');
  const draw = () => {
    const t = q.value.trim().toLowerCase(), hit = (t ? list.filter(w => w.e.toLowerCase().startsWith(t)).concat(list.filter(w => !w.e.toLowerCase().startsWith(t) && w.e.toLowerCase().includes(t))) : all.map(w => ({ e: w.e, a: w.a, p: w.p || '', g: 1, d: '' }))).slice(0, 60);
    out.innerHTML = hit.map(wordTile).join('') || '<p class="hint2">لا توجد كلمة بهذه الحروف في الكتاب.</p>';
    out.querySelectorAll('.wd').forEach(b => b.onclick = () => { sfx('tap'); wordSheet(hit, +b.dataset.i, null, k => { const x = out.querySelector(`[data-i="${k}"]`); if (x) x.classList.add('hd'); }); });
  };
  q.oninput = draw; draw();
}

/* ---------- what the first part's screens do differently here ---------- */
Object.assign(DECO, { 1: '🎮🍿🛒🏀', 2: '🏆🎈🪁📷', 3: '🏫🚌🎨📚', 4: '🥦🦷💪🍎', 5: '🏘️🚦🌳🗺️', 6: '✈️🏖️🗼🧳' });
APP.screens = {
  splash: splash2, home: building, unit: building, window: lessonWindow, lwords: lessonWordsPage, ltext: lessonText, abc: findWord,
  chants: a => a && a.L ? chantsOf(a.L) : chantList(a),
  end: a => a.L.kind === 'sub' ? subEnd(a) : a.L.kind === 'keep' ? keepEnd(a.ok, a.qs) : endScreen(a),
};
function chantsOf(L) {
  const list = CHANTS.filter(c => c.lesson === L.id);
  app.innerHTML = topBar('قصائد الدرس', `<span class="en">${esc(L.en)}</span>`) + `<div class="list">${list.map((c, i) => `<button class="litem" data-c="${i}"><span style="font-size:30px">📜</span><span class="lx"><div class="le">${esc(c.e)}</div><div class="la">${seg(c.a)}</div></span></button>`).join('')}</div>`;
  app.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { sfx('tap'); go('reader', list[+b.dataset.c]); });
}
APP.leave = () => { closeSheet(); AUTO++; app.classList.remove('nomean'); };
APP.answered = kept;
APP.won = learnPart;
