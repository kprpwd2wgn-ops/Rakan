/* ===== الصوت =====
   VO: تسجيلات حامد وبراين الموجودة في برامجنا الأخرى (قرار الأم يوم ٢ يناير ٢٠٢٧: أيّ صوت عربي موجود، ولا تسجيل جديد).
       لا صوت الجهاز أبدًا، والسطر الذي لا تسجيل له يبقى مكتوبًا، وتمشي عليه الإضاءة بسرعة القراءة (pace في ui.js).
       الحزم في robo-imla/voices/ (packs.json: مفتاح السطر = r + بصمة نصه)، تجمعها tools/imla-voices.py.
   SFX: ضجيج قصير فقط (تروس، ختم، طرقة)، بلا نغمات ولا موسيقى.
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
  dir: 'robo-imla/voices', ctx: null, idx: null, packs: {}, bufs: new Map(), loading: null, off: false, job: null, log: [], stuck: false,
  load() {
    if (this.loading) return this.loading; if (location.protocol === 'file:') { this.off = true; return this.loading = Promise.resolve(); }
    return this.loading = fetch(this.dir + '/packs.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(j => { if (j && j.c && j.packs) this.idx = j; }).catch(() => { }).then(() => { this.off = !this.idx; });
  },
  /* قبل اختيار الكلمات ننتظر الفهرس لحظة، لنختار ما له صوت؛ ولا ننتظر إذا كان موجودًا أو لم يصل */
  ready(f) { if (this.idx || this.off) f(); else Promise.race([this.load(), wait(1500)]).then(f); },
  /* داخل لمسة؛ والساعة التي وقفت بعد قفل الشاشة أو مكالمة تُستبدل */
  unlock() {
    UNMUTE.go();
    if (this.ctx && (this.stuck || this.ctx.state === 'closed')) { try { const p = this.ctx.close(); if (p && p.catch) p.catch(() => { }); } catch (e) { } this.ctx = null; this.bufs = new Map(); SFX.noise = null; }
    this.stuck = false; if (!this.ctx) { const AC = window.AudioContext || window.webkitAudioContext; try { this.ctx = AC ? new AC() : null; } catch (e) { this.ctx = null; } }
    this.wake();
  },
  wake() { const c = this.ctx; if (!c || c.state === 'running' || c.state === 'closed') return; try { const p = c.resume(); if (p && p.catch) p.catch(() => { }); } catch (e) { } },
  key: t => 'r' + fnv(t),
  has(t) { return !!(ST.set.vo && this.idx && this.idx.c[this.key(t)]); },
  /* لا تسجيل له بلا شك: فلا نعرض زر السماع */
  mute(t) { return !!(this.idx && !this.idx.c[this.key(t)]); },
  pack(name) {
    if (!this.idx || !this.idx.packs[name]) return Promise.resolve(null);
    const mp3 = ab => { const b = new Uint8Array(ab, 0, Math.min(3, ab.byteLength)); return b.length === 3 && ((b[0] === 73 && b[1] === 68 && b[2] === 51) || (b[0] === 255 && (b[1] & 224) === 224)); };
    const url = this.dir + '/' + this.idx.packs[name], get = u => fetch(u).then(r => r.ok ? r.arrayBuffer() : null).then(ab => ab && mp3(ab) ? ab : null).catch(() => null);
    return this.packs[name] || (this.packs[name] = get(url).then(ab => ab || (url.includes('?') ? get(url.split('?')[0]) : null)).then(ab => { if (!ab) delete this.packs[name]; return ab; }));
  },
  /* يحضر حزم هذه النصوص قبل أن تُقال */
  want(...T) { if (!ST.set.vo) return; this.load().then(() => { if (this.idx) new Set(T.flat(2).filter(Boolean).map(t => (this.idx.c[this.key(t)] || [])[0]).filter(Boolean)).forEach(n => this.pack(n)); }); },
  clip(k) {
    if (this.bufs.has(k)) return this.bufs.get(k); const e = this.idx && this.idx.c[k]; if (!e || !this.ctx) return Promise.resolve(null);
    const p = this.pack(e[0]).then(ab => ab ? new Promise(res => { try { const d = this.ctx.decodeAudioData(ab.slice(e[1], e[1] + e[2]), res, () => res(null)); if (d && d.catch) d.catch(() => res(null)); } catch (err) { res(null); } }) : null).then(b => { if (!b) this.bufs.delete(k); return b; });
    this.bufs.set(k, p); if (this.bufs.size > 24) this.bufs.delete(this.bufs.keys().next().value); return p;
  },
  stop() { const j = this.job; this.job = null; if (j) { j.dead = true; clearInterval(j.t); clearInterval(j.w); if (j.s) { try { j.s.onended = null; j.s.stop(); } catch (e) { } } j.done('stop'); } },
  /* يقول السطر، ويرجع بـ end أو stop أو none (لا مقطع له، أو الصوت مغلق). at(ثانية، طوله) يتبع الصوت */
  say(text, opt = {}) {
    this.stop(); const k = this.key(text); if (!ST.set.vo || !this.idx || !this.idx.c[k]) return Promise.resolve('none');
    this.log.push(text); if (this.log.length > 400) this.log.shift();
    return new Promise(tell => {
      const out = setTimeout(() => tell('none'), 7000), done = r => { clearTimeout(out); tell(r); }, j = { done, dead: false }; this.job = j;
      this.clip(k).then(buf => {
        if (j.dead) return; if (!buf || !this.ctx) { if (this.job === j) this.job = null; return done('none'); }
        clearTimeout(out); this.wake(); const c = this.ctx, s = c.createBufferSource(); s.buffer = buf; s.connect(c.destination); const t0 = c.currentTime; let seen = t0, still = 0;
        const end = r => { clearInterval(j.t); clearInterval(j.w); if (j.dead) return; j.dead = true; if (this.job === j) this.job = null; if (opt.at) opt.at(1e9, buf.duration); done(r); };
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
  page() { this.hit({ t: 'highpass', f: 2600, f2: 900, l: .2, v: .06, a: .05 }); },
  ok() { this.hit({ f: 1100, f2: 5200, l: .16, v: .16 }); this.hit({ f: 6000, l: .05, v: .12, d: .13 }); },
  no() { this.hit({ t: 'lowpass', f: 420, f2: 120, l: .2, v: .4 }); },
  pop() { this.hit({ f: 1500, f2: 500, l: .07, v: .28 }); },
  swish() { this.hit({ f: 500, f2: 4200, l: .26, v: .16, a: .08 }); },
  /* الورشة: ترس، وذراع، وختم، ومغناطيس، وعدّ، ووزن يقع */
  gears(s = 1) { for (let i = 0; i < 9 * s; i++) this.hit({ f: 1300 + (i % 3) * 500, l: .035, v: .12, d: i * .1 }); },
  lever() { this.hit({ t: 'lowpass', f: 700, f2: 200, l: .12, v: .35 }); this.hit({ f: 2600, l: .03, v: .2, d: .1 }); },
  stamp() { this.hit({ t: 'lowpass', f: 300, f2: 70, l: .22, v: .7 }); this.hit({ f: 1500, l: .04, v: .22 }); this.hit({ t: 'highpass', f: 3000, l: .14, v: .08, d: .06, a: .04 }); },
  clack() { this.hit({ f: 2100, l: .035, v: .28 }); this.hit({ t: 'lowpass', f: 500, l: .06, v: .3 }); },
  drop() { this.hit({ t: 'lowpass', f: 240, f2: 90, l: .16, v: .5 }); this.hit({ f: 900, l: .03, v: .15 }); },
  tick() { this.hit({ f: 3200, l: .025, v: .16 }); },
  steam() { this.hit({ t: 'highpass', f: 2200, f2: 5000, l: .5, v: .1, a: .06 }); },
  truck() { for (let i = 0; i < 12; i++) this.hit({ t: 'lowpass', f: 260, l: .05, v: .3, d: i * .055 }); },
  cheer() { for (let i = 0; i < 18; i++) this.hit({ f: 900 + Math.random() * 2600, l: .07, v: .08, d: i * .055 + Math.random() * .04 }); },
  big() { this.stamp(); this.swish(); setTimeout(() => this.cheer(), 220); },
};
['touchend', 'pointerup', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, () => VO.unlock(), { capture: true, passive: true }));
document.addEventListener('visibilitychange', () => { if (document.hidden) { VO.stop(); if (UNMUTE.a) UNMUTE.a.pause(); } else if (VO.ctx) { UNMUTE.go(); VO.wake(); } });

/* زمن قراءة سطر ليس له صوت */
const readMs = t => clamp(420 + bare(t).length * 62, 700, 5200);
/* يقول السطر أو ينتظر حتى يُقرأ؛ يرجع false إذا أُوقف */
const tell = async (t, opt) => { const r = await VO.say(t, opt); if (r === 'none') { await wait(readMs(t)); return true; } return r !== 'stop'; };
