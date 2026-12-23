/* ===== الأصوات: نداءات من الضجيج فقط (لا موسيقى ولا نغمات)، وجمل حامد المسجّلة، وصوت الأم ===== */

/* زر الوضع الصامت في الآيفون والآيباد يكتم Web Audio: نطلب أن يُعامَل الصوت مثل الفيديو، ونشغّل ملفًا صامتًا بعد أول لمسة.
   أثناء تسجيل الصوت في الجوال يتوقف هذا (REC.on)، لأن وضع التشغيل يمنع الميكروفون. */
const REC = { on: false };
const UNMUTE = {
  a: null,
  url() {
    const sr = 8000, n = sr, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
  },
  go() {
    if (REC.on || document.hidden) return;
    try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) {}
    try {
      if (!this.a) { const a = document.createElement('audio'); a.setAttribute('playsinline', ''); a.setAttribute('x-webkit-airplay', 'deny'); a.loop = true; a.preload = 'auto'; a.src = this.url(); this.a = a; }
      if (this.a.paused) { const p = this.a.play(); if (p && p.catch) p.catch(() => {}); }
    } catch (e) {}
  },
  stop() { if (this.a) this.a.pause(); },
  drop() { const a = this.a; this.a = null; if (a) { a.pause(); URL.revokeObjectURL(a.src); } },
};

