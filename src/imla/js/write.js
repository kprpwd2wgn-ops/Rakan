/* ===== الكتابة والتصحيح =====
   Pad سطر الكتابة ولوحة المفاتيح العربية (لوحتنا، أو لوحة الجهاز إذا اختارها من الإعدادات).
   Q.write يسمع الكلمة ويكتبها، وروبو يلوّن الحرف الخطأ ويقول سببه، ثم يصلحها الطفل بنفسه. */
const KEYS = ['ءأإآؤئىة', 'ضصثقفغعهخحج', 'شسيبلاتنمكط', 'ذدرزوظ'];
class Pad {
  constructor(host, o = {}) {
    this.o = o; this.v = ''; this.own = !ST.set.kb; const line = this.own ? '<div class="wl" role="textbox" aria-label="ما تكتبه"><span class="wt"></span><i class="cur"></i></div>' : `<input class="wl wi" lang="ar" dir="rtl" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-label="اكتب هنا">`;
    this.n = el(`<div class="pad ${o.long ? 'long' : ''}">${line}${this.own ? `<div class="kb" dir="ltr">${KEYS.map((r, i) => `<div class="kr r${i}">${[...r].map(c => `<button class="k" data-a="k" data-c="${c}">${c}</button>`).join('')}${i === 3 ? `<button class="k dl" data-a="k" data-c="del" aria-label="امسح">${ico('del')}</button>` : ''}</div>`).join('')}<div class="kr r4">${o.long ? '<button class="k pn" data-a="k" data-c=".">.</button><button class="k pn" data-a="k" data-c="؟">؟</button>' : ''}<button class="k sp" data-a="k" data-c=" ">مسافة</button><button class="k ok" data-a="k" data-c="ok">${ico('check')}<span>صحّح</span></button></div></div>` : `<div class="bts"><button class="bt" data-a="k" data-c="ok">${ico('check')}<span>صحّح</span></button></div>`}</div>`);
    host.append(this.n); this.n._pad = this; this.inp = $('.wi', this.n);
    if (this.inp) { this.inp.addEventListener('input', () => { this.v = this.inp.value; if (o.input) o.input(); }); this.inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); this.ok(); } }); setTimeout(() => { try { this.inp.focus({ preventScroll: true }); } catch (e) { } }, 60); }
    else { this.kd = e => { if (!this.n.isConnected) return document.removeEventListener('keydown', this.kd); if ($('.veil') || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Backspace') { e.preventDefault(); this.key('del'); } else if (e.key === 'Enter') { if (document.activeElement && document.activeElement.closest('button:not(.k)')) return; e.preventDefault(); this.ok(); } else if (/^[\u0621-\u064a .؟]$/.test(e.key) || e.key === 'لا' || e.key === 'لأ' || e.key === 'لإ' || e.key === 'لآ') { e.preventDefault();[...e.key].forEach(c => this.key(c)); } }; document.addEventListener('keydown', this.kd); }
    this.draw();
  }
  key(c) { if (this.lock) return; if (c === 'ok') return this.ok(); if (this.own) SFX.hit({ f: 1900, l: .02, v: .07 }); if (c === 'del') this.v = [...this.v].slice(0, -1).join(''); else if (c === ' ') { if (this.v && !this.v.endsWith(' ')) this.v += ' '; } else if ([...this.v].length < (this.o.long ? 90 : 18)) this.v += c; this.draw(); if (this.o.input) this.o.input(); }
  set(t) { this.v = t; if (this.inp) this.inp.value = t; this.draw(); }
  draw() { if (!this.own) return; $('.wt', this.n).textContent = this.v; this.n.classList.toggle('has', !!this.v.trim()); const w = $('.wl', this.n); w.scrollTop = w.scrollHeight; }
  ok() { if (this.lock) return; const t = tidy(this.v); if (!t) { toast('اكتب الكلمة أولًا'); return; } this.o.ok(t); }
  stop(l = true) { this.lock = l; this.n.classList.toggle('lock', l); }
}
ACT.k = (a, b) => { const p = b.closest('.pad'); if (p && p._pad) p._pad.key(b.dataset.c); };

/* ما كتبه حرفًا حرفًا: الخطأ بلون، والناقص خانة فارغة */
const diffHTML = steps => `<div class="dif">${steps.map(([k, g, r]) => k === '=' ? `<b>${g}</b>` : k === '~' ? `<b class="x">${g}</b>` : k === '-' ? '<b class="g">؟</b>' : k === '+' ? `<b class="p">${g}</b>` : `<b class="x">${[...g][0]}</b><b class="x">${[...g][1]}</b>`).join('')}</div>`;
const SLIP = {
  A: 'صوتها ألف، لكن أيّ ألف؟', Ay: 'نسمع ألفًا، فلا نضع نقطتين.', Yy: 'نسمع ياء، فنضع نقطتين.', C: 'انظر إلى الحرف الأخير: مفتوحة أم مربوطة؟', Cd: 'نسيتَ نقطتي التاء المربوطة!', Ch: 'هذه هاء، وليس فوقها نقط.', Co: 'التاء هنا في وسط الكلمة.',
  Bw: 'هنا همزة وصل: ألف بلا همزة.', Bq: 'هنا همزة قطع: نكتب الهمزة.', Bk: 'الهمزة تتبع حركتها: فوق أم تحت؟', D: 'الهمزة على كرسي آخر.', O: 'انظر إلى الحرف الملوّن.',
};
const slipText = (steps, slips) => { const s = slips.find(x => x !== 'O') || slips[0]; if (s !== 'O') return SLIP[s]; const k = steps.find(x => x[0] !== '='); return !k ? SLIP.O : k[0] === '-' ? 'ينقصها حرف.' : k[0] === '+' ? 'فيها حرف زائد.' : k[0] === 'x' ? 'حرفان تبادلا المكان.' : SLIP.O; };

/* سبب الخطأ مكتوبًا تحته سطرًا سطرًا */
const whyIn = async (box, L) => { const n = el('<div class="fbl"></div>'); box.append(n); for (const t of L) { n.innerHTML = `<p class="ln">${lineHTML(t).html}</p>`; if (!await sayLine(n.firstChild, t) || !n.isConnected) return; } };
/* كتابة كلمة: w المشكولة، o كائنها، shown ما يظهر قبل الكتابة */
const writeQ = (host, w, o, p, head) => {
  const heard = VO.has(p.say || w), say = p.say || w; qShell(host, heard ? 'اسمعها، ثم اكتبها' : 'انظر إليها جيدًا، ثم اكتبها', `<div class="plt qp wq1"><i class="scw a"></i><i class="scw b"></i>${head}<div class="look"></div>${hearBt(say)}</div>`); host.classList.add('hasPad'); const lk = $('.look', host); let tries = 0;
  /* بلا صوت: تظهر الكلمة لحظة ثم تختفي */
  const peek = async (ms = 2300) => { lk.innerHTML = `<div class="pw"><span class="wd">${w}</span></div>`; await wait(ms); if (lk.isConnected && !lk.dataset.keep) lk.innerHTML = '<button class="hint" data-a="peek">' + ico('eye') + '<span>أرني مرة أخرى</span></button>'; }; host._peek = () => peek(1600); if (!heard) { $$('.hr', host).forEach(x => x.remove()); peek(); } else if (!p.quiet) VO.say(say);
  const pad = new Pad($('.qz', host), {
    ok: async got => {
      const m = mark(got, w); $$('.fb,.difw', host).forEach(x => x.remove()); if (p.test) { p.first(m.ok, got); pad.stop(); SFX.clack(); return; } if (!tries) p.first(m.ok, got); tries++; host.classList.add('tried');
      if (m.ok) { pad.stop(); $('.pad', host).classList.add('gone'); lk.dataset.keep = 1; lk.innerHTML = `<div class="pw">${WD(o)}</div>`; $('.plt', host).classList.add('good'); SFX.stamp(); if (tries === 1) { burstAt($('.plt', host), 26); setTimeout(() => SFX.ok(), 120); } const go = await FB.show(host, o, tries === 1, tries === 1 ? linesOf(o) : [], { say: w, proof: tries === 1 ? 1 : 0, head: tries === 1 ? 0 : 'أصلحتَها!' }); return p.done(go && tries === 1); }
      SFX.no(); const t = slipText(m.steps, m.slips), d = el(`<div class="difw">${diffHTML(m.steps)}<p>${t}</p></div>`); $('.plt', host).after(d);
      if (tries >= 2) { lk.dataset.keep = 1; lk.innerHTML = `<div class="pw">${WD(o)}</div>`; pad.set(''); $('p', d).textContent = 'انظر إلى الكلمة الصحيحة، ثم اكتبها.'; }
      if (m.slips.some(x => x !== 'O')) whyIn(d, linesOf(o)); else VO.say(say);
    },
  }); return pad;
};
ACT.peek = (a, b) => { const h = b.closest('.qhost'); if (h && h._peek) h._peek(); };
Q.write = (o, host, p) => writeQ(host, o.w, o, p, `${picOf(o)}${o.m ? `<small>${o.m}</small>` : ''}`);
Q.writex = (j, host, p) => { const L = chop(j.z), i = L.map(y => y.c).lastIndexOf('ت'); writeQ(host, j.z, { t: 'C', w: j.z, i, c: 'ت', why: ['cx'] }, p, `<div class="jx"><span class="wd">${j.w}</span><b class="pl">+</b><span class="wd">${j.x}</span></div>`); };

/* ---------- الجملة: نقارنها كلمةً كلمة ---------- */
const PUN = /[.،؟!:«»]/g;
const pairs = (got, want) => {
  const a = tidy(got).replace(PUN, ' ').split(/\s+/).filter(Boolean), b = want.replace(PUN, ' ').split(/\s+/).filter(Boolean).map(w => [w, bare(w)]), n = a.length, m = b.length, near = (x, y) => { if (x === y) return 0; const s = align(x, y).filter(q => q[0] !== '=').length; return s <= Math.max(1, y.length / 2) ? .3 + s * .1 : 1.4; };
  const D = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => i ? (j ? 0 : i) : j)); for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i][j] = Math.min(D[i - 1][j - 1] + near(a[i - 1], b[j - 1][1]), D[i - 1][j] + 1, D[i][j - 1] + 1);
  const R = []; let i = n, j = m; const eq = (x, y) => Math.abs(x - y) < 1e-9; while (i || j) { if (i && j && eq(D[i][j], D[i - 1][j - 1] + near(a[i - 1], b[j - 1][1]))) { R.push([a[i - 1], b[j - 1][0]]); i--; j--; } else if (j && eq(D[i][j], D[i][j - 1] + 1)) { R.push(['', b[j - 1][0]]); j--; } else { R.push([a[i - 1], '']); i--; } } return R.reverse();
};
/* إملاء جملة: x من LINES */
Q.writeS = (x, host, p) => {
  const heard = VO.has(x.w); qShell(host, heard ? 'اسمع الجملة، ثم اكتبها' : 'اقرأ الجملة جيدًا، ثم اكتبها', `<div class="plt qp wq1 sent"><i class="scw a"></i><i class="scw b"></i><div class="look"></div>${hearBt(x.w)}</div>`); host.classList.add('hasPad'); const lk = $('.look', host), P = parts(x.txt); let tries = 0;
  const peek = async (ms = 4200) => { lk.innerHTML = `<div class="pw sm">${x.w}</div>`; await wait(ms); if (lk.isConnected && !lk.dataset.keep) lk.innerHTML = '<button class="hint" data-a="peek">' + ico('eye') + '<span>أرني مرة أخرى</span></button>'; }; host._peek = () => peek(3000); if (!heard) { $$('.hr', host).forEach(n => n.remove()); peek(); } else if (!p.quiet) VO.say(x.w);
  const pad = new Pad($('.qz', host), {
    long: 1, ok: async got => {
      const R = pairs(got, x.w), bad = R.filter(([g, w]) => g !== bare(w)); $$('.fb,.difw', host).forEach(n => n.remove()); if (!tries) { P.filter(q => q.on).forEach(q => { const o = wordIn(x, q.w), r = R.find(y => y[1].replace(PUN, '') === q.w); if (o.ref) p.word && p.word(o.ref, !!r && r[0] === bare(q.w)); }); p.first(!bad.length, got); } tries++; host.classList.add('tried');
      if (!bad.length) { pad.stop(); $('.pad', host).classList.add('gone'); lk.dataset.keep = 1; lk.innerHTML = `<div class="pw sm">${P.map(q => (q.on ? WD(wordIn(x, q.w)) : `<span class="wd">${q.w}</span>`) + q.post).join(' ')}</div>`; $('.plt', host).classList.add('good'); SFX.stamp(); burstAt($('.plt', host), 30); setTimeout(() => SFX.ok(), 120); host.append(el(`<div class="fb ok"><h3>${ico('check')}${tries === 1 ? 'جملة صحيحة كلها!' : 'أصلحتَها!'}</h3></div>`)); const r = await VO.say(x.w); if (r === 'none') await wait(700); return p.done(r !== 'stop' && tries === 1); }
      SFX.no(); const show = tries >= 2; const d = el(`<div class="difw"><div class="wbw">${R.map(([g, w]) => !w ? `<span class="p">${g}</span>` : !g ? `<span class="g">${show ? w : '؟'}</span>` : g === bare(w) ? `<span>${g}</span>` : `<span class="x">${show ? w : g}</span>`).join(' ')}</div><p>${show ? 'هذه الجملة الصحيحة. اكتبها مرة أخرى.' : cnt(bad.length, 'كلمة', 'كلمتان', 'كلمات') + (bad.length === 1 ? ' تحتاج إلى إصلاح.' : ' تحتاج إلى إصلاح.')}</p></div>`); $('.plt', host).after(d);
      const f = bad.find(([g, w]) => g && w), q = f && P.find(y => y.w === f[1].replace(PUN, '')); if (f) { const m = mark(f[0], f[1]); $('p', d).insertAdjacentHTML('afterend', `<div class="one">${diffHTML(m.steps)}<small>${slipText(m.steps, m.slips)}</small></div>`); if (q && q.on && m.slips.some(s => s !== 'O')) whyIn(d, linesOf(wordIn(x, q.w))); }
    },
  });
};
