/* ===== الأصوات =====
   VO.say(id)  مقطع مسجّل بصوت حامد (Azure)، ولا يُستعمل صوت الجهاز أبدًا: سطر بلا مقطع يظهر مكتوبًا فقط.
   المقاطع محزومة في dino/voices/pack-*.mp3، والفهرس packs.json (تصنعه tools/dino-voices.py): c[المفتاح] = [الحزمة، البداية، الطول]، والمفتاح بصمة النص المشكول.
   أسماء المقاطع: كل سطر في LINES (lines.js) باسمه، و m-7-8 و d-7-8 للضرب والقسمة، و n-56 للأعداد.
   SFX: أصوات قصيرة من الضجيج فقط، بلا نغمات (لا موسيقى أبدًا). UNMUTE يُسمع الأصوات والآيباد صامت. */
const fnv = text => { let h = 2166136261; for (const ch of text) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); };
const UNMUTE = {
  a: null,
  url() {
    const sr = 8000, n = sr, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
  },
  go() {
    try { if (navigator.audioSession && navigator.audioSession.type !== 'playback' && !this.mic) navigator.audioSession.type = 'playback'; } catch (e) { }
    if (document.hidden) return;
    try {
      if (!this.a) { const a = document.createElement('audio'); a.setAttribute('playsinline', ''); a.setAttribute('x-webkit-airplay', 'deny'); a.loop = true; a.preload = 'auto'; a.src = this.url(); this.a = a; }
      if (this.a.paused) { const p = this.a.play(); if (p && p.catch) p.catch(() => { }); }
    } catch (e) { }
  }
};
const VO = {
  dir: 'dino/voices', ctx: null, idx: null, packs: {}, bufs: new Map(), loading: null, job: null, level: 2, log: [],     // level: ٢ كل شيء، ١ المسائل والشرح فقط، ٠ صامت
  load() {
    if (this.loading) return this.loading;
    if (location.protocol === 'file:') return this.loading = Promise.resolve();
    return this.loading = fetch(this.dir + '/packs.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(j => { if (j && j.c && j.packs) this.idx = j; }).catch(() => { });
  },
  /* داخل لمسة. ساعة صوت توقفت بعد قفل الشاشة أو مكالمة تُستبدل بجديدة */
  unlock() {
    UNMUTE.go();
    if (this.ctx && (this.stuck || this.ctx.state === 'closed')) { try { const p = this.ctx.close(); if (p && p.catch) p.catch(() => { }); } catch (e) { } this.ctx = null; this.bufs = new Map(); SFX.noise = null; }
    this.stuck = false;
    if (!this.ctx) { const AC = window.AudioContext || window.webkitAudioContext; try { this.ctx = AC ? new AC() : null; } catch (e) { this.ctx = null; } }
    this.wake();
  },
  wake() { const c = this.ctx; if (!c || c.state === 'running' || c.state === 'closed') return; try { const p = c.resume(); if (p && p.catch) p.catch(() => { }); } catch (e) { } },
  text(id) { return typeof LINES !== 'undefined' && LINES[id] || ''; },
  key(id) { const t = this.text(id); return t ? fnv(t) : id; },
  has(id) { return !!(this.idx && this.idx.c[this.key(id)]); },
  pack(name) {
    if (!this.idx || !this.idx.packs[name]) return Promise.resolve(null);
    const mp3 = ab => { const b = new Uint8Array(ab, 0, Math.min(3, ab.byteLength)); return b.length === 3 && ((b[0] === 73 && b[1] === 68 && b[2] === 51) || (b[0] === 255 && (b[1] & 224) === 224)); };
    const url = this.dir + '/' + this.idx.packs[name], get = u => fetch(u).then(r => r.ok ? r.arrayBuffer() : null).then(ab => ab && mp3(ab) ? ab : null).catch(() => null);
    return this.packs[name] || (this.packs[name] = get(url).then(ab => ab || (url.includes('?') ? get(url.split('?')[0]) : null)).then(ab => { if (!ab) delete this.packs[name]; return ab; }));
  },
  /* تُحضَّر حزم الشاشة القادمة قبل أن تُطلب */
  warm(ids) { this.load().then(() => { if (!this.idx) return; new Set(ids.map(i => (this.idx.c[this.key(i)] || [])[0]).filter(Boolean)).forEach(p => this.pack(p)); }); },
  clip(k) {
    if (this.bufs.has(k)) return this.bufs.get(k);
    const e = this.idx && this.idx.c[k]; if (!e || !this.ctx) return Promise.resolve(null);
    const p = this.pack(e[0]).then(ab => ab && this.ctx ? new Promise(res => { try { const d = this.ctx.decodeAudioData(ab.slice(e[1], e[1] + e[2]), res, () => res(null)); if (d && d.catch) d.catch(() => res(null)); } catch (err) { res(null); } }) : null).then(b => { if (!b) this.bufs.delete(k); return b; });
    this.bufs.set(k, p); if (this.bufs.size > 90) this.bufs.delete(this.bufs.keys().next().value); return p;
  },
  stop() { const j = this.job; this.job = null; if (j) { j.dead = true; clearInterval(j.w); if (j.s) { try { j.s.onended = null; j.s.stop(); } catch (e) { } } j.done('stop'); } },
  /* يعود دائمًا: 'end' انتهى، 'stop' أوقفه غيره، 'none' لا مقطع */
  say(id, o = {}) {
    if (!o.add) this.stop();
    if (this.level < (o.need || 1)) return Promise.resolve('none');
    this.log.push(id); if (this.log.length > 300) this.log.shift();
    if (!this.has(id)) return Promise.resolve('none');
    return new Promise(tell => {
      const late = setTimeout(() => tell('none'), 6000), done = r => { clearTimeout(late); tell(r); }, j = { done, dead: false }; if (!o.add) this.job = j;
      this.clip(this.key(id)).then(buf => {
        if (j.dead) return; if (!buf || !this.ctx) { if (this.job === j) this.job = null; return done('none'); }
        clearTimeout(late); this.wake();
        const c = this.ctx, s = c.createBufferSource(); s.buffer = buf; if (o.rate) s.playbackRate.value = o.rate; s.connect(c.destination);
        let seen = c.currentTime, still = 0;
        j.w = setInterval(() => { const t = c.currentTime; if (document.hidden || t > seen) { seen = t; still = 0; return; } still += 500; if (still % 1000 === 0) this.wake(); if (still >= 4000 && !j.dead) { this.stuck = true; clearInterval(j.w); j.dead = true; if (this.job === j) this.job = null; try { s.onended = null; s.stop(); } catch (e) { } done('none'); } }, 500);
        s.onended = () => { clearInterval(j.w); if (j.dead) return; j.dead = true; if (this.job === j) this.job = null; done('end'); };
        j.s = s; s.start();
      });
    });
  },
  /* مقاطع متتالية */
  async list(ids, on) { this.stop(); const me = this.turn = {}; for (let i = 0; i < ids.length; i++) { if (on) on(i); const r = await this.say(ids[i]); if (r === 'stop' || this.turn !== me) return 'stop'; } return 'end'; },
};
const SFX = {
  on: true, noise: null,
  hit(o) {
    const c = VO.ctx; if (!c || !this.on || c.state !== 'running') return;
    if (!this.noise) { this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t = c.currentTime + (o.d || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; s.loop = true; f.type = o.t || 'bandpass'; f.Q.value = o.q || .8;
    f.frequency.setValueAtTime(o.f, t); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + o.l);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(o.v || .2, t + (o.a || .004)); g.gain.exponentialRampToValueAtTime(.0001, t + o.l);
    s.connect(f); f.connect(g); g.connect(c.destination); s.start(t, Math.random() * .5); s.stop(t + o.l + .02);
  },
  tap() { this.hit({ f: 2400, l: .03, v: .09 }); },
  key() { this.hit({ f: 1700, l: .028, v: .08 }); },
  ok() { this.hit({ f: 1100, f2: 5200, l: .16, v: .17 }); this.hit({ f: 6000, l: .05, v: .12, d: .13 }); },
  no() { this.hit({ t: 'lowpass', f: 420, f2: 120, l: .2, v: .4 }); },
  pop() { this.hit({ f: 1500, f2: 500, l: .07, v: .3 }); },
  crack() { for (let i = 0; i < 4; i++) this.hit({ t: 'highpass', f: 2400 + i * 500, l: .03, v: .22, d: i * .05 }); },
  hatch() { this.crack(); this.hit({ f: 500, f2: 3800, l: .34, v: .26, a: .1, d: .24 }); this.cheer(.5); },
  swish() { this.hit({ f: 500, f2: 4200, l: .26, v: .19, a: .09 }); },
  jump() { this.hit({ f: 350, f2: 1700, l: .16, v: .22, a: .05 }); }, land() { this.hit({ t: 'lowpass', f: 380, f2: 110, l: .12, v: .42 }); },
  step() { this.hit({ t: 'lowpass', f: 560, l: .05, v: .16 }); },
  chomp() { for (let i = 0; i < 3; i++) this.hit({ f: 900 - i * 120, l: .06, v: .28, d: i * .13 }); },
  coin() { for (let i = 0; i < 3; i++) this.hit({ f: 7000, l: .04, v: .1, d: i * .06 }); },
  roar(d = 0) { for (let i = 0; i < 7; i++) this.hit({ t: 'lowpass', f: 520 - i * 40, f2: 170, l: .16, v: .42 - i * .03, d: d + i * .07, q: 2.4 }); },
  boom() { this.hit({ t: 'lowpass', f: 260, f2: 48, l: .5, v: .8 }); this.hit({ f: 1400, f2: 300, l: .22, v: .24 }); },
  dig() { this.hit({ f: 900, f2: 380, l: .11, v: .3, q: .5 }); this.hit({ f: 2600, l: .05, v: .1, d: .06 }); },
  splash() { this.hit({ f: 1600, f2: 520, l: .3, v: .24, a: .02, q: .5 }); }, wind() { this.hit({ f: 420, f2: 900, l: .9, v: .16, a: .4, q: 1.6 }); },
  zap() { this.hit({ t: 'highpass', f: 3000, f2: 700, l: .14, v: .16 }); },
  cheer(d = 0) { for (let i = 0; i < 14; i++) this.hit({ f: 900 + Math.random() * 2600, l: .07, v: .09, d: d + i * .055 + Math.random() * .04 }); },
  tick() { this.hit({ f: 3200, l: .02, v: .07 }); },
};
['touchend', 'pointerup', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, () => VO.unlock(), { capture: true, passive: true }));
document.addEventListener('visibilitychange', () => { if (document.hidden) { VO.stop(); if (UNMUTE.a) UNMUTE.a.pause(); } else { UNMUTE.go(); VO.wake(); } });
