/* ===== في الجوال: الصورة والصوت قبل الإرسال ===== */
const PIC = {
  async load(file) {
    const url = URL.createObjectURL(file);
    try { const im = new Image(); im.src = url; await (im.decode ? im.decode() : new Promise((ok, no) => { im.onload = ok; im.onerror = no; })); return im; } finally { setTimeout(() => URL.revokeObjectURL(url), 4000); }
  },
  draw(im, max, square) {
    const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, c = document.createElement('canvas'), x = c.getContext('2d');
    if (square) { const s = Math.min(w, h); c.width = c.height = max; x.drawImage(im, (w - s) / 2, (h - s) / 2, s, s, 0, 0, max, max); }
    else { const k = Math.min(1, max / Math.max(w, h)); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); }
    return c;
  },
  // صورة أصغر من ٦٥٠ كيلوبايت (تصل بسرعة وتبقى واضحة على شاشة الآيباد)، ومعها مصغّرة للقائمة
  async make(file) {
    const im = await this.load(file); let b = null;
    for (const [max, q] of [[1400, .84], [1200, .78], [1000, .7], [800, .6]]) { b = await new Promise(r => this.draw(im, max).toBlob(r, 'image/jpeg', q)); if (b && b.size < 650000) break; }
    if (!b) throw new Error('no image');
    return { img: { t: 'image/jpeg', b: await b.arrayBuffer() }, th: this.draw(im, 168, true).toDataURL('image/jpeg', .72) };
  },
};

