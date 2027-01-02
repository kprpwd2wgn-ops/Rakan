/* ===== آلة التحويل =====
   Run يعرض تحويل فعل خطوة خطوة على المسرح: mode watch (شاهد، والطفل يضغط التالي) أو do (الطفل يختار كل خطوة).
   تستعمله شاشة الآلة والدروس ورحلة اليوم */
const OPI = { del: ['minus', 'حذف'], add: ['plus', 'زيادة'], har: ['har', 'حركة'], sub: ['swap', 'تبديل'], tell: ['eye', 'انتبه'] };
/* ما نقوله حين يخطئ في خطوة: سبب من WHY، وإلا فسطر الخطوة نفسه */
const WHYOF = { addYu: 'yu', addYa: 'ya', suk1: 'suk1', earD: 'ear', earK: 'ear', midK: 'midK', lastD: 'mLast', weakW: 'wkW', weakY: 'wkY', weakA: 'wkA', alifD: 'aD', alifK: 'aK', hamzaA: 'aH', suk: 'aLast', mudF: 'mudF', lastF: 'pLast', midF: 'pMid', open1: 'p1', ready: 'extra', need: 'noA', toA: 'pWk', toEndA: 'pWk', delYa: 'keepY', delHamza: 'keepH', delAlif: 'keepA', delWaw: 'keepW', drop: 'drop', hollow: 'hol' };
const PROMPT = s => { const a = s.ask; return a.k === 'del' ? 'الْمِسِ الحرف الذي نحذفه' : a.k === 'har' ? 'أيّ حركة نضع على الحرف الملوّن؟' : a.k === 'sub' ? 'ماذا يصير الحرف الملوّن؟' : a.k === 'yes' ? 'هل نزيد ألفًا في أوله؟' : a.opts === YAS ? 'أيّ ياء نزيد في أوله؟' : a.opts === ALS ? 'أيّ ألف نزيد في أوله؟' : 'أيّ حرف علة يعود؟'; };
class Run {
  constructor(host, v, from, to, o = {}) {
    Object.assign(this, { v, from, to, o, i: 0, bad: 0, why: '' }); VO.warm(v); this.S = STEPS(v, from, to); this.st = [v[FORM[from]], ...this.S.map(s => s.st)]; this.mode = o.mode || 'watch';
    this.n = el(`<section class="run"><div class="stg" data-t="${from}">${o.bare ? '' : `<div class="way"><span class="chip" data-t="${from}">${TN[from]}</span>${ico('next')}<span class="chip" data-t="${to}">${TN[to]}</span></div>`}<div class="dots" aria-hidden="true">${this.S.map(() => '<i></i>').join('')}</div></div><div class="rcard" aria-live="polite"></div><div class="rctl"></div></section>`);
    host.append(this.n); this.stage = stageIn($('.stg', this.n)); this.card = $('.rcard', this.n); this.ctl = $('.rctl', this.n); this.stage.svg.addEventListener('click', e => this.tapWord(e)); this.stage.word.plan(this.st); this.reset();
  }
  live() { return this.n.isConnected && !this.dead; }
  reset() { this.i = 0; this.bad = 0; this.wrongAt = -1; this.paint(); this.mode === 'do' ? this.intro('حوّله أنت') : this.intro('شاهد كيف'); }
  /* الكلمة كما هي بعد i خطوة، بلا حركة */
  paint() { this.n.classList.remove('end'); const i = this.i, s = this.S[i - 1], done = i === this.S.length, end = !s || done || this.S[i].from !== s.from, t = !s ? this.from : end ? s.to : s.from; this.stage.tense(t); this.n.querySelector('.stg').dataset.t = t; this.stage.hue(s ? s.to : this.from, end); this.stage.word.draw(this.st[i]); if (s && !end) this.stage.word.tint(s.ids); this.dots(); }
  dots() { $$('.dots i', this.n).forEach((d, j) => { d.className = j < this.i ? 'on' : j === this.i ? 'at' : ''; if (j < this.i) d.dataset.t = this.S[j].to; }); }
  say(html, cls = '') { this.card.className = 'rcard ' + cls; this.card.innerHTML = html; }
  /* «نزيد حرف الياء» فوق سبب الخطوة؛ ويقولها حامد */
  act(s) { return move(s, this.st[this.S.indexOf(s)]); }
  line(s) { const [i, n] = OPI[s.op], m = this.act(s); return `<span class="op" data-t="${s.to}">${ico(i)}<b>${m ? tk(m).replace('.', '') : n}</b></span><p class="rl">${tk(SAY[s.say])}</p>`; }
  tellStep(s, read) { return tell(SAY[s.say], { pre: this.act(s), tag: $('.op', this.card), on: $('.rl', this.card), read }); }
  btns(html) { this.ctl.innerHTML = html; }
  intro(t) {
    this.say(`<p class="rl">${wd(this.v[this.from])} فعل ${TN[this.from]}. نريد <b data-t="${this.to}" class="tc">${TNA[this.to]}</b>.</p>`, 'in');
    this.btns(`<button class="bt g big" data-k="go">${ico('play')}<span>${t}</span></button>`); $('[data-k=go]', this.ctl).onclick = () => { SFX.tap(); this.mode === 'do' ? this.askNext() : this.next(); };
  }
  /* تنفيذ خطوة بالحركة */
  async apply() {
    const s = this.S[this.i], w = this.stage.word, g = this.stage; w.clear(); g.hue(s.to); this.i++; this.dots();
    if (s.op === 'del') { await g.eat(s.ids[0]); await w.to(s.st, { ms: 320 }); }
    else if (s.op === 'add') await g.place(s.st, s.ids[0]);
    else if (s.op === 'tell') { w.tint(s.ids); g.look(w.spot(s.ids[s.ids.length - 1])); g.cls('nod', 600); await wait(320); }
    else { const id = s.ids[s.ids.length - 1], p = w.spot(id, s.op === 'har'); let mv; await g.lick(p, () => { SFX.pop(); g.ring(p); mv = w.to(s.st, { ms: 340 }); w.tint(s.ids); }); await mv; }
    if (!this.live()) return; const end = this.i === this.S.length || this.S[this.i].from !== s.from; if (end) { g.tense(s.to); this.n.querySelector('.stg').dataset.t = s.to; g.hue(s.to, true); g.cls('hop', 700); SFX.swish(); }
  }
  /* ---------- شاهد ---------- */
  async next() {
    if (this.busy || !this.live()) return; if (this.i >= this.S.length) return this.finish(); this.busy = 1; const s = this.S[this.i]; this.say(this.line(s)); this.btns(''); VO.stop();
    await this.apply(); if (!this.live()) return; this.busy = 0; const k = this.i, last = k === this.S.length;
    this.btns(`<button class="bt w" data-k="prev" aria-label="الخطوة السابقة">${ico('back')}</button><button class="bt g big" data-k="next"><span>${last ? 'النتيجة' : 'التالي'}</span>${ico('next')}</button>`);
    $('[data-k=prev]', this.ctl).onclick = () => { SFX.tap(); this.prev(); }; $('[data-k=next]', this.ctl).onclick = () => { SFX.tap(); this.next(); };
    const r = await this.tellStep(s); if (this.live() && this.i === k && r !== 'stop') { const b = $('[data-k=next]', this.ctl); if (b) b.classList.add('puls'); }
  }
  prev() { if (this.busy) return; VO.stop(); this.i = Math.max(0, this.i - 1); this.paint(); if (!this.i) return this.intro('شاهد كيف'); this.say(this.line(this.S[this.i - 1])); }
  /* ---------- حوّل أنت ---------- */
  async askNext() {
    if (!this.live()) return; if (this.i >= this.S.length) return this.finish(); const s = this.S[this.i], a = s.ask; if (!a) { this.busy = 1; this.say(this.line(s)); this.btns(''); await Promise.all([this.apply(), this.tellStep(s, 1)]); this.busy = 0; if (this.live()) this.askNext(); return; }
    const w = this.stage.word; w.clear(); this.miss = 0; this.say(`<p class="rl q">${PROMPT(s)}</p>`, 'ask'); this.want = a;
    if (a.k === 'del') { this.btns(''); w.g.classList.add('can'); return; }
    if (a.id) w.tint([a.id]); else if (a.k === 'yes') w.tint(s.ids);
    const O = a.k === 'har' ? [FT, DM, KS, SK].map(h => [h, hsvg(h), HNAME[h]]) : a.k === 'yes' ? [[1, 'نعم'], [0, 'لا']] : a.opts.map(t => [t, wd(t), bare(t)]);
    this.btns(`<div class="opts ${a.k === 'yes' ? 'yn' : ''}">${O.map(([k, h, l], j) => `<button class="op1" data-j="${j}"${l ? ` aria-label="${l}"` : ''}>${h}</button>`).join('')}</div>`);
    $$('.op1', this.ctl).forEach((b, j) => { b.onclick = () => this.answer(O[j][0] === a.ok, b); });
  }
  tapWord(e) { const a = this.want; if (!a || a.k !== 'del' || this.busy) return; const r = this.stage.svg.getBoundingClientRect(), id = this.stage.word.near((e.clientX - r.left) * this.stage.w / r.width); if (id) this.answer(id === a.id, null, id); }
  async answer(ok, b, id) {
    if (this.busy || !this.want) return; const s = this.S[this.i], w = this.stage.word;
    if (!ok) {
      SFX.no(); this.miss++; this.bad++; const y = WHYOF[s.say], line = y && !/^keep|^drop$|^hol$/.test(y) ? WHY[y] : SAY[s.say]; if (!this.why) this.why = y || ''; if (b) { b.disabled = true; b.classList.add('no'); } else { const N = w.N.get(id); if (N) { N.g.classList.add('bad'); setTimeout(() => N.g.classList.remove('bad'), 900); } }
      this.say(`<p class="rl q">${PROMPT(s)}</p><p class="rw">${tk(line)}</p>`, 'ask bad'); w.shake(); this.stage.cls('no', 600); if (this.o.miss) this.o.miss(s); tell(line, { on: $('.rw', this.card) });
      if (this.miss > 1) { if (s.ask.k === 'del') w.tint([s.ask.id]); else $$('.op1', this.ctl).forEach((x, j) => { if (this.optOk(s, j)) x.classList.add('hint'); }); } return;
    }
    this.busy = 1; this.want = null; SFX.ok(); w.g.classList.remove('can'); if (b) { b.classList.add('ok'); $$('.op1', this.ctl).forEach(x => { x.disabled = true; }); } await wait(140); this.say(this.line(s), 'yes'); await Promise.all([this.apply(), this.tellStep(s, 1)]); if (!this.live()) return; this.busy = 0; this.askNext();
  }
  optOk(s, j) { const a = s.ask; return a.k === 'har' ? [FT, DM, KS, SK][j] === a.ok : a.k === 'yes' ? [1, 0][j] === a.ok : a.opts[j] === a.ok; }
  finish() {
    /* ضغطتان متتاليتان على «النتيجة» لا تقفزان عنها */
    const c = this.ctl; c.style.pointerEvents = 'none'; setTimeout(() => { c.style.pointerEvents = ''; }, 420 * SPEED);
    this.want = null; this.n.classList.add('end'); const { v, to } = this; this.stage.word.clear(); this.say(`${trio(v, to, this.from)}<p class="sen">${sent(v, to)}${ear(v['s' + to])}</p>`, 'end'); this.dots(); burstAt($('.stg', this.n), 26); SFX.cheer();
    if (this.mode === 'do') { note(v, this.from + this.to, !this.bad, this.why); }
    if (this.o.done) return this.o.done(this);
    this.btns(`<button class="bt w" data-k="again">${ico('again')}<span>مرة أخرى</span></button><button class="bt g" data-k="flip">${this.mode === 'watch' ? ico('hand') + '<span>حوّله أنت</span>' : ico('dice') + '<span>فعل آخر</span>'}</button>`);
    $('[data-k=again]', this.ctl).onclick = () => { SFX.tap(); this.reset(); }; $('[data-k=flip]', this.ctl).onclick = () => { SFX.tap(); if (this.mode === 'watch') { this.mode = 'do'; this.reset(); if (this.o.mode1) this.o.mode1('do'); } else if (this.o.other) this.o.other(); }; tell(v[to]);
  }
}
/* الصور الثلاث معًا: كل صورة بلون زمنها، والمطلوبة مضيئة */
const trio = (v, hi, from) => `<div class="trio">${['p', 'm', 'a'].map(t => `<button class="tf${t === hi ? ' hi' : ''}${t === from ? ' fr' : ''}" data-t="${t}" data-a="hear:${v[t]}" data-q="1"><small>${TN[t]}${spk(v[t])}</small>${wd(v[t])}</button>`).join('')}</div>`;

