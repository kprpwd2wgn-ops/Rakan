/* The page's building blocks: screens, buttons, speech bubbles, the writing window (keyboard, pencil, or the device's own
   keyboard), and the way a word or a sentence is asked, checked and corrected. */
(function () {
'use strict';
const UI = window.UI = {}, $ = UI.$ = (s, e = document) => e.querySelector(s), $$ = UI.$$ = (s, e = document) => [...e.querySelectorAll(s)], I = ART.i, esc = TH.esc;
const el = UI.el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

/* ---------- screens ----------
   UI.show(html) puts up a new screen and returns L, its life: what waits on L never goes on once another screen is up. */
let life = 0;
const never = new Promise(() => { });
UI.show = (html, cls = '') => {
  const me = ++life; VO.stop(); VO.turn = null; UI.kbd = null; UI.want = '';
  const app = $('#app'); app.className = cls; document.documentElement.classList.toggle('in-ex', /\bex\b/.test(cls)); app.innerHTML = html; app.scrollTop = 0; window.scrollTo(0, 0);
  const ok = () => me === life;
  const L = {
    ok, app,
    wait: ms => new Promise(r => setTimeout(r, UI.fast ? Math.min(ms, 20) : ms)).then(() => ok() ? 0 : never),
    say: (who, text, opt) => VO.say(who, text, opt).then(r => ok() ? r : never),
    ui: (id, opt) => UI.say(id, opt).then(r => ok() ? r : never),
    spell: (who, t, on) => VO.spell(who, t, on).then(r => ok() ? r : never),
    /* waits for a tap on something with this selector; resolves with the element */
    tap: (sel, root = app) => new Promise(r => { const f = e => { const t = e.target.closest(sel); if (t && root.contains(t) && !t.disabled) { root.removeEventListener('click', f); if (ok()) r(t); } }; root.addEventListener('click', f); }),
    then1: p => p.then(r => ok() ? r : never),
  };
  return L;
};
/* what is said by itself: set.voice 1 everything, 2 only the words and sentences he writes, 0 nothing. A sound button that he
   taps always speaks (force) */
UI.say = (id, opt) => { const u = SV.book.ui[id]; if (!u || (SV.d.set.voice !== 1 && !(opt && opt.force))) return Promise.resolve('none'); const who = u.who.length > 1 ? (Math.random() < 0.5 ? 's' : 'r') : u.who; UI.last = who; return VO.say(who, u.t, opt); };
UI.line = id => (SV.book.ui[id] || { t: '' }).t.replace(/\{([^}]*)\}/g, '<b class="lt">$1</b>');
UI.who = id => { const u = SV.book.ui[id]; return u ? (u.who.length > 1 ? 's' : u.who) : 's'; };
/* a Typo talks with a funny, fast voice */
UI.typoSay = (id, i = 0) => { const u = SV.book.ui[id]; if (!u || SV.d.set.voice !== 1) return Promise.resolve('none'); return VO.say(i % 2 ? 'r' : 's', u.t, { rate: 1.42 + (i % 3) * 0.1 }); };
UI.yes = () => SV.pick(['yes-1', 'yes-2', 'yes-3', 'yes-4', 'yes-5', 'yes-6']);

/* taps: data-a="name" data-v="value" */
const ACT = UI.act = {};
document.addEventListener('click', e => {
  const t = e.target.closest('[data-a]'); if (!t || t.disabled) return;
  const f = ACT[t.dataset.a]; if (f) { if (t.dataset.q === undefined) SFX.tap(); f(t.dataset.v, t, e); }
});
UI.pop = (html, cls = '') => { UI.close(); const p = el(`<div class="pop ${cls}" role="dialog" aria-modal="true"><div class="pop-in">${html}</div></div>`); document.body.appendChild(p); requestAnimationFrame(() => p.classList.add('up')); p.addEventListener('click', e => { if (e.target === p && !p.classList.contains('stay')) UI.close(); }); return p; };
UI.close = () => { $$('.pop').forEach(p => { p.remove(); }); };
ACT.close = () => { UI.close(); };
UI.toast = (html, ms = 2200) => { $$('.toast').forEach(t => t.remove()); const t = el(`<div class="toast" role="status">${html}</div>`); document.body.appendChild(t); setTimeout(() => t.remove(), ms); };
UI.ask = (title, text, yes, no = 'Cancel') => new Promise(r => { const p = UI.pop(`<h2>${title}</h2><p>${text}</p><div class="row"><button class="btn ghost" data-n>${no}</button><button class="btn red" data-y>${yes}</button></div>`); p.addEventListener('click', e => { if (e.target.closest('[data-y]')) { UI.close(); r(true); } else if (e.target.closest('[data-n]') || e.target === p) { UI.close(); r(false); } }); });
/* paper pieces that fly when something is won */
UI.burst = (n = 40) => {
  if (UI.fast) return; const b = el('<div class="burst" aria-hidden="true"></div>'), c = ['#ffcf33', '#ff6b57', '#2bb673', '#48b8ff', '#a07bff', '#fff'];
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, r = 90 + Math.random() * 260; b.appendChild(el(`<i style="background:${c[i % 6]};--x:${(Math.cos(a) * r).toFixed(0)}px;--y:${(Math.sin(a) * r - 80).toFixed(0)}px;--r:${(Math.random() * 720 - 360).toFixed(0)}deg;animation-delay:${(Math.random() * 0.12).toFixed(2)}s"></i>`)); }
  document.body.appendChild(b); setTimeout(() => b.remove(), 1700);
};
UI.fly = (from, n) => {   // coins jump up from an element
  if (UI.fast) return; const r = (from || document.body).getBoundingClientRect();
  for (let i = 0; i < Math.min(n, 8); i++) { const c = el(`<span class="flyc" style="left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;animation-delay:${i * 0.06}s;--x:${(Math.random() * 90 - 45).toFixed(0)}px">${ART.coin}</span>`); document.body.appendChild(c); setTimeout(() => c.remove(), 1300); }
  SFX.coin();
};
UI.bubble = (who, html, cls = '') => `<div class="say ${cls}"><span class="say-f">${ART.face(who)}</span><div class="say-t">${html}</div></div>`;
UI.stars = n => `<span class="stars" aria-label="${n} of 3 stars">${[1, 2, 3].map(i => ART.star(i <= n)).join('')}</span>`;
UI.bar = (o = {}) => `<header class="bar"><button class="rb" data-a="quit" aria-label="Leave">${I('x')}</button><div class="track" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i style="width:${o.p || 0}%"></i></div><div class="bar-r">${o.r || ''}</div></header>`;
UI.prog = p => { const i = $('.bar .track i'); if (i) i.style.width = Math.round(p * 100) + '%'; };
/* what the ✕ of an exercise does; a screen may ask first */
UI.leave = null; ACT.quit = () => { const f = UI.leave || (() => window.APP.home()); f(); };