const VOICE = {
  MAX: 60, FILE: 90, rec: null, stream: null, t0: 0, an: null, raf: 0,
  // يحوّل أي تسجيل إلى صيغة نفكّها بأنفسنا في الآيباد (لا يهم نوع الجوال): أحادي، مقصوص الصمت، بصوت عالٍ واضح
  async pack(buf, max) {
    const a = await decode(buf.slice(0)), n0 = Math.min(a.length, Math.round(max * a.sampleRate)), x = new Float32Array(n0);
    for (let c = 0; c < a.numberOfChannels; c++) { const d = a.getChannelData(c); for (let i = 0; i < n0; i++) x[i] += d[i] / a.numberOfChannels; }
    return this.finish(x, a.sampleRate, a.length > n0);
  },
  finish(x, sr, cut) {
    // قوة الصوت في نوافذ من ٣٠ ملي ثانية، ومنها مستوى الكلام
    const w = Math.round(sr * .03), e = []; for (let i = 0; i + w <= x.length; i += w) { let s = 0; for (let k = i; k < i + w; k++) s += x[k] * x[k]; e.push(Math.sqrt(s / w)); }
    const top = [...e].sort((p, q) => q - p).slice(0, Math.max(3, e.length >> 4)), loud = top.reduce((p, q) => p + q, 0) / top.length || 0;
    if (!e.length || loud < .0012) throw new Error('silent');
    const on = e.map(v => v > loud * .07), first = Math.max(0, on.indexOf(true) - 5), last = Math.min(e.length, on.lastIndexOf(true) + 9);
    const talk = e.filter(v => v > loud * .18), rms = Math.sqrt(talk.reduce((p, q) => p + q * q, 0) / talk.length);
    let y = x.subarray(first * w, last * w); const g = Math.min(16, .17 / rms), out = y.length / sr <= 45 ? 32000 : 24000;
    y = this.resample(y, sr, Math.min(out, sr)); const r = Math.min(out, sr), fade = Math.min(y.length >> 2, r / 60 | 0);
    for (let i = 0; i < y.length; i++) { let v = y[i] * g; const m = Math.abs(v); if (m > .7) v = Math.sign(v) * (.7 + .27 * Math.tanh((m - .7) / .27)); y[i] = v * Math.min(1, i / fade, (y.length - 1 - i) / fade); }
    const bars = Array.from({ length: 36 }, (_, k) => { const s = y.length / 36, p = Math.floor(k * s), q = Math.floor((k + 1) * s); let m = 0; for (let i = p; i < q; i += 7) m += Math.abs(y[i]); return m / ((q - p) / 7 || 1); }), mx = Math.max(...bars);
    return { t: 'adpcm', b: ADPCM.enc(y).buffer, r, d: Math.round(y.length / r * 10) / 10, g: 1, w: bars.map(b => Math.max(6, Math.round(b / mx * 100))), cut };
  },
  // تغيير معدل العينات بمرشّح (سنك بنافذة)، حتى لا يصدر صفير من الترددات العالية
  resample(x, a, b) {
    if (a === b) return Float32Array.from(x); const k = a / b, n = Math.floor(x.length / k), y = new Float32Array(n), c = Math.min(1, b / a) * .94, H = Math.ceil(12 / c), T = 256, tab = [];
    for (let p = 0; p < T; p++) { const f = p / T, h = new Float32Array(2 * H); let s = 0; for (let i = 0; i < 2 * H; i++) { const d = i - H + 1 - f, q = Math.PI * d * c, z = d / H; h[i] = (Math.abs(q) < 1e-6 ? c : Math.sin(q) / q * c) * (Math.abs(z) < 1 ? .5 + .5 * Math.cos(Math.PI * z) : 0); s += h[i]; } for (let i = 0; i < 2 * H; i++) h[i] /= s; tab.push(h); }
    for (let i = 0; i < n; i++) { const p = i * k, j = Math.floor(p), h = tab[Math.floor((p - j) * T)]; let s = 0; for (let m = 0; m < 2 * H; m++) { const q = j + m - H + 1; if (q >= 0 && q < x.length) s += x[q] * h[m]; } y[i] = s; }
    return y;
  },
  get can() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder); },
  // onTick(الثواني، قوة الصوت ٠..١)، onEnd(بيانات التسجيل أو null)
  async start(onTick, onEnd) {
    SND.hush(); REC.on = true; UNMUTE.stop();
    try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch (e) {}
    try { this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
    catch (e) { this.free(); throw e; }
    const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', ''].find(t => !t || MediaRecorder.isTypeSupported(t)), parts = [];
    const rec = this.rec = new MediaRecorder(this.stream, { ...(type && { mimeType: type }), audioBitsPerSecond: 128000 });
    try { const s = SND.ctx.createMediaStreamSource(this.stream); this.an = SND.ctx.createAnalyser(); this.an.fftSize = 512; s.connect(this.an); this.src = s; } catch (e) { this.an = null; }
    rec.ondataavailable = e => { if (e.data && e.data.size) parts.push(e.data); };
    rec.onstop = async () => { cancelAnimationFrame(this.raf); this.free(); const b = parts.length && !this.dropped ? await new Blob(parts, { type: rec.mimeType || type }).arrayBuffer() : null; onEnd(b); };
    this.dropped = false; rec.start(); this.t0 = performance.now(); let lv = 0; const buf = new Float32Array(512);
    const step = () => {
      if (!this.rec) return; const s = (performance.now() - this.t0) / 1000;
      if (this.an) { try { this.an.getFloatTimeDomainData(buf); } catch (e) {} let m = 0; for (const v of buf) m += v * v; lv = Math.max(lv * .86, Math.min(1, Math.sqrt(m / 512) * 7)); }
      onTick(s, lv); if (s >= this.MAX) return this.stop(); this.raf = requestAnimationFrame(step);
    };
    step();
  },
  stop(drop) { const r = this.rec; this.dropped = !!drop; if (r && r.state !== 'inactive') r.stop(); else this.free(); },
  free() { if (this.src) try { this.src.disconnect(); } catch (e) {} if (this.stream) this.stream.getTracks().forEach(t => t.stop()); this.stream = this.rec = this.src = this.an = null; REC.on = false; SND.unlock(); },
};
const waveSVG = w => `<svg class="w" viewBox="0 0 ${w.length * 5} 44" preserveAspectRatio="none" aria-hidden="true">${w.map((h, i) => `<rect x="${i * 5 + 1}" y="${22 - h * .2}" width="3" height="${h * .4}" rx="1.500" fill="#4a63e0"/>`).join('')}</svg>`;
