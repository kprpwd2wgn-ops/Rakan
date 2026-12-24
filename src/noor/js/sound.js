/* ===== الصوت =====
   VO: أسطر الراوي حامد (n) وهدى (h) المسجّلة من أزور وحدها؛ لا صوت الجهاز أبدًا، والسطر الذي لا مقطع له يبقى مكتوبًا.
       الحزم في light-caravan/voices/ (packs.json: مفتاح السطر = حرف المتكلم + بصمة نصه)، تصنعها tools/noor-voices.py.
   SFX وAMB: ضجيج قصير أو هادئ فقط (ريح، موج، نار، حوافر)، بلا نغمات ولا موسيقى.
   UNMUTE: ليُسمع الصوت ولو كان زر الصامت في الآيفون مضغوطًا. */
const UNMUTE = {
  a: null,
  url() {
    const sr = 8000, n = sr, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
  },
  go() {
    try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) { }
    if (document.hidden) return;
    try {
      if (!this.a) { const a = document.createElement('audio'); a.setAttribute('playsinline', ''); a.setAttribute('x-webkit-airplay', 'deny'); a.loop = true; a.preload = 'auto'; a.src = this.url(); this.a = a; }
      if (this.a.paused) { const p = this.a.play(); if (p && p.catch) p.catch(() => { }); }
    } catch (e) { }
  }
};
const VO = {
  dir: 'light-caravan/voices', ctx: null, idx: null, packs: {}, bufs: new Map(), loading: null, job: null, fns: [], log: [], stuck: false,
  load() {
    if (this.loading) return this.loading; if (location.protocol === 'file:') return this.loading = Promise.resolve();
    return this.loading = fetch(this.dir + '/packs.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(j => { if (j && j.c && j.packs) { this.idx = j; this.fns.forEach(f => { try { f(); } catch (e) { } }); } }).catch(() => { });
  },
  ready(f) { if (this.idx) f(); else this.fns.push(f); },
  /* داخل لمسة؛ والساعة التي وقفت بعد قفل الشاشة أو مكالمة تُستبدل */
  unlock() {
    UNMUTE.go();
    if (this.ctx && (this.stuck || this.ctx.state === 'closed')) { try { const p = this.ctx.close(); if (p && p.catch) p.catch(() => { }); } catch (e) { } this.ctx = null; this.bufs = new Map(); SFX.noise = null; AMB.node = null; }
    this.stuck = false; if (!this.ctx) { const AC = window.AudioContext || window.webkitAudioContext; try { this.ctx = AC ? new AC() : null; } catch (e) { this.ctx = null; } if (AMB.want) AMB.set(AMB.want, true); }
    this.wake();
  },
  wake() { const c = this.ctx; if (!c || c.state === 'running' || c.state === 'closed') return; try { const p = c.resume(); if (p && p.catch) p.catch(() => { }); } catch (e) { } },
  key: (who, t) => who + fnv(t),
  has(who, t) { return !!(this.idx && this.idx.c[this.key(who, t)]); },
  pack(name) {
    if (!this.idx || !this.idx.packs[name]) return Promise.resolve(null);
    const mp3 = ab => { const b = new Uint8Array(ab, 0, Math.min(3, ab.byteLength)); return b.length === 3 && ((b[0] === 73 && b[1] === 68 && b[2] === 51) || (b[0] === 255 && (b[1] & 224) === 224)); };
    const url = this.dir + '/' + this.idx.packs[name], get = u => fetch(u).then(r => r.ok ? r.arrayBuffer() : null).then(ab => ab && mp3(ab) ? ab : null).catch(() => null);
    return this.packs[name] || (this.packs[name] = get(url).then(ab => ab || (url.includes('?') ? get(url.split('?')[0]) : null)).then(ab => { if (!ab) delete this.packs[name]; return ab; }));
  },
  fetch(...names) { this.ready(() => names.forEach(n => this.pack(n))); },
  clip(k) {
    if (this.bufs.has(k)) return this.bufs.get(k); const e = this.idx && this.idx.c[k]; if (!e || !this.ctx) return Promise.resolve(null);
    const p = this.pack(e[0]).then(ab => ab ? new Promise(res => { try { const d = this.ctx.decodeAudioData(ab.slice(e[1], e[1] + e[2]), res, () => res(null)); if (d && d.catch) d.catch(() => res(null)); } catch (err) { res(null); } }) : null).then(b => { if (!b) this.bufs.delete(k); return b; });
    this.bufs.set(k, p); if (this.bufs.size > 24) this.bufs.delete(this.bufs.keys().next().value); return p;
  },
  stop() { const j = this.job; this.job = null; if (j) { j.dead = true; clearInterval(j.t); clearInterval(j.w); if (j.s) { try { j.s.onended = null; j.s.stop(); } catch (e) { } } j.done('stop'); } AMB.duck(false); },
  /* يقول السطر، ويرجع بـ end أو stop أو none (لا مقطع له، أو الصوت مغلق). at(ثانية، طوله) يتبع الصوت */
  say(who, text, opt = {}) {
    this.stop(); const k = this.key(who, text); if (!ST.set.vo || !this.idx || !this.idx.c[k]) return Promise.resolve('none');
    this.log.push(k); if (this.log.length > 300) this.log.shift();
    return new Promise(tell => {
      const out = setTimeout(() => tell('none'), 7000), done = r => { clearTimeout(out); tell(r); }, j = { done, dead: false }; this.job = j;
      this.clip(k).then(buf => {
        if (j.dead) return; if (!buf || !this.ctx) { if (this.job === j) this.job = null; return done('none'); }
        clearTimeout(out); this.wake(); AMB.duck(true); const c = this.ctx, s = c.createBufferSource(); s.buffer = buf; s.connect(c.destination); const t0 = c.currentTime; let seen = t0, still = 0;
        const end = r => { clearInterval(j.t); clearInterval(j.w); if (j.dead) return; j.dead = true; if (this.job === j) this.job = null; AMB.duck(false); if (opt.at) opt.at(1e9, buf.duration); done(r); };
        j.w = setInterval(() => { const t = c.currentTime; if (document.hidden || t > seen) { seen = t; still = 0; return; } still += 500; if (still % 1000 === 0) this.wake(); if (still >= 4000) { this.stuck = true; try { s.onended = null; s.stop(); } catch (e) { } end('none'); } }, 500);
        s.onended = () => end('end'); j.s = s; s.start(); if (opt.at) { opt.at(0, buf.duration); j.t = setInterval(() => opt.at(c.currentTime - t0, buf.duration), 40); }
      });
    });
  },
};
const SFX = {
  noise: null,
  buf() { const c = VO.ctx; if (!this.noise) { this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return this.noise; },
  hit(o) {
    const c = VO.ctx; if (!c || !ST.set.sfx || c.state !== 'running') return;
    const t = c.currentTime + (o.d || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.buf(); s.loop = true; f.type = o.t || 'bandpass'; f.Q.value = o.q || .8;
    f.frequency.setValueAtTime(o.f, t); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + o.l); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(o.v || .2, t + (o.a || .004)); g.gain.exponentialRampToValueAtTime(.0001, t + o.l);
    s.connect(f); f.connect(g); g.connect(c.destination); s.start(t, Math.random()); s.stop(t + o.l + .02);
  },
  tap() { this.hit({ f: 2400, l: .03, v: .08 }); },
  page() { this.hit({ t: 'highpass', f: 2600, f2: 900, l: .22, v: .07, a: .05 }); },
  ok() { this.hit({ f: 1100, f2: 5200, l: .16, v: .16 }); this.hit({ f: 6000, l: .05, v: .12, d: .13 }); },
  no() { this.hit({ t: 'lowpass', f: 420, f2: 120, l: .2, v: .4 }); },
  pop() { this.hit({ f: 1500, f2: 500, l: .07, v: .28 }); },
  swish() { this.hit({ f: 500, f2: 4200, l: .26, v: .18, a: .08 }); },
  coin() { for (let i = 0; i < 3; i++) this.hit({ f: 7000, l: .04, v: .09, d: i * .06 }); },
  hoof(v = .2) { this.hit({ t: 'lowpass', f: 520, f2: 160, l: .06, v }); this.hit({ f: 1900, l: .02, v: v * .25 }); },
  bow() { this.hit({ f: 3200, f2: 700, l: .18, v: .22 }); this.hit({ t: 'lowpass', f: 300, l: .05, v: .3 }); },
  thud() { this.hit({ t: 'lowpass', f: 260, f2: 70, l: .22, v: .6 }); this.hit({ f: 1400, l: .04, v: .12 }); },
  dig() { this.hit({ t: 'lowpass', f: 900, f2: 200, l: .13, v: .35 }); this.hit({ t: 'highpass', f: 3500, l: .09, v: .07, d: .04 }); },
  rock() { this.hit({ f: 2300, l: .04, v: .3 }); this.hit({ t: 'lowpass', f: 400, l: .1, v: .4 }); },
  water() { for (let i = 0; i < 5; i++) this.hit({ f: 600 + Math.random() * 900, f2: 1600 + Math.random() * 900, l: .1, v: .09, d: i * .07 }); },
  flame() { this.hit({ t: 'lowpass', f: 1400, f2: 300, l: .4, v: .22, a: .06 }); for (let i = 0; i < 4; i++) this.hit({ f: 3800, l: .02, v: .12, d: .1 + Math.random() * .3 }); },
  gust() { this.hit({ f: 300, f2: 900, l: 1.1, v: .22, a: .4, q: .6 }); },
  lock() { this.hit({ f: 2600, l: .03, v: .3 }); this.hit({ f: 1500, l: .05, v: .3, d: .09 }); this.hit({ t: 'lowpass', f: 300, l: .12, v: .4, d: .17 }); },
  baa() { this.hit({ f: 900, f2: 600, l: .2, v: .05, q: 3 }); },
  cheer() { for (let i = 0; i < 18; i++) this.hit({ f: 900 + Math.random() * 2600, l: .07, v: .08, d: i * .055 + Math.random() * .04 }); },
  big() { this.hit({ t: 'lowpass', f: 200, f2: 60, l: .5, v: .6 }); this.swish(); setTimeout(() => this.cheer(), 220); },
};
/* صوت المكان في الخلفية، خافت جدًا، ويهدأ حين يتكلم الراوي */
const AMB = {
  node: null, want: '', low: false,
  KIND: { wind: [420, .5, .05, .13], air: [330, .4, .022, .09], sea: [520, .35, .075, .11], rain: [3600, .4, .04, .05], fire: [240, .4, .03, .5] },
  set(k, force) {
    this.want = k; const c = VO.ctx; if (!c || (!force && this.node && this.node.k === k)) return; if (this.node) { const n = this.node; this.node = null; try { n.g.gain.cancelScheduledValues(c.currentTime); n.g.gain.setTargetAtTime(0, c.currentTime, .3); setTimeout(() => { try { n.s.stop(); n.l.stop(); } catch (e) { } clearInterval(n.i); }, 1200); } catch (e) { } }
    const K = this.KIND[k]; if (!K || !ST.set.amb || !ST.set.sfx) return; const s = c.createBufferSource(), f = c.createBiquadFilter(), w = c.createGain(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain();
    s.buffer = SFX.buf(); s.loop = true; f.type = 'bandpass'; f.frequency.value = K[0]; f.Q.value = K[1]; w.gain.value = .6; l.frequency.value = K[3]; lg.gain.value = .4; l.connect(lg); lg.connect(w.gain); s.connect(f); f.connect(w); w.connect(g); g.connect(c.destination); g.gain.value = 0; g.gain.setTargetAtTime(this.low ? K[2] * .3 : K[2], c.currentTime, .8); s.start(0, Math.random()); l.start();
    const i = k === 'fire' ? setInterval(() => { if (!document.hidden && !this.low && Math.random() < .5) SFX.hit({ f: 2500 + Math.random() * 2500, l: .02, v: .05 }); }, 260) : 0; this.node = { k, s, g, l, i, v: K[2] };
  },
  duck(on) { this.low = on; const n = this.node; if (n && VO.ctx) n.g.gain.setTargetAtTime(on ? n.v * .3 : n.v, VO.ctx.currentTime, .25); },
  /* المكان من وصف المشهد */
  of(v) { return !v ? '' : /~rain/.test(v) ? 'rain' : /~wind|^siege/.test(v) ? 'wind' : /^(sea|coast)/.test(v) ? 'sea' : /^(camp|fires|home)/.test(v) ? 'fire' : /^(map|land)/.test(v) ? '' : 'air'; },
};
['touchend', 'pointerup', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, () => VO.unlock(), { capture: true, passive: true }));
document.addEventListener('visibilitychange', () => { if (document.hidden) { VO.stop(); if (UNMUTE.a) UNMUTE.a.pause(); if (AMB.node && VO.ctx) AMB.node.g.gain.value = 0; } else { if (VO.ctx) { UNMUTE.go(); VO.wake(); } if (AMB.node) AMB.duck(false); } });
