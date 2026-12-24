/* ===== مشغّل القصص =====
   كل محطة أو بطاقة صحابي قائمة عناصر: سطر، وتوقّع، وسؤال، وآية. يعرضها واحدًا بعد واحد مع مشهدها، ثم ينادي fin(النتيجة). */
class Player {
  constructor(root, b, o) {
    Object.assign(this, { root, o, i: -1, L: b.map(x => ({ x })), ok: 0, all: 0, slip: [], eye: null, tok: 0 }); this.L.forEach(e => { if (isQ(e.x)) this.all++; });
    root.classList.add('play'); root.innerHTML = `<div class="view"><canvas aria-hidden="true"></canvas>${top1(o.t, { pills: 0, x: `<button class="rnd" data-a="vo" aria-label="صوت الراوي">${ico(ST.set.vo ? 'say' : 'mute')}</button>` })}${o.pole ? `<div class="pole"><i style="bottom:2%">${ob(o.pole)}</i></div>` : ''}</div><section class="pan"><div class="edge"></div><div class="beads">${this.L.map(() => '<i></i>').join('')}</div><div class="body"><div class="mid" aria-live="polite"></div></div><div class="ctl"><button class="sq" data-a="pl:-1" aria-label="السابق">${ico('right')}</button><button class="sq" data-a="pl:0" aria-label="أعد السطر">${ico('again')}</button><button class="bt" data-a="pl:1"><span>التالي</span>${ico('next')}</button></div></section>`;
    this.mid = $('.mid', root); this.st = stage($('canvas', root)); PL = this; this.key = e => { if ($('.veil')) return; if (e.key === 'ArrowLeft') this.act(1); else if (e.key === 'ArrowRight') this.act(-1); }; document.addEventListener('keydown', this.key); this.show(clamp(o.i || 0, 0, b.length - 1));
  }
  off() { this.tok++; this.dead = true; document.removeEventListener('keydown', this.key); if (PL === this) PL = null; }
  /* المشهد الذي يخص العنصر i: آخر مشهد ذُكر قبله */
  scene(i, cut) { let v = null; for (let j = i; j >= 0 && !v; j--) v = this.L[j].x.v; v = v || this.o.v || 'desert:day'; if (v === this.v) return; const m = /^map:(\w+) (\d)/.exec(v), a = this.st.a; if (m && a instanceof Field && a.name === m[1]) a.set(+m[2]); else this.st.show(view(v), cut); this.v = v; AMB.set(AMB.of(v)); }
  act(d) { if (d === 1) this.next(); else if (d === -1) { if (this.i > 0) this.show(this.i - 1); } else this.show(this.i, 1); }
  beads() { $$('.beads i', this.root).forEach((b, j) => { const e = this.L[j]; b.className = j === this.i ? 'n' : e.r === 0 ? 'x' : j < this.i ? 'd' : ''; }); }
  btn(on, t = 'التالي') { const b = $('.ctl .bt', this.root); b.disabled = !on; b.classList.remove('beat'); $('span', b).textContent = t; }
  next() { if (this.busy) return; const e = this.L[this.i]; if (e && isQ(e.x) && e.r === undefined) return; if (e && e.x.k === 'p' && e.c === undefined) return; if (this.i + 1 >= this.L.length) return this.finish(); this.show(this.i + 1); }
  async show(i) {
    const tok = ++this.tok, e = this.L[i], x = e.x, first = this.i < 0; VO.stop(); this.i = i; this.scene(i, first); this.beads(); if (this.o.save) this.o.save(i); $('.sq', this.root).disabled = !i; $$('.sq', this.root)[1].style.display = 'nr'.includes(x.k) || x.k === 'h' || (isQ(x) && e.r !== undefined) ? '' : 'none'; $('.body', this.root).scrollTop = 0; $$('.pop').forEach(p => p.remove()); if (this.quiz && this.quiz.off) this.quiz.off(); this.quiz = null; if (this.st.a) this.st.a.zone = null;
    if (x.k === 'n' || x.k === 'h') {
      const { html, W } = words(x.t); this.mid.innerHTML = `<div class="row" style="gap:4px"><span class="who ${x.k}">${x.k === 'h' ? HUDA('talk up') : ob('lantern')}${x.k === 'h' ? 'هُدى' : 'الراوي'}</span>${x.src ? `<button class="srcb" data-a="src" aria-label="المصدر">${ico('src')}المصدر</button>` : ''}</div><p class="ln">${html}</p>`; this.btn(true, this.i + 1 >= this.L.length ? 'تمّت!' : 'التالي'); if (!first) SFX.page();
      const r = await sayLine($('.ln', this.mid), x.k, x.t, W); if (tok !== this.tok) return; const h = $('.huda', this.mid); if (h) h.classList.remove('talk'); if (this.eye) this.reveal(); const n = this.L[i + 1]; if (r === 'end' && ST.set.auto && n) { await wait(n.x.k === 'n' || n.x.k === 'h' ? 520 : 900); if (tok === this.tok && !$('.veil') && !$('.pop')) this.next(); } else $('.ctl .bt', this.root).classList.add('beat');
    } else if (x.k === 'aya') {
      const cut = x.cut || [0, 0]; this.mid.innerHTML = `<div class="aya"><div class="hd">اقرأ الآية بنفسك</div><div class="fr"><p>${cut[0] ? '… ' : ''}﴿${x.t.map(([t, n], j) => t + (j < x.t.length - 1 ? ` ﴾${AR(n)}﴿ ` : '')).join('')}﴾${cut[1] ? ' …' : ''}</p><small>سورة ${x.s}، ${x.t.length > 1 ? `الآيات ${AR(x.t[0][1])} – ${AR(x.t[x.t.length - 1][1])}` : `الآية ${AR(x.t[0][1])}`}</small></div></div>`; this.btn(true, 'قرأتُها'); SFX.page(); if (this.eye) this.reveal();
    } else if (x.k === 'p') {
      this.btn(e.c !== undefined, 'لنرَ ما حدث'); this.quiz = askQ(x, this.mid, { done: async (ok, k) => { e.c = k; this.eye = { ok }; this.btn(true, 'لنرَ ما حدث'); if (ST.set.auto) { await wait(900); if (tok === this.tok) this.next(); } } });
    } else {
      this.btn(false); const old = e.r !== undefined; this.quiz = askQ(x, this.mid, { stage: x.k === 'place' ? this.st : null, label: e.again ? 'عاد إليك هذا السؤال' : 0, done: ok => this.answered(e, ok, tok) }); if (old) { this.v = null; this.why(e, e.r === 1, tok); this.quiz.classList.add('done'); $$('.op', this.quiz).forEach(b => { if (x.k === 'q' && b.dataset.i === '0') b.classList.add('ok'); }); }
      if (x.k === 'place') this.v = null;
    }
  }
  reveal() { const g = this.eye.ok; this.eye = null; if (g) { ST.fr++; SV.save(); toast('توقّعك صحيح! فِراسة قوية', 'compass', 1900); SFX.ok(); } else toast('لم يخطر ببالك؟ الآن عرفت', 'compass', 1900); }
  answered(e, ok, tok) {
    if (e.r === undefined) { e.r = ok ? 1 : 0; if (!e.again) { note(e.x, ok); if (ok) this.ok++; else { const y = { x: e.x, again: 1 }; this.L.push(y); $('.beads', this.root).append(el('<i></i>')); } } else if (ok && ST.q[e.x.id]) ST.q[e.x.id].d = later(1); SV.save(); }
    if (this.o.pole) $('.pole i', this.root).style.bottom = clamp(this.ok / this.all, .02, 1) * 82 + '%'; this.beads(); this.why(e, ok, tok);
  }
  async why(e, ok, tok) {
    const x = e.x, { html, W } = words(x.r), w = el(`<div class="why ${ok ? '' : 'no'}"><b>${ok ? one(okWord) : x.k === 'q' || x.k === 'tf' || x.k === 'num' || x.k === 'word' ? `الصواب: ${esc(right(x))}` : 'انظر إلى الصواب'}</b><p class="ln">${html}</p></div>`); this.mid.append(w); this.btn(true, this.i + 1 >= this.L.length ? 'تمّت!' : 'التالي'); $$('.sq', this.root)[1].style.display = 'none'; setTimeout(() => { if (w.isConnected) w.scrollIntoView({ block: 'end', behavior: 'smooth' }); }, 60);
    await wait(350); if (tok !== this.tok) return; await sayLine($('.ln', w), 'n', x.r, W); if (tok === this.tok) $('.ctl .bt', this.root).classList.add('beat');
  }
  finish() { if (this.over) return; this.over = true; if (this.eye) this.reveal(); this.tok++; VO.stop(); const r = this.all ? this.ok / this.all : 1; this.o.fin({ ok: this.ok, all: this.all, st: r === 1 ? 3 : r >= .6 ? 2 : 1 }); }
}
let PL = null;
ACT.pl = a => { if (PL) PL.act(+a); };
ACT.src = (a, b) => { const x = PL && PL.L[PL.i].x; if (x && x.src) popAt(b, `<b>من أين عرفنا هذا؟</b>${x.src.map(src).join('<br>')}`); };
ACT.vo = (a, b) => { ST.set.vo = ST.set.vo ? 0 : 1; SV.save(); b.innerHTML = ico(ST.set.vo ? 'say' : 'mute'); if (!ST.set.vo) VO.stop(); else if (PL && 'nh'.includes(PL.L[PL.i].x.k)) PL.show(PL.i); toast(ST.set.vo ? 'الراوي يتكلم' : 'الراوي صامت، اقرأ أنت', ST.set.vo ? 'adhan' : 'openbook', 1500); };
