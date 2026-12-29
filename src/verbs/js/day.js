/* ===== رحلة اليوم =====
   أربع محطات بالترتيب (نحو ربع ساعة): مراجعة ما حان وقته، ثم الدرس التالي، ثم «حوّل أنت» في أضعف اتجاه تعلّمه، ثم لعبة.
   تُصنع مرة في اليوم في ST.go = {d اليوم، i المحطة الحالية، L المحطات} وتُكمل من حيث توقف */
const KNOWN = () => DALL.filter(d => ST.L[{ pm: 'pm1', ma: 'ma1', pa: 'pa1', mp: 'mp1', am: 'am1', ap: 'ap1' }[d]]);
/* الأنواع التي تعلّمها، فلا يُسأل عن فعل مشاغب قبل درسه */
const KNOWK = () => { const K = ['sal']; [['pm3', 'fa3', 'faa'], ['pm4', 'afa'], ['pm5', 'wsl', 'taf'], ['ajw', 'ajw'], ['naq', 'naq'], ['mit', 'mit'], ['hmz', 'hmz'], ['mud', 'mud']].forEach(([l, ...k]) => { if (ST.L[l]) K.push(...k); }); return K; };
const weakK = () => { const K = KNOWN(), f = d => { const a = ST.D[d]; return a && a[1] > 3 ? a[0] / a[1] : .55; }; return K.sort((a, b) => f(a) - f(b))[0]; };
const DGAME = () => { const L = Object.keys(GAMES).filter(k => !GAMES[k].need || ST.L[GAMES[k].need]), n = Math.floor(new Date(day() + 'T12:00').getTime() / 864e5); return L.sort((a, b) => ((ST.G[a] || {}).n || 0) - ((ST.G[b] || {}).n || 0) || L.indexOf(a) - L.indexOf(b))[0] || L[n % L.length]; };
const plan = () => { if (!ST.go || ST.go.d !== day()) { const nx = nextL(); ST.go = { d: day(), i: 0, L: [['rev'], ['lesson', nx ? nx.id : one(LES.filter(l => l.b === 5)).id], ['do'], ['game', DGAME()]] }; SV.save(); } return ST.go; };
const STEPN = { rev: ['مراجعة', 'again'], lesson: ['درس', 'leaf'], do: ['حوّل أنت', 'hand'], game: ['لعبة', 'play'] };
const stepT = s => s[0] === 'lesson' ? LID[s[1]].t : s[0] === 'game' ? GAMES[s[1]].t : s[0] === 'rev' ? 'أفعال تعود إليك' : 'ثلاثة أفعال';
SCR.day = root => {
  const G = plan(), done = G.i >= G.L.length, d = today(); root.innerHTML = `${top1('رحلة اليوم')}<div class="dayw"><div class="perch"></div><ol class="stps">${G.L.map((s, i) => `<li class="${i < G.i ? 'done' : i === G.i ? 'now' : ''}"><i>${i < G.i ? ico('check') : ico(STEPN[s[0]][1])}</i><div><small>${STEPN[s[0]][0]}</small><b>${stepT(s)}</b></div></li>`).join('')}</ol>${done ? `<div class="rcard"><p class="rl"><b>أنهيت رحلة اليوم!</b></p><p class="mut">${streak() > 1 ? 'أيام متتالية: ' + AR(streak()) + '. ' : ''}غدًا رحلة جديدة.</p></div><div class="bts"><button class="bt g" data-a="go:games">${ico('play')}<span>العب</span></button><button class="bt w" data-a="go:home">${ico('home')}<span>الرئيسية</span></button></div>` : `<button class="bt g big puls" data-a="dstep">${ico('play')}<span>${G.i ? 'أكمل' : 'ابدأ'}</span></button>`}</div>`;
  const S = stageIn($('.perch', root), { solo: 1, t: 'pman'[G.i % 4] }); S.cls('hop', 700); if (done && !d.go) { d.go = 1; SV.save(); SFX.big(); FX.rain(130); }
};
ACT.dstep = () => { const s = plan().L[plan().i]; if (!s) return go('day'); if (s[0] === 'game') return go('game', s[1] + ':day', { swap: 1 }); go('dstep', s[0], { swap: 1 }); };
const stepDone = () => { const G = plan(); G.i = Math.min(G.L.length, G.i + 1); SV.save(); go('day', null, { swap: 1 }); };
SCR.dstep = (root, k) => {
  const s = plan().L[plan().i]; if (!s) return go('day', null, { swap: 1 }); let items;
  if (k === 'lesson') { const l = LID[s[1]]; PLAY(root, unroll(l.s), { end: P => { const st = grade3(P); starsUp('L', l.id, st); endScreen(root, { t: l.t, st, line: l.r, more: `<button class="bt g big" data-a="dnext">${ico('next')}<span>أكمل الرحلة</span></button>` }); } }); return () => { PL = null; }; }
  if (k === 'rev') { const D = due().slice(0, 6); items = D.map(([v, d]) => ['q', 'conv', { v, d }]); const K = KNOWN(), T = { k: KNOWK(), l: 1 }; while (items.length < 5) items.push(K.length ? ['q', 'conv', { ...T, d: one(K) }] : ['q', 'tense', { k: SA }]); }
  else { const d = weakK(), T = { k: KNOWK(), l: ST.L.pm6 ? 2 : 1 }; items = d ? Array.from({ length: 3 }, () => ['run', 'do', d, T]) : [['sort', 'tense', 9]]; }
  PLAY(root, items, { end: P => { const st = grade3(P); SV.save(); endScreen(root, { t: k === 'rev' ? 'انتهت المراجعة' : 'أحسنت التحويل', st, more: `<button class="bt g big" data-a="dnext">${ico('next')}<span>أكمل الرحلة</span></button>` }); } }); return () => { PL = null; };
};
ACT.dnext = stepDone;
