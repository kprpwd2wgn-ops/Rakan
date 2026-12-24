/* ===== المكوّنات =====
   Scope      عمر شاشة: مؤقتاتها ومستمعوها ووعودها تنتهي معها، فلا يبقى شيء يعمل بعد الخروج
   UI.open(name, build)   يفتح شاشة جديدة      UI.ask(s, q, o)   يسأل ويصحح ويشرح، ويعود بالنتيجة
   UI.pad / UI.picks      لوحة الأرقام / الاختيارات    FX   رشّات القصاصات والثمار */
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const el = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
const GONE = { gone: true };
class Scope {
  constructor(root) { this.root = root; this.dead = false; this.off = []; this.rej = new Set(); }
  on(t, ev, fn, o) { t.addEventListener(ev, fn, o); const f = () => t.removeEventListener(ev, fn, o); (this.tmp || this.off).push(f); return this; }
  /* لمسة على عنصر فيه data-a */
  acts(map, root = this.root) { this.on(root, 'click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled || !root.contains(b)) return; const f = map[b.dataset.a]; if (f) { SFX.tap(); f(b.dataset.v, b, e); } }); return this; }
  /* وعد ينتهي مع الشاشة. ما يُستمع إليه داخله يتوقف حين يتحقق */
  promise(fn) {
    return new Promise((res, rej) => {
      if (this.dead) return rej(GONE); const mine = [], end = () => mine.splice(0).forEach(f => f()), r = () => { end(); rej(GONE); }, was = this.tmp; this.rej.add(r); this.tmp = mine;
      try { fn(v => { this.rej.delete(r); end(); res(v); }, rej); } finally { this.tmp = was; }
    });
  }
  wait(ms) { return this.promise(res => { const t = setTimeout(res, UI.fast ? Math.min(ms, 20) : ms); this.off.push(() => clearTimeout(t)); }); }
  after(ms, fn) { const t = setTimeout(() => { if (!this.dead) fn(); }, UI.fast ? Math.min(ms, 20) : ms); this.off.push(() => clearTimeout(t)); return t; }
  every(ms, fn) { const t = setInterval(() => { if (!this.dead) fn(); }, ms); this.off.push(() => clearInterval(t)); return t; }
  /* حلقة رسم: dt بالثواني، ولا تقفز إذا نام الجهاز */
  loop(fn) { let last = 0, id; const go = t => { if (this.dead) return; const dt = last ? Math.min(.05, (t - last) / 1000) : .016; last = t; fn(dt, t / 1000); id = requestAnimationFrame(go); }; id = requestAnimationFrame(go); this.off.push(() => cancelAnimationFrame(id)); }
  until(p) { return Promise.race([p, this.promise(() => { })]); }
  async say(id, o) { const r = await this.until(VO.say(id, o)); return r; }
  run(fn) { Promise.resolve().then(() => fn(this)).catch(e => { if (e !== GONE) { console.error(e); if (window.__errs) window.__errs.push(String(e && e.stack || e)); } }); return this; }
  end() { if (this.dead) return; this.dead = true; this.off.splice(0).forEach(f => { try { f(); } catch (e) { } }); [...this.rej].forEach(r => r()); this.rej.clear(); }
}
const UI = {
  fast: false, scr: null, name: '',
  /* شاشة كاملة: build(root, scope) */
  open(name, build, o = {}) {
    if (this.scr) this.scr.end(); VO.stop(); $$('.sheet,.modal').forEach(x => x.remove()); FX.clear();
    const app = $('#app'), root = el(`<section class="scr ${name} ${o.cls || ''}"></section>`); app.replaceChildren(root); this.name = name; document.body.dataset.scr = name;
    const s = this.scr = new Scope(root); build(root, s); this.fit(); return s;
  },
  fit() { const w = innerWidth, h = innerHeight, b = document.body.classList; b.toggle('wide', w > h * 1.12 && w >= 620); b.toggle('short', h < 520); b.toggle('big', Math.min(w, h) >= 700); },
  bar(o) {
    return `<header class="bar">${o.back === false ? '' : `<button class="rb" data-a="${o.act || 'back'}" aria-label="${o.x ? 'إغلاق' : 'رجوع'}">${ART.ic(o.x ? 'close' : 'back')}</button>`}<div class="bt">${o.title || ''}</div>${o.right || ''}</header>`;
  },
  coins: () => `<span class="coins">${ART.fruit(0)}<b>${N(P.fr)}</b></span>`,
  btn: (t, a, o = {}) => `<button class="btn ${o.c || 'leaf'} ${o.cls || ''}" data-a="${a}"${o.v != null ? ` data-v="${o.v}"` : ''}${o.off ? ' disabled' : ''}>${o.ic ? ART.ic(o.ic) : ''}<span>${t}</span></button>`,
  stars: (n, m = 3) => `<span class="stars">${Array.from({ length: m }, (_, i) => `<i class="${i < n ? 'on' : ''}">${ART.ic('star')}</i>`).join('')}</span>`,
  toast(t, pic) { const x = el(`<div class="toast">${pic || ''}<span>${t}</span></div>`); $('#toasts').append(x); setTimeout(() => x.classList.add('out'), 2600); setTimeout(() => x.remove(), 3000); },
  /* نافذة فوق الشاشة: تعود بقيمة الزر */
  modal(html, o = {}) {
    const m = el(`<div class="modal ${o.cls || ''}"><div class="mbox" role="dialog">${o.x === false ? '' : `<button class="rb mx" data-m="" aria-label="إغلاق">${ART.ic('close')}</button>`}${html}</div></div>`);
    $('#over').append(m); const p = new Promise(res => { const done = v => { m.classList.add('out'); setTimeout(() => m.remove(), 180); res(v); }; m.done = done; m.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) { SFX.tap(); done(b.dataset.m); } else if (e.target === m && o.x !== false) done(''); }); });
    p.box = m; return p;
  },
  /* فقاعة سلحوف: نص وصوت. تعود حين ينتهي الصوت */
  bubble(host, id, o = {}) {
    const t = LINES[id] ? T(LINES[id]) : o.html || id; host.innerHTML = `<div class="who">${o.who === 'nassay' ? ART.nassay({ look: o.look || 0, bare: 1 }) : ART.turtle(o.mood || '')}</div><div class="say"><p>${t}</p></div>`; host.classList.remove('pop'); void host.offsetWidth; host.classList.add('pop');
    const w = $('.who', host); if (LINES[id] && VO.has(id)) w.classList.add('talk'); return VO.say(id, { need: o.need || 2, rate: o.who === 'nassay' ? .8 : 0 }).then(r => { w.classList.remove('talk'); return r; });
  },
  /* لوحة الأرقام. on.key(النص) مع كل ضغطة، on.ok(العدد) */
  pad(host, s, on, o = {}) {
    const keys = [1, 2, 3, 4, 5, 6, 7, 8, 9, 'del', 0, 'ok'], box = el(`<div class="pad" dir="ltr">${keys.map(k => `<button class="pk ${k === 'ok' ? 'ok' : k === 'del' ? 'del' : ''}" data-k="${k}" aria-label="${k === 'ok' ? 'تم' : k === 'del' ? 'مسح' : N(k)}">${k === 'ok' ? ART.ic('check') : k === 'del' ? ART.ic('del') : N(k)}</button>`).join('')}</div>`);
    host.replaceChildren(box); let v = '', off = false; const max = o.max || 4;
    const press = k => {
      if (off) return; const b = $(`[data-k="${k}"]`, box); if (b) { b.classList.add('dn'); setTimeout(() => b.classList.remove('dn'), 110); }
      if (k === 'ok') { if (v !== '') on.ok(+v); return; }
      if (k === 'del') { v = v.slice(0, -1); SFX.key(); } else if (v.length < max) { v = v === '0' ? String(k) : v + k; SFX.key(); } on.key(v);
    };
    s.on(box, 'pointerdown', e => { const b = e.target.closest('[data-k]'); if (b) { e.preventDefault(); press(b.dataset.k); } });
    s.on(box, 'click', e => { if (e.detail === 0) { const b = e.target.closest('[data-k]'); if (b) press(b.dataset.k); } });
    s.on(document, 'keydown', e => { if (!box.isConnected || $('.modal')) return; const d = '٠١٢٣٤٥٦٧٨٩'.indexOf(e.key); if (/^\d$/.test(e.key)) press(+e.key); else if (d >= 0) press(d); else if (e.key === 'Backspace') press('del'); else if (e.key === 'Enter') { e.preventDefault(); press('ok'); } });
    return { box, press, clear() { v = ''; on.key(v); }, set off(x) { off = x; box.classList.toggle('off', x); }, get v() { return v; } };
  },
  picks(host, s, list, fn, o = {}) {
    const box = el(`<div class="picks n${list.length} ${o.cls || ''}">${list.map((x, i) => `<button class="pick" data-i="${i}">${o.html ? o.html(x, i) : N(x)}</button>`).join('')}</div>`); host.replaceChildren(box);
    s.on(box, 'click', e => { const b = e.target.closest('[data-i]'); if (b && !b.disabled && !box.classList.contains('off')) fn(list[+b.dataset.i], b, +b.dataset.i); });
    s.on(document, 'keydown', e => { if (!box.isConnected || $('.modal')) return; const i = '1234'.indexOf(e.key); if (i >= 0 && i < list.length && !e.repeat) box.children[i].click(); }); return box;
  },
  /* السؤال كاملًا. o: card, pad (عنصران)، mode 'pad' أو 'pick'، n، list، free بلا شرح، say يقول المسألة بعدها، onres(ok)
     يعود { ok الصحيح من أول مرة، ms، given، tries } */
  ask(s, q, o = {}) {
    return s.promise(res => {
      const t0 = performance.now(), card = o.card, L = String(q.ans).length; let tries = 0, first = null, ms = 0, over = false, tm = 0, pad;
      if (card) card.innerHTML = `${q.top ? `<div class="qtop">${q.top}</div>` : ''}${q.parts ? EQ(q.parts) : ''}${q.html || ''}`;
      const slot = card && $('.slot', card), show = v => { if (slot) { slot.textContent = v === '' ? '؟' : N(v); slot.classList.toggle('typed', v !== ''); } };
      const finish = async () => { over = true; if (pad) pad.off = true; res({ ok: first === null, ms, given: first, tries }); };
      const judge = async (v, btn) => {
        if (over) return; if (!tries) ms = performance.now() - t0; tries++;
        if (v === q.ans) {
          over = true; clearTimeout(tm); if (slot) { slot.textContent = N(v); slot.classList.add('good'); } if (btn) btn.classList.add('good'); SFX.ok(); if (pad) pad.off = true; const box = btn && btn.parentNode; if (box) box.classList.add('off');
          if (q.k && !o.nomark) mark(q.k, q.op, first === null, { ms: first === null ? ms : null, given: first, help: q.helped }); else if (!o.nomark) tally(first === null);
          if (o.onres) o.onres(true, first === null); if (o.say !== false && q.say && !o.free) await s.say(q.say, { need: 1 }); await s.wait(o.free ? 260 : VO.level && VO.has(q.say) && o.say !== false ? 150 : 650); return finish();
        }
        SFX.no(); if (first === null) first = v; if (btn) { btn.classList.add('bad'); btn.disabled = true; } if (slot) { slot.classList.remove('shake'); void slot.offsetWidth; slot.classList.add('shake'); }
        if (o.onres) o.onres(false, tries === 1);
        if (o.free) { over = true; if (pad) pad.off = true; if (q.k && !o.nomark) mark(q.k, q.op, false, { given: v }); else if (!o.nomark) tally(false); if (slot) { await s.wait(350); slot.textContent = N(q.ans); slot.classList.add('fix'); } else if (btn) { const i = $$('.pick', btn.parentNode).find(b => b !== btn && o.list && o.list[+b.dataset.i] === q.ans); if (i) i.classList.add('good'); } await s.wait(1100); return finish(); }
        if (pad) { pad.off = true; } const w = MIND.why(q, v), last = tries >= 2;
        await UI.explain(s, w, last ? { ans: q } : {}); if (pad) { pad.clear(); pad.off = false; } if (last && slot) { slot.dataset.ghost = N(q.ans); slot.classList.add('ghost'); }
      };
      UI.now = { t: 'ask', q, card, el: o.pad };
      if ((q.mode || o.mode) === 'pick') UI.picks(o.pad, s, o.list || (o.list = q.list || MIND.opts(q, o.n || 4)), judge, { cls: o.pcls, html: q.phtml });
      else pad = UI.pad(o.pad, s, { key: v => { clearTimeout(tm); show(v); if (v !== '' && +v === q.ans) { if (L > 1) judge(+v); else tm = setTimeout(() => judge(+v), UI.fast ? 1 : 320); } }, ok: v => { clearTimeout(tm); judge(v); } }, { max: Math.max(3, L + 1) });
      if (o.hint) o.hint(async () => { if (over) return; q.helped = true; await UI.explain(s, q.op ? MIND.tip(q) : { html: `<p>${q.tip || ''}</p>`, pic: q.pic || '' }, { hint: 1 }); });
    });
  },
  /* ورقة الشرح */
  explain(s, w, o = {}) {
    return s.promise(res => {
      const sh = el(`<div class="sheet"><div class="shin"><div class="shw">${ART.turtle(o.hint ? 'think' : '')}</div><div class="sht">${o.ans ? `<div class="shq">${EQ(o.ans.parts, { fill: o.ans.ans })}</div>` : ''}${w.html || ''}</div>${w.pic ? `<div class="shp">${w.pic}</div>` : ''}<button class="btn sun shb"><span>${o.ans ? 'اكتبها الآن' : o.hint ? 'فهمت' : 'حاول مرة ثانية'}</span></button></div></div>`);
      $('#over').append(sh); if (w.say) VO.say(w.say); let done = false; const go = () => { if (done) return; done = true; SFX.tap(); sh.classList.add('out'); setTimeout(() => sh.remove(), 200); VO.stop(); res(); };
      $('.shb', sh).addEventListener('click', go); s.on(document, 'keydown', e => { if (e.key === 'Enter' && sh.isConnected && !e.repeat) { e.preventDefault(); e.stopPropagation(); go(); } }, true); s.off.push(() => sh.remove());
    });
  },
  /* زر واحد كبير ننتظره */
  next(s, host, t = 'التالي', o = {}) { return s.promise(res => { const b = el(`<div class="nextb"><button class="btn ${o.c || 'leaf'} big"><span>${t}</span></button></div>`); host.replaceChildren(b); let d = false; const go = () => { if (d) return; d = true; SFX.tap(); res(); }; $('button', b).addEventListener('click', go); s.on(document, 'keydown', e => { if (e.key === 'Enter' && b.isConnected && !$('.modal,.sheet') && !e.repeat) go(); }); }); },
  dinoCard(k, o = {}) { const d = dinoOf(k), st = o.stage == null ? stageOf(k) : o.stage; return DINO.svg({ sp: d.sp, pal: d.pal, stage: st, mood: o.mood || '', hat: o.hat === undefined ? P.hats[k] || '' : o.hat, cls: o.cls || '', dark: o.dark }); },
};
/* ---------- الرشّات ---------- */
const FX = {
  c: null, x: null, L: [], on: false, img: {},
  size() { const c = this.c = $('#fx'), q = Math.min(2, devicePixelRatio || 1); c.width = innerWidth * q; c.height = innerHeight * q; this.x = c.getContext('2d'); this.x.setTransform(q, 0, 0, q, 0, 0); },
  clear() { this.L = []; },
  add(p) { if (!this.c) this.size(); if (this.L.length < 260) this.L.push(p); if (!this.on) { this.on = true; let last = 0; const go = t => { const dt = last ? Math.min(.05, (t - last) / 1000) : .016; last = t; this.draw(dt); if (this.L.length) requestAnimationFrame(go); else { this.on = false; this.x.clearRect(0, 0, innerWidth, innerHeight); } }; requestAnimationFrame(go); } },
  draw(dt) {
    const x = this.x; x.clearRect(0, 0, innerWidth, innerHeight);
    this.L = this.L.filter(p => (p.t += dt) < p.life);
    for (const p of this.L) {
      if (p.t < 0) continue; p.vy += (p.g == null ? 900 : p.g) * dt; p.vx *= 1 - (p.drag || .6) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; const k = 1 - p.t / p.life; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = Math.min(1, k * 2.4);
      if (p.img && p.img.complete && p.img.naturalWidth) x.drawImage(p.img, -p.r, -p.r, p.r * 2, p.r * 2); else if (p.txt) { x.font = `700 ${p.r}px Marhey,sans-serif`; x.textAlign = 'center'; x.lineWidth = 6; x.strokeStyle = '#12332f'; x.strokeText(p.txt, 0, 0); x.fillStyle = p.c; x.fillText(p.txt, 0, 0); }
      else { x.fillStyle = p.c; if (p.sh === 'o') { x.beginPath(); x.arc(0, 0, p.r * (p.grow ? 1 + p.t * p.grow : 1), 0, 7); x.fill(); } else x.fillRect(-p.r, -p.r * .6, p.r * 2, p.r * 1.2); } x.restore();
    }
  },
  pic(i) { return this.img[i] || (this.img[i] = (() => { const m = new Image(); m.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(ART.fruit(i).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" ')); return m; })()); },
  at(e) { const r = e && e.getBoundingClientRect ? e.getBoundingClientRect() : null; return r ? [r.left + r.width / 2, r.top + r.height / 2] : e || [innerWidth / 2, innerHeight / 2]; },
  COL: ['#ff6b3d', '#ffcf3a', '#2fa866', '#3aa9e0', '#a472e3', '#ff91a9'],
  burst(e, n = 16, o = {}) { const [x, y] = this.at(e); for (let i = 0; i < n; i++) { const a = Math.PI * 2 * i / n + R() * .5, v = (o.v || 260) * (.5 + R() * .7); this.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, a: R() * 6, va: R() * 10 - 5, r: 4 + R() * 5, c: o.c ? (Array.isArray(o.c) ? pick(o.c) : o.c) : pick(this.COL), t: 0, life: .7 + R() * .4, sh: o.sh }); } },
  fruits(e, n = 8) { const [x, y] = this.at(e); for (let i = 0; i < n; i++) this.add({ x, y, vx: R() * 420 - 210, vy: -260 - R() * 280, a: 0, va: R() * 8 - 4, r: 15, img: this.pic(rint(0, 4)), t: 0, life: 1.1 + R() * .4 }); },
  rain(n = 90) { for (let i = 0; i < n; i++) this.add({ x: R() * innerWidth, y: -20 - R() * 80, vx: R() * 80 - 40, vy: 80 + R() * 160, g: 190, a: R() * 6, va: R() * 10 - 5, r: 5 + R() * 5, c: pick(this.COL), t: -R() * .9, life: 2.6 + R() }); },
  text(e, txt, c = '#ffcf3a', r = 34) { const [x, y] = this.at(e); this.add({ x, y, vx: 0, vy: -90, g: 40, a: 0, va: 0, r, txt, c, t: 0, life: 1.1 }); },
  dust(x, y, c = '#fff', n = 6) { for (let i = 0; i < n; i++) this.add({ x: x + R() * 20 - 10, y, vx: R() * 120 - 60, vy: -40 - R() * 60, g: 60, a: 0, va: 0, r: 5 + R() * 6, c, sh: 'o', grow: 1.5, t: 0, life: .5 + R() * .2 }); },
};
addEventListener('resize', () => { UI.fit(); if (FX.c) FX.size(); });
