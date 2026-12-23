/* The voices of Typo Hunters: only recorded Azure clips of Sara (s) and Ryan (r), never the device's own voice.
   tools/typo-voices.py records and packs them: typo-hunters/voices/pack-*.mp3 and packs.json, whose keys are the voice's
   letter + the FNV-1a hash of the text ('ls'/'lr' + the letter for a letter's name). A line without a clip stays silent.
   VO.say(who, text, opt)   opt: slow, rate, at (follows the voice: at(seconds, length)), wait (do not stop what is playing)
   VO.spell(who, 'ck')      letter names, one after another; on(i) tells which
   Clips play through Web Audio, unlocked by the first tap; UNMUTE keeps them audible on an iPhone whose silent switch is on.
   SFX: short bursts of noise only, no notes or tunes (she asked for no music at all). */
(function () {
'use strict';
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
    try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) { }
    if (document.hidden) return;
    try {
      if (!this.a) { const a = document.createElement('audio'); a.setAttribute('playsinline', ''); a.setAttribute('x-webkit-airplay', 'deny'); a.loop = true; a.preload = 'auto'; a.src = this.url(); this.a = a; }
      if (this.a.paused) { const p = this.a.play(); if (p && p.catch) p.catch(() => { }); }
    } catch (e) { }
  }
};
/* the same voice, slower, at the same height: short overlapping pieces are laid further apart (WSOLA) */
function stretch(ctx, buf, k) {
  const sr = buf.sampleRate, x = buf.getChannelData(0), N = Math.round(sr * 0.044) & ~1, H = N >> 1, seek = Math.round(sr * 0.011), n = Math.floor(x.length * k), out = ctx.createBuffer(1, n + N, sr), y = out.getChannelData(0), win = new Float32Array(N);
  for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N);
  let prev = 0;
  for (let o = 0; o < n; o += H) {
    let at = Math.round(o / k);
    if (o) {
      const want = prev + H; let best = -1e9, pick = at;
      for (let d = -seek; d <= seek; d += 2) { const a = at + d; if (a < 0 || a + H >= x.length || want + H >= x.length) continue; let s = 0, e = 1e-6; for (let i = 0; i < H; i += 4) { s += x[a + i] * x[want + i]; e += x[a + i] * x[a + i]; } s /= Math.sqrt(e); if (s > best) { best = s; pick = a; } }
      at = pick;
    }
    if (at + N >= x.length) at = Math.max(0, x.length - N - 1);
    for (let i = 0; i < N && at + i < x.length; i++) y[o + i] += x[at + i] * win[i];
    prev = at;
  }
  return out;
}
const VO = window.VO = {
  dir: 'typo-hunters/voices', ctx: null, idx: null, packs: {}, bufs: new Map(), loading: null, job: null, on: true, fns: [], log: [],
  load() {
    if (this.loading) return this.loading;
    if (location.protocol === 'file:') return this.loading = Promise.resolve();
    return this.loading = fetch(this.dir + '/packs.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(j => { if (j && j.c && j.packs) { this.idx = j; this.fns.forEach(f => { try { f(); } catch (e) { } }); } }).catch(() => { });
  },
  ready(f) { if (this.idx) f(); else this.fns.push(f); },
  /* inside a tap. A sound clock that stands still after the lock screen or a call (stuck) is replaced by a new one */
  unlock() {
    UNMUTE.go();
    if (this.ctx && (this.stuck || this.ctx.state === 'closed')) { try { const p = this.ctx.close(); if (p && p.catch) p.catch(() => { }); } catch (e) { } this.ctx = null; this.bufs = new Map(); SFX.noise = null; }
    this.stuck = false;
    if (!this.ctx) { const AC = window.AudioContext || window.webkitAudioContext; try { this.ctx = AC ? new AC() : null; } catch (e) { this.ctx = null; } }
    this.wake();
  },
  /* 'suspended', or 'interrupted' on an iPad after the lock screen, a call or Siri */
  wake() { const c = this.ctx; if (!c || c.state === 'running' || c.state === 'closed') return; try { const p = c.resume(); if (p && p.catch) p.catch(() => { }); } catch (e) { } },
  key(who, text) { return who + fnv(String(text).replace(/[’‘]/g, "'").trim()); },
  /* the clip of a line in this voice, or in the other one */
  find(who, text) {
    if (!this.idx) return '';
    const o = who === 'r' ? 's' : 'r', t = String(text).trim(), tries = /^[A-Za-z']+$/.test(t) ? [t, t.toLowerCase(), t[0].toUpperCase() + t.slice(1).toLowerCase()] : [t];
    for (const x of tries) for (const w of [who, o]) { const k = this.key(w, x); if (this.idx.c[k]) return k; }
    return '';
  },
  has(text) { return !!this.find('s', text); },
  pack(name) {
    if (!this.idx || !this.idx.packs[name]) return Promise.resolve(null);
    const mp3 = ab => { const b = new Uint8Array(ab, 0, Math.min(3, ab.byteLength)); return b.length === 3 && ((b[0] === 73 && b[1] === 68 && b[2] === 51) || (b[0] === 255 && (b[1] & 224) === 224)); };
    const url = this.dir + '/' + this.idx.packs[name], get = u => fetch(u).then(r => r.ok ? r.arrayBuffer() : null).then(ab => ab && mp3(ab) ? ab : null).catch(() => null);
    return this.packs[name] || (this.packs[name] = get(url).then(ab => ab || (url.includes('?') ? get(url.split('?')[0]) : null)).then(ab => { if (!ab) delete this.packs[name]; return ab; }));
  },
  fetch(names) { this.ready(() => (names || []).forEach(n => this.pack(n))); },
  clip(k) {
    if (this.bufs.has(k)) return this.bufs.get(k);
    const e = this.idx && this.idx.c[k];
    if (!e || !this.ctx) return Promise.resolve(null);
    const p = this.pack(e[0]).then(ab => ab ? new Promise(res => { try { const d = this.ctx.decodeAudioData(ab.slice(e[1], e[1] + e[2]), res, () => res(null)); if (d && d.catch) d.catch(() => res(null)); } catch (err) { res(null); } }) : null).then(b => { if (!b) this.bufs.delete(k); return b; });
    this.bufs.set(k, p);
    if (this.bufs.size > 140) this.bufs.delete(this.bufs.keys().next().value);
    return p;
  },
  stop() { const j = this.job; this.job = null; if (j) { j.dead = true; clearInterval(j.t); clearInterval(j.w); if (j.s) { try { j.s.onended = null; j.s.stop(); } catch (e) { } } j.done('stop'); } },
  /* plays one clip; resolves 'end', 'stop' or 'none'. A lesson waits for this, so it always resolves: a clip that is still on
     its way after six seconds plays when it comes, and a sound clock that stands still is given up after four */
  play(k, opt = {}) {
    if (!opt.wait) this.stop();
    if (!k || !this.on) return Promise.resolve('none');
    this.log.push(k); if (this.log.length > 400) this.log.shift();
    return new Promise(tell => {
      const late = setTimeout(() => tell('none'), 6000), done = r => { clearTimeout(late); tell(r); }, j = { done, dead: false }; if (!opt.wait) this.job = j;
      this.clip(k).then(buf => {
        if (j.dead) return;
        if (!buf || !this.ctx) { if (this.job === j) this.job = null; return done('none'); }
        clearTimeout(late); this.wake();
        const slow = opt.slow ? 1.55 : 1, b = opt.slow ? stretch(this.ctx, buf, slow) : buf, s = this.ctx.createBufferSource(), g = this.ctx.createGain();
        s.buffer = b; s.playbackRate.value = opt.rate || 1; g.gain.value = opt.vol || 1; s.connect(g); g.connect(this.ctx.destination);
        const t0 = this.ctx.currentTime, f = (opt.rate || 1) / slow;
        const c = this.ctx; let seen = t0, still = 0;
        j.w = setInterval(() => { const t = c.currentTime; if (document.hidden || t > seen) { seen = t; still = 0; return; } still += 500; if (still % 1000 === 0) this.wake(); if (still >= 4000 && !j.dead) { this.stuck = true; clearInterval(j.t); clearInterval(j.w); j.dead = true; if (this.job === j) this.job = null; try { s.onended = null; s.stop(); } catch (e) { } if (opt.at) opt.at(1e9, buf.duration); done('none'); } }, 500);
        s.onended = () => { clearInterval(j.t); clearInterval(j.w); if (j.dead) return; j.dead = true; if (this.job === j) this.job = null; if (opt.at) opt.at(1e9, buf.duration); done('end'); };
        j.s = s; s.start();
        if (opt.at) { opt.at(0, buf.duration); j.t = setInterval(() => opt.at((this.ctx.currentTime - t0) * f, buf.duration), 30); }
      });
    });
  },
  say(who, text, opt) { return this.play(this.find(who, text), opt); },
  /* letter names, one after another */
  async spell(who, letters, on) {
    this.stop(); const me = this.turn = {};
    const L = [...letters].map(c => c.toLowerCase());
    for (let i = 0; i < L.length; i++) {
      if (on) on(i);
      if (!/[a-z]/.test(L[i])) continue;
      const r = await this.play('l' + who + L[i]); if (r === 'stop' || this.turn !== me) return 'stop';
      if (r === 'none') await new Promise(q => setTimeout(q, 260));
    }
    if (on) on(-1);
    return 'end';
  },
  /* hundredths of a second where the letter teams of a word end: [start, end, end ...] */
  times(who, word) { const k = this.find(who, word); return (this.idx && this.idx.t && this.idx.t[k]) || null; },
};
const SFX = window.SFX = {
  on: true, noise: null,
  hit(o) {
    const c = VO.ctx; if (!c || !this.on || c.state !== 'running') return;
    if (!this.noise) { this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t = c.currentTime + (o.d || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; s.loop = true; f.type = o.t || 'bandpass'; f.Q.value = o.q || 0.8;
    f.frequency.setValueAtTime(o.f, t); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + o.l);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.v || 0.2, t + (o.a || 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.l);
    s.connect(f); f.connect(g); g.connect(c.destination); s.start(t, Math.random() * 0.5); s.stop(t + o.l + 0.02);
  },
  tap() { this.hit({ f: 2600, l: 0.03, v: 0.09 }); },
  key() { this.hit({ f: 1900, l: 0.025, v: 0.07 }); },
  back() { this.hit({ f: 900, l: 0.04, v: 0.08 }); },
  ok() { this.hit({ f: 1200, f2: 5200, l: 0.16, v: 0.16 }); this.hit({ f: 6000, l: 0.05, v: 0.12, d: 0.13 }); },
  no() { this.hit({ t: 'lowpass', f: 420, f2: 120, l: 0.2, v: 0.4 }); },
  pop() { this.hit({ f: 1500, f2: 500, l: 0.07, v: 0.3 }); },
  swish() { this.hit({ f: 500, f2: 4200, l: 0.28, v: 0.2, a: 0.09 }); },
  coin() { for (let i = 0; i < 3; i++) this.hit({ f: 7000, l: 0.04, v: 0.1, d: i * 0.06 }); },
  catch() { this.hit({ f: 400, f2: 3600, l: 0.3, v: 0.25, a: 0.12 }); this.hit({ t: 'lowpass', f: 300, f2: 90, l: 0.22, v: 0.5, d: 0.3 }); for (let i = 0; i < 5; i++) this.hit({ f: 5000 + i * 400, l: 0.05, v: 0.08, d: 0.45 + i * 0.06 }); },
  zap() { this.hit({ t: 'highpass', f: 3000, f2: 700, l: 0.14, v: 0.16 }); },
  light() { this.hit({ t: 'highpass', f: 5000, l: 0.05, v: 0.12 }); this.hit({ f: 160, l: 0.18, v: 0.3, d: 0.04 }); },
  cheer() { for (let i = 0; i < 14; i++) this.hit({ f: 900 + Math.random() * 2600, l: 0.07, v: 0.09, d: i * 0.055 + Math.random() * 0.04 }); },
  step() { this.hit({ t: 'lowpass', f: 700, l: 0.04, v: 0.14 }); },
};
if (typeof document !== 'undefined' && document.addEventListener) {
  ['touchend', 'pointerup', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, () => VO.unlock(), { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => { if (document.hidden) { VO.stop(); if (UNMUTE.a) UNMUTE.a.pause(); } else { UNMUTE.go(); VO.wake(); } });
  VO.load();
}
})();
