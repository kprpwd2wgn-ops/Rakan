/* map.js — title screen, choosing a player, the opening story, and the map from the sea floor to the stars */
(() => {
'use strict';
const F = window.F, A = F.art, {$, $$, el} = F;

const logo = () => `<svg viewBox="0 0 620 318" role="img" aria-label="مغامرة فنّوك"><g font-family="Marhey,'Baloo Bhaijaan 2',sans-serif" font-weight="700" text-anchor="middle" paint-order="stroke" stroke-linejoin="round">
  <g transform="rotate(-4 310 150)"><text x="318" y="88" font-size="82" fill="#0b4f74" stroke="#0b4f74" stroke-width="26" transform="translate(0 7)">مغامرة</text><text x="310" y="238" font-size="178" fill="#0b4f74" stroke="#0b4f74" stroke-width="34" transform="translate(0 11)">فنّوك</text>
  <text x="318" y="88" font-size="82" fill="#ffd34d" stroke="#0b4f74" stroke-width="22">مغامرة</text><text x="310" y="238" font-size="178" fill="#fff" stroke="#ff5c4d" stroke-width="30">فنّوك</text></g></g></svg>`;

F.soundBtns = () => `<div class="row" style="gap:8px"><button class="round ${F.root.sfx ? '' : 'off'}" data-snd="sfx" aria-pressed="${F.root.sfx}" aria-label="المؤثرات">${A.icon('sfx')}</button></div>`;
F.wireSound = root => $$('[data-snd]', root).forEach(b => b.onclick = () => {
  const k = b.dataset.snd, on = !F.root[k]; F.root[k] = on; F.save();
  if (k === 'voice' && !on) F.audio.hush();
  b.classList.toggle('off', !on); b.setAttribute('aria-pressed', on); if (on) F.sfx('good');
});

/* ---------- title ---------- */
F.screens.title = root => {
  const ps = F.root.players;
  root.innerHTML = `${A.poster()}<div class="top">${F.soundBtns()}<button class="round" data-parents aria-label="ركن الوالدين">${A.icon('parents')}</button></div>
    <div class="logo"><h1 class="sr">مغامرة فنّوك</h1>${logo()}<p>رحلة الضرب والقسمة من قاع البحر إلى النجوم</p></div>
    <div class="stage"><div class="hero">${A.fannouk({pose: 'wave', wear: ps.length === 1 ? ps[0].wear : {neck: 'scarf'}, fur: ps.length === 1 ? ps[0].fur : 'sand'})}</div><div class="bird">${A.shaheen()}</div></div>
    <div class="start">${ps.length ? `<div class="players">${ps.map(p => `<button class="player" data-p="${p.id}">${A.fannouk({crop: 'bust', wear: p.wear, fur: p.fur})}<span class="nm"></span><small>${A.star(1)}<span>${(F.me = p, F.num(F.totalStars()))}</span></small></button>`).join('')}${ps.length < 5 ? '<button class="player add" data-new aria-label="لاعب جديد"><span class="plus">+</span><span>لاعب جديد</span></button>' : ''}</div>` : '<button class="btn big" data-new>لنبدأ المغامرة!</button>'}</div>`;
  F.me = ps.find(p => p.id === F.root.cur) || null;
  $$('[data-p]', root).forEach(b => { const p = ps.find(x => x.id === b.dataset.p); $('.nm', b).textContent = p.name; b.onclick = () => { F.sfx('good'); F.usePlayer(p); F.show('map'); }; });
  $('[data-new]', root).onclick = () => { F.sfx('good'); F.show('setup'); };
  $('[data-parents]', root).onclick = () => { F.sfx('tap'); F.parentsGate(); };
  F.wireSound(root);
};

/* ---------- a new player ---------- */
F.screens.setup = root => {
  const p = F.newPlayer(); let step = 0;
  F.audio.warm('story-1');
  const draw = () => {
    F.me = p;
    const body = [
      () => `<div class="hello">${A.fannouk({crop: 'bust', mood: 'joy', fur: p.fur, wear: {}})}</div><h2>أهلًا! أنا فنّوك. ما اسمك؟</h2><input class="field" id="player-name" maxlength="14" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="اسمك" placeholder="اكتب اسمك هنا"><p class="label">أنا…</p><div class="picks">${[['m', 'بطل', {head: 'shemagh'}], ['f', 'بطلة', {head: 'flower'}]].map(([g, n, w]) => `<button class="pickb" data-g="${g}" aria-pressed="${p.g === g}">${A.fannouk({crop: 'bust', wear: w, fur: 'sand', mood: 'joy'})}${n}</button>`).join('')}</div>`,
      () => `<h2>${F.t('{اختر|اختاري}')} لون فنّوك</h2><div class="hello whole">${A.fannouk({mood: 'joy', pose: 'cheer', fur: p.fur, wear: {}})}</div><div class="picks">${Object.entries(A.furs).map(([k, f]) => `<button class="pickb" data-f="${k}" aria-pressed="${p.fur === k}">${A.fannouk({crop: 'bust', fur: k, wear: {}})}${f.n}</button>`).join('')}</div>`,
      () => { const s = d => { const o = p.digits; p.digits = d; const h = `<button class="pickb" data-d="${d}" aria-pressed="${o === d}">${F.eq([12, '÷', 3, '=', 4])}<small>${d === 'ar' ? 'من اليمين إلى اليسار' : 'من اليسار إلى اليمين'}</small></button>`; p.digits = o; return h; };
        return `<div class="hello">${A.fannouk({crop: 'bust', mood: 'think', fur: p.fur, wear: {}})}</div><h2>كيف تُكتب الأرقام في مدرستك؟</h2><div class="picks">${s('ar')}${s('en')}</div>`; },
    ][step]();
    root.innerHTML = `${A.scene('oasis')}<div class="card sadu">${body}<div class="row" style="margin-top:22px;justify-content:space-between"><button class="btn plain" data-back>${step ? 'رجوع' : 'إلغاء'}</button><div class="dots">${[0, 1, 2].map(i => `<i class="${i === step ? 'on' : ''}"></i>`).join('')}</div><button class="btn" data-next>${step === 2 ? 'هيا بنا!' : 'التالي'}</button></div></div>`;
    const name = $('#player-name', root);
    if (name) { name.value = p.name; name.oninput = () => { p.name = name.value; }; name.onkeydown = e => { if (e.key === 'Enter') $('[data-next]', root).click(); }; }
    const press = (sel, key, k) => $$(sel, root).forEach(b => b.onclick = () => { F.sfx('tap'); p[key] = b.dataset[k]; k === 'g' ? $$(sel, root).forEach(x => x.setAttribute('aria-pressed', x === b)) : draw(); });
    press('[data-g]', 'g', 'g'); press('[data-f]', 'fur', 'f'); press('[data-d]', 'digits', 'd');
    $('[data-back]', root).onclick = () => { F.sfx('tap'); if (step) { step--; draw(); } else { F.me = F.root.players.find(x => x.id === F.root.cur) || null; F.show('title'); } };
    $('[data-next]', root).onclick = () => {
      if (step === 0 && !p.name.trim()) { name.focus(); name.classList.remove('shake'); void name.offsetWidth; name.classList.add('shake'); F.sfx('bad'); return; }
      F.sfx('good'); p.name = p.name.trim(); if (step < 2) { step++; draw(); return; }
      F.root.players.push(p); F.usePlayer(p); F.show('story');
    };
  };
  draw();
};

/* ---------- opening story ---------- */
F.screens.story = root => {
  let i = 0;
  const art = {
    calm: () => `<div style="width:min(38vw,250px)">${A.fannouk({mood: 'joy'})}</div><div style="width:min(26vw,170px)" class="bob">${A.shaheen({mood: 'joy'})}</div>`,
    storm: () => `<div style="width:min(66vw,430px)" class="bob">${A.boss('storm')}</div><div style="width:min(26vw,170px)">${A.fannouk({mood: 'wow'})}</div>`,
    monsters: () => ['spider', 'crab', 'cactus', 'jar', 'cat'].map((k, j) => `<div style="width:min(${[17, 20, 21, 20, 18][j]}vw,${[150, 180, 190, 180, 160][j]}px)">${A.boss(k)}</div>`).join(''),
    go: () => `<div style="width:min(28vw,180px)" class="bob">${A.shaheen()}</div><div style="width:min(42vw,280px)">${A.fannouk({mood: 'joy', pose: 'cheer'})}</div>`,
  };
  const draw = () => {
    const s = F.story[i];
    root.innerHTML = `${A.scene(s.bg)}<div class="pic">${art[s.art]()}</div><div class="card panel sadu"><p>${s.x}</p><div class="row"><button class="btn plain" data-skip>تخطٍّ</button><div class="dots">${F.story.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</div><button class="btn" data-next>${i === F.story.length - 1 ? 'هيا!' : 'التالي'}</button></div></div>`;
    if (s.art === 'storm') F.sfx('whoosh');
    F.audio.say(s.id);
    $('[data-skip]', root).onclick = () => { F.sfx('tap'); done(); };
    $('[data-next]', root).onclick = () => { F.sfx('tap'); ++i < F.story.length ? draw() : done(); };
  };
  const done = () => { F.me.seen.story = 1; F.save(); F.show('map', {open: true}); };
  draw();
};

/* ---------- the map ---------- */
const STEP = 108, FOOT = 176, HEAD = 104;
let Z = 1;                                                              // the whole path grows on a tablet
const heightOf = w => (FOOT + HEAD + (w.stages.length - 1) * STEP) * Z;
const spot = (w, j) => { const last = j === w.stages.length - 1, H = heightOf(w); return {x: last ? 0 : Math.round(Math.sin(j * 1.05 + w.i * 1.7) * 86 * Z), y: H - (FOOT + j * STEP + (last ? 6 : 0)) * Z}; };
F.screens.map = (root, arg = {}, sc) => {
  Z = Math.min(innerWidth, innerHeight) >= 700 ? 1.35 : 1;
  const cur = F.nextStage(), due = dailyLeft(), mid = 200 * Z;
  const bands = F.worlds.map(w => {
    const H = heightOf(w), open = F.worldOpen(w.i), pts = [{x: 0, y: H - 70 * Z}, ...w.stages.map((_, j) => spot(w, j)), {x: 0, y: -60 * Z}]; /* both ends hide behind the signs */
    let d = `M${pts[0].x + mid} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], m = (a.y + b.y) / 2; d += ` C${a.x + mid} ${m} ${b.x + mid} ${m} ${b.x + mid} ${b.y}`; }
    const nodes = w.stages.map((s, j) => {
      const p = spot(w, j), st = F.starsOf(s), can = F.stageOpen(s), here = cur === s, boss = s.t === 'boss';
      return `<button class="node ${s.t === 'lesson' ? 'lesson' : ''} ${boss ? 'boss' : ''} ${st ? 'done' : ''} ${can ? '' : 'locked'} ${here ? 'now' : ''}" data-s="${s.key}" style="top:${p.y}px;left:calc(50% + ${p.x}px)" aria-label="${s.n}${can ? '' : ' (مقفل)'}">${here ? `<span class="here">${A.fannouk({})}</span>` : ''}<span class="disc">${boss ? A.boss(w.boss, st ? 'friend' : 'mad') : A.icon(can ? F.types[s.t].ic : 'lock')}</span>${st ? `<span class="st">${[1, 2, 3].map(n => A.star(n <= st)).join('')}</span>` : ''}</button>`;
    }).join('');
    return `<section class="band ${open ? '' : 'locked'}" data-w="${w.i}" style="height:${H}px;background:${A.bandColor(w.k)}"><div class="art"></div>${w.i < 9 ? A.ridge(w.k, w.i, !open) : ''}<svg class="path" width="${mid * 2}" height="${H}" viewBox="0 0 ${mid * 2} ${H}" aria-hidden="true"><path d="${d}" fill="none" stroke="rgba(9,45,66,.25)" stroke-width="${15 * Z}" stroke-linecap="round" stroke-dasharray="1 ${24 * Z}" transform="translate(0 4)"/><path d="${d}" fill="none" stroke="${open ? '#fff' : 'rgba(255,255,255,.5)'}" stroke-width="${13 * Z}" stroke-linecap="round" stroke-dasharray="1 ${24 * Z}"/></svg><div class="sign sadu" style="top:${H - 116 * Z}px"><h2>${w.name}</h2><p>${open ? F.t(w.sub) : `يُفتح بعد مواجهة ${F.bossName(F.worlds[w.i - 1].boss)}`}</p></div>${nodes}</section>`;
  }).reverse().join('');
  root.innerHTML = `<div class="topbar"><button class="me" data-tab="closet" aria-label="الخزانة">${A.fannouk({crop: 'bust'})}<span></span></button><span class="pill" aria-label="النجوم">${A.star(1)}${F.num(F.totalStars())}</span>${F.pearls()}<span class="gap"></span><button class="round" data-set aria-label="الإعدادات">${A.icon('gear')}</button></div>
    <div class="mscroll" tabindex="-1"><div style="height:64px;background:#081428"></div>${bands}</div><button class="tonight" data-daily>${A.icon('night')}نجوم اليوم${due ? '<span class="dot"></span>' : ''}</button>${F.tabs('map')}`;
  $('.me span', root).textContent = F.me.name; F.wireTabs(root);
  /* draw each world's landscape only when it comes near the window */
  const sm = $('.mscroll', root), io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const b = e.target, w = F.worlds[+b.dataset.w]; $('.art', b).innerHTML = A.band(w.k, heightOf(w)); io.unobserve(b); }), {root: sm, rootMargin: '500px 0px'});
  const target = cur || F.worlds[0].stages[0], at = arg.at || arg.from || target;
  const centre = (s, smooth) => { const n = $(`[data-s="${s.key}"]`, root); if (n) sm.scrollTo({top: n.parentNode.offsetTop + n.offsetTop - sm.clientHeight * .55, behavior: smooth && !F.calm ? 'smooth' : 'instant'}); };
  centre(at); $$('.band', root).forEach(b => io.observe(b)); sc.add(() => io.disconnect());
  if (arg.from && at !== target) sc.after(350, () => centre(target, true));
  $$('.node', root).forEach(n => n.onclick = () => {
    const s = F.worlds.flatMap(w => w.stages).find(s => s.key === n.dataset.s);
    if (!F.stageOpen(s)) { F.sfx('bad'); n.classList.remove('shakey'); $('.disc', n).animate([{transform: 'translateX(-7px)'}, {transform: 'translateX(7px)'}, {transform: 'none'}], {duration: 220, iterations: 2}); toast(root, F.worldOpen(s.w) ? F.t('{أكمل|أكملي} المحطة التي قبلها أولًا') : `يُفتح هذا العالم بعد مواجهة ${F.bossName(F.worlds[s.w - 1].boss)}`); return; }
    F.sfx('tap'); F.stageSheet(s);
  });
  $('[data-daily]', root).onclick = () => { F.sfx('tap'); F.show('daily'); };
  $('[data-set]', root).onclick = () => { F.sfx('tap'); F.settings(); };
  if (arg.open && cur) sc.after(arg.from ? 1100 : 500, () => { if (!$('#layer').firstChild) F.stageSheet(cur); });
  if (!cur && !F.me.seen.finale && F.me.friends.includes('storm')) sc.after(400, () => F.show('finale'));
};
const toast = F.toast = (root, txt) => { $$('.toast', root).forEach(e => e.remove()); const e = el(`<div class="say toast" role="status" style="position:absolute;z-index:40;left:50%;bottom:110px;transform:translateX(-50%);width:max-content;max-width:calc(100% - 40px);text-align:center">${txt}</div>`); root.append(e); setTimeout(() => e.remove(), 2200); };
const dailyLeft = () => F.me.seen.daily !== F.today();

F.stageSheet = s => {
  const w = F.worlds[s.w], T = F.types[s.t], st = F.starsOf(s), boss = s.t === 'boss', b = F.bosses[w.boss];
  const early = boss && !st && w.stages.some(x => x !== s && !F.starsOf(x));
  const l = F.layer(`<div class="card sheet sadu" role="dialog" aria-label="${s.n}"><button class="round xbtn" data-x aria-label="إغلاق">${A.icon('close')}</button>${boss ? `<div class="face">${A.boss(w.boss, st ? 'friend' : 'mad')}</div>` : ''}<span class="kind">${A.icon(T.ic)}${T.n}</span><h2>${s.n}</h2>${st ? `<div class="big3">${[1, 2, 3].map(n => A.star(n <= st)).join('')}</div>` : ''}<p>${early ? 'لم تنته كل المحطات بعد. من يعرف الجدول جيدًا يستطيع مواجهة الزعيم الآن، والتدريب أولًا أفضل.' : boss ? F.t(b.hi) : F.t(F.howTo(s))}</p><button class="btn ${boss ? '' : 'palm'} big wide" data-go>${F.t(boss ? '{واجه|واجهي} الزعيم' : s.t === 'lesson' ? '{ابدأ|ابدئي} الدرس' : '{العب|العبي}')}</button></div>`, {close: true, cls: 'low'});
  $('[data-x]', l.el).onclick = () => { F.sfx('tap'); l.close(); };
  $('[data-go]', l.el).onclick = () => { F.sfx('good'); l.close(); F.playStage(s); };
  F.audio.warm(['ok-1', ...(boss ? [`b-${w.boss}-hi`] : s.t === 'lesson' ? [`l-${w.k}-${s.id}-1a`, 'n-1'] : [])]);
};

F.settings = () => {
  const row = (k, ic, n) => `<button class="setrow" data-snd="${k}" aria-pressed="${F.root[k]}">${A.icon(ic)}<span>${n}</span><i></i></button>`;
  const l = F.layer(`<div class="card dialog sadu" role="dialog" aria-label="الإعدادات"><button class="round xbtn" data-x aria-label="إغلاق">${A.icon('close')}</button><h2>الإعدادات</h2><div class="sets">${row('sfx', 'sfx', 'المؤثرات')}<span class="speak setwrap">${row('voice', 'speak', 'صوت الراوي')}</span></div><div class="row"><button class="btn sea" data-sw>تبديل اللاعب</button><button class="btn plain" data-par>${A.icon('parents')} ركن الوالدين</button></div></div>`, {close: true});
  F.wireSound(l.el);
  $('[data-x]', l.el).onclick = () => { F.sfx('tap'); l.close(); };
  $('[data-sw]', l.el).onclick = () => { F.sfx('tap'); F.show('title'); };
  $('[data-par]', l.el).onclick = () => { F.sfx('tap'); l.close(); F.parentsGate(); };
};
})();
