/* maker.js — the monster workshop: the player puts a monster together, gives it a number, a name and something to say, then faces it.
   Its number is the table it asks about, and its belly carries exactly that many marks. Saved in the player's own data (me.mons). */
(() => {
'use strict';
const F = window.F, A = F.art, {$, $$, el} = F, R = F.arena, KIT = A.kit;
const MAX = 11, HOME = {2: 0, 5: 1, 10: 1, 3: 2, 4: 3, 6: 4, 9: 5, 8: 6, 7: 7, 11: 8, 12: 8};   // the world where each table is taught
const TABS = [['body', 'الشكل'], ['color', 'اللون'], ['eyes', 'العيون'], ['mouth', 'الفم'], ['head', 'الرأس'], ['arms', 'الأيدي'], ['mark', 'البطن'], ['n', 'الرقم'], ['name', 'الاسم'], ['say', 'الكلام']];
const NAMES = ['نطّوط', 'دحروج', 'كركور', 'فرقوع', 'لمّوع', 'زحلوق', 'فلفول', 'غضبون', 'كعبول', 'هزهوز', 'نعنوع', 'شخّور'];
const SAYS = ['لا أخاف إلا من الجواب الصحيح!', 'جدولي أصعب جدول في العالم!', 'أنا جائع… سآكل الأرقام!', 'هل تسمعون بطني؟ إنه يعدّ!', 'خبّأت الجواب في بطني!', 'من يخطئ أدغدغه!', 'نمت مئة سنة، وصحوت للحساب!', 'لن يعرف أحد أسراري!'];
const MARKS = {
  dot: {one: 'نقطة واحدة', two: 'نقطتان', twog: 'نقطتين', few: 'نقاط', many: 'نقطة', hundred: 'نقطة'}, star: {one: 'نجمة واحدة', two: 'نجمتان', twog: 'نجمتين', few: 'نجوم', many: 'نجمة', hundred: 'نجمة'},
  heart: {one: 'قلب واحد', two: 'قلبان', twog: 'قلبين', few: 'قلوب', many: 'قلبًا', hundred: 'قلب'}, gem: {one: 'جوهرة واحدة', two: 'جوهرتان', twog: 'جوهرتين', few: 'جواهر', many: 'جوهرة', hundred: 'جوهرة'},
  bolt: {one: 'برق واحد', two: 'برقان', twog: 'برقين', few: 'بروق', many: 'برقًا', hundred: 'برق'},
};
/* what it calls out during the fight: lines of the ten monsters that suit anyone, with their recorded clips */
const CALLS = [[['crab', 1], ['worm', 1], ['cloud', 1], ['cat', 1]], [['dhub', 2], ['dhub', 3], ['cactus', 3]], [['crab', 3], ['worm', 3], ['cloud', 3], ['storm', 3]]];

const alive = () => (F.me.mons || []).filter(m => !m.gone).sort((a, b) => a.id < b.id ? 1 : -1), find = id => (F.me.mons || []).find(m => m.id === id && !m.gone);
/* the ready-made sayings have a recorded voice; what the player types stays silent */
const sayId = s => `m-say-${SAYS.indexOf(s) + 1}`;
const nameOf = m => F.esc(m.name || 'وحش'), hello = m => `أنا ${nameOf(m)}! ${F.esc(m.say || '')}`, mood = m => m.won ? 'friend' : 'mad', table = m => `جدول ${F.num(m.n)}`;
const any = k => F.pick(Object.keys(KIT[k])), freeName = () => { const used = (F.me.mons || []).map(m => m.name), left = NAMES.filter(n => !used.includes(n)); return F.pick(left.length ? left : NAMES); };
const put = m => { F.me.mons = [...(F.me.mons || []).filter(x => x.id !== m.id), m].sort((a, b) => a.id < b.id ? -1 : 1); const lost = F.me.mons.filter(x => x.gone); if (lost.length > 30) { const old = new Set(lost.sort((a, b) => a.at - b.at).slice(0, lost.length - 30)); F.me.mons = F.me.mons.filter(x => !old.has(x)); } F.save(); };
F.monsters = alive;

R.MODES.splice(1, 0, {k: 'mons', ic: 'boss', n: 'مصنع الوحوش', d: '{اصنع وحشك واختر|اصنعي وحشك واختاري} رقمه، ثم {واجهه|واجهيه}!', c: '#7a56c9', open: () => F.show(alive().length ? 'mons' : 'maker'), best: v => `صاروا أصدقاء: ${F.num(v)}`});
R.PIC.mons = () => A.made(alive()[0] || {body: 'fuzz', color: 'sun', eyes: 'three', mouth: 'grin', head: 'feeler', arms: 'hands', mark: 'star', n: 7}, 'friend');

/* ---------- the shelf ---------- */
F.monsterCard = m => `<button class="friend ownm" data-mon="${m.id}"><span class="fpic2">${A.made(m, mood(m))}</span><b>${nameOf(m)}</b><small>${table(m)}${m.won ? ` ${A.star(1)}` : ''}</small></button>`;
F.wireMonsters = box => $$('[data-mon]', box).forEach(b => b.onclick = () => { F.sfx('pop'); open(b.dataset.mon); });
const open = id => {
  const m = find(id); if (!m) return;
  const l = F.layer(`<div class="card newfriend msheet sadu" role="dialog" aria-label="${nameOf(m)}"><button class="round xbtn" data-x aria-label="إغلاق">${A.icon('close')}</button><div class="pic popin">${A.made(m, mood(m))}</div><h2>${nameOf(m)}</h2><p class="kindn">${m.won ? `${table(m)}، وهو صديقنا الآن` : table(m)}</p><p class="ftx">${F.t(hello(m))}</p><p class="fmath">${F.t(`على بطنه ${F.count(m.n, MARKS[m.mark] || MARKS.dot, 'n')}. ولو كان عندنا ٦ مثله: [6 × ${m.n} = ${6 * m.n}] ${(MARKS[m.mark] || MARKS.dot).many}.`)}</p><div class="row"><button class="btn" data-go>${F.t('{واجهه|واجهيه}!')}</button><button class="btn plain" data-ed>نعدّله</button><button class="btn plain bye" data-del aria-label="نحذفه">${A.icon('erase')}</button></div></div>`, {close: true});
  F.audio.say(sayId(m.say)); const on = (s, f) => { $(s, l.el).onclick = f; };
  on('[data-x]', () => { F.sfx('tap'); F.audio.hush(); l.close(); }); on('[data-go]', () => { F.sfx('good'); l.close(); F.show('go-own', {id}); }); on('[data-ed]', () => { F.sfx('tap'); l.close(); F.show('maker', {id}); });
  on('[data-del]', async () => { F.sfx('tap'); l.close(); if (await F.confirm({title: `نودّع ${nameOf(m)}؟`, text: 'سيختفي من الرفّ ولا يرجع.', yes: 'لا، يبقى معنا', no: 'نودّعه'})) return; put({id, at: Date.now(), gone: 1}); F.show(alive().length ? 'mons' : 'arena'); });
};
F.screens.mons = root => {
  const list = alive(), box = F.page(root, '', 'مصنع الوحوش', {color: '#ebe4fb', right: `<button class="round" data-back aria-label="رجوع">${A.icon('back')}</button>`}), full = list.length >= MAX;
  const sizes = ['body', 'color', 'eyes'].map(k => Object.keys(KIT[k]).length), all = Object.values(KIT).reduce((n, k) => n * Object.keys(k).length, 1);
  box.innerHTML = `<div class="friends mshelf">${full ? '' : `<button class="friend mnew" data-new><span class="fpic2"><span class="plus">+</span></span><b>وحش جديد</b></button>`}${list.map(F.monsterCard).join('')}</div>${full ? `<p class="mfull">${F.t('امتلأ الرفّ! {ودّع|ودّعي} وحشًا لنصنع وحشًا جديدًا.')}</p>` : ''}
    <div class="card sadu mfact"><h2>كم وحشًا مختلفًا يمكن أن نصنع؟</h2><p>${F.t(`${F.num(sizes[0])} أشكال، ولكل شكل ${F.num(sizes[1])} ألوان: [${sizes[0]} × ${sizes[1]} = ${sizes[0] * sizes[1]}] وحشًا.`)}</p><p>${F.t(`ولكل واحد منها ${F.num(sizes[2])} أنواع من العيون: [${sizes[0] * sizes[1]} × ${sizes[2]} = ${sizes[0] * sizes[1] * sizes[2]}] وحشًا!`)}</p><p><b>${F.t(`ومع باقي القطع: ${F.num(all / 1000)} آلاف وحش!`)}</b></p></div>`;
  $('[data-back]', root).onclick = () => { F.sfx('tap'); F.show('arena'); }; const nw = $('[data-new]', box); if (nw) nw.onclick = () => { F.sfx('tap'); F.show('maker'); };
  F.wireMonsters(box);
};

/* ---------- the bench ---------- */
/* a close look at the part being chosen: x, y, width and height inside the drawing */
const LOOK = {
  eyes: b => [50, b.top - 48, 180, b.mo + 22 - b.top + 48], mouth: b => [78, b.ey - 30, 124, b.mo + 34 - b.ey + 30], head: b => [40, b.top - 62, 200, b.ey + 34 - b.top + 62], mark: b => [78, b.be - 46, 124, 88],
};
const close = (o, k, m) => { const h = A.made(o, m), v = LOOK[k]; return v ? h.replace('viewBox="0 0 280 260"', `viewBox="${v(KIT.body[o.body] || KIT.body.ball).join(' ')}"`) : h; };
F.screens.maker = (root, {id} = {}) => {
  const old = id && find(id), open = F.openTables(), d = old ? {...old} : {body: 'ball', color: any('color'), eyes: 'two', mouth: 'fang', head: 'none', arms: 'none', mark: 'dot', n: open[open.length - 1] || 2, name: freeName(), say: SAYS[0]};
  let tab = 'body', dirty = false;
  root.classList.add('page'); root.style.setProperty('--pg', '#ebe4fb');
  root.innerHTML = `<header class="phead"><h1>${old ? 'نعدّل الوحش' : F.t('{اصنع|اصنعي} وحشك')}</h1><button class="btn plain mrand" data-any>${A.icon('redo')} مفاجأة</button><button class="round" data-back aria-label="رجوع">${A.icon('back')}</button></header>
    <main class="bench"><div class="mstage"><p class="say mtalk"></p><div class="mwho"></div><b class="mtag"></b></div>
    <div class="mtools"><div class="mtabs" role="tablist">${TABS.map(([k, n]) => `<button data-p="${k}">${n}</button>`).join('')}</div><div class="mrack"></div><div class="mgo"><button class="btn plain" data-keep>${A.icon('check')} نحفظه</button><button class="btn big" data-fight>${F.t('{واجهه|واجهيه}!')}</button></div></div></main>`;
  const who = $('.mwho', root), tag = $('.mtag', root), talk = $('.mtalk', root), rack = $('.mrack', root), fresh = () => (d.name || '').trim() || 'وحش';
  const look = jump => {
    who.innerHTML = A.made(d, tab === 'say' ? 'friend' : 'mad'); tag.innerHTML = `${F.esc(fresh())} <small>${table(d)}</small>`; talk.innerHTML = F.t(hello({...d, name: fresh()})); talk.hidden = tab !== 'say';
    if (jump) F.anim(who, [{transform: 'none'}, {transform: 'scale(1.08,.9)'}, {transform: 'scale(.95,1.07) translateY(-6px)'}, {transform: 'none'}], 320);
  };
  const set = (k, v) => { d[k] = v; dirty = true; F.sfx('pop'); look(true); };
  const choose = (sel, k, read) => $$(sel, rack).forEach(b => b.onclick = () => { set(k, read(b)); draw(); });
  const draw = () => {
    $$('[data-p]', root).forEach(b => b.setAttribute('aria-pressed', b.dataset.p === tab)); rack.className = 'mrack r-' + tab;
    if (KIT[tab]) { rack.innerHTML = Object.entries(KIT[tab]).map(([v, x]) => `<button class="mtile" data-v="${v}" aria-pressed="${d[tab] === v}" aria-label="${x.n}">${close({...d, [tab]: v}, tab, 'mad')}</button>`).join(''); choose('.mtile', tab, b => b.dataset.v); }
    else if (tab === 'n') { rack.innerHTML = `<div class="tbs">${F.range(2, 12).map(n => `<button data-n="${n}" aria-pressed="${d.n === n}">${F.num(n)}</button>`).join('')}</div><p class="mnote">${F.t(`على بطنه ${F.count(d.n, MARKS[d.mark] || MARKS.dot, 'n')}، وسيسألك عن ${table(d)}.`)}</p>`; choose('[data-n]', 'n', b => +b.dataset.n); }
    else if (tab === 'name') { rack.innerHTML = `<input class="field" id="mon-name" maxlength="12" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="اسم الوحش" placeholder="اسم من عندك"><div class="mchips">${NAMES.map(n => `<button data-w="${n}" aria-pressed="${d.name === n}">${n}</button>`).join('')}</div>`; type('#mon-name', 'name'); choose('[data-w]', 'name', b => b.dataset.w); }
    else { rack.innerHTML = `<input class="field" id="mon-say" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="كلام الوحش" placeholder="كلام من عندك"><div class="mchips two">${SAYS.map((s, i) => `<button data-w="${i}" aria-pressed="${d.say === s}">${s}</button>`).join('')}</div>`; type('#mon-say', 'say', v => !SAYS.includes(v)); choose('[data-w]', 'say', b => { const s = SAYS[b.dataset.w]; F.audio.say(sayId(s)); return s; }); }
  };
  const type = (sel, k, own = () => true) => { const f = $(sel, rack); f.value = own(d[k]) ? d[k] || '' : ''; f.oninput = () => { d[k] = f.value; dirty = true; $$('[data-w]', rack).forEach(b => b.setAttribute('aria-pressed', false)); look(); }; f.onkeydown = e => { if (e.key === 'Enter') f.blur(); }; };
  const keep = () => { const m = {...d, id: d.id || 'm' + Date.now().toString(36) + F.rand(1296).toString(36), at: Date.now(), name: fresh().slice(0, 12), say: (d.say || '').trim().slice(0, 40) || SAYS[0]}; put(m); return m.id; };
  const back = () => F.show(alive().length ? 'mons' : 'arena');
  $$('[data-p]', root).forEach(b => b.onclick = () => { F.sfx('tap'); tab = b.dataset.p; draw(); look(); });
  $('[data-any]', root).onclick = () => { F.sfx('flip'); for (const k in KIT) d[k] = any(k); dirty = true; if (!old && NAMES.includes(d.name)) d.name = freeName(); draw(); look(true); };
  $('[data-keep]', root).onclick = () => { keep(); F.sfx('open'); F.confetti(40); F.show('mons'); };
  $('[data-fight]', root).onclick = () => { F.sfx('good'); F.show('go-own', {id: keep()}); };
  $('[data-back]', root).onclick = async () => { F.sfx('tap'); if (dirty && await F.confirm({title: `نحفظ ${F.esc(fresh())}؟`, yes: 'نعم، نحفظه', no: 'لا'})) keep(); back(); };
  F.fit($('.mstage', root)); draw(); look(); if (!old) F.audio.say('m-start');
};

/* ---------- facing it ---------- */
F.screens['go-own'] = (root, {id} = {}) => {
  const m = find(id); if (!m) return F.show('mons');
  const n = [...id].reduce((s, c) => s + c.charCodeAt(0), 0), calls = CALLS.map((c, i) => c[(n >> i) % c.length]), leave = () => F.show('mons'), known = F.openTables().length > 4;
  F.games.boss(root, {w: HOME[m.n] ?? 0, t: 'boss', n: `مواجهة ${nameOf(m)}`, kinds: known ? ['mul', 'div', 'miss'] : ['mul', 'div'], own: {
    n: m.n, look: m, leave, again: () => F.show('go-own', {id}),
    B: {name: nameOf(m), hi: hello(m), say: calls.map(([k, i]) => F.bosses[k].say[i - 1]), bye: 'غلبتموني! هل نصير أصدقاء؟', clips: {hi: sayId(m.say), bye: 'm-bye', 1: `b-${calls[0].join('-')}`, 2: `b-${calls[1].join('-')}`, 3: `b-${calls[2].join('-')}`}},
    won: () => { const x = find(id); if (!x) return false; const first = !x.won; put({...x, won: (x.won || 0) + 1, at: Date.now()}); if (first) { F.me.best.mons = alive().filter(y => y.won).length; F.save(); } return first; },
  }});
};
})();
