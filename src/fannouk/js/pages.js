/* pages.js — the times table to explore, the board of a hundred, the wardrobe, the friends album */
(() => {
'use strict';
const F = window.F, A = F.art, {$, $$, el} = F;

/* ---------- the times table ---------- */
F.LEVELS = {new: 'لم نجرّبها', weak: 'نتعلّمها', grow: 'اقتربنا', gold: 'أتقنّاها'};
F.legend = () => `<div class="legend">${Object.entries(F.LEVELS).map(([k, n]) => `<span><i class="lv-${k}"></i>${n}</span>`).join('')}</div>`;
/* what the hundred board shows for each table */
const PATTERN = {
  2: 'كل الأعداد الزوجية: آحادها ٠ أو ٢ أو ٤ أو ٦ أو ٨.', 3: 'نجمع رقمي أي عدد منها، فنجد المجموع من جدول ٣.', 4: 'نقفز فوق عدد زوجي في كل مرة: نأخذ واحدًا ونترك واحدًا.', 5: 'الآحاد دائمًا ٠ أو ٥.',
  6: 'أعداد زوجية، وهي في جدول ٣ أيضًا.', 7: 'نمط مائل طويل، لذلك يحتاج جدول ٧ إلى صبر.', 8: 'الآحاد تنقص ٢ كل مرة: ٨، ٦، ٤، ٢، ٠.', 9: 'خط مائل جميل، ومجموع رقمي كل عدد ٩. وفي ٩٩ المجموع ١٨.',
  10: 'عمود واحد كامل: الآحاد دائمًا ٠.', 11: 'خط مائل: الرقم يتكرر مرتين حتى ٩٩.', 12: 'كلها في جدول ٣ وجدول ٤ معًا.',
};
F.screens.table = (root, arg = {}) => {
  const box = F.page(root, 'table', 'جدول الضرب', {color: '#d9f0f2'}); let tab = arg.tab || 'grid', hide = false, cur = null, N = 10, marks = [2];
  const facts = F.range(1, 10).flatMap(a => F.range(a, 10).map(b => F.mkey(a, b))), known = facts.filter(k => F.level(k) === 'gold').length;
  const draw = () => {
    box.innerHTML = `<div class="seg wide2">${[['grid', 'الجدول'], ['board', 'لوحة المئة']].map(([k, n]) => `<button data-tab2="${k}" aria-pressed="${tab === k}">${n}</button>`).join('')}</div><div class="tview"></div>`;
    $$('[data-tab2]', box).forEach(b => b.onclick = () => { F.sfx('tap'); tab = b.dataset.tab2; draw(); }); (tab === 'grid' ? grid : board)($('.tview', box));
  };
  const grid = v => {
    v.innerHTML = `<div class="tcols"><div class="card tcard"><div class="ttop"><button class="mini" data-hide aria-pressed="${hide}">${hide ? 'إظهار الأجوبة' : 'إخفاء الأجوبة'}</button><button class="mini" data-n>${F.t(N === 10 ? 'حتى ١٢' : 'حتى ١٠')}</button></div>
      <div class="tgrid" style="--n:${N + 1}" dir="${F.dir()}"><b>×</b>${F.range(1, N).map(b => `<b data-c="${b}">${F.num(b)}</b>`).join('')}${F.range(1, N).map(a => `<b data-r="${a}">${F.num(a)}</b>${F.range(1, N).map(b => `<button class="lv-${F.level(F.mkey(a, b))}" data-a="${a}" data-b="${b}" aria-label="${a} × ${b}">${hide ? '<i>؟</i>' : F.num(a * b)}</button>`).join('')}`).join('')}</div>${F.legend()}</div><div class="card sadu tinfo"></div></div>`;
    $('[data-hide]', v).onclick = () => { F.sfx('flip'); hide = !hide; cur = null; grid(v); }; $('[data-n]', v).onclick = () => { F.sfx('tap'); N = N === 10 ? 12 : 10; cur = null; grid(v); };
    /* with room beside the table the explanation stays there; otherwise it opens over the page */
    const info = $('.tinfo', v), beside = () => innerWidth >= 860 && innerHeight >= 560;
    const tell = (host, q, a, b, k = F.roomy()) => {
      host.insertAdjacentHTML('beforeend', `<div class="qline">${F.eq(q.full, 'md')}${F.speakBtn()}</div>${F.picture(q, k)}<p class="why">${F.t(F.explain(q))}</p><div class="chips">${[[b, '×', a, '=', a * b], [a * b, '÷', a, '=', b], ...(a === b ? [] : [[a * b, '÷', b, '=', a]])].slice(a === b ? 1 : 0).map(p => `<span class="chip">${F.eq(p, 'sm')}</span>`).join('')}</div>`);
      const s = $('.speak', host); s.hidden = !F.audio.can(F.voiceOf(q, true)); s.onclick = () => F.audio.say(F.voiceOf(q, true), true);
    };
    const show = (a, b, tapped) => {
      cur = [a, b]; const q = F.Q.mul(a, b); $$('.tgrid .hot,.tgrid .on', v).forEach(e => e.classList.remove('hot', 'on')); $$('.tgrid button', v).forEach(e => { const x = +e.dataset.a, y = +e.dataset.b; if ((x === a && y <= b) || (y === b && x <= a)) e.classList.add('hot'); if (x === a && y === b) { e.classList.add('on'); e.textContent = F.num(a * b); } });
      $$(`.tgrid [data-r="${a}"],.tgrid [data-c="${b}"]`, v).forEach(e => e.classList.add('hot'));
      if (beside()) { info.replaceChildren(); tell(info, q, a, b, F.clamp((info.clientWidth - 180) / 200, .6, 1.45)); return; }
      if (!tapped) return;
      const l = F.layer(`<div class="card dialog teach fact sadu" role="dialog" aria-label="${a} × ${b}"><button class="round xbtn" data-x aria-label="إغلاق">${A.icon('close')}</button></div>`, {close: true, cls: 'low'}); tell($('.fact', l.el), q, a, b); $('[data-x]', l.el).onclick = () => { F.sfx('tap'); F.audio.hush(); l.close(); };
    };
    $$('.tgrid button', v).forEach(b => b.onclick = () => { F.sfx('pop'); show(+b.dataset.a, +b.dataset.b, true); });
    if (cur && beside()) show(...cur); else info.innerHTML = `<div class="tempty"><div class="tf">${A.fannouk({crop: 'bust', mood: 'joy'})}</div><p>${F.t(hide ? '{فكّر في الجواب أولًا، ثم المس المربع لتتأكد|فكّري في الجواب أولًا، ثم المسي المربع لتتأكدي}.' : '{المس|المسي} أي مربع، وسأريك صورته وأسهل طريق إليه.')}</p><b>${F.t(`أتقنّا ${F.num(known)} من ${F.num(facts.length)}`)}</b></div>`;
  };
  const board = v => {
    const [x, y] = marks, both = y ? F.range(1, 100).filter(n => n % x === 0 && n % y === 0) : [];
    v.innerHTML = `<div class="tcols"><div class="card tcard"><div class="hundred" dir="${F.dir()}">${F.range(1, 100).map(n => { const p = n % x === 0, q = y && n % y === 0; return `<span class="${p && q ? 'pq' : p ? 'p' : q ? 'q' : ''}" style="--d:${n}">${F.num(n)}</span>`; }).join('')}</div></div>
      <div class="card sadu tinfo"><p class="label">${F.t('{اختر|اختاري} جدولًا أو جدولين')}</p><div class="tbs">${F.range(2, 12).map(t => `<button data-t="${t}" class="${t === x ? 'p' : t === y ? 'q' : ''}" aria-pressed="${marks.includes(t)}">${F.num(t)}</button>`).join('')}</div>
      <p class="why">${F.t(y ? (both.length ? `المشترك بين جدولي ${F.num(x)} و${F.num(y)}: ${both.slice(0, 6).map(F.num).join('، ')}${both.length > 6 ? '…' : ''}` : `لا يوجد عدد مشترك حتى ١٠٠.`) : PATTERN[x])}</p></div></div>`;
    $$('[data-t]', v).forEach(b => b.onclick = () => { const t = +b.dataset.t; if (marks.includes(t)) { if (marks.length === 1) { F.sfx('bad'); return; } marks = marks.filter(m => m !== t); } else marks = [...marks, t].slice(-2); F.sfx('pop'); board(v); });
  };
  draw();
};

/* ---------- the wardrobe ---------- */
const SLOTS = {head: 'الرأس', face: 'العينان', neck: 'الرقبة', back: 'الظهر'};
/* where each item sits in Fannouk's own drawing, so the shelf can show it large */
const CROP = {'shemagh': '28 46 185 136', 'ghutra': '28 46 185 136', 'straw': '34 26 172 76', 'crown': '65 15 110 79', 'flower': '52 44 136 55', 'winter': '56 9 128 95', 'diver': '34 96 173 58', 'shades': '37 104 167 46', 'mask': '40 98 160 52', 'star': '54 93 133 62', 'scarf': '64 172 111 84', 'medal': '80 172 81 83', 'bowtie': '77 177 86 40', 'cape': '22 172 196 113', 'bisht': '34 171 172 113', 'pack': '58 164 124 96', 'wings': '0 153 240 79', 'rocket': '48 156 144 119', 'space': '18 26 205 189', 'phones': '25 41 190 119'};
F.screens.closet = root => {
  const box = F.page(root, 'closet', 'خزانة فنّوك', {right: F.pearls(), color: '#e4f2dc'}), me = F.me; let slot = 'head', trying = null;
  box.innerHTML = `<div class="closet2"><div class="mirror"><div class="who"></div><div class="buy"></div></div><div class="racks"><div class="seg slots">${[...Object.entries(SLOTS), ['fur', 'اللون']].map(([k, n]) => `<button data-slot="${k}">${n}</button>`).join('')}</div><div class="rack"></div></div></div>`;
  const who = $('.who', box), buy = $('.buy', box), rack = $('.rack', box), purse = $('[data-pearls]', root);
  const outfit = () => trying ? {...me.wear, [A.wear[trying].slot]: trying} : me.wear;
  const look = (mood = 'joy', pose = 'stand') => { who.innerHTML = A.fannouk({wear: outfit(), mood, pose}); purse.textContent = F.num(me.pearls); };
  const wear = k => { const s = A.wear[k].slot; if (me.wear[s] === k) delete me.wear[s]; else me.wear[s] = k; F.save(); };
  const draw = () => {
    $$('[data-slot]', box).forEach(b => b.setAttribute('aria-pressed', b.dataset.slot === slot));
    if (slot === 'fur') { rack.innerHTML = Object.entries(A.furs).map(([k, f]) => `<button class="item ${me.fur === k ? 'on' : ''}" data-fur="${k}"><span class="ipic">${A.fannouk({crop: 'bust', fur: k, wear: {}})}</span><b>${f.n}</b></button>`).join(''); $$('[data-fur]', rack).forEach(b => b.onclick = () => { F.sfx('pop'); me.fur = b.dataset.fur; F.save(); trying = null; draw(); }); }
    else {
      rack.innerHTML = Object.entries(A.wear).filter(([, w]) => w.slot === slot).map(([k, w]) => { const own = me.own.includes(k); return `<button class="item ${me.wear[slot] === k ? 'on' : ''} ${trying === k ? 'try' : ''}" data-k="${k}"><span class="ipic"><svg viewBox="${CROP[k] || '0 0 240 290'}" aria-hidden="true">${w.d()}</svg></span><b>${w.n}</b>${own ? `<small>${me.wear[slot] === k ? 'يلبسه الآن' : 'في الخزانة'}</small>` : `<small class="cost ${me.pearls >= w.price ? '' : 'far'}">${A.pearl}${F.num(w.price)}</small>`}</button>`; }).join('');
      $$('[data-k]', rack).forEach(b => b.onclick = () => { const k = b.dataset.k; if (me.own.includes(k)) { F.sfx('flip'); trying = null; wear(k); } else { F.sfx('pop'); trying = trying === k ? null : k; } draw(); });
    }
    look(); buy.replaceChildren(); if (!trying) return;
    const w = A.wear[trying], lack = w.price - me.pearls;
    if (lack > 0) { buy.append(el(`<div class="say">${F.t(`ينقصنا ${F.num(lack)} ${A.pearl} فقط. كل لعبة تقرّبنا!`)}</div>`)); return; }
    const b = el(`<button class="btn sun big">${A.pearl} ${F.num(w.price)} ${F.t('{اشترِ|اشتري}')}</button>`); buy.append(b);
    b.onclick = () => { const k = trying; me.pearls -= w.price; me.own.push(k); trying = null; me.wear[w.slot] = k; F.save(); F.sfx('open'); F.confetti(60, .5, .4); draw(); look('joy', 'cheer'); };
  };
  $$('[data-slot]', box).forEach(b => b.onclick = () => { F.sfx('tap'); slot = b.dataset.slot; trying = null; draw(); });
  draw();
};

/* ---------- the album ---------- */
F.screens.album = root => {
  const list = F.friendList(), got = list.filter(f => f.got).length, box = F.page(root, 'album', 'الأصدقاء', {right: `<span class="pill">${A.icon('album')}${F.q(`${got} / ${list.length}`)}</span>`, color: '#fde6df'});
  const card = f => { const i = list.indexOf(f); return `<button class="friend ${f.got ? '' : 'far'}" data-i="${i}"><span class="fpic2">${f.type === 'boss' ? A.boss(f.k, 'friend') : A.animal(f.k)}</span><b>${f.got ? f.name : f.type === 'boss' ? '؟' : `${A.star(1)} ${F.num(f.at)}`}</b></button>`; };
  box.innerHTML = `<h2 class="alb">كانوا وحوشًا وصاروا أصدقاء</h2><div class="friends">${list.filter(f => f.type === 'boss').map(card).join('')}</div>${F.monsters().length ? `<h2 class="alb">وحوش من صنعي</h2><div class="friends">${F.monsters().map(F.monsterCard).join('')}</div>` : ''}<h2 class="alb">حيوانات من حولنا</h2><div class="friends">${list.filter(f => f.type === 'animal').map(card).join('')}</div>`;
  F.wireMonsters(box); $$('[data-i]', box).forEach(b => b.onclick = () => {
    const f = list[+b.dataset.i]; F.sfx(f.got ? 'pop' : 'tap');
    if (!f.got) { F.toast(root, f.type === 'boss' ? `ينتظرك في ${f.world}` : F.t(`ينضم إليك عند ${F.num(f.at)} نجمة. معك الآن ${F.num(F.totalStars())}.`)); return; }
    const l = F.layer(`<div class="card newfriend sadu" role="dialog" aria-label="${f.name}"><button class="round xbtn" data-x aria-label="إغلاق">${A.icon('close')}</button><div class="pic popin">${f.type === 'boss' ? A.boss(f.k, 'friend') : A.animal(f.k)}</div><h2>${f.name}</h2>${f.kind ? `<p class="kindn">${f.kind}</p>` : ''}<p class="ftx">${F.t(f.fact)}</p><p class="fmath">${F.t(f.math)}</p></div>`, {close: true});
    $('[data-x]', l.el).onclick = () => { F.sfx('tap'); l.close(); };
  });
};
})();