/* ---------- words on the screen ---------- */
/* a word with the letters its lesson is about in colour */
UI.mark = (w, cls = 'lt') => { let out = '', n = 0; const m = w.m || []; for (const [a, b] of m) { out += esc(w.w.slice(n, a)) + `<b class="${cls}">` + esc(w.w.slice(a, b)) + '</b>'; n = b; } return out + esc(w.w.slice(n)); };
/* [..] in a lesson line -> coloured letters */
UI.br = s => esc(s).replace(/\[/g, '<b class="lt">').replace(/\]/g, '</b>').replace(/(\w)-(?=[\w<])/g, '$1<i class="dash">·</i>');
UI.pic = (w, cls = '') => `<span class="pic ${cls}">${w.p || '📝'}</span>`;
/* a word as letter teams that light up in step with the voice */
UI.teams = w => `<span class="teams">${TH.cut(w.g || TH.sounds(w.w)).map((t, i) => { const mk = (w.m || []).some(([a, b]) => t.i < b && t.i + t.l.length > a); return `<span class="tm ${t.s === '-' ? 'quiet' : ''} ${mk ? 'mk' : ''}" data-i="${i}">${esc(t.l)}</span>`; }).join('')}</span>`;
UI.sayWord = (w, root, opt = {}) => {
  const who = opt.who || (w.sec && w.sec.vw) || 's', tm = VO.times(who, w.w), T = root ? $$('.tm', root) : [];
  if (!SV.d.set.voice && !opt.force) return Promise.resolve('none');
  const lit = t => { T.forEach((x, i) => { const on = tm && t * 100 >= Math.max(tm[0], tm[i]) - 2 && t * 100 < 1e6; x.classList.toggle('on', on && (t * 100 < tm[i + 1] + 14 || opt.keep)); x.classList.toggle('did', t > 1e6); }); };
  return VO.say(who, w.w, { slow: opt.slow, at: T.length && tm ? lit : null }).then(r => { T.forEach(x => x.classList.remove('on', 'did')); return r; });
};

/* ---------- the writing window ----------
   One line (a word) or a text. It is written with the page's own keyboard, which never corrects or finishes a word for him,
   with a finger or a pencil (HAND reads the letters), or with the keyboard of the device. */
