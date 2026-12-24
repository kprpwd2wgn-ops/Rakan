/* ===== ألعاب الساحة: من أنا؟ والذاكرة، وصح أم خطأ، وأين المكان؟ ونجوم الحروف ===== */
const HES = Object.values(HE), heDone = h => !!ST.h[h.id], heFirst = () => { const A = mixUp(HES.slice()); return [...A.filter(heDone), ...A.filter(h => !heDone(h))]; };
const SHE = ['khadija', 'sumayya', 'aisha', 'fatima', 'ummsalama', 'asma', 'nusayba', 'ummsulaym', 'safiyya', 'rufayda', 'asmaumays'];
const starsOf = (v, a, b) => v >= b ? 3 : v >= a ? 2 : 1;
/* ---------- من أنا؟ ---------- */
GM.whoami = {
  t: 'من أنا؟', ic: 'star', v: 'heaven:deep', dom: 1, count: 0,
  how: [['scroll', 'اقرأ التلميح، وخمّن من هو الصحابي'], ['lantern', 'كل تلميح جديد أسهل، لكنه ينقص نقاطك'], ['star', 'ثمانية نجوم تنتظر أن تعرف أسماءها']],
  fact: ['قال النبي ﷺ: «لا تسبّوا أصحابي». فنحن نحبّهم كلهم، ونتعلّم من كل واحد منهم.', ['buk 3673']],
  init(g) { g.L = heFirst().slice(0, 16); g.L = mixUp(g.L.filter(heDone).concat(g.L.filter(h => !heDone(h)).slice(0, 8)).slice(0, 8)); g.n = 0; g.ok = 0; g.chip('n', 'star', '١/٨'); g.chip('s', 'medal', '٠'); this.round(g); },
  round(g) {
    const h = g.h = g.L[g.n]; if (!h) return g.end({ st: starsOf(g.score, 330, 560), wait: 300, sub: `عرفتَ ${AR(g.ok)} من ${AR(8)}` }); g.k = 0; g.miss = 0; g.done = false; g.set('n', `${AR(g.n + 1)}/${AR(8)}`);
    const same = HES.filter(x => x !== h && SHE.includes(x.id) === SHE.includes(h.id)), op = mixUp([h, ...mixUp(same).slice(0, 3)]);
    g.gui.innerHTML = `<div class="wai"><div class="wst"><i></i><b>؟</b></div><ul class="wcl"></ul><div class="wop">${op.map(x => `<button class="op" data-h="${x.id}" data-q="1">${tk(x.t)}</button>`).join('')}</div><div class="wmo"><button class="bt w" data-more>${ob('lantern')}تلميح آخر</button></div></div>`;
    $$('[data-h]', g.gui).forEach(b => b.onclick = () => this.pick(g, b)); $('[data-more]', g.gui).onclick = () => { SFX.page(); this.clue(g); }; this.clue(g);
  },
  clue(g) { if (g.k >= 4 || g.done) return; const ul = $('.wcl', g.gui); ul.append(el(`<li><i>${AR(g.k + 1)}</i><span>${tk(g.h.clues[g.k])}</span></li>`)); g.k++; if (g.k >= 4) $('.wmo', g.gui).innerHTML = ''; ul.scrollTop = 9999; },
  pick(g, b) {
    if (g.done || b.disabled) return; const ok = b.dataset.h === g.h.id; if (!ok) { b.disabled = true; b.classList.add('no'); SFX.no(); g.miss++; if (g.miss < 2) return this.clue(g); } g.done = true; const p = ok ? Math.max(15, [100, 70, 45, 25][g.k - 1] - g.miss * 15) : 0; g.score += p; if (ok) { g.ok++; g.set('s', g.score); }
    $$('[data-h]', g.gui).forEach(x => x.classList.add(x.dataset.h === g.h.id ? 'ok' : 'dim')); const s = $('.wst', g.gui); s.classList.add('won'); s.innerHTML = `<i></i>${ob(g.h.ic)}`; if (ok) { SFX.ok(); burstAt(s, 46, { v: 420, cols: ['#FFE9B0', '#F2A21B', '#ffffff'] }); }
    $('.wmo', g.gui).innerHTML = `<div class="wan"><b>${tk(g.h.t)}</b><span>${tk(g.h.ti)}، ونتعلّم منه: ${tk(g.h.trait)}</span></div><button class="bt" data-nx>${g.n < 7 ? 'النجم التالي' : 'النتيجة'}${ico('next')}</button>`; if (SHE.includes(g.h.id)) $('.wan span', g.gui).textContent = `${tk(g.h.ti)}، ونتعلّم منها: ${tk(g.h.trait)}`; if (g.h.id === 'usayd' || g.h.id === 'muadhmuawwidh' || g.h.id === 'rafisamura' || g.h.id === 'hasanhusayn') $('.wan span', g.gui).textContent = `${tk(g.h.ti)}، ونتعلّم منهم: ${tk(g.h.trait)}`; $('[data-nx]', g.gui).onclick = () => { SFX.tap(); g.n++; this.round(g); };
  },
  bot(g) { g.bt = (g.bt || 0) + 1; if (g.bt % 14) return; const n = $('[data-nx]', g.gui); if (n) return n.click(); const b = $(`[data-h="${g.h.id}"]`, g.gui); if (b) b.click(); },
};
/* ---------- الذاكرة: الصحابي ولقبه ---------- */
GM.memory = {
  t: 'بطاقات الذاكرة', ic: 'cards', v: 'camp:dusk', dom: 1, count: 0, lv: ['٦ أزواج', '٨ أزواج', '١٠ أزواج'],
  how: [['cards', 'اقلب بطاقتين، وابحث عن الصحابي ولقبه'], ['feather', 'تذكّر أين رأيت كل بطاقة'], ['star', 'كلما قلّت محاولاتك زادت نجومك']],
  fact: ['قال أبو هريرة (ر): يا رسول الله، أسمع منك حديثًا كثيرًا وأنساه! فقال ﷺ: «ابسط رداءك»، ثم قال: «ضمّه». قال: فضممته، فما نسيت شيئًا بعده.', ['buk 119']],
  init(g) {
    const n = g.n = [6, 8, 10][g.lv], L = heFirst().filter(h => h.t.length < 24 && h.ti.length < 24), H = []; for (const h of mixUp(L.filter(heDone)).concat(L.filter(h => !heDone(h)))) if (H.length < n && !H.some(x => x.ic === h.ic || x.ti === h.ti)) H.push(h);
    g.cards = mixUp(H.flatMap(h => [{ h, k: 0 }, { h, k: 1 }])); g.mv = 0; g.got = 0; g.up = []; g.seen = {}; g.chip('m', 'steps', '٠'); g.chip('s', 'cards', `${AR(0)}/${AR(n)}`);
    g.gui.innerHTML = `<div class="mem">${g.cards.map((c, i) => `<button class="mc" data-i="${i}" data-q="1" aria-label="بطاقة"><span class="bk"></span><span class="fr ${c.k ? 'b' : 'a'}">${c.k ? ob(c.h.ic) : ''}<b>${tk(c.k ? c.h.ti : c.h.t)}</b></span></button>`).join('')}</div><p class="mtr"></p>`; $$('.mc', g.gui).forEach(b => b.onclick = () => this.flip(g, b)); this.size(g, g.W, g.H);
  },
  size(g, W, H) { const m = $('.mem', g.gui); if (!m || !g.cards) return; const N = g.cards.length, w = Math.min(W, 1100) - 24, h = H - 190; let best = [0, 1]; for (let c = 3; c <= 7; c++) { const r = Math.ceil(N / c), s = Math.min((w - (c - 1) * 10) / c, (h - (r - 1) * 10) / r / 1.120); if (s > best[0] + .5) best = [s, c]; } m.style.setProperty('--s', Math.floor(best[0]) + 'px'); m.style.gridTemplateColumns = `repeat(${best[1]},var(--s))`; },
  flip(g, b) {
    if (g.lock || b.classList.contains('up')) return; SFX.page(); b.classList.add('up'); g.up.push(b); if (g.up.length < 2) return; const [x, y] = g.up, a = g.cards[x.dataset.i], c = g.cards[y.dataset.i]; g.up = []; g.mv++; g.set('m', g.mv);
    if (a.h === c.h) { g.got++; setTimeout(() => { SFX.ok(); [x, y].forEach(z => { z.classList.add('won'); burstAt(z, 14, { v: 230 }); }); }, 330); g.set('s', `${AR(g.got)}/${AR(g.n)}`); const p = $('.mtr', g.gui); p.innerHTML = `<b>${tk(a.h.t)}</b> ${tk(a.h.ti)}: ${tk(a.h.trait)}`; p.classList.remove('on'); void p.offsetWidth; p.classList.add('on'); if (g.got === g.n) { const k = g.mv / g.n, st = k <= 1.800 ? 3 : k <= 2.700 ? 2 : 1; g.score = Math.max(40, Math.round(g.n * 100 * Math.min(1, 1.250 / k))); g.end({ st, wait: 1500, sub: `وجدتَ ${AR(g.n)} أزواج في ${AR(g.mv)} محاولة` }); } }
    else { g.lock = true; setTimeout(() => { [x, y].forEach(z => z.classList.add('sh')); }, 380); setTimeout(() => { [x, y].forEach(z => z.classList.remove('up', 'sh')); g.lock = false; }, g.auto ? 420 : 1150); }
  },
  bot(g) { g.bt = (g.bt || 0) + 1; if (g.bt % 10 || g.lock) return; const B = $$('.mc:not(.up)', g.gui); if (!B.length) return; if (g.up.length) { const h = g.cards[g.up[0].dataset.i].h, m = B.find(b => g.cards[b.dataset.i].h === h && Math.random() < .7); return (m || B[0]).click(); } B[Math.random() * B.length | 0].click(); },
};
/* ---------- صح أم خطأ السريعة ---------- */
GM.swift = {
  t: 'البرق: صح أم خطأ', ic: 'wind', v: 'desert:storm', dom: 1, go: 'أسرع!',
  how: [['hands', 'اسحب البطاقة يمينًا إذا كانت صحيحة'], ['scales', 'واسحبها يسارًا إذا كانت خاطئة'], ['star', 'أجوبة صحيحة متتالية تضاعف نقاطك']],
  fact: ['كان سلمة بن الأكوع (ر) سريعًا جدًا، حتى قال النبي ﷺ عنه: «خير رجّالتنا سلمة». أي: خير من يجري على قدميه.', ['mus 4678']],
  init(g) {
    const T = Object.values(QS).filter(q => q.k === 'tf').map(q => ({ q, t: q.q, y: !!q.y })), Q = quizFor(70, q => q.q.length < 78).map(q => { const y = Math.random() < .5; return { q, t: q.q, a: y ? q.o[0] : one(q.o.slice(1)), y }; }), N = heFirst().slice(0, 24).map(h => { const y = Math.random() < .5, o = y ? h : one(HES.filter(x => x !== h && x.ti !== h.ti && SHE.includes(x.id) === SHE.includes(h.id))); return { t: 'من هو؟ ' + h.ti, a: o.t, y, he: h }; });
    g.L = mixUp([...mixUp(T).slice(0, 10), ...Q.slice(0, 34), ...N.slice(0, 14)]); g.i = 0; g.T = 60; g.cmb = 0; g.ok = 0; g.max = 0; g.chip('c', 'fire', '×١'); g.chip('s', 'star', '٠'); g.gui.innerHTML = `<div class="swf"><div class="swk"></div><div class="sbt"><button class="bt no" data-y="0" data-q="1">${ico('close')}خطأ</button><button class="bt ok" data-y="1" data-q="1">${ico('check')}صح</button></div></div>`; $$('[data-y]', g.gui).forEach(b => b.onclick = () => this.ans(g, +b.dataset.y)); this.card(g);
  },
  card(g) {
    const x = g.x = g.L[g.i % g.L.length], n = el(`<div class="swc hot"><p>${tk(x.t)}</p>${x.a ? `<strong>${tk(x.a)}</strong>` : ''}<em class="y">صح</em><em class="n">خطأ</em></div>`); $('.swk', g.gui).append(n); g.nd = n; let p = null; const set = dx => { n.style.transform = `translateX(${dx}px) rotate(${dx * .06}deg)`; n.style.setProperty('--y', clamp(dx / 90, 0, 1)); n.style.setProperty('--n', clamp(-dx / 90, 0, 1)); };
    n.addEventListener('pointerdown', e => { if (!g.on || g.nd !== n) return; p = { x: e.clientX, d: 0 }; n.setPointerCapture(e.pointerId); n.style.transition = 'none'; }); n.addEventListener('pointermove', e => { if (p) { p.d = e.clientX - p.x; set(p.d); } }); const up = () => { if (!p) return; const d = p.d; p = null; n.style.transition = ''; if (Math.abs(d) > 70) this.ans(g, d > 0 ? 1 : 0); else set(0); }; n.addEventListener('pointerup', up); n.addEventListener('pointercancel', up);
  },
  ans(g, y) {
    if (!g.on || g.lock) return; const x = g.x, n = g.nd, ok = !!y === x.y; g.i++; if (x.q) note(x.q, ok); n.style.transition = ''; n.classList.add(ok ? 'ok' : 'no'); if (ok) { g.ok++; g.cmb++; g.max = Math.max(g.max, g.cmb); const k = Math.min(5, 1 + Math.floor(g.cmb / 3)); g.score += 10 * k; g.set('c', '×' + AR(k)); g.set('s', g.score); SFX.ok(); if (g.cmb % 3 === 0 && k > 1) g.say('×' + AR(k) + '!', 500); burstAt(n, 12, { v: 260 }); this.out(g, n, y); }
    else { g.cmb = 0; g.set('c', '×١'); SFX.no(); g.lock = true; const r = x.y ? 'هذا صحيح!' : x.he ? tk(x.he.t) : x.q.k === 'tf' ? 'هذا خطأ!' : 'الصواب: ' + tk(x.q.o[0]); n.insertAdjacentHTML('beforeend', `<div class="rt">${r}</div>`); setTimeout(() => { g.lock = false; if (!g.dead) this.out(g, n, y); }, g.auto ? 200 : 1500); }
  },
  out(g, n, y) { n.style.transform = `translate(${y ? 130 : -130}%,-20px) rotate(${y ? 16 : -16}deg)`; n.style.opacity = 0; setTimeout(() => n.remove(), 300); if (!g.over) this.card(g); },
  key(g, k) { if (k === 'right') this.ans(g, 1); if (k === 'left') this.ans(g, 0); },
  step(g, dt) { if (g.lock) return; g.T -= dt; g.bar(g.T / 60); if (g.T < 6 && Math.ceil(g.T) !== g.tk0) { g.tk0 = Math.ceil(g.T); SFX.tap(); } if (g.T <= 0) { SFX.big(); g.say('انتهى الوقت!', 1000); g.end({ st: starsOf(g.ok, 9, 18), wait: 1200, sub: `${AR(g.ok)} جوابًا صحيحًا، وأطول سلسلة ${AR(g.max)}` }); } },
  bot(g) { g.bt = (g.bt || 0) + 1; if (g.bt % 40 === 0) this.ans(g, Math.random() < .88 ? +g.x.y : +!g.x.y); },
};
/* ---------- أين المكان؟ ---------- */
const MPL = [['makkah', 'أين مكة المكرمة؟', 'البلد الحرام، وفيها الكعبة'], ['madinah', 'أين المدينة المنورة؟', 'شمال مكة، وإليها كانت الهجرة'], ['badr', 'أين وقعت غزوة بدر؟', 'بين مكة والمدينة، قرب البحر الأحمر'], ['khaybar', 'أين خيبر؟', 'شمال المدينة، وفيها الحصون والنخيل'], ['hunayn', 'أين وادي حنين؟', 'قريب من مكة، في طريق الطائف'], ['taif', 'أين الطائف؟', 'جنوب شرق مكة، وفوق الجبال'], ['tabuk', 'أين تبوك؟', 'في شمال الجزيرة، بعيدًا عن المدينة'], ['mutah', 'أين وقعت معركة مؤتة؟', 'في أرض الشام، شمال تبوك'], ['hijr', 'أين الحِجر، ديار ثمود؟', 'بين المدينة وتبوك'], ['sham', 'أين الشام؟', 'في أقصى الشمال'], ['hudaybiyah', 'أين الحديبية؟', 'غرب مكة، وقريبة منها جدًا']];
GM.mapfind = {
  t: 'أين المكان؟', ic: 'map', v: 'land:makkah+badr,madinah,khaybar', go: 'ابحث!',
  how: [['map', 'اقرأ السؤال، ثم المس المكان على الخريطة'], ['pin', 'كلما اقتربتَ من المكان زادت نقاطك'], ['compass', 'الشمال في الأعلى، والبحر على اليسار']],
  fact: ['كان النبي ﷺ لا يخبر الناس بالمكان الحقيقي حين يخرج لغزوة، إلا تبوك: أخبرهم بها ليستعدّوا، فالسفر بعيد والحرّ شديد.', ['buk 4418']],
  init(g) { g.map = new Land('land:makkah,sham'); Object.assign(g.map.M, { route: [], also: [], view: [130, 60, 960, 1470] }); g.map.plain = g.map.free = true; g.seen = []; const has = MPL.filter(m => LAND[m[0]]), A = mixUp(has.slice(2)); g.L = [...mixUp(has.slice(0, 2)), ...A.slice(0, 6)]; g.L = [g.L[0], ...g.L.slice(2, 5), g.L[1], ...g.L.slice(5)]; g.i = 0; g.ph = 'ask'; g.chip('n', 'pin', `${AR(1)}/${AR(8)}`); g.chip('s', 'star', '٠'); g.gui.innerHTML = '<div class="rq mq"></div>'; this.size(g, g.W, g.H); this.ask(g); },
  size(g, W, H) { if (!g.map) return; const wide = W > H * 1.150, top = wide ? 26 : 176, s = Math.min(W / 800, (H - top - 16) / 1400), cx = 545, y0 = 66 - top / s; g.wide = wide; g.map.M.view = [cx - W / s / 2, y0, cx + W / s / 2, y0 + H / s]; $('.rq', g.gui).classList.toggle('sd', wide); },
  ask(g) { const m = g.L[g.i]; if (!m) return g.end({ st: starsOf(g.score, 380, 600), wait: 300, sub: `نتيجتك ${AR(g.score)} من ${AR(800)}` }); g.ph = 'ask'; g.hit = null; g.set('n', `${AR(g.i + 1)}/${AR(8)}`); const b = $('.rq', g.gui); b.innerHTML = `<b>${tk(m[1])}</b><p>${tk(m[2])}</p>`; b.classList.add('on'); SFX.page(); },
  tap(g, x, y) {
    if (g.ph !== 'ask' || !g.map.inv) return; const m = g.L[g.i], [X, Y] = g.map.un(x, y), p = geo(...LAND[m[0]]), km = Math.hypot((X - p[0]) * 1.020, (Y - p[1]) * 1.110), s = km < 65 ? 100 : Math.max(0, Math.round((1 - (km - 65) / 560) * 90 / 5) * 5); g.hit = { x: X, y: Y, p, km, s, t: g.t }; g.ph = 'show'; g.wt = s === 100 ? 1.700 : 2.600; g.score += s; g.set('s', g.score); SFX.dig(); g.seen.push(m[0]);
    if (s === 100) { SFX.ok(); FX.burst(...(() => { const r = g.cv.getBoundingClientRect(); return [r.left + x, r.top + y]; })(), 30, { v: 340 }); g.pop(x, y - 40, 'في المكان تمامًا!', '#FFE3A8', 32); } else { if (s < 40) SFX.no(); g.pop(x, y - 40, s >= 60 ? 'قريب جدًا!' : s >= 30 ? 'قريب' : 'بعيد', '#FFE3A8', 30); } $('.rq', g.gui).innerHTML = `<b>${tk(LAND[m[0]][2] || m[1])}</b><p>${s === 100 ? 'أصبتَ!' : `بينك وبينه نحو ${AR(Math.max(10, Math.round(km / 10) * 10))} كيلومتر`}، +${AR(s)}</p>`;
  },
  step(g, dt) { if (g.ph === 'show') { g.wt -= dt; if (g.wt <= 0) { g.i++; this.ask(g); } } },
  bot(g) { if (g.ph !== 'ask') return; g.bt = (g.bt || 0) + 1; if (g.bt % 30) return; const p = geo(...LAND[g.L[g.i][0]]), q = g.map.px(p[0] + (Math.random() - .5) * 150, p[1] + (Math.random() - .5) * 150); this.tap(g, q[0], q[1]); },
  draw(g, c, W, H, now) {
    g.map.M.also = g.seen; g.map.draw(c, W, H, g.dpr, now); c.setTransform(g.dpr, 0, 0, g.dpr, 0, 0); const [L] = g.map.px(0, 0), [R] = g.map.px(1120, 0); for (const [x, w, d] of [[0, L, -1], [R, W - R, 1]]) if (w > 1) { c.fillStyle = '#14233f'; c.fillRect(x, 0, w, H); const e = d < 0 ? x + w : x; c.fillStyle = '#b3262e'; c.fillRect(d < 0 ? e - 16 : e, 0, 16, H); c.fillStyle = '#fff8ea'; for (let y = -8; y < H; y += 26) { poly(c, [[e, y], [e + d * 15, y + 13], [e, y + 26]]); c.fill(); } } const h = g.hit; if (h) { const u = easeOut(clamp((g.t - h.t) * 1.800, 0, 1)), a = g.map.px(h.x, h.y), b = g.map.px(...h.p), z = clamp(g.map.sc * 1.100, .7, 1.500); if (h.s < 100) { c.setLineDash([9, 7]); c.strokeStyle = '#7f151d'; c.lineWidth = 4; c.beginPath(); c.moveTo(...a); c.lineTo(lerp(a[0], b[0], u), lerp(a[1], b[1], u)); c.stroke(); c.setLineDash([]); } OBJ.put(c, 'pin', a[0], a[1] - 22 * back(Math.min(1, u * 1.500)), 50); if (u > .6) { const q = (u - .6) / .4; c.strokeStyle = '#1f7a54'; c.lineWidth = 5; c.globalAlpha = q; c.beginPath(); c.arc(b[0], b[1], 34 * z * (1.600 - q * .6), 0, TAU); c.stroke(); c.globalAlpha = 1; } }
    const q = [W - 44, H - 52]; c.save(); c.translate(...q); blob(c, 0, 0, 30, 30, 'rgba(255,248,234,.85)'); c.fillStyle = '#b3262e'; poly(c, [[0, -24], [7, 0], [-7, 0]]); c.fill(); c.fillStyle = '#4a2c26'; poly(c, [[0, 22], [7, 0], [-7, 0]]); c.fill(); txt(c, 'شمال', 0, -38, 17, '#4a2c26', { st: 'rgba(255,246,222,.95)', sw: 5 }); c.restore();
  },
};
/* ---------- نجوم الحروف ---------- */
const WRD = [['حمزة', 'أسد الله'], ['بلال', 'مؤذّن الرسول ﷺ'], ['خالد', 'سيف الله'], ['جعفر', 'ذو الجناحين'], ['سلمان', 'باحث عن الحق، جاء من بلاد فارس'], ['مصعب', 'معلّم المدينة'], ['حذيفة', 'حافظ السرّ'], ['صهيب', 'صاحب البيع الرابح'], ['خديجة', 'أول من آمن بالنبي ﷺ'], ['فاطمة', 'ابنة النبي ﷺ، الزهراء'], ['أسماء', 'ذات النطاقين'], ['عائشة', 'أم المؤمنين العالمة الذكية'], ['سمية', 'أول شهيدة في الإسلام'], ['أسامة', 'القائد الشاب'], ['زيد', 'حِبّ رسول الله ﷺ'], ['خباب', 'صانع السيوف'], ['عمر', 'الفاروق'], ['عثمان', 'ذو النورين'], ['بدر', 'يوم الفرقان'], ['أحد', 'الغزوة التي كان فيها الرماة على الجبل'], ['الخندق', 'حفروه حول المدينة'], ['خيبر', 'واحة الحصون والنخيل'], ['مؤتة', 'حمل رايتها ثلاثة قادة، ثم خالد'], ['حنين', 'الوادي الذي نادى فيه العباس'], ['تبوك', 'غزوة العُسرة'], ['مكة', 'بلد الكعبة'], ['المدينة', 'إليها هاجر النبي ﷺ'], ['الأنصار', 'أهل المدينة الذين استقبلوا المهاجرين'], ['لبيك', 'قالوها حين رجعوا في حنين'], ['الصدق', 'خُلُق نجا به كعب بن مالك']];
GM.words = {
  t: 'نجوم الحروف', ic: 'letter', v: 'heaven:night', go: 'اجمع!',
  how: [['moonbook', 'اقرأ السؤال، وفكّر في الكلمة'], ['star', 'المس نجوم حروفها بالترتيب قبل أن تنزل'], ['heart', 'لك ثلاثة قلوب، فلا تتعجّل']],
  fact: ['قال النبي ﷺ: «بلّغوا عني ولو آية». فالكلمة الواحدة قد تكون نورًا لغيرك.', ['buk 3461']],
  init(g) { g.st = new Scene('camp:night'); g.st.still = !!ST.set.lite; g.L = mixUp(WRD.slice()).sort((a, b) => a[0].length - b[0].length); const S = g.L.filter(w => w[0].length <= 4), M = g.L.filter(w => w[0].length === 5), B = g.L.filter(w => w[0].length > 5); g.L = [...mixUp(S).slice(0, 3), ...mixUp(M).slice(0, 2), ...mixUp(B).slice(0, 2)]; g.i = 0; g.hp = 3; g.lives(3); g.chip('s', 'star', '٠'); g.gui.innerHTML = '<div class="rq mq"></div><div class="wsl"></div>'; g.S = []; this.word(g); },
  word(g) { const w = g.L[g.i]; if (!w) return this.fin(g); g.w = [...w[0]]; g.k = 0; g.S = []; g.cl = 0; g.ln = []; g.wt = 0; $('.rq', g.gui).innerHTML = `<b>${tk(w[1])}</b>`; $('.rq', g.gui).className = 'rq mq on'; $('.wsl', g.gui).innerHTML = g.w.map(() => '<i></i>').join(''); g.sp = .2; SFX.page(); },
  fin(g) { g.end({ st: g.hp <= 0 ? 1 : g.hp === 3 ? 3 : 2, wait: 700, sub: g.hp > 0 ? `كتبتَ ${AR(g.i)} كلمات بالنجوم` : `كتبتَ ${cnt(g.i, 'كلمة', 'كلمتين', 'كلمات', 'كلمة')}، حاول مرة أخرى` }); },
  star(g) { const need = g.w[g.k], up = g.S.filter(s => !s.got); let ch; if (!up.some(s => s.ch === need) && Math.random() < .75) ch = need; else { const pool = [...g.w, ...'بتجحدرسعفقكلمنهوي']; ch = one(pool); } const N = Math.max(4, Math.min(8, Math.floor(g.W / 92))), used = up.filter(s => s.y < 330).map(s => s.c); let col = Math.random() * N | 0; for (let i = 0; i < N && used.includes(col); i++) col = (col + 1) % N; g.S.push({ ch, c: col, x: (col + .5) * g.W / N, y: g.top - 30, v: 34 + g.i * 5 + Math.random() * 14, ph: Math.random() * 9, r: Math.random(), hue: one(['#FFE9B0', '#BFE6FF', '#FFD0C0', '#D9F5C8']) }); },
  size(g, W, H) { g.top = 186; g.bot = H - 128; },
  step(g, dt) {
    if (g.wt > 0) { g.wt -= dt; if (g.wt <= 0) { g.i++; if (g.i >= g.L.length) return this.fin(g); this.word(g); } return; } g.sp -= dt; if (g.sp <= 0) { this.star(g); g.sp = Math.max(.42, .95 - g.i * .06); }
    for (const s of g.S) { if (s.got) continue; s.y += s.v * dt * (g.H / 844); s.x += Math.sin(g.t * 1.300 + s.ph) * 9 * dt; if (s.y > g.bot + 26) s.off = 1; } g.S = g.S.filter(s => !s.off);
  },
  tap(g, x, y) {
    if (g.wt > 0) return; let b = null, d = 48; for (const s of g.S) if (!s.got) { const q = Math.hypot(s.x - x, s.y - y); if (q < d) { d = q; b = s; } } if (!b) return; const same = (a, z) => a === z || /[أإاآ]/.test(a) && /[أإاآ]/.test(z);
    if (same(b.ch, g.w[g.k])) { b.got = g.t; b.k = g.k; g.ln.push([b.x, b.y]); g.k++; g.score += 10; g.set('s', g.score); const i = $$('.wsl i', g.gui)[b.k]; i.textContent = g.w[b.k]; i.className = 'ok'; SFX.hit({ f: 5200, f2: 7600, l: .12, v: .14 }); g.puff(b.x, b.y, 14, { c: ['#fff', '#FFE9B0'], v: 190, s: 4, l: .6 }); if (g.k === g.w.length) { g.score += 30; g.set('s', g.score); SFX.ok(); SFX.cheer(); g.say(g.w.join(''), 1200); g.wt = 1.700; g.S.forEach(s => { if (!s.got) s.off = 1; }); } }
    else { b.off = 1; g.hp--; g.lives(g.hp); SFX.no(); g.shake(8); g.puff(b.x, b.y, 10, { c: '#8fa3bd', v: 130, g: 260 }); if (g.hp <= 0) { g.say(g.w.join(''), 1500); this.fin(g); } }
  },
  bot(g) { g.bt = (g.bt || 0) + 1; if (g.bt % 22) return; const s = g.S.find(s => !s.got && s.ch === g.w[g.k] && s.y > g.top + 10); if (s) this.tap(g, s.x, s.y); },
  draw(g, c, W, H, now) {
    g.st.draw(c, W, H, g.dpr, now); c.setTransform(g.dpr, 0, 0, g.dpr, 0, 0); c.fillStyle = 'rgba(8,16,38,.34)'; c.fillRect(0, 0, W, H); const G = g.S.filter(s => s.got).sort((a, b) => a.k - b.k); if (G.length > 1) { c.strokeStyle = 'rgba(255,233,176,.8)'; c.lineWidth = 2.500; c.setLineDash([2, 7]); c.lineCap = 'round'; c.beginPath(); G.forEach((s, i) => i ? c.lineTo(s.x, s.y) : c.moveTo(s.x, s.y)); c.stroke(); c.setLineDash([]); }
    for (const s of g.S) { const R = 31, tw = .85 + Math.sin(now * 4 + s.ph) * .15, a = s.got ? .95 : clamp((s.y - g.top + 34) / 40, 0, 1) * clamp((g.bot + 30 - s.y) / 60, 0, 1); c.save(); c.globalAlpha = a; c.translate(s.x, s.y); const gl = c.createRadialGradient(0, 0, 4, 0, 0, R * 2.100); gl.addColorStop(0, fade(s.got ? '#FFD27A' : s.hue, .55 * tw)); gl.addColorStop(1, fade(s.hue, 0)); c.fillStyle = gl; c.fillRect(-R * 2.200, -R * 2.200, R * 4.400, R * 4.400); c.save(); c.rotate(Math.sin(now * .8 + s.ph) * .16); c.fillStyle = s.got ? '#F2A21B' : s.hue; c.strokeStyle = '#2b1b17'; c.lineWidth = 3; c.lineJoin = 'round'; const P5 = []; for (let i = 0; i < 10; i++) { const q = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * .66 : R * 1.200; P5.push([Math.cos(q) * r, Math.sin(q) * r]); } poly(c, P5); c.fill(); c.stroke(); c.restore(); txt(c, s.ch, 0, 1, 34, '#2b1b17'); c.restore(); }
  },
};