const SND = {
  ctx: null, out: null, noise: null, clips: {}, live: new Set(),
  // نظام الآيباد قد يُسكت الصوت بعد الخروج من البرنامج والعودة إليه وحالته ما زالت «يعمل»، ولا يصلحه إلا صوت جديد يُفتح داخل لمسة.
  // stale: خرج من البرنامج منذ آخر لمسة، فلا نثق بالصوت حتى يلمس الشاشة
  stale: false, still: 0, last: -1, born: 0, blind: false,
  open() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC(), lim = c.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 14; lim.attack.value = .002; lim.release.value = .12;
    this.out = c.createGain(); this.out.gain.value = 1; this.out.connect(lim); lim.connect(c.destination); this.still = 0; this.last = -1; this.born = Date.now(); if (this.noise) return;
    const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    this.noise = b;
  },
  // tap: داخل لمسة. بعدها يستطيع النداء أن يرنّ وحده في أي وقت ما دامت الصفحة مفتوحة
  unlock(tap) {
    try {
      if (tap && this.stale && !REC.on) { const old = this.ctx; this.hush(); this.ctx = null; this.stale = false; UNMUTE.drop(); if (old) { const p = old.close(); if (p && p.catch) p.catch(() => {}); } }
      UNMUTE.go(); if (!this.ctx) this.open(); if (!this.ctx) return;
      if (this.ctx.state !== 'running') { const p = this.ctx.resume(); if (p && p.catch) p.catch(() => {}); }
    } catch (e) {}
  },
  get ready() { return !!this.ctx && this.ctx.state === 'running'; },
  get sure() { return this.ready && !this.stale; },
  // كل ثانية في الآيباد: ساعة الصوت واقفة أو قطعه النظام (مكالمة أو منبّه)، فنطلب لمسة من جديد.
  // وإذا وقف صوت فُتح للتو فلمسة ثانية لا تنفع، فلا نكرر الطلب (blind)
  check() {
    if (!IOS || !this.ctx || this.stale || this.blind || document.hidden || REC.on) return; const st = this.ctx.state, t = this.ctx.currentTime;
    this.still = st === 'interrupted' || (st === 'running' && t === this.last) ? this.still + 1 : 0; this.last = t; if (this.still < 2) return;
    this.still = 0; if (Date.now() - this.born < 20000) this.blind = true; else this.stale = true;
  },
  // نفخة ضجيج واحدة: t بعد كم ثانية، d طولها، f ترددها (وf2 إن تحرك)، q ضيقها، g قوتها، a زمن صعودها
  puff({ t = 0, d = .1, f = 1500, f2, q = .8, g = .6, a = .004, type = 'bandpass', hold = 0 }) {
    const c = this.ctx, s = c.createBufferSource(), k = c.createBiquadFilter(), v = c.createGain(), at = c.currentTime + t + .02;
    s.buffer = this.noise; s.loop = true; k.type = type; k.Q.value = q; k.frequency.setValueAtTime(f, at); if (f2) k.frequency.exponentialRampToValueAtTime(f2, at + d);
    v.gain.setValueAtTime(.0001, at); v.gain.exponentialRampToValueAtTime(g, at + a); if (hold) v.gain.setValueAtTime(g, at + hold); v.gain.exponentialRampToValueAtTime(.0001, at + d);
    s.connect(k); k.connect(v); v.connect(this.out); s.start(at, Math.random() * 1.5); s.stop(at + d + .05);
    this.live.add(s); s.onended = () => this.live.delete(s);
  },
  // أصوات النداء. كل واحد يعيد طوله بالثواني
  alarms: {
    rattle(s) { for (let k = 0; k < 2; k++) for (let i = 0; i < 15; i++) { const t = k * 1.15 + i * .058; s.puff({ t, d: .05, f: i % 2 ? 2500 : 3500, q: 1.6, g: 1.5 }); s.puff({ t, d: .02, f: 6500, q: .7, g: .5 }); } return 2.2; },
    knock(s) { for (const t of [0, .2, .4, 1.1, 1.3, 1.5]) { s.puff({ t, d: .13, f: 210, q: 2.2, g: 3 }); s.puff({ t, d: .07, f: 760, q: 1.1, g: 1.6 }); s.puff({ t, d: .014, f: 2600, q: .7, g: .9 }); } return 1.9; },
    radio(s) { for (const [t, d] of [[0, .34], [.5, .14], [.72, .14], [1.05, .5]]) { s.puff({ t, d, hold: d - .03, f: 2100, q: .5, g: 1.1, a: .002 }); s.puff({ t: t + d - .01, d: .03, f: 900, q: 1, g: 1.4 }); } return 1.8; },
    rocket(s) { s.puff({ d: 2.5, f: 160, f2: 1500, q: .5, g: 1.9, a: 1.9, type: 'lowpass' }); s.puff({ d: 2.5, f: 500, f2: 3800, q: .6, g: 1, a: 2.1 }); for (let i = 0; i < 16; i++) s.puff({ t: .15 + i * .14, d: .09, f: 240 + i * 16, q: 1.3, g: .5 + i * .06 }); return 2.6; },
    claps(s) { for (let i = 0; i < 22; i++) { const t = i * .085 + Math.random() * .04; s.puff({ t, d: .06, f: 1050 + Math.random() * 800, q: 1.4, g: 1.1 + Math.random() * .5 }); s.puff({ t: t + .012, d: .03, f: 2700, q: .9, g: .5 }); } return 2.1; },
  },
  alarm(id) { if (!this.ready) return 0; return (this.alarms[id] || this.alarms.rattle)(this); },
  tick() { if (this.ready) this.puff({ d: .025, f: 2400, q: 1.2, g: .16 }); },
  pop() { if (this.ready) { this.puff({ d: .05, f: 700, f2: 1700, q: 1.4, g: .5 }); } },
  whoosh() { if (this.ready) { this.puff({ d: 1.5, f: 260, f2: 2600, q: .6, g: .9, a: .25 }); this.puff({ d: 1.2, f: 130, f2: 420, q: .7, g: 1.4, a: .08, type: 'lowpass' }); } },
  hush() { for (const s of this.live) try { s.stop(); } catch (e) {} this.live.clear(); if (this.voice) { this.voice.stop(); this.voice = null; } },

  // جملة مسجّلة بصوت حامد: voices/<id>.mp3
  async clip(id) {
    if (!this.clips[id]) this.clips[id] = fetch('voices/' + id + '.mp3').then(r => { if (!r.ok) throw new Error('no clip ' + id); return r.arrayBuffer(); }).then(b => decode(b)).catch(e => { delete this.clips[id]; throw e; });
    return this.clips[id];
  },
  // يشغّل مقطعًا وينتظر نهايته. onStart(طوله) عند بدايته
  play(buf, gain = 1, onStart) {
    return new Promise(done => {
      if (!this.ready || !buf) return done(false);
      const s = this.ctx.createBufferSource(), v = this.ctx.createGain(); let over = false;
      const end = ok => { if (over) return; over = true; clearTimeout(t); this.live.delete(s); if (this.voice === h) this.voice = null; done(ok); };
      const h = { stop: () => { try { s.stop(); } catch (e) {} end(false); } }, t = setTimeout(() => end(true), buf.duration * 1000 + 900);
      if (this.voice) this.voice.stop(); this.voice = h;
      v.gain.value = gain; s.buffer = buf; s.connect(v); v.connect(this.out); s.onended = () => end(true); s.start(); this.live.add(s); onStart && onStart(buf.duration);
    });
  },
  async say(id, onStart) { try { return await this.play(await this.clip(id), 1, onStart); } catch (e) { return false; } },
  // صوت الأم: {t نوعه, b بياناته, g رفع الصوت, r معدل العينات إن كان adpcm}
  async voiceBuf(a) {
    if (!a) return null; if (a.buf) return a.buf;
    if (a.t === 'adpcm') { const pcm = ADPCM.dec(new Uint8Array(a.b)), b = this.ctx.createBuffer(1, pcm.length, a.r); b.getChannelData(0).set(pcm); return a.buf = b; }
    return a.buf = await decode(a.b.slice(0));
  },
};
// سفاري القديم لا يعيد Promise من decodeAudioData
const decode = b => new Promise((ok, no) => { const C = window.OfflineAudioContext || window.webkitOfflineAudioContext, p = new C(1, 1, 48000).decodeAudioData(b, ok, no); if (p && p.catch) p.catch(no); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { UNMUTE.stop(); if (IOS && SND.ctx) SND.stale = true; } else if (SND.ctx) SND.unlock(); });