/* ---------- شاشة الآلة ---------- */
const MACH = { v: null, from: 'p', to: 'm', mode: 'watch' };
const pickVerb = f => {
  const row = v => `<button class="vrow" data-p="${v.p}">${wd(v.p)}<span>${wd(v.m)}${wd(v.a)}</span></button>`, list = q => { const s = bare(q).replace(/[أإآا]/g, 'ا').trim(), hit = v => !s || [v.p, v.m, v.a].some(x => bare(x).replace(/[أإآا]/g, 'ا').includes(s)); const H = Object.keys(KINDS).map(k => { const L = BANK.filter(v => v.k === k && hit(v)); return L.length ? `<h3>${KINDS[k][0]} <small>مثل ${KINDS[k][1]}</small></h3><div class="vlist">${L.map(row).join('')}</div>` : ''; }).join(''); return H || '<p class="cen mut">لا أعرف هذا الفعل بعد. جرّب فعلًا آخر.</p>'; };
  const d = dlg(`<div class="dhead"><h2>اختر فعلًا</h2><button class="rnd" data-x aria-label="إغلاق">${ico('close')}</button></div><label class="find">${ico('search')}<input type="search" placeholder="اكتب الفعل، مثل: كتب" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="ابحث عن فعل"></label><div class="dscroll">${list('')}</div>`, { cls: 'tall', nofocus: 1 });
  $('input', d).oninput = e => { $('.dscroll', d).innerHTML = list(e.target.value); $('.dscroll', d).scrollTop = 0; }; $('.dscroll', d).addEventListener('click', e => { const b = e.target.closest('.vrow'); if (b) { SFX.tap(); d.shut(); f(VB[b.dataset.p]); } });
};
SCR.mach = (root, arg) => {
  if (arg) { const [p, d] = arg.split('|'); if (VB[p]) MACH.v = VB[p]; if (d) { MACH.from = d[0]; MACH.to = d[1]; } } if (!MACH.v) MACH.v = VB['كَتَبَ'];
  root.innerHTML = `${top1('آلة التحويل')}<div class="mwrap"><div class="mbar"><button class="vpick" data-k="pick"><small>الفعل</small><b class="nsk"></b>${ico('search')}</button><button class="rnd2" data-k="dice" aria-label="فعل عشوائي">${ico('dice')}</button></div><div class="dirs" role="group" aria-label="من زمن إلى زمن"></div><div class="tabs" role="tablist"><button role="tab" data-m="watch" aria-label="شاهد">${ico('eye')}<span>شاهد</span></button><button role="tab" data-m="do" aria-label="حوّل أنت">${ico('hand')}<span>حوّل أنت</span></button></div><div class="rhost"></div></div>`;
  const host = $('.rhost', root), bar = $('.dirs', root), tabs = () => $$('.tabs button', root).forEach(b => b.setAttribute('aria-selected', b.dataset.m === MACH.mode));
  const show = () => {
    ALIVE.forEach(s => s.end()); ALIVE = []; if (MACH.run) MACH.run.dead = true; VO.stop(); host.replaceChildren(); $('.vpick b', root).textContent = MACH.v.p; tabs();
    const D = k => `<button class="tn" data-t="${MACH[k]}" data-d="${k}" aria-label="${k === 'from' ? 'من' : 'إلى'} ${TNA[MACH[k]]}، اضغط لتغييره"><small>${k === 'from' ? 'من' : 'إلى'}</small><b>${TNA[MACH[k]]}</b></button>`; bar.innerHTML = D('from') + `<button class="rnd" data-k="swap" aria-label="اعكس الاتجاه">${ico('swap')}</button>` + D('to');
    MACH.run = new Run(host, MACH.v, MACH.from, MACH.to, { bare: 1, mode: MACH.mode, mode1: m => { MACH.mode = m; tabs(); }, other: rnd });
  };
  const rnd = () => { const L = POOL(null, 2).filter(v => v !== MACH.v); MACH.v = one(L); show(); };
  root.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k === 'pick') { SFX.tap(); pickVerb(v => { MACH.v = v; show(); }); } else if (b.dataset.k === 'dice') { SFX.tap(); rnd(); } else if (b.dataset.m) { SFX.tap(); MACH.mode = b.dataset.m; show(); } else if (b.dataset.k === 'swap') { SFX.whoosh(); [MACH.from, MACH.to] = [MACH.to, MACH.from]; show(); } else if (b.dataset.d) { SFX.tap(); const k = b.dataset.d, other = MACH[k === 'from' ? 'to' : 'from'], C = 'pma'; let i = C.indexOf(MACH[k]); do i = (i + 1) % 3; while (C[i] === other); MACH[k] = C[i]; show(); } });
  show(); return () => { MACH.run.dead = true; };
};