const ROWS = UI.ROWS = { qwerty: ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'], abc: ['abcdefghij', 'klmnopqrs', 'tuvwxyz'] };
UI.Writer = class {
  constructor(host, o = {}) {
    this.o = o; this.text = ''; this.at = 0; this.marks = null; this.up = false; this.locked = true; this.done = null; this.tiny = !!o.tiny;
    this.el = el(`<div class="wr ${o.mode === 'text' ? 'wr-text' : 'wr-word'} ${o.enter ? 'wr-long' : ''}">
      <div class="wr-win"><div class="wr-line" tabindex="0" role="textbox" aria-label="Write here"></div></div>
      <div class="wr-tools"><div class="ways" role="group" aria-label="How to write">
        <button data-way="keys" aria-label="Keyboard">${I('key')}<span>Keys</span></button><button data-way="pen" aria-label="Pencil">${I('pen')}<span>Pencil</span></button><button data-way="dev" aria-label="Device keyboard">${I('keyoff')}<span>My keyboard</span></button></div>
        <div class="wr-x"></div><button class="btn green go" data-go disabled>${I('check')}<span>${o.go || 'Check'}</span></button></div>
      <div class="wr-in"></div></div>`);
    host.innerHTML = ''; host.appendChild(this.el);
    this.lineEl = $('.wr-line', this.el); this.inEl = $('.wr-in', this.el); this.goEl = $('[data-go]', this.el);
    this.el.addEventListener('click', e => {
      const w = e.target.closest('[data-way]'); if (w) { SFX.tap(); SV.d.set.pad = w.dataset.way; SV.save(); this.way(w.dataset.way, true); return; }
      if (e.target.closest('[data-go]')) { this.submit(); return; }
      const c = e.target.closest('.ch'); if (c && this.lineEl.contains(c) && !this.locked) { this.tapLetter(+c.dataset.i, e); return; }
      if (this.lineEl.contains(e.target) && !this.locked) { this.at = this.text.length; this.draw(); if (this.w === 'dev') this.dev.focus(); }
    });
    this.way(SV.d.set.pad || 'keys');
    UI.kbd = this;
  }
  /* ask for a text; resolves when he presses the check button. o: text, marks, target, like, keep */
  ask(o = {}) {
    if (o.target) UI.want = o.target;
    this.target = o.target || ''; this.like = o.like || []; this.text = o.text || ''; this.at = this.text.length; this.marks = o.marks || null; this.base = this.text; this.locked = false; this.fresh = !!o.marks; this.up = false;
    this.el.classList.remove('off'); if (this.pad) this.clearPad(); if (this.dev) { this.dev.value = this.text; if (this.w === 'dev') this.dev.focus(); }
    this.keys(); this.draw(); this.was();
    return new Promise(r => { this.done = r; });
  }
  lock() { this.locked = true; this.el.classList.add('off'); this.draw(); }
  submit() {
    if (this.locked || !this.text.trim()) return;
    if (this.pad && this.wait) { clearTimeout(this.wait); this.wait = 0; this.read(); }
    const t = this.o.mode === 'text' ? this.text.replace(/[ \t]+/g, ' ').trim() : this.text.trim(); this.lock(); SFX.tap(); const d = this.done; this.done = null; if (d) d(t);
  }
  way(w, tapped) {
    if (w === 'pen' && !HAND.ready) w = 'keys';
    this.w = w; $$('[data-way]', this.el).forEach(b => b.classList.toggle('on', b.dataset.way === w)); this.el.dataset.w = w;
    this.pad = null; this.dev = null; this.lineEl.hidden = false; const old = $('.wr-dev', this.el); if (old) old.remove();
    if (w === 'keys') this.keys(true); else if (w === 'pen') this.pen(); else this.device(tapped);
    this.draw(); this.was();
  }
  /* with the device's keyboard the wrong letters are marked above the line he writes in */
  was() { const o = $('.wr-was', this.el); if (o) o.remove(); if (this.dev && this.marks && !this.locked) this.dev.insertAdjacentHTML('beforebegin', `<p class="wr-was aw bad">${UI.wrong(this.marks)}</p>`); }
  /* the page's keyboard */
  keys(make) {
    if (this.w !== 'keys') return;
    if (make) {
      const rows = ROWS[SV.d.set.abc ? 'abc' : 'qwerty'], k = c => `<button class="k" data-k="${c}">${c}</button>`, text = this.o.mode === 'text';
      this.inEl.innerHTML = `<div class="kb ${text ? 'kb-t' : ''}">${rows.map((r, i) => `<div class="kr">${i === 2 ? `<button class="k k2" data-k="shift" aria-label="Capital letter">${I('shift')}</button>` : ''}${[...r].map(k).join('')}${i === 2 ? `<button class="k k2" data-k="del" aria-label="Delete">${I('del')}</button>` : ''}</div>`).join('')}
        <div class="kr">${text ? `${k(',')}${k("'")}<button class="k ksp" data-k=" ">space</button>${k('.')}${k('?')}${k('!')}${this.o.enter ? `<button class="k k2" data-k="enter" aria-label="New line">${I('enter')}</button>` : ''}` : `${k("'")}<button class="k k2 kclr" data-k="clear" aria-label="Clear all">Clear</button>`}</div></div>`;
      const kb = this.inEl.firstElementChild;
      kb.addEventListener('pointerdown', e => { const b = e.target.closest('[data-k]'); if (!b) return; e.preventDefault(); b.classList.add('dn'); setTimeout(() => b.classList.remove('dn'), 110); this.press(b.dataset.k); if (b.dataset.k === 'del') { clearInterval(this.rep); let n = 0; this.rep = setInterval(() => { if (++n > 3) this.press('del', true); }, 110); } });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(v => kb.addEventListener(v, () => clearInterval(this.rep)));
    }
    $$('.k', this.inEl).forEach(b => { if (/^[a-z]$/.test(b.dataset.k)) b.textContent = this.up ? b.dataset.k.toUpperCase() : b.dataset.k; if (b.dataset.k === 'shift') b.classList.toggle('on', this.up); });
  }
  press(k, quiet) {
    if (this.locked) return;
    if (k === 'shift') { this.up = !this.up; SFX.key(); this.keys(); return; }
    if (k === 'enter' && this.o.mode !== 'text') { this.submit(); return; }
    if (k === 'del') { if (this.at > 0) { this.text = this.text.slice(0, this.at - 1) + this.text.slice(this.at); this.at--; } if (!quiet) SFX.back(); }
    else if (k === 'clear') { this.text = ''; this.at = 0; SFX.back(); }
    else {
      let c = k === 'enter' ? '\n' : this.up ? k.toUpperCase() : k;
      if (this.text.length >= (this.o.mode === 'text' ? 900 : 24)) return;
      this.text = this.text.slice(0, this.at) + c + this.text.slice(this.at); this.at++; SFX.key(); if (this.up) { this.up = false; this.keys(); }
    }
    this.edited();
  }
  edited() { this.marks = null; if (this.dev && this.dev.value !== this.text) this.dev.value = this.text; this.base = this.text; this.draw(); if (this.o.onType) this.o.onType(this.text); }
  tapLetter(i, e) {
    if (this.w === 'pen' && this.letters && i >= this.base.length && this.o.mode !== 'text') { this.choose(i); return; }
    const r = e.target.closest('.ch').getBoundingClientRect(); this.at = e.clientX > r.left + r.width / 2 ? i + 1 : i; SFX.key(); this.draw();
  }
  draw() {
    const t = this.text, m = this.marks, ch = i => { const x = m && m[i]; return `<span class="ch ${t[i] === ' ' ? 'spc' : ''} ${x && x.bad ? 'bad' : ''} ${x && x.gap ? 'gap' : ''} ${this.w === 'pen' && i >= this.base.length && this.letters && this.letters[i - this.base.length] && this.letters[i - this.base.length].p < 0.6 ? 'unsure' : ''}" data-i="${i}">${t[i] === ' ' ? ' ' : t[i] === '\n' ? '<br>' : esc(t[i])}</span>`; };
    let out = '';
    if (this.o.mode === 'text') {   // words stay whole at the end of a line
      let word = ''; const flush = () => { if (word) { out += `<span class="wd">${word}</span>`; word = ''; } };
      for (let i = 0; i <= t.length; i++) { if (i === this.at && !this.locked) word += '<i class="caret"></i>'; if (i === t.length) break; if (/\s/.test(t[i])) { flush(); out += ch(i); } else word += ch(i); }
      flush();
    } else { for (let i = 0; i <= t.length; i++) { if (i === this.at && !this.locked) out += '<i class="caret"></i>'; if (i < t.length) out += ch(i); } if (m && m[t.length] && m[t.length].gap) out += '<span class="ch gap endgap"></span>'; }
    this.lineEl.innerHTML = out || '<i class="caret"></i>'; this.lineEl.classList.toggle('blank', !t);
    if (!t && !this.locked) this.lineEl.insertAdjacentHTML('beforeend', `<span class="ph">${this.o.ph || (this.o.mode === 'text' ? 'Write here' : 'Write the word')}</span>`);
    this.goEl.disabled = this.locked || !t.trim();
    if (this.o.mode === 'text') { const c = $('.caret', this.lineEl), w = this.lineEl.parentElement; if (c && w) { const y = c.offsetTop; if (y > w.scrollTop + w.clientHeight - 46) w.scrollTop = y - w.clientHeight + 60; else if (y < w.scrollTop) w.scrollTop = Math.max(0, y - 10); } }
  }
  /* the device's own keyboard, with its corrections switched off */
  device(tapped) {
    const text = this.o.mode === 'text', d = this.dev = document.createElement(text ? 'textarea' : 'input'); d.className = 'wr-dev'; if (!text) d.type = 'text';
    for (const [a, v] of [['autocomplete', 'off'], ['autocorrect', 'off'], ['autocapitalize', 'none'], ['spellcheck', 'false'], ['writingsuggestions', 'false'], ['data-gramm', 'false'], ['aria-label', 'Write here'], ['placeholder', 'Tap here and write'], ['enterkeyhint', text ? 'enter' : 'done'], ['name', 'w' + Math.random().toString(36).slice(2)]]) d.setAttribute(a, v);
    d.value = this.text; d.addEventListener('input', () => { if (this.locked) { d.value = this.text; return; } this.text = d.value.replace(/[’‘]/g, "'"); this.at = d.selectionStart; this.marks = null; this.goEl.disabled = !this.text.trim(); if (this.o.onType) this.o.onType(this.text); this.draw(); });
    d.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && !text) { e.preventDefault(); this.submit(); } });
    $('.wr-win', this.el).appendChild(d); this.lineEl.hidden = true; this.inEl.innerHTML = `<p class="wr-note">${I('keyoff')} Tap the window above. Your own keyboard opens.</p>`;
    if (tapped) d.focus();
  }
  /* the drawing area is as big as it is shown: the desk may be hidden when it is made, and the iPad may be turned */
  size() { const P = this.pad; if (!P) return; const b = P.c.parentElement, W = b.clientWidth, H = b.clientHeight; if (!W || !H || (W === P.W && H === P.H)) return; P.W = W; P.H = H; P.c.width = W * P.dpr; P.c.height = H * P.dpr; this.paint(); }
  /* finger or pencil. A hand that rests on the glass while he writes with a pencil, or a second finger, writes nothing */
  pen() {
    const text = this.o.mode === 'text';
    this.inEl.innerHTML = `<div class="pad"><canvas></canvas><p class="pad-t">Write here with your finger or a pencil. Leave a little space between the letters.</p></div><div class="pad-b"><button class="k k2" data-p="undo" aria-label="Undo">${I('undo')}</button><button class="k k2" data-p="clear" aria-label="Clear">${I('trash')}</button><button class="k" data-p="Aa">Aa</button><button class="k" data-p="'">'</button>${text ? `<button class="k" data-p=",">,</button><button class="k" data-p=".">.</button><button class="k" data-p="?">?</button><button class="k" data-p="!">!</button><button class="k ksp" data-p=" ">next word</button>` : ''}</div>`;
    const c = $('canvas', this.inEl), box = c.parentElement, dpr = Math.min(2, window.devicePixelRatio || 1), W = 0, H = 0;
    this.pad = { c, x: c.getContext('2d'), W, H, dpr, s: [], cur: null }; this.size(); if (window.ResizeObserver) new ResizeObserver(() => this.size()).observe(box);
    const at = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, P = this.pad;
    c.addEventListener('pointerdown', e => { if (this.locked) return; e.preventDefault(); if (e.pointerType === 'pen') UI.pencil = Date.now(); else if (P.cur || Date.now() - (UI.pencil || 0) < 15000) return; this.size(); try { c.setPointerCapture(e.pointerId); } catch (x) { } P.cur = [...at(e)]; P.id = e.pointerId; clearTimeout(this.wait); this.wait = 0; const h = $('.pad-t', this.inEl); if (h) h.remove(); this.paint(); });
    c.addEventListener('pointermove', e => { if (!P.cur || e.pointerId !== P.id) return; e.preventDefault(); const L = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; for (const q of L.length ? L : [e]) { const [x, y] = at(q), n = P.cur.length; if (Math.hypot(x - P.cur[n - 2], y - P.cur[n - 1]) > 1.6) P.cur.push(x, y); } this.paint(); });
    const end = e => { if (!P.cur || e.pointerId !== P.id) return; if (e.pointerType === 'pen') UI.pencil = Date.now(); P.s.push(P.cur); P.cur = null; this.paint(); clearTimeout(this.wait); this.wait = setTimeout(() => { this.wait = 0; this.read(); }, 380); };
    c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
    this.inEl.lastElementChild.addEventListener('click', e => {
      const b = e.target.closest('[data-p]'); if (!b || this.locked) return; const v = b.dataset.p; SFX.key();
      if (this.wait) { clearTimeout(this.wait); this.wait = 0; this.read(); }
      if (v === 'undo') { if (P.s.length) { P.s.pop(); this.paint(); this.read(); } else { this.text = this.base = this.text.slice(0, -1); this.at = this.text.length; this.draw(); } }
      else if (v === 'clear') { this.clearPad(); this.text = this.base = text ? this.base : ''; this.at = this.text.length; this.marks = null; this.draw(); }
      else if (v === 'Aa') { const i = text ? Math.max(0, this.text.replace(/\s+$/, '').lastIndexOf(' ') + 1) : 0, ch = this.text[i]; if (ch) { this.text = this.text.slice(0, i) + (ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase()) + this.text.slice(i + 1); this.commit(); } }
      else { this.text = (v === ' ' || v === "'" ? this.text : this.text.replace(/\s+$/, '')) + v + (/[.,?!]/.test(v) ? ' ' : ''); this.commit(); }
    });
  }
  commit() { this.base = this.text; this.at = this.text.length; this.letters = null; if (this.pad) this.clearPad(); this.draw(); if (this.o.onType) this.o.onType(this.text); }
  clearPad() { if (!this.pad) return; clearTimeout(this.wait); this.wait = 0; this.pad.s = []; this.pad.cur = null; this.letters = null; this.paint(); }
  paint() {
    const P = this.pad; if (!P) return; const x = P.x; x.setTransform(P.dpr, 0, 0, P.dpr, 0, 0); x.clearRect(0, 0, P.W, P.H);
    const a = P.H * 0.3, b = P.H * 0.66; x.lineWidth = 1.5; x.strokeStyle = '#ffb3a6'; x.beginPath(); x.moveTo(0, b); x.lineTo(P.W, b); x.stroke(); x.strokeStyle = '#b9cdf5'; x.setLineDash([7, 7]); x.beginPath(); x.moveTo(0, a); x.lineTo(P.W, a); x.stroke(); x.setLineDash([]);
    x.strokeStyle = ART.INK; x.lineWidth = 4.5; x.lineCap = x.lineJoin = 'round';
    for (const s of P.cur ? [...P.s, P.cur] : P.s) { x.beginPath(); x.moveTo(s[0], s[1]); if (s.length < 4) x.lineTo(s[0] + 0.1, s[1]); for (let i = 2; i < s.length; i += 2) x.lineTo(s[i], s[i + 1]); x.stroke(); }
  }
  read() {
    const P = this.pad; if (!P) return;
    const words = this.o.mode === 'text' ? this.like.map(w => w.toLowerCase()) : this.like, r = HAND.read(P.s, { target: this.base ? '' : this.target, like: this.base && this.o.mode !== 'text' ? [] : words });
    this.letters = r.letters; let t = r.text;
    if (this.o.mode !== 'text' && !this.base && this.target && t === this.target.toLowerCase() && !/[A-Z']/.test(this.target)) t = this.target;
    this.text = this.base + t; this.at = this.text.length; this.marks = null; this.draw(); if (this.o.onType) this.o.onType(this.text);
  }
  /* he taps a letter the page read wrongly: the next best letters are offered */
  choose(i) {
    const l = this.letters[i - this.base.length], old = $('.choose', this.el); if (old) old.remove(); if (!l) return;
    const c = el(`<div class="choose">${l.alt.map(a => `<button data-c="${a}">${a}</button>`).join('')}<button data-c="" aria-label="Delete the letter">${I('del')}</button></div>`); $('.wr-win', this.el).appendChild(c);
    c.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; SFX.key(); this.text = this.text.slice(0, i) + b.dataset.c + this.text.slice(i + 1); c.remove(); this.commit(); });
    setTimeout(() => c.remove(), 6000);
  }
};
/* what he wrote, with the wrong letters marked */
UI.wrong = l => l.map(x => `${x.gap ? '<i class="notch"></i>' : ''}<span class="${x.bad ? 'b' : ''}">${esc(x.c || '')}</span>`).join('');
/* a real keyboard joined to the iPad or the computer; while nothing is to be written, Enter presses the main button */
document.addEventListener('keydown', e => {
  const w = UI.kbd, on = document.activeElement;
  if (e.key === 'Enter' && !e.repeat && !(w && !w.locked && w.el.isConnected) && !(on && (/^(INPUT|TEXTAREA)$/.test(on.tagName) || on.tagName === 'BUTTON' && !on.disabled && on.offsetParent))) {
    const b = $$($('.pop') ? '.pop .btn:not(.ghost):not(.red)' : '#st [data-cover], #st .btn.next, #start').filter(x => !x.disabled && x.offsetParent).pop(); if (b && !$('.pop .red')) { e.preventDefault(); b.click(); } return;
  }
  if (!w || w.locked || w.w === 'dev' || e.ctrlKey || e.metaKey || e.altKey || !w.el.isConnected || document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) return;
  if (e.key === 'Backspace') { e.preventDefault(); w.press('del'); } else if (e.key === 'Enter') { e.preventDefault(); if (w.o.mode === 'text' && w.o.enter) w.press('enter'); else w.submit(); }
  else if (e.key === 'ArrowLeft') { w.at = Math.max(0, w.at - 1); w.draw(); } else if (e.key === 'ArrowRight') { w.at = Math.min(w.text.length, w.at + 1); w.draw(); }
  else if (/^[A-Za-z'’]$/.test(e.key) || (w.o.mode === 'text' && /^[ .,?!0-9:-]$/.test(e.key))) { e.preventDefault(); const up = w.up; w.up = false; w.press(e.key === '’' ? "'" : up ? e.key.toUpperCase() : e.key); }
});

/* ---------- asking a word and correcting it ----------
   First try: right or not. Then a hint (which kind of Typo did it, and where) and he repairs his own word. Then the right word
   with the reason, said slowly; it is covered and he writes it again.
   o: w (the word), L, stage, writer, see ('hear' voice and clue, 'gap' the sentence with a gap, 'cover' he sees it first),
      practice (does not move the word up), head (html above), quick (no praise) */
UI.prompt = (w, see, head = '') => {
  const gap = see === 'gap' && w.s, s = gap ? esc(w.s).replace(new RegExp('\\b' + w.w.replace(/'/g, "['’]") + '\\b', 'i'), '<span class="hole"></span>') : '';
  return `${head}<div class="qcard"><button class="bigsnd" data-hear aria-label="Hear the word">${I('sound')}</button><div class="qtext">${gap ? `<p class="qs">${s}</p>` : w.clue ? `<p class="qs">${esc(w.clue)}</p>` : ''}</div>${UI.pic(w)}<button class="rb slow" data-slow aria-label="Hear it slowly">${I('slow')}</button></div><div class="fb" aria-live="polite"></div>`;
};
UI.askWord = async o => {
  const { w, L, stage, writer } = o, who = (w.sec && w.sec.vw) || 's', like = TH.spoil(w, 14).map(x => x.w), voiced = VO.has(w.w) && SV.d.set.voice;
  const hear = (slow, self) => UI.sayWord(w, null, { slow, force: !self });
  stage.innerHTML = UI.prompt(w, o.see, o.head || ''); stage.onclick = e => { if (e.target.closest('[data-hear]')) hear(false); else if (e.target.closest('[data-slow]')) hear(true); };
  const fb = $('.fb', stage);
  if (o.see === 'cover' || !voiced) { await UI.cover(o, fb); } else { writer.lock(); L.wait(o.delay || 120).then(() => hear(false, true)); }
  const t0 = Date.now(); let wrote = await L.then1(writer.ask({ target: w.w, like })); SV.tick();
  let r = TH.look(w, wrote);
  if (r.ok) { SV.mark(w.w, true, '', '', o.practice); SFX.ok(); fb.innerHTML = `<div class="good">${I('check')}<span>${UI.mark(w)}</span></div>`; if (r.british) fb.insertAdjacentHTML('beforeend', '<p class="note">Right! People in Britain write it like this.</p>'); if (!o.quick) await L.ui(UI.yes()); else await L.wait(350); return { ok: true, wrote, ms: Date.now() - t0 }; }
  // a hint; he repairs it himself
  const first = r, one = wrote; SV.mark(w.w, false, wrote, r.sp); SFX.no();
  const hint = 'h-' + r.sp;
  fb.innerHTML = UI.bubble(SV.book.ui[hint] ? 's' : 's', `<b class="spn" style="--c:${ART.color[r.sp] || '#93a0c0'}">${UI.sp(r.sp)}</b> ${UI.line(hint)}`, 'hint');
  stage.classList.add('fixing');
  L.ui(hint).then(() => L.wait(250)).then(() => { if (!writer.locked) hear(false, true); });
  wrote = await L.then1(writer.ask({ target: w.w, like, text: wrote, marks: r.letters }));
  r = TH.look(w, wrote);
  if (r.ok) { SV.fixed(first.sp); SFX.ok(); stage.classList.remove('fixing'); fb.innerHTML = `<div class="good">${I('check')}<span>${UI.mark(w)}</span></div>`; if (first.kind !== 'homo') fb.insertAdjacentHTML('beforeend', `<p class="note">${TH.why(w, first)[0]}</p>`); await L.ui(SV.pick(['fixed-1', 'fixed-2'])); return { ok: false, fixed: true, sp: first.sp, wrote: one }; }
  // the right word, with the reason
  SFX.no(); writer.lock(); stage.classList.remove('fixing');
  for (let round = 0; ; round++) {
    const why = TH.why(w, r.bad ? r : first), a = [...wrote];
    fb.innerHTML = `<div class="answer"><div class="two"><div><small>You wrote</small><p class="aw bad">${UI.wrong(r.letters || a.map(c => ({ c })))}</p></div><div><small>The word</small><p class="aw ok">${UI.teams(w)}</p></div></div>${why.map(x => `<p class="why">${x}</p>`).join('')}${w.tip ? `<p class="why tip">${I('bulb')} ${esc(w.tip)}</p>` : ''}<button class="btn go2" data-cover>${I('eye')} I am ready</button></div>`;
    await L.wait(250); UI.sayWord(w, fb, { slow: true });
    await L.tap('[data-cover]', stage); SFX.swish(); VO.stop();
    fb.innerHTML = `<div class="cover">${I('eye')}<span>Covered! Write it again.</span></div>`; if (round > 0) fb.innerHTML = `<div class="cover peek"><span class="aw ok">${UI.teams(w)}</span></div>`;
    L.wait(150).then(() => hear(false, true));
    wrote = await L.then1(writer.ask({ target: w.w, like })); r = TH.look(w, wrote);
    if (r.ok) { SFX.ok(); fb.innerHTML = `<div class="good">${I('check')}<span>${UI.mark(w)}</span></div>`; await L.ui(SV.pick(['fixed-1', 'yes-5', 'yes-6'])); return { ok: false, sp: first.sp, wrote: one }; }
    SFX.no();
  }
};
/* look at the word, then it is covered */
UI.cover = async (o, fb) => {
  const { w, L, stage } = o; fb.innerHTML = `<div class="answer">${o.note ? `<p class="why">${o.note}</p>` : ''}<p class="aw ok big">${UI.teams(w)}</p><button class="btn go2" data-cover>${I('eye')} Cover it</button></div>`;
  UI.sayWord(w, fb); await L.tap('[data-cover]', stage); SFX.swish(); VO.stop(); fb.innerHTML = `<div class="cover">${I('eye')}<span>Covered! Write it.</span></div>`;
};
const SPN = { copycat: 'Copycat', nibbler: 'Nibbler', twinzy: 'Twinzy', swapper: 'Swapper', hush: 'Hush', snatch: 'E-Snatcher', wobbler: 'Wobbler', flipper: 'Flipper', tailer: 'Tailer', sticky: 'Sticky', shrinky: 'Shrinky', far: 'Look again' };
UI.sp = k => SPN[k] || '';
UI.SPT = { copycat: 'uses letters that only sound right', nibbler: 'eats letters', twinzy: 'mixes up one letter and two', swapper: 'makes letters change places', hush: 'hides the quiet letters', snatch: 'steals the quiet e', wobbler: 'mixes up the vowels', flipper: 'mixes up sounds like p and b', tailer: 'spoils the end of a word', sticky: 'adds letters', shrinky: 'spoils capital letters and little marks' };

/* ---------- a dictated sentence ----------
   o: L, stage, writer (text), text, who, find (word -> its data) ; resolves {ok, good, total, bad: [words]} */
/* a text can be longer than its box: the marked word, or the last line of a story, is brought into sight */
UI.seek = () => {
  const m = $('.sheet .cur'), s = m && m.closest('.sheet'), p = $('.sofar');
  if (s) s.scrollTop += m.getBoundingClientRect().top - s.getBoundingClientRect().top - (s.clientHeight - m.offsetHeight) / 2; if (p) p.scrollTop = p.scrollHeight;
};
UI.askLine = async o => {
  const { L, stage, writer, text, who } = o, W = w => SV.W[w] || SV.W[w.toLowerCase()] || SV.W[w[0].toUpperCase() + w.slice(1)] || null;
  const hear = (slow, self) => self && !SV.d.set.voice ? 0 : VO.say(who, text, { slow }), like = [...new Set(text.match(/[A-Za-z']+/g).map(x => x.toLowerCase()).flatMap(x => [x, ...TH.spoil(W(x) || { w: x }, 4).map(y => y.w)]))];
  stage.innerHTML = `${o.head || ''}<div class="qcard line"><button class="bigsnd" data-hear aria-label="Hear the sentence">${I('sound')}</button><div class="qtext"><p class="qs">Listen. Write the whole sentence.</p></div><button class="rb slow" data-slow aria-label="Hear it slowly">${I('slow')}</button></div><div class="fb" aria-live="polite"></div>`;
  stage.onclick = e => { if (e.target.closest('[data-hear]')) hear(false); else if (e.target.closest('[data-slow]')) hear(true); };
  const fb = $('.fb', stage); writer.lock(); L.wait(150).then(() => hear(false, true));
  UI.want = text; let wrote = await L.then1(writer.ask({ like })); SV.tick(); let r = TH.line(text, wrote, W); const first = r;
  const seen = {}, bad = () => r.items.filter(x => x.t === 'bad');
  const record = x => { for (const i of x.items) if (i.want && /[A-Za-z]/.test(i.want)) { const d = W(i.want); if (d && !seen[d.w] && i.t !== 'miss') { seen[d.w] = 1; if (i.t === 'bad' || d.sec && SV.d.w[d.w]) SV.mark(d.w, i.t !== 'bad', i.t === 'bad' ? i.got : '', i.look && i.look.sp); } else if (!d && i.t === 'bad') { SV.today().n++; } } };
  record(r);
  const glue = l => l.reduce((s, [h, i]) => !h ? s : s + (!s || i.t === 'mark' || /^[^A-Za-z0-9]+$/.test(i.got || i.want || 'a') ? '' : ' ') + h, '');          // no space before . , ? !
  const chips = (x, tap) => `<p class="chk">${glue(x.items.map((i, n) => [(() => {
    if (i.t === 'ok') return `<span class="c-ok">${esc(i.got || i.want)}</span>`; if (i.t === 'soft') return i.got ? `<span class="c-ok">${esc(i.got)}</span>` : '';
    if (i.t === 'miss') return `<span class="c-miss" title="a word is missing">?</span>`; if (i.t === 'extra') return `<span class="c-extra">${esc(i.got)}</span>`; if (i.t === 'mark') return `<span class="c-miss m">${i.got ? esc(i.got) : '&nbsp;'}</span>`;
    if (i.t === 'cap') return `<span class="c-cap">${esc(i.got)}</span>`; return `<span class="c-bad">${i.look.letters.map(l => `${l.gap ? '<i class="notch"></i>' : ''}<span class="${l.bad ? 'b' : ''}">${esc(l.c || '')}</span>`).join('')}</span>`; })(), i]))}</p>`;
  const tips = x => { const t = [], add = (id, s) => { if (!t.some(y => y[0] === id)) t.push([id, s]); }; for (const i of x.items) { if (i.t === 'cap') add(i.why === 'start' ? 'c-start' : i.why === 'name' ? 'c-name' : 'nocap', i.why === 'nocap' ? 'This word does not need a capital letter.' : ''); if (i.t === 'mark') add(i.want === '?' ? 'q' : 'c-end', i.want === '?' ? 'This is a question. Which mark does it need?' : ''); if (i.t === 'miss') add('c-miss'); if (i.t === 'extra') add('c-extra'); if (i.t === 'bad') add('h-' + i.look.sp); } return t; };
  if (!r.ok) {
    SFX.no(); const t = tips(r); fb.innerHTML = chips(r) + UI.bubble('s', t.slice(0, 3).map(([id, s]) => s || UI.line(id)).join('<br>'), 'hint'); const v = t.find(x => SV.book.ui[x[0]]); if (v) L.ui(v[0]);
    wrote = await L.then1(writer.ask({ like, text: wrote })); const old = bad().length + r.items.filter(x => !/ok|soft/.test(x.t)).length; r = TH.line(text, wrote, W); if (r.items.filter(x => !/ok|soft/.test(x.t)).length < old) SV.fixed(first.items.map(x => x.look && x.look.sp).find(Boolean) || 'shrinky');
  }
  if (r.ok) { SFX.ok(); fb.innerHTML = `<div class="good line">${I('check')}<span>${esc(text)}</span></div>`; await L.ui(first.ok ? UI.yes() : SV.pick(['fixed-1', 'fixed-2'])); return { ok: first.ok, good: first.good, total: first.total, bad: first.items.filter(x => x.t === 'bad').map(x => x.want) }; }
  // show the sentence, then ask the words that went wrong, one by one
  writer.lock(); SFX.no();
  const why = r.items.filter(x => x.t === 'bad').flatMap(x => TH.why(W(x.want) || { w: x.want }, x.look).slice(0, 1)).concat(tips(r).filter(x => !/^h-/.test(x[0])).map(([id, s]) => s || UI.line(id))).slice(0, 3);
  fb.innerHTML = `<div class="answer">${chips(r)}<p class="aw ok line">${r.items.filter(x => x.want).map(x => `<span class="${/ok|soft/.test(x.t) ? '' : 'hl'}">${esc(x.want)}</span>`).join(' ').replace(/ (<span class="[^"]*">[.!?,]<)/g, '$1')}</p>${why.map(x => `<p class="why">${x}</p>`).join('')}<button class="btn go2" data-next>${I('next')} Next</button></div>`;
  hear(true, true); await L.tap('[data-next]', stage); VO.stop();
  const again = [...new Set(r.items.filter(x => x.t === 'bad').map(x => x.want))].slice(0, 3);
  for (const x of again) { const d = W(x) || { w: x, m: [], c: [x], p: '✏️', clue: '', s: '', g: '' }; await UI.redo({ L, stage, writer: o.word || writer, w: d, head: o.head }); }
  return { ok: false, good: first.good, total: first.total, bad: first.items.filter(x => x.t === 'bad').map(x => x.want) };
};
/* look, cover, write once more (after the right word was shown) */
UI.redo = async o => {
  const { L, stage, writer, w } = o; stage.innerHTML = `${o.head || ''}<div class="fb"></div>`; const fb = $('.fb', stage); stage.onclick = null;
  for (let n = 0; ; n++) {
    await UI.cover({ w, L, stage, note: n ? 'Look at it again.' : '' }, fb); if (n) fb.innerHTML = `<div class="cover peek"><span class="aw ok">${UI.teams(w)}</span></div>`;
    const t = (await L.then1(writer.ask({ target: w.w, like: TH.spoil(w, 10).map(x => x.w) }))).replace(/[.!?]$/, ''), r = TH.look(w, t); if (r.ok) { SFX.ok(); fb.innerHTML = `<div class="good">${I('check')}<span>${UI.mark(w)}</span></div>`; await L.wait(650); return; } SFX.no();
  }
};
})();
