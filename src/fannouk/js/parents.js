/* parents.js — the grown-ups' corner: what the child knows, what to practise, settings, and the certificate */
(() => {
'use strict';
const F = window.F, A = F.art, {$, $$, el} = F;

/* ---------- the gate: a year of birth, checked here and never kept ---------- */
F.parentsGate = () => {
  const l = F.layer(`<div class="card dialog sadu" role="dialog" aria-label="ركن الوالدين"><button class="round xbtn" data-x aria-label="إغلاق">${A.icon('close')}</button><h2>هذا الركن للكبار</h2><p>اكتب سنة ميلادك لتدخل. لا نحفظها.</p><input class="field" id="gate-year" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="سنة الميلاد" placeholder="${F.num(1988)}"><p class="gmsg" role="status"></p><div class="row"><button class="btn sea" data-go>دخول</button></div></div>`, {close: true});
  const f = $('.field', l.el), now = new Date().getFullYear(), hijri = Math.floor((now - 622) * 1.0307);
  const go = () => { const y = F.toInt(f.value), age = y > 1800 ? now - y : hijri - y; if (y > 1250 && age >= 18 && age < 110) { F.sfx('good'); l.close(); F.show('parents'); } else { F.sfx('bad'); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); $('.gmsg', l.el).textContent = 'هذا الركن لمن عمره ١٨ سنة أو أكثر.'; } };
  $('[data-x]', l.el).onclick = () => { F.sfx('tap'); l.close(); }; $('[data-go]', l.el).onclick = go; f.onkeydown = e => { if (e.key === 'Enter') go(); }; f.focus({preventScroll: true});
};

/* ---------- numbers behind the page ---------- */
const TIMES = {one: 'مرة واحدة', two: 'مرتان', twog: 'مرتين', few: 'مرات', many: 'مرة', hundred: 'مرة'}, QS = {one: 'سؤال واحد', two: 'سؤالان', twog: 'سؤالين', few: 'أسئلة', many: 'سؤالًا', hundred: 'سؤال'};
const parse = k => { const m = /^([md])(\d+)x(\d+)$/.exec(k); return m && {k, op: m[1], a: +m[2], b: +m[3], q: m[1] === 'm' ? F.Q.mul(+m[2], +m[3]) : F.Q.div(+m[2], +m[3])}; };
const MUL = F.range(1, 10).flatMap(a => F.range(a, 10).map(b => F.mkey(a, b))), DIV = F.range(2, 10).flatMap(d => F.range(1, 10).map(q => F.dkey(d, q)));
const lastDays = n => F.range(0, n - 1).map(i => { const d = new Date(); d.setDate(d.getDate() - (n - 1 - i)); const k = F.today(d); return {d, k, r: F.me.days[k] || {q: 0, ok: 0}}; });
/* one tooltip for both charts; everything it says is also on the page or read out on tap */
const tips = root => {
  const t = el('<div class="tipbox" role="status" hidden></div>'); root.append(t);
  const show = e => { const m = e.target.closest?.('[data-tip]'); if (!m) { t.hidden = true; return; } const [a, b] = m.dataset.tip.split('|'); t.replaceChildren(Object.assign(document.createElement('b'), {textContent: a}), Object.assign(document.createElement('span'), {textContent: b || ''})); t.hidden = false; const r = m.getBoundingClientRect(), p = root.getBoundingClientRect(), w = t.offsetWidth; t.style.left = F.clamp(r.left - p.left + r.width / 2 - w / 2, 8, p.width - w - 8) + 'px'; const top = r.top - p.top - t.offsetHeight - 8; t.style.top = (top < 8 ? r.bottom - p.top + 8 : top) + 'px'; };
  root.addEventListener('pointerover', show); root.addEventListener('focusin', show); root.addEventListener('pointerleave', () => { t.hidden = true; }); $('.pbody', root)?.addEventListener('scroll', () => { t.hidden = true; }, {passive: true});
};
const say = q => (F.isAr() ? '\u200f' : '\u200e') + q.full.map(p => typeof p === 'number' ? F.num(p) : p).join(' ');

F.screens.parents = root => {
  if (!F.me) F.me = F.root.players.find(p => p.id === F.root.cur) || F.root.players[0] || null;
  const box = F.page(root, null, 'ركن الوالدين', {color: '#e8f1f4'}); root.firstChild.prepend(el(`<button class="round" data-back aria-label="رجوع">${A.icon('back')}</button>`));
  $('[data-back]', root).onclick = () => { F.sfx('tap'); F.me ? F.show(F.me.seen.story ? 'map' : 'title') : F.show('title'); };
  const share = '<div class="shares"><claude-share></claude-share></div>'; $('.phead', root).append(el(share));
  if (!F.me) { box.innerHTML = '<div class="card pcard"><h2>لا يوجد لاعب بعد</h2><p>ابدأ المغامرة أولًا، ثم عد إلى هنا لتتابع التقدّم.</p></div>'; return; }
  const me = F.me, facts = Object.entries(me.facts).map(([k, f]) => ({...parse(k), f})).filter(x => x.q), sum = (l, f) => l.reduce((n, x) => n + f(x), 0);
  const n = sum(facts, x => x.f.n), ok = sum(facts, x => x.f.k), gold = l => l.filter(k => F.level(k) === 'gold').length, week = lastDays(7).filter(x => x.r.q > 0).length, two = lastDays(14), top = Math.max(...two.map(x => x.r.q), 1);
  const weak = facts.filter(x => x.f.k < x.f.n && x.f.b < 4).sort((x, y) => (x.f.b - y.f.b) || (x.f.k / x.f.n - y.f.k / y.f.n)).slice(0, 6), step = F.nextStage(); let op = 'm';
  box.innerHTML = `${F.root.players.length > 1 ? `<div class="seg wide2 plist">${F.root.players.map(p => `<button data-pl="${p.id}" aria-pressed="${p === me}"></button>`).join('')}</div>` : ''}
    <div class="tiles4">${[[`${F.num(week)}<small> من ${F.num(7)}</small>`, 'أيام اللعب في آخر أسبوع'], [F.num(n), 'سؤالًا أُجيب عنه'], [n ? F.num(Math.round(ok / n * 100)) + (F.isAr() ? '٪' : '%') : '—', 'من الإجابات صحيحة'], [`${F.num(F.totalStars())}<small> من ${F.num(F.maxStars)}</small>`, 'نجمة في الرحلة']].map(([v, t]) => `<div class="card stat"><b>${v}</b><span>${t}</span></div>`).join('')}</div>
    <div class="pgrid"><section class="card pcard"><h2>خريطة الإتقان</h2><div class="seg opseg"><button data-op="m" aria-pressed="true">الضرب</button><button data-op="d" aria-pressed="false">القسمة</button></div><p class="sub" data-sum></p><div class="heat"></div>${F.legend()}<p class="note">«أتقنّاها» تعني إجابات صحيحة وسريعة في أيام مختلفة، لا في جلسة واحدة.</p></section>
    <section class="card pcard"><h2>الأسئلة في آخر أسبوعين</h2>${n ? `<div class="cols" style="--top:${top}">${two.map((x, i) => `<div class="colw" tabindex="0" data-tip="${F.esc(F.count(x.r.q, QS, 'n'))}|${F.esc(`${DAY[x.d.getDay()]} ${F.num(x.d.getDate())}${x.r.q ? ` · الصحيح ${F.num(x.r.ok)}` : ''}`)}">${x.r.q === top ? `<em>${F.num(x.r.q)}</em>` : ''}<i style="height:${x.r.q ? Math.max(4, x.r.q / top * 100) : 0}%"></i><small>${i % 2 ? F.num(x.d.getDate()) : ''}</small></div>`).join('')}</div>` : '<p class="sub">ستظهر هنا الأسئلة بعد أول لعبة.</p>'}<p class="sub">${step ? `المحطة القادمة: «${step.n}» في ${F.worlds[step.w].name}.` : 'اكتملت كل المحطات!'}</p>
      <h2 class="h2b">يحتاج إلى تدريب</h2>${weak.length ? `<ul class="weak">${weak.map(x => `<li>${F.eq(x.q.full, 'sm')}<span>${F.t(F.explain(x.q))}</span><small>${F.t(`الصحيح ${F.num(x.f.k)} من ${F.num(x.f.n)}`)}</small></li>`).join('')}</ul>` : `<p class="sub">${n ? 'لا توجد حقائق صعبة الآن.' : 'سنعرضها بعد أن نتعرّف إلى مستوى اللاعب.'}</p>`}</section>
    <section class="card pcard"><h2>كيف تساعد في البيت؟</h2><ul class="tips"><li><b>قليل كل يوم.</b> عشر دقائق يوميًا أثبت من ساعة في نهاية الأسبوع، و«نجوم اليوم» مصمّمة لذلك.</li><li><b>اسأل عن الطريقة.</b> «كيف عرفت؟» أنفع من «كم الجواب؟»، فاللعبة تعلّم طرقًا مثل الضِّعف ونصف العشرة.</li><li><b>اربط الضرب بالبيت.</b> كم رِجلًا لخمسة كراسي؟ وكيف نوزّع ٢٤ تمرة على ٦ ضيوف؟ وفي صفحة التحديات «مهمة في البيت» جديدة كل يوم.</li><li><b>الخطأ جزء من التعلّم.</b> كل سؤال أخطأ فيه يعود بعد قليل، ثم في الأيام التالية حتى يثبت.</li></ul></section>
    <section class="card pcard"><h2>الإعدادات</h2><label class="flabel" for="p-name">الاسم</label><input class="field" id="p-name" maxlength="14" autocomplete="off"><div class="seg" data-set="g"><button data-v="m">بطل</button><button data-v="f">بطلة</button></div><p class="flabel">شكل الأرقام</p><div class="seg" data-set="digits"><button data-v="ar">١٢ ÷ ٣ = ٤</button><button data-v="en"><bdi dir="ltr">12 ÷ 3 = 4</bdi></button></div>
      <div class="sets"><button class="setrow" data-snd="sfx" aria-pressed="${F.root.sfx}">${A.icon('sfx')}<span>المؤثرات</span><i></i></button><span class="speak setwrap"><button class="setrow" data-snd="voice" aria-pressed="${F.root.voice}">${A.icon('speak')}<span>صوت الراوي</span><i></i></button></span><button class="setrow" data-openall aria-pressed="${me.open}">${A.icon('lock')}<span>افتح كل العوالم<small>لمن يعرف بعض الجداول ويريد أن يبدأ من مكان آخر</small></span><i></i></button></div>
      <div class="row prow"><button class="btn sun" data-cert>الشهادة</button><button class="btn plain" data-new>لاعب جديد</button><button class="btn plain" data-reset>ابدأ من جديد</button><button class="btn plain warn" data-del>احذف اللاعب</button></div><p class="note" data-sync></p></section></div>`;
  $$('[data-pl]', box).forEach(b => { b.textContent = F.root.players.find(p => p.id === b.dataset.pl).name; b.onclick = () => { F.sfx('tap'); F.usePlayer(F.root.players.find(p => p.id === b.dataset.pl)); F.show('parents'); }; });
  const heat = () => {
    const m = op === 'm', keys = m ? MUL : DIV; $('[data-sum]', box).textContent = F.t(`أتقن ${F.num(gold(keys))} من ${F.num(keys.length)} حقيقة`);
    $('.heat', box).innerHTML = `<div class="tgrid" style="--n:11" dir="${F.dir()}"><b>${m ? '×' : '÷'}</b>${F.range(1, 10).map(b => `<b>${F.num(b)}</b>`).join('')}${F.range(m ? 1 : 2, 10).map(a => `<b>${F.num(a)}</b>${F.range(1, 10).map(b => { const q = m ? F.Q.mul(a, b) : F.Q.div(a, b), f = me.facts[q.key], lv = F.level(q.key); return `<span class="lv-${lv}" tabindex="0" data-tip="${F.esc(say(q))}|${F.esc(f ? `${F.LEVELS[lv]} · الصحيح ${F.num(f.k)} من ${F.num(f.n)}${f.t ? ` · نحو ${F.num(Math.max(1, Math.round(f.t / 1000)))} ث` : ''}` : F.LEVELS.new)}">${F.num(m ? a * b : b)}</span>`; }).join('')}`).join('')}</div>${m ? '' : `<p class="note">الصف هو المقسوم عليه، والعدد في المربع هو الجواب. مثلًا: ${F.q('42 ÷ 7 = 6')} في صف ${F.num(7)}.</p>`}`;
  };
  heat(); $$('[data-op]', box).forEach(b => b.onclick = () => { F.sfx('tap'); op = b.dataset.op; $$('[data-op]', box).forEach(x => x.setAttribute('aria-pressed', x === b)); heat(); });
  tips(root); F.wireSound(box);
  const name = $('#p-name', box); name.value = me.name; name.oninput = () => { if (name.value.trim()) { me.name = name.value.trim(); F.save(); } };
  $$('[data-set]', box).forEach(g => $$('button', g).forEach(b => { b.setAttribute('aria-pressed', me[g.dataset.set] === b.dataset.v); b.onclick = () => { F.sfx('tap'); me[g.dataset.set] = b.dataset.v; F.save(); F.show('parents'); }; }));
  $('[data-openall]', box).onclick = e => { const b = e.currentTarget; F.sfx('tap'); me.open = !me.open; F.save(); b.setAttribute('aria-pressed', me.open); };
  $('[data-cert]', box).onclick = () => { F.sfx('tap'); F.certificate(); };
  $('[data-new]', box).onclick = () => { F.sfx('tap'); if (F.root.players.length >= 5) F.toast(root, F.t('أكثر عدد من اللاعبين هو ٥.')); else F.show('setup'); };
  $('[data-reset]', box).onclick = async () => { F.sfx('tap'); if (await F.confirm({title: `نبدأ رحلة ${F.esc(me.name)} من جديد؟`, text: 'تُمسح النجوم واللؤلؤ والأصدقاء وسجل الإتقان. لا يمكن التراجع.', yes: 'لا، أبقها', no: 'نعم، امسحها'})) return; const f = F.newPlayer(); F.root.players[F.root.players.indexOf(me)] = Object.assign(f, {id: me.id, name: me.name, g: me.g, fur: me.fur, digits: me.digits}); F.usePlayer(f); F.show('parents'); };
  $('[data-del]', box).onclick = async () => { F.sfx('tap'); if (await F.confirm({title: `نحذف ${F.esc(me.name)}؟`, text: 'يُحذف اللاعب وكل تقدّمه. لا يمكن التراجع.', yes: 'لا، أبقه', no: 'نعم، احذف'})) return; F.root.players = F.root.players.filter(p => p !== me); F.cloud?.drop?.(me.id); F.usePlayer(F.root.players[0] || null); F.show(F.me ? 'parents' : 'title'); };
  const sync = $('[data-sync]', box), upd = () => { sync.textContent = F.cloud?.on ? 'التقدّم محفوظ في حسابك، ويظهر على أجهزتك الأخرى.' : 'التقدّم محفوظ على هذا الجهاز.'; }; upd(); F.now.every(2000, upd);
};
const DAY = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

/* ---------- certificate ---------- */
const image = (svg, w, h) => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `)); });
const paint = async () => {
  const W = 1600, H = 1130, c = document.createElement('canvas'), g = c.getContext('2d'), me = F.me, champ = me.friends.includes('storm'), known = MUL.filter(k => F.level(k) === 'gold').length, done = Object.keys(me.stars).length;
  c.width = W; c.height = H; try { await Promise.all([document.fonts.load('700 90px Marhey', 'شهادة'), document.fonts.load('700 40px "Baloo Bhaijaan 2"', 'شهادة')]); } catch (e) { /* system fonts then */ }
  const [fox, bird] = await Promise.all([image(A.fannouk({mood: 'joy', pose: 'cheer'}), 360, 435), image(A.shaheen({mood: 'joy'}), 300, 330)]);
  g.fillStyle = '#12a5b5'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(34, 34); g.lineTo(W - 34, 34); g.lineTo(W - 34, H - 34); g.lineTo(34, H - 34); g.fill();
  const band = y => { for (let x = 34; x < W - 34; x += 60) { const e = Math.min(60, W - 34 - x); g.save(); g.beginPath(); g.rect(x, y, e, 34); g.clip(); g.fillStyle = '#c62f3e'; g.fillRect(x, y, 60, 34); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, y + 34); g.lineTo(x + 30, y); g.lineTo(x + 60, y + 34); g.fill(); g.fillStyle = '#1d1a22'; g.beginPath(); g.moveTo(x + 14, y + 34); g.lineTo(x + 30, y + 15); g.lineTo(x + 46, y + 34); g.fill(); g.restore(); } }; band(34); band(H - 68);
  g.textAlign = 'center'; g.direction = 'rtl'; const line = (t, y, font, col, max = 1180) => { let z = +/(\d+)px/.exec(font)[1]; g.font = font; while (g.measureText(t).width > max && z > 20) { z -= 4; g.font = font.replace(/\d+px/, z + 'px'); } g.fillStyle = col; g.fillText(t, W / 2, y); };
  const M = 'Marhey,"Baloo Bhaijaan 2",sans-serif', B = '"Baloo Bhaijaan 2",sans-serif', strip = s => F.t(s).replace(/<[^>]*>/g, '');
  line(champ ? 'شهادة بطولة الضرب والقسمة' : 'شهادة تقدّم في الضرب والقسمة', 205, `700 84px ${M}`, '#0a7382'); line(strip('تُمنح بكل فخر إلى {البطل|البطلة}'), 300, `600 42px ${B}`, '#48657a');
  line(me.name, 440, `700 130px ${M}`, '#e8384f', 1000); g.fillStyle = '#ffc93c'; g.fillRect(W / 2 - 260, 492, 520, 9);
  line(strip(champ ? '{أكمل|أكملت} رحلة العوالم العشرة، و{صادق|صادقت} وحوشها كلها.' : `{أكمل|أكملت} ${F.count(done, {one: 'محطة واحدة', two: 'محطتان', twog: 'محطتين', few: 'محطات', many: 'محطة', hundred: 'محطة'})} في رحلة مغامرة فنّوك.`), 575, `700 44px ${B}`, '#123047', 1100);
  line(strip(`${known > 2 ? `{وأتقن|وأتقنت} ${F.num(known)} حقيقة من جدول الضرب، ` : ''}{وجمع|وجمعت} ${F.count(F.totalStars(), {one: 'نجمة واحدة', two: 'نجمتان', twog: 'نجمتين', few: 'نجوم', many: 'نجمة', hundred: 'نجمة'})}.`), 645, `700 44px ${B}`, '#123047', 1100);
  const star = (x, y, r, col, dark) => { for (const [a, b] of [[0, col], [1, dark]]) { g.save(); if (a) { g.beginPath(); g.rect(x, y - r * 1.2, r * 1.3, r * 2.4); g.clip(); } g.beginPath(); for (let i = 0; i < 10; i++) { const q = i * Math.PI / 5 - Math.PI / 2, R = i % 2 ? r * .46 : r; g.lineTo(x + Math.cos(q) * R, y + Math.sin(q) * R); } g.closePath(); g.lineJoin = 'round'; g.lineWidth = r * .22; g.strokeStyle = b; g.fillStyle = b; g.stroke(); g.fill(); g.restore(); } }; star(W / 2, 790, 74, '#ffd34d', '#eaa21c'); star(W / 2 - 150, 815, 48, '#ffd34d', '#eaa21c'); star(W / 2 + 150, 815, 48, '#ffd34d', '#eaa21c');
  const d = new Date(); line('مغامرة فنّوك', 975, `700 52px ${M}`, '#0a7382'); line(F.num(`${d.getDate()} / ${d.getMonth() + 1} / ${d.getFullYear()}`), 1030, `700 34px ${B}`, '#48657a');
  if (fox) g.drawImage(fox, 1185, 700, 290, 350); if (bird) g.drawImage(bird, 140, 745, 264, 290); return c;
};
F.certificate = async () => {
  const c = await paint(), l = F.layer(`<div class="card dialog cert sadu" role="dialog" aria-label="الشهادة"><button class="round xbtn" data-x aria-label="إغلاق">${A.icon('close')}</button><h2>الشهادة</h2><img alt="شهادة باسم اللاعب"><p class="gmsg" role="status"></p><div class="row"><button class="btn sun" data-save>احفظ الصورة</button></div></div>`, {close: true});
  $('img', l.el).src = c.toDataURL('image/png'); $('[data-x]', l.el).onclick = () => { F.sfx('tap'); l.close(); }; const msg = $('.gmsg', l.el);
  $('[data-save]', l.el).onclick = async () => {
    F.sfx('tap'); const blob = await new Promise(r => c.toBlob(r, 'image/png')), filename = `شهادة ${F.me.name.replace(/[\\/:*?"<>|]/g, ' ')}.png`, d = await F.cap?.('downloads');
    if (d) { try { await d.save({filename, data: blob}); msg.textContent = 'تم الحفظ.'; } catch (e) { msg.textContent = 'لم تُحفظ الصورة. يمكنك الضغط عليها مطوّلًا لحفظها.'; } return; }
    if (window.claude) { msg.textContent = 'اضغط على الصورة مطوّلًا لحفظها.'; return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };
};
})();