/* ضغط بسيط للصوت (IMA ADPCM: ٤ بت لكل عينة) نفكّه بأنفسنا: صوت سجّله جوال أندرويد بصيغة لا يقرؤها الآيباد يصل بها */
const ADPCM = {
  S: [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767],
  I: [-1, -1, -1, -1, 2, 4, 6, 8],
  step(st, n) { const s = this.S[st.i]; let d = s >> 3; if (n & 4) d += s; if (n & 2) d += s >> 1; if (n & 1) d += s >> 2; st.p = Math.max(-32768, Math.min(32767, st.p + (n & 8 ? -d : d))); st.i = Math.max(0, Math.min(88, st.i + this.I[n & 7])); return st.p; },
  enc(f) {
    const st = { p: 0, i: 0 }, out = new Uint8Array(f.length + 1 >> 1);
    for (let k = 0; k < f.length; k++) {
      let d = Math.max(-1, Math.min(1, f[k])) * 32767 - st.p, n = 0; if (d < 0) { n = 8; d = -d; }
      let s = this.S[st.i]; if (d >= s) { n |= 4; d -= s; } s >>= 1; if (d >= s) { n |= 2; d -= s; } s >>= 1; if (d >= s) n |= 1;
      this.step(st, n); out[k >> 1] |= k & 1 ? n << 4 : n;
    }
    return out;
  },
  dec(b) { const st = { p: 0, i: 0 }, out = new Float32Array(b.length * 2); for (let k = 0; k < out.length; k++) out[k] = this.step(st, k & 1 ? b[k >> 1] >> 4 : b[k >> 1] & 15) / 32768; return out; },
};
const ALARMS = [['rattle', '⏰', 'منبّه'], ['knock', '🚪', 'طرق الباب'], ['radio', '📻', 'لاسلكي'], ['rocket', '🚀', 'إقلاع صاروخ'], ['claps', '👏', 'تصفيق']];
