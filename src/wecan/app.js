/* روبو يشرح We Can! 3 — the program. The lessons are in BOOK (from src/wecan/content/*.txt).
   Robo explains in Arabic (Hamed's recorded voice), Ollie says the English (Ollie's recorded voice, en-US-AvaNeural).
   Every clip is in we-can-3-explain/voices/pack-*.mp3; packs.json says where. No device voice, no music. */
'use strict';
const app = document.getElementById('app');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pick = a => a[Math.floor(Math.random() * a.length)];
const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const AD = '٠١٢٣٤٥٦٧٨٩', num = n => String(n).replace(/\d/g, d => AD[d]);
const HAR = /[\u064B-\u0652\u0670]/g, plain = s => String(s).replace(HAR, '');
const AR_LETTER = /[\u0621-\u064A]/;

/*CORE-START*/
const CORE = {
  "hello": "أَهْلًا يَا بَطَلُ! اِخْتَرْ وَحْدَةً، وَهَيَّا نَتَعَلَّمُ مَعًا.",
  "unit": "اِخْتَرْ دَرْسًا. كُلُّ دَرْسٍ يَشْرَحُ صَفَحَاتٍ مِنْ كِتَابِكَ.",
  "qp": "اِسْتَمِعْ، ثُمَّ اخْتَرِ الصُّورَةَ الصَّحِيحَةَ.",
  "qm": "مَا مَعْنَى هَذِهِ الْكَلِمَةِ؟",
  "qg": "اِخْتَرِ الْكَلِمَةَ النَّاقِصَةَ.",
  "qo": "رَتِّبِ الْكَلِمَاتِ لِتَصْنَعَ الْجُمْلَةَ.",
  "qk": "اِسْتَمِعْ، ثُمَّ رَتِّبِ الْحُرُوفَ لِتَكْتُبَ الْكَلِمَةَ.",
  "ql": "اِسْتَمِعْ، ثُمَّ اخْتَرِ الْحُرُوفَ النَّاقِصَةَ.",
  "qt": "صَحِيحٌ أَمْ خَطَأٌ؟",
  "qa": "اِخْتَرِ الرَّدَّ الصَّحِيحَ.",
  "qc": "أَيُّ كَلِمَةٍ نَاقِصَةٌ مِنَ الْقَصِيدَةِ؟",
  "ok1": "أَحْسَنْتَ!",
  "ok2": "مُمْتَازٌ!",
  "ok3": "رَائِعٌ يَا بَطَلُ!",
  "ok4": "إِجَابَةٌ صَحِيحَةٌ!",
  "no": "لَا بَأْسَ. هَذِهِ هِيَ الْإِجَابَةُ الصَّحِيحَةُ.",
  "chant": "هَذِهِ قَصِيدَةٌ مِنْ كِتَابِكَ. سَنَفْهَمُهَا سَطْرًا سَطْرًا.",
  "along": "وَالْآنَ نَقْرَؤُهَا كُلَّهَا مَعًا. تَابِعْ بِعَيْنِكَ.",
  "yourread": "دَوْرُكَ! اِقْرَأْهَا أَنْتَ بِصَوْتٍ عَالٍ.",
  "you": "دَوْرُكَ! أَجِبْ بِصَوْتٍ عَالٍ.",
  "act": "هَيَّا نُمَثِّلْهَا!",
  "adv": "وَقْتُ النَّصِيحَةِ.",
  "end3": "رَائِعٌ! حَصَلْتَ عَلَى ثَلَاثِ نُجُومٍ!",
  "end2": "أَحْسَنْتَ! حَصَلْتَ عَلَى نَجْمَتَيْنِ.",
  "end1": "أَنْهَيْتَ الدَّرْسَ! أَعِدْهُ لِتَجْمَعَ نُجُومًا أَكْثَرَ.",
  "memory": "اِقْلِبِ الْبِطَاقَاتِ، وَجِدْ كُلَّ صُورَةٍ مَعَ كَلِمَتِهَا.",
  "memwin": "رَائِعٌ! وَجَدْتَ كُلَّ الْأَزْوَاجِ!",
  "challenge": "تَحَدِّي الْوَحْدَةِ: أَسْئِلَةٌ مِنْ كُلِّ الدُّرُوسِ. هَيَّا!",
  "words": "هَذَا قَامُوسُكَ الْمُصَوَّرُ. اِضْغَطْ عَلَى أَيِّ كَلِمَةٍ لِتَسْمَعَهَا.",
  "chants": "قَصَائِدُ الْكِتَابِ كُلُّهَا هُنَا، يَقْرَؤُهَا أُولِي بِلَا مُوسِيقَى.",
  "rules": "قَوَاعِدُ الْكِتَابِ كُلُّهَا فِي مَكَانٍ وَاحِدٍ.",
  "sounds": "أَصْوَاتُ الْحُرُوفِ كُلُّهَا. اِضْغَطْ عَلَى أَيِّ صَوْتٍ.",
  "resume": "نُكْمِلُ مِنْ حَيْثُ تَوَقَّفْتَ.",
  "chTitle": "تَحَدِّي الْوَحْدَةِ",
  "again": "هَذَا سُؤَالٌ أَخْطَأْتَ فِيهِ قَبْلَ قَلِيلٍ. جَرِّبْهُ مَرَّةً أُخْرَى!",
  "revTitle": "مُرَاجَعَةُ أَخْطَائِي",
  "review": "كُلُّ سُؤَالٍ أَخْطَأْتَ فِيهِ يَعُودُ إِلَيْكَ، حَتَّى تُتْقِنَهُ.",
  "learned": "أَتْقَنْتَهُ! خَرَجَ مِنْ قَائِمَةِ الْأَخْطَاءِ.",
  "revend": "أَنْهَيْتَ الْمُرَاجَعَةَ! الْأَسْئِلَةُ الَّتِي لَمْ تُتْقِنْهَا بَعْدُ سَتَعُودُ إِلَيْكَ فِي الْمُرَاجَعَةِ الْقَادِمَةِ.",
  "nomiss": "رَائِعٌ! أَتْقَنْتَ كُلَّ أَخْطَائِكَ، وَلَمْ يَبْقَ شَيْءٌ لِلْمُرَاجَعَةِ.",
  "map": "هَذِهِ خَرِيطَةُ الدَّرْسِ: مَحَطَّاتٌ قَصِيرَةٌ، وَبَعْدَ كُلِّ مَحَطَّةٍ لُعْبَةٌ وَهَدِيَّةٌ. اِبْدَأْ بِالْمَحَطَّةِ الْمُضِيئَةِ!",
  "st1": "الْمَحَطَّةُ الْأُولَى!",
  "st2": "الْمَحَطَّةُ الثَّانِيَةُ!",
  "st3": "الْمَحَطَّةُ الثَّالِثَةُ!",
  "st4": "الْمَحَطَّةُ الرَّابِعَةُ!",
  "st5": "الْمَحَطَّةُ الْخَامِسَةُ!",
  "st6": "الْمَحَطَّةُ السَّادِسَةُ!",
  "st7": "الْمَحَطَّةُ السَّابِعَةُ!",
  "stlast": "وَالْآنَ، الْمَحَطَّةُ الْأَخِيرَةُ!",
  "gametime": "أَنْهَيْتَ الْمَحَطَّةَ! وَالْآنَ، وَقْتُ اللَّعِبِ.",
  "g_balloon": "اِسْتَمِعْ إِلَى الْكَلِمَةِ، ثُمَّ فَرْقِعِ الْبَالُونَ الَّذِي فِيهِ صُورَتُهَا.",
  "g_balloonm": "اِسْتَمِعْ إِلَى الْكَلِمَةِ، ثُمَّ فَرْقِعِ الْبَالُونَ الَّذِي فِيهِ مَعْنَاهَا.",
  "g_mystery": "صُورَةٌ مُخْتَبِئَةٌ! اِخْتَرْ كَلِمَتَهَا قَبْلَ أَنْ تَظْهَرَ كُلُّهَا.",
  "g_memorym": "اِقْلِبِ الْبِطَاقَاتِ، وَجِدْ كُلَّ كَلِمَةٍ مَعَ مَعْنَاهَا.",
  "g_rocket": "سِبَاقُ الصَّارُوخِ! هَلْ هَذَا صَحِيحٌ أَمْ خَطَأٌ؟ أَجِبْ بِسُرْعَةٍ قَبْلَ أَنْ يَنْتَهِيَ الْوَقْتُ!",
  "g_train": "قِطَارُ الْكَلِمَاتِ! اِضْغَطِ الْكَلِمَاتِ بِالتَّرْتِيبِ لِتَصْنَعَ الْجُمْلَةَ.",
  "g_hear": "اِسْتَمِعْ جَيِّدًا، ثُمَّ اخْتَرِ الْجُمْلَةَ الَّتِي سَمِعْتَهَا.",
  "g_fish": "صَيْدُ الْأَصْوَاتِ! اِصْطَدْ كُلَّ سَمَكَةٍ فِي كَلِمَتِهَا هَذِهِ الْحُرُوفُ.",
  "timeup": "اِنْتَهَى الْوَقْتُ!",
  "gift": "اِضْغَطْ عَلَى الْهَدِيَّةِ لِتَفْتَحَهَا!",
  "sticker": "حَصَلْتَ عَلَى مُلْصَقٍ جَدِيدٍ لِأَلْبُومِكَ!",
  "gold": "لَعِبْتَ بِلَا أَيِّ خَطَأٍ، فَصَارَ مُلْصَقُكَ ذَهَبِيًّا!",
  "album": "هَذَا أَلْبُومُ مُلْصَقَاتِكَ. كُلُّ مَحَطَّةٍ تُنْهِيهَا تُعْطِيكَ مُلْصَقًا. اِضْغَطْ عَلَى أَيِّ مُلْصَقٍ لِتَسْمَعَ كَلِمَتَهُ.",
  "games": "سَاحَةُ الْأَلْعَابِ! اِخْتَرْ وَحْدَةً وَلُعْبَةً، وَالْعَبْ بِكَلِمَاتِهَا."
};
const PRAISE = ["Great job!", "Well done!", "Excellent!", "You got it!", "Super!", "Fantastic!"];
const EN_UI = ["Unit Challenge", "True", "False"];
/*CORE-END*/

/* ---------- what is said: Arabic lines hold English parts in ‹ › (‹#abc› is spelled) ---------- */
function pieces(text) {
  const out = []; let at = 0; const re = /‹(#?)([^›]+)›/g; let m;
  while ((m = re.exec(text))) {
    const ar = text.slice(at, m.index).trim();
    if (AR_LETTER.test(ar) && !/^[\s،,]*وَ[\s،,]*$/.test(ar)) out.push({ k: 'r', t: ar });  // a lone «وَ» between English parts is not said
    out.push({ k: m[1] ? 'p' : 'e', t: m[2].trim() });
    at = re.lastIndex;
  }
  const ar = text.slice(at).trim();
  if (AR_LETTER.test(ar)) out.push({ k: 'r', t: ar });
  return out;
}
// how an Arabic line looks: no harakat, English parts in blue
const seg = text => esc(plain(text)).replace(/‹(#?)([^›]+)›/g, (_, sp, t) => `<b class="en${sp ? ' sp' : ''}">${t}</b>`);
const E = t => ({ k: 'e', t });
const R = text => pieces(text);
const C = id => pieces(CORE[id]);

/* ---------- the recorded voices, in pack files ---------- */
function fnv(text) { let h = 2166136261; for (const ch of text) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); }
const VO = {
  dir: 'we-can-3-explain/voices', ctx: null, idx: null, packs: {}, bufs: {}, order: [], src: null, ready: null, tok: 0,
  start() {
    if (this.ready) return this.ready;
    const AC = window.AudioContext || window.webkitAudioContext;
    try { this.ctx = AC ? new AC() : null; } catch (e) { this.ctx = null; }
    if (!this.ctx) return this.ready = Promise.resolve();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (location.protocol === 'file:') return this.ready = Promise.resolve();
    return this.ready = fetch(this.dir + '/packs.json').then(r => r.json()).then(j => { this.idx = j; this.pack('core'); }).catch(e => console.warn('voices not loaded', e));
  },
  pack(name) {
    if (!this.idx || !this.idx.packs[name]) return Promise.resolve(null);
    return this.packs[name] || (this.packs[name] = fetch(this.dir + '/' + this.idx.packs[name]).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null));
  },
  has(k) { return !!(this.idx && this.idx.c[k]); },
  clip(k) {
    if (this.bufs[k]) return this.bufs[k];
    const e = this.idx && this.idx.c[k];
    if (!e || !this.ctx) return Promise.resolve(null);
    const p = this.pack(e[0]).then(ab => ab ? new Promise(res => {
      try { const d = this.ctx.decodeAudioData(ab.slice(e[1], e[1] + e[2]), res, () => res(null)); if (d && d.catch) d.catch(() => res(null)); } catch (err) { res(null); }
    }) : null);
    this.bufs[k] = p; this.order.push(k);
    if (this.order.length > 90) delete this.bufs[this.order.shift()];
    return p;
  },
  stop() { this.tok++; if (this.src) { try { this.src.onended = null; this.src.stop(); } catch (e) {} this.src = null; } speaking(''); },
  est(x) { return x.k === 'r' ? .5 + x.t.length * .072 : x.k === 'p' ? .4 + x.t.replace(/\W/g, '').length * .42 : .45 + x.t.split(/\s+/).length * .36; },
  // one line: {k:'e'|'r'|'p', t, on(seconds)}; English sentences use the slow copy when 🐢 is on
  async play(x, tok) {
    await this.ready;
    if (tok !== this.tok) return;
    let b = null;
    if (this.ctx && this.idx) {
      if (x.k === 'e' && ST.set.slow && /\s/.test(x.t)) b = await this.clip('z' + fnv(x.t));
      if (!b) b = await this.clip(x.k + fnv(x.t));
    }
    if (tok !== this.tok) return;
    speaking(x.k === 'r' ? 'robo' : 'ollie');
    if (!b) { const d = this.est(x); if (x.on) x.on(d); await wait(d * 1000); return; }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (x.on) x.on(b.duration);
    await new Promise(res => {
      const s = this.ctx.createBufferSource(); s.buffer = b; s.connect(this.ctx.destination);
      s.onended = () => { if (this.src === s) this.src = null; res(); };
      this.src = s; s.start();
      setTimeout(res, b.duration * 1000 + 300);
    });
  },
  // say a list in order: lines, pauses in ms, or functions to call on the way; resolves true if it was not stopped
  async say(list) {
    this.stop(); const tok = this.tok;
    for (const x of [].concat(list).flat(Infinity)) {
      if (tok !== this.tok) return false;
      if (typeof x === 'number') { speaking(''); await wait(x); continue; }
      if (typeof x === 'function') { x(); continue; }
      if (x) await this.play(x, tok);
    }
    if (tok !== this.tok) return false;
    speaking('');
    return true;
  },
};
function speaking(who) {
  document.querySelectorAll('.cast .robo, .sayc .robo').forEach(el => el.classList.toggle('talk', who === 'robo'));
  document.querySelectorAll('.cast .ollie').forEach(el => el.classList.toggle('talk', who === 'ollie'));
}

// the iPhone silent switch mutes Web Audio: ask for media playback and keep a silent sound playing after the first tap
const UNMUTE = { a: null,
  url() { const sr = 8000, n = sr, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    return URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); },
  go() { try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) {}
    if (document.hidden) return;
    try { if (!this.a) { const a = document.createElement('audio'); a.setAttribute('playsinline', ''); a.setAttribute('x-webkit-airplay', 'deny'); a.loop = true; a.preload = 'auto'; a.src = this.url(); this.a = a; }
      if (this.a.paused) { const p = this.a.play(); if (p && p.catch) p.catch(() => {}); } } catch (e) {} },
};
['touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, () => { UNMUTE.go(); if (VO.ctx && VO.ctx.state === 'suspended') VO.ctx.resume(); }, { capture: true, passive: true }));
document.addEventListener('visibilitychange', () => { if (UNMUTE.a) { if (document.hidden) UNMUTE.a.pause(); else UNMUTE.go(); } if (document.hidden) VO.stop(); });

// sound effects: short bursts of filtered noise only, never notes or tunes (no music)
const SFX = { noise: null,
  burst(at, dur, type, freq, q, vol, to) { const c = VO.ctx;
    if (!this.noise) { const n = c.createBuffer(1, c.sampleRate * .6 | 0, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = n; }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; f.type = type; f.frequency.setValueAtTime(freq, at); f.Q.value = q;
    if (to) f.frequency.exponentialRampToValueAtTime(to, at + dur);
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + .008); g.gain.exponentialRampToValueAtTime(.0001, at + dur);
    s.connect(f); f.connect(g); g.connect(c.destination); s.start(at, Math.random() * .3); s.stop(at + dur + .03); },
  play(kind) { if (!ST.set.sfx) return; try { const c = VO.ctx; if (!c || c.state !== 'running') return; const t = c.currentTime + .01, B = this.burst.bind(this);
    switch (kind) {
      case 'tap': B(t, .035, 'bandpass', 1700, 1, .3); break;
      case 'ok': B(t, .045, 'bandpass', 1500, 1.4, .7); B(t + .08, .07, 'bandpass', 2300, 1.4, .6); break;
      case 'no': B(t, .2, 'lowpass', 240, .7, 1.4); break;
      case 'pop': B(t, .08, 'bandpass', 800, 1.6, 1.2); break;
      case 'flip': B(t, .09, 'bandpass', 2600, 1.2, .5, 900); break;
      case 'whoosh': B(t, .4, 'bandpass', 300, 1.2, .8, 2400); break;
      case 'tick': B(t, .03, 'highpass', 3000, 1, .35); break;
      case 'win': for (let k = 0; k < 16; k++) B(t + k * .05 + Math.random() * .03, .05, 'bandpass', 1200 + Math.random() * 1800, 1, .4); break;
    } } catch (e) {} },
};
const sfx = k => SFX.play(k);

// confetti and sparks on the canvas over the page
const REDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const FX = { c: null, x: null, p: [], raf: 0,
  init() { if (this.x) return; this.c = document.getElementById('fx'); if (!this.c) return; this.x = this.c.getContext('2d'); const rs = () => { const d = Math.min(2, window.devicePixelRatio || 1); this.c.width = innerWidth * d; this.c.height = innerHeight * d; this.x.setTransform(d, 0, 0, d, 0, 0); }; rs(); addEventListener('resize', rs); },
  confetti() { if (REDUCED || !this.x) return; const cols = ['#ffd95a', '#ff8a80', '#8fe3ff', '#b8f28c', '#c9a8ff', '#ffb86b'];
    for (let i = 0; i < 110; i++) this.p.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * .4, vx: (Math.random() - .5) * 160, vy: 80 + Math.random() * 160, g: 120, life: 0, max: 2.6 + Math.random(), r: 4 + Math.random() * 5, col: pick(cols), rot: Math.random() * 6, vr: (Math.random() - .5) * 8 });
    this.run(); },
  burst(x, y) { if (REDUCED || !this.x) return; for (let i = 0; i < 16; i++) { const a = Math.random() * 7, s = 120 + Math.random() * 160; this.p.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, g: 380, life: 0, max: .6 + Math.random() * .4, r: 3 + Math.random() * 3, col: pick(['#ffd95a', '#8fe3ff', '#b8f28c', '#fff']), dot: 1 }); } this.run(); },
  run() { if (this.raf) return; let last = performance.now();
    const step = t => { const dt = Math.min(.05, (t - last) / 1000); last = t; const x = this.x; x.clearRect(0, 0, innerWidth, innerHeight);
      this.p = this.p.filter(q => (q.life += dt) < q.max);
      for (const q of this.p) { q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; x.globalAlpha = Math.max(0, Math.min(1, (1 - q.life / q.max) * 1.4)); x.fillStyle = q.col;
        if (q.dot) { x.beginPath(); x.arc(q.x, q.y, q.r, 0, 7); x.fill(); } else { q.rot += q.vr * dt; x.save(); x.translate(q.x, q.y); x.rotate(q.rot); x.fillRect(-q.r, -q.r / 2, q.r * 2, q.r); x.restore(); } }
      x.globalAlpha = 1; if (this.p.length) this.raf = requestAnimationFrame(step); else { this.raf = 0; x.clearRect(0, 0, innerWidth, innerHeight); } };
    this.raf = requestAnimationFrame(step); },
};
function burstAt(el) { if (!el) return; const r = el.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top + r.height / 2); }
let toastT = 0;
function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2400); }

/* ---------- progress, kept in this browser ---------- */
const KEY = 'rakan-wecan3-explain-v1';
const DEF = () => ({ ls: {}, mem: {}, set: { sfx: true, auto: true, slow: false }, hello: false, miss: {}, won: [], learned: 0, days: {}, tot: { ok: 0, no: 0 } });
let ST = (() => { try { const r = localStorage.getItem(KEY); if (r) { const o = Object.assign(DEF(), JSON.parse(r)); o.set = Object.assign(DEF().set, o.set); return o; } } catch (e) {} return DEF(); })();
function save() { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} }
const lsOf = id => ST.ls[id] || (ST.ls[id] = { s: 0, d: false, at: 0 });
// minutes of learning per day (local date), for the parents' report; a pause of over two minutes is not counted
const dayKey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
function tick() {
  const now = Date.now();
  if (tick.at && now - tick.at < 120000) { const k = dayKey(); ST.days[k] = (ST.days[k] || 0) + Math.round((now - tick.at) / 1000); }
  tick.at = now;
}
(() => { const old = dayKey(new Date(Date.now() - 60 * 864e5)); Object.keys(ST.days).forEach(k => { if (k < old) delete ST.days[k]; }); })();

/* ---------- the book ---------- */
const UNITS = BOOK.units, WORDS = BOOK.words, CHANTS = BOOK.chants;
UNITS.forEach(u => {
  u.lessons.forEach(L => { L.u = u; });
  if (u.n > 0) u.lessons.push({ id: `u${u.n}q`, kind: 'quiz', en: EN_UI[0], a: CORE.chTitle, page: '', u, scenes: [] });
});
const LESSON = {}; UNITS.forEach(u => u.lessons.forEach(L => { LESSON[L.id] = L; }));
const KIND_ICON = { key: '🗝️', talk: '🔍', grammar: '🧠', rhythm: '📚', phonics: '🔤', practice: '🅰️', quiz: '🏆' };
const wordOf = e => WORDS[String(e).toLowerCase()];
const unitWords = u => Object.values(WORDS).filter(w => w.u === u.n);
const totalStars = () => Object.values(ST.ls).reduce((a, l) => a + (l.s || 0), 0);
const starRow = (n, max = 3) => `<span class="stars">${Array.from({ length: max }, (_, k) => `<span class="${k < n ? '' : 'off'}">⭐</span>`).join('')}</span>`;
const pages = p => /\d/.test(p || '') ? `صفحة ${num(p)}` : '';
const isPic = p => p && !/^[\dA-Za-z:.,+\- ]+$/.test(p);

/* ---------- screens ---------- */
let SC = { name: '' };
const nav = [];
function go(name, arg, push = true) {
  VO.stop(); GT++; window.onresize = null;
  if (push && SC.name && SC.name !== 'splash') nav.push(SC);
  SC = { name, arg };
  window.scrollTo(0, 0);
  ({ splash, home, unit, map: lessonMap, player, game: gameScreen, reward, album, games: gamesRoom, words: wordBook, chants: chantList, reader, rules: ruleList, sounds: soundList, memory, end: endScreen, report: reportPage })[name](arg);
}
function back() { VO.stop(); const s = nav.pop(); if (s) go(s.name, s.arg, false); else go('home', null, false); }
const topBar = (title, sub) => `<div class="top"><button class="icon-btn" data-act="back" aria-label="رجوع">➡️</button><h2>${title}${sub ? `<small>${sub}</small>` : ''}</h2><span class="starcount">⭐ ${num(totalStars())}</span></div>`;
app.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const a = b.dataset.act;
  if (a === 'back') { sfx('tap'); back(); }
});

function splash() {
  app.innerHTML = `<div class="splash">
    <div class="duo">${ROBO()}${OLLIE()}</div>
    <h1>روبو يشرح<span class="en">We Can! 3</span></h1>
    <p>كل كلمة، وكل حرف، وكل قاعدة، وكل قصيدة في كتابك… بطريقة ممتعة!</p>
    <button class="big-btn" id="start">ابدأ ▶</button>
    <div class="nomusic">🔊 أصوات حقيقية بلا موسيقى</div></div>`;
  document.getElementById('start').onclick = () => { UNMUTE.go(); VO.start(); FX.init(); sfx('pop'); go('home'); if (!ST.hello) { ST.hello = true; save(); } VO.say(C('hello')); };
}

function home() {
  const units = UNITS.map(u => {
    const ls = u.lessons, st = ls.reduce((a, L) => a + lsOf(L.id).s, 0);
    const steps = ls.reduce((a, L) => a + (L.parts ? L.parts.length : 1), 0), done = ls.reduce((a, L) => a + (L.parts ? partsGot(L) : lsOf(L.id).d ? 1 : 0), 0);
    return `<button class="ucard" data-u="${u.n}"><span class="ue" style="background:${u.color}">${u.icon}</span>
      <span class="ut"><div class="un">${u.n ? 'Unit ' + u.n : 'Start here'}</div><div class="uen">${esc(u.en)}</div><div class="uar">${seg(u.a)}</div>
      <div class="bar"><i style="width:${Math.round(100 * done / steps)}%"></i></div></span>
      <span class="us">⭐ ${num(st)}</span></button>`;
  }).join('');
  const due = dueMiss().length, all = Object.keys(ST.miss).length;
  const rev = all ? `<button class="revcard${due ? '' : ' wait'}" id="rev"><span class="ue">🔁</span><span class="ut"><b>مراجعة أخطائي</b><small>${due ? 'جاهزة الآن: ' + qCount(due) : 'تعود غدًا: ' + qCount(all)}</small></span><span class="us">${due ? '▶' : '⏳'}</span></button>` : '';
  app.innerHTML = `<div class="hero">${ROBO()}<div><h1>روبو يشرح <span class="en" style="white-space:nowrap">We Can! 3</span></h1><p>الجزء الأول: ٦ وحدات، والأصوات، وكتاب النشاط</p></div><span class="starcount" style="margin-inline-start:auto;color:var(--ink)">⭐ ${num(totalStars())}</span></div>
    ${rev}
    <div class="funrow">
      <button class="fun f1" data-go="games"><span>🎮</span><b>ساحة الألعاب<small>٧ ألعاب بكلمات كتابك</small></b></button>
      <button class="fun f2" data-go="album"><span>🎖️</span><b>ملصقاتي<small>${num(stickerCount())} من ${num(UNITS.reduce((a, u) => a + u.lessons.reduce((b, L) => b + (L.parts ? L.parts.length : 0), 0), 0))}</small></b></button>
    </div>
    <div class="units">${units}</div>
    <div class="sec-title">📚 مكتبتي</div>
    <div class="lib">
      <button data-go="words"><span>🖼️</span>قاموسي المصوّر<small>كل كلمات الكتاب</small></button>
      <button data-go="chants"><span>📜</span>قصائد الكتاب<small>تُقرأ بلا موسيقى</small></button>
      <button data-go="rules"><span>🧠</span>القواعد<small>كل قاعدة بجدول</small></button>
      <button data-go="sounds"><span>🔤</span>الأصوات<small>كيف تُنطق الحروف</small></button>
    </div>
    <div class="settings">
      <button class="chip ${ST.set.sfx ? 'on' : ''}" data-set="sfx">🔊 المؤثرات</button>
      <button class="chip ${ST.set.auto ? 'on' : ''}" data-set="auto">▶ تشغيل تلقائي</button>
      <button class="chip ${ST.set.slow ? 'on' : ''}" data-set="slow">🐢 إنجليزي بطيء</button>
    </div>
    <button class="repbtn" data-go="report"><span>👪</span><span>تقرير للوالدين<small>أين وصل، ووقت التعلّم، والكلمات التي تحتاج تركيزًا</small></span></button>`;
  const rb = document.getElementById('rev');
  if (rb) rb.onclick = () => { sfx('tap'); if (dueMiss().length) startReview(); else toast('⏳ أسئلة المراجعة تعود إليك غدًا'); };
  app.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { sfx('tap'); go('unit', UNITS.find(u => u.n === +b.dataset.u)); });
  app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { sfx('tap'); go(b.dataset.go); });
  app.querySelectorAll('[data-set]').forEach(b => b.onclick = () => { const k = b.dataset.set; ST.set[k] = !ST.set[k]; save(); b.classList.toggle('on', ST.set[k]); sfx('tap'); });
}

function unit(u) {
  const rows = u.lessons.map(L => {
    const s = lsOf(L.id), n = L.parts ? L.parts.length : 0, dn = n ? partsGot(L) : 0;
    const prog = n ? `<div class="pdots">${L.parts.map((_, i) => `<i class="${partGot(L, i) ? 'on' : ''}"></i>`).join('')}<span>${s.d ? '✔ ' : ''}${num(dn)} من ${num(n)} محطات</span></div>` : '';
    return `<button class="lesson" data-l="${L.id}"><span class="li">${KIND_ICON[L.kind] || '📘'}</span>
      <span class="lt"><div class="len">${esc(L.en)}</div><div class="lar">${seg(L.a)}</div><div class="lp">${pages(L.page)}</div>${prog}</span>${starRow(s.s)}</button>`;
  }).join('');
  const hasPics = unitWords(u).filter(w => isPic(w.p)).length >= 6;
  app.innerHTML = topBar(u.n ? '<span class="en">Unit ' + u.n + '</span>' : 'مفتاح الكتاب') + `
    <div class="ubanner" style="background:${u.color}"><span class="ue">${u.icon}</span><div><div class="uen">${esc(u.en)}</div><div class="uar">${seg(u.a)}</div></div></div>
    ${rows}
    <div class="extras">
      ${hasPics ? `<button data-x="mem"><span>🃏</span>لعبة الذاكرة</button>` : ''}
      <button data-x="words"><span>🖼️</span>كلمات الوحدة</button>
      <button data-x="chants"><span>📜</span>قصائدها</button>
    </div>`;
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { sfx('tap'); const L = LESSON[b.dataset.l]; go(L.parts ? 'map' : 'player', L); });
  app.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { sfx('tap'); const x = b.dataset.x; if (x === 'mem') go('memory', u); else if (x === 'words') go('words', u.n); else go('chants', u.n); });
  if (!u.lessons.some(L => lsOf(L.id).d || partsGot(L))) VO.say(C('unit'));
  const next = u.lessons.find(L => !lsOf(L.id).d);
  if (VO.idx && next) VO.pack(next.kind === 'quiz' ? 'u' + u.n + 'q' : next.id);
}

/* ---------- the lesson player ---------- */
let P = null;
function player(arg) {
  // arg: {L, si} plays part si of lesson L; a lesson itself is the unit challenge or the mistakes review
  const L = arg.L || arg, si = arg.L ? arg.si : null, part = si != null ? L.parts[si] : null;
  const review = L.kind === 'review';
  const scenes = part ? [{ k: 'sintro' }].concat(L.scenes.slice(part.a, part.b)) : [{ k: 'intro' }].concat(L.kind === 'quiz' ? challenge(L.u) : L.scenes);
  P = { L, si, scenes, i: 0, tok: 0, ans: {}, auto: ST.set.auto, review, streak: 0 };
  tick.at = 0;
  app.innerHTML = `<div class="player">
    <div class="ptop"><button class="icon-btn" data-act="back" aria-label="خروج">✖️</button><div class="prog" id="prog"><i></i></div><span class="starcount" id="pscore">✔ ${num(0)}</span></div>
    <div class="plabel">${part ? `🚩 المحطة ${num(si + 1)} من ${num(L.parts.length)} · ${seg(part.t)}` : `${esc(L.en)} · ${seg(L.a)}`}</div>
    <div class="stage" id="stage"></div>
    <div class="cast">${ROBO()}${OLLIE()}</div>
    <div class="ctrl">
      <button class="icon-btn" id="bnext" aria-label="التالي">⏭️</button>
      <button class="icon-btn" id="bslow" aria-label="بطيء">🐢</button>
      <button class="icon-btn main" id="bplay" aria-label="تشغيل">${P.auto ? '⏸️' : '▶️'}</button>
      <button class="icon-btn" id="bagain" aria-label="أعد">🔁</button>
      <button class="icon-btn" id="bprev" aria-label="السابق">⏮️</button>
    </div></div>`;
  const $ = id => document.getElementById(id);
  $('bnext').onclick = () => { sfx('tap'); step(1); };
  $('bprev').onclick = () => { sfx('tap'); step(-1); };
  $('bagain').onclick = () => { sfx('tap'); show(); };
  $('bslow').classList.toggle('on', ST.set.slow);
  $('bslow').onclick = () => { ST.set.slow = !ST.set.slow; save(); $('bslow').classList.toggle('on', ST.set.slow); toast(ST.set.slow ? '🐢 الإنجليزي بطيء' : 'الإنجليزي بسرعته العادية'); };
  $('bplay').onclick = () => { P.auto = !P.auto; ST.set.auto = P.auto; save(); $('bplay').textContent = P.auto ? '⏸️' : '▶️'; if (P.auto) show(); else VO.stop(); };
  $('prog').onclick = e => { const r = e.currentTarget.getBoundingClientRect(); let f = (e.clientX - r.left) / r.width; if (document.dir === 'rtl' || getComputedStyle(e.currentTarget).direction === 'rtl') f = 1 - f; P.i = Math.max(0, Math.min(P.scenes.length - 1, Math.floor(f * P.scenes.length))); show(); };
  if (VO.idx) (review ? [...new Set(scenes.map(x => x.from).filter(Boolean))] : [L.kind === 'quiz' ? 'u' + L.u.n + 'q' : L.id]).forEach(id => VO.pack(id));
  show();
}
function step(d) {
  if (!P) return;
  const n = P.i + d;
  if (n >= P.scenes.length) return finish();
  P.i = Math.max(0, n); show();
}
function score() { const el = document.getElementById('pscore'); if (el) el.textContent = '✔ ' + num(Object.keys(P.ans).filter(i => P.ans[i] && !P.scenes[i].re).length); }
async function show() {
  if (!P || SC.name !== 'player') return;
  VO.stop();
  const tok = ++P.tok, s = P.scenes[P.i], st = document.getElementById('stage');
  document.querySelector('#prog i').style.width = (100 * (P.i + 1) / P.scenes.length) + '%';
  tick(); save();
  st.innerHTML = '';
  if (s.re) {   // a question answered wrong a moment ago comes back once before the end
    st.innerHTML = `<div class="card sayc">${ROBO()}<div class="bubble">🔁 ${seg(CORE.again)}</div></div>`;
    await VO.say(C('again'));
    if (!live(tok)) return;
  }
  const res = await RUN[s.k === 'q' ? 'q' + s.t : s.k](st, s, tok);
  if (tok !== P.tok || SC.name !== 'player') return;
  if (res === 'wait') return;           // the scene moves on by itself (a button)
  if (P.auto) { await wait(s.k === 'q' ? 1300 : 650); if (tok === P.tok && SC.name === 'player') step(1); }
}
const live = tok => P && tok === P.tok && SC.name === 'player';
function finish() {
  const L = P.L, first = P.scenes.map((s, i) => [s, i]).filter(([s]) => s.k === 'q' && !s.re);   // second tries do not count
  const qs = first.length, ok = first.filter(([, i]) => P.ans[i]).length;
  tick();
  if (P.si != null) {   // a part: keep its answers (the better of two tries), then its game, then its sticker
    const sv = lsOf(L.id); sv.p = sv.p || {};
    const r = sv.p[P.si] || (sv.p[P.si] = {});
    if (!r.t || r.qs == null || (qs && ok / qs >= (r.ok || 0) / (r.qs || 1))) { r.ok = ok; r.qs = qs; }
    r.t = Date.now(); save();
    const g = { L, si: P.si, ok, qs };
    return L.parts[P.si].g ? go('game', g, false) : go('reward', Object.assign(g, { score: 0, max: 0 }), false);
  }
  if (P.review) { save(); return go('end', { L, stars: 0, ok, qs, review: true }, false); }
  const r = qs ? ok / qs : 1, stars = r >= .85 ? 3 : r >= .6 ? 2 : 1;
  const sv = lsOf(L.id); sv.s = Math.max(sv.s, stars); sv.d = true; sv.at = 0; sv.t = Date.now(); sv.q = [ok, qs]; save();
  go('end', { L, stars, ok, qs }, false);
}
function endScreen({ L, stars, ok, qs, review }) {
  if (review) return reviewEnd(ok, qs);
  const u = L.u, i = u.lessons.indexOf(L), nxt = u.lessons[i + 1];
  const stk = L.parts ? `<div class="estk">${L.parts.map((p, k) => `<span class="${partRec(L, k) && partRec(L, k).gold ? 'gold' : ''}">${stickerHTML(p.s)}</span>`).join('')}</div>` : '';
  app.innerHTML = `<div class="stage full"><div class="card endc">
    <div class="duo">${ROBO('talk')}${OLLIE()}</div>
    <div class="bigstars">${Array.from({ length: 3 }, (_, k) => `<span class="${k < stars ? '' : 'off'}">⭐</span>`).join('')}</div>
    <h2>${stars === 3 ? 'رائع يا بطل!' : stars === 2 ? 'أحسنت!' : 'أنهيت الدرس!'}</h2>
    <div style="font-weight:700;color:var(--soft)">${qs ? `أجبت صحيحًا ${num(ok)} من ${num(qs)}` : ''}</div>${stk}
    <div class="btns">${nxt ? `<button class="big-btn" id="enext">الدرس التالي ⬅</button>` : ''}
      <button class="small-btn" id="eagain">🔁 أعد الدرس</button><button class="small-btn" id="eunit">📚 دروس الوحدة</button></div></div></div>`;
  FX.confetti(); sfx('win');
  VO.say([C('end' + stars), 300, E(pick(PRAISE))]);
  const toUnit = () => { nav.length = 0; nav.push({ name: 'home' }, { name: 'unit', arg: u }); };
  if (nxt) document.getElementById('enext').onclick = () => { sfx('tap'); toUnit(); go(nxt.parts ? 'map' : 'player', nxt, false); };
  document.getElementById('eagain').onclick = () => { sfx('tap'); toUnit(); go(L.parts ? 'map' : 'player', L, false); };
  document.getElementById('eunit').onclick = () => { sfx('tap'); nav.length = 0; nav.push({ name: 'home' }); go('unit', u, false); };
}

/* karaoke: light the words of an English line while it is said */
const kwords = t => t.split(/\s+/).map(w => `<span class="kw">${esc(w)}</span>`).join(' ');
function karaoke(el, tok) {
  return d => {
    if (!el) return;
    const ws = [...el.querySelectorAll('.kw')], wt = ws.map(w => w.textContent.replace(/\W/g, '').length + 2), sum = wt.reduce((a, b) => a + b, 0);
    let t = 0;
    ws.forEach((w, i) => {
      const at = t; t += wt[i] / sum * d * 1000;
      setTimeout(() => { if (VO.tok !== tok) return; ws.forEach(x => x.classList.remove('on')); w.classList.add('on'); }, at);
    });
    setTimeout(() => { ws.forEach(x => x.classList.remove('on')); }, d * 1000 + 50);
  };
}
// an English line said with its words lit
function EK(t, el) { return { k: 'e', t, on: d => karaoke(el, VO.tok)(d) }; }

const wCount = n => count3('كلمة واحدة', 'كلمتان', 'كلمات', 'كلمة')(n), sCount = n => count3('جملة واحدة', 'جملتان', 'جمل', 'جملة')(n);
const RUN = {
  async sintro(st) {   // the start of a part: what is in it, and what comes after it
    const L = P.L, p = L.parts[P.si], n = L.parts.length, G = GAMES[p.g], sc = P.scenes;
    const c = k => sc.filter(x => x.k === k).length, chips = [];
    if (c('w')) chips.push('🖼️ ' + wCount(c('w')));
    if (c('s')) chips.push('💬 ' + sCount(c('s')));
    if (c('tab')) chips.push('🧠 قاعدة');
    if (c('ch0')) chips.push('📜 قصيدة');
    if (c('snd')) chips.push('🔤 أصوات');
    if (c('q')) chips.push('🎯 ' + qCount(c('q')));
    st.innerHTML = `<div class="card scard"><div class="snum">🚩 المحطة ${num(P.si + 1)} من ${num(n)}</div><div class="sic">${partIcon(p)}</div>
      <div class="stt">${seg(p.t)}</div>${p.e ? `<div class="ste en">${esc(p.e)}</div>` : ''}<div class="schips">${chips.map(x => `<span>${x}</span>`).join('')}</div>
      <div class="sgoal">بعدها: ${G ? `<b>${G.icon} ${esc(G.name)}</b> ثم ` : ''}<b>🎁 ملصق مفاجأة</b></div></div>`;
    const first = P.si === 0, last = P.si === n - 1 && n > 1;
    return VO.say([first ? [E(L.en), 200, R(L.a), 300] : [], C(last ? 'stlast' : 'st' + Math.min(7, P.si + 1))]);
  },
  async intro(st, s) {
    const L = P.L;
    if (P.review) {
      st.innerHTML = `<div class="card tcard"><div class="pic">🔁</div><div class="tar">${seg(CORE.revTitle)}</div>
        <div style="margin-top:8px;font-weight:700;color:var(--soft)">${qCount(P.scenes.length - 1)} من دروس مختلفة</div></div>`;
      return VO.say([C('revTitle'), 200, C('review')]);
    }
    st.innerHTML = `<div class="card tcard"><div class="pic">${KIND_ICON[L.kind] || '📘'}</div><div class="tbig">${esc(L.en)}</div><div class="tar">${seg(L.a)}</div>
      <div style="margin-top:8px;font-weight:700;color:var(--soft)">${L.kind === 'quiz' ? 'أسئلة من كل دروس الوحدة' : pages(L.page) ? '📖 ' + pages(L.page) + ' في كتابك' : ''}</div></div>`;
    return VO.say([E(L.en), 200, R(L.a), L.kind === 'quiz' ? [200, C('challenge')] : []]);
  },
  async say(st, s) {
    st.innerHTML = `<div class="card sayc">${ROBO()}<div class="bubble">${seg(s.a)}</div></div>`;
    return VO.say(R(s.a));
  },
  async t(st, s) {
    st.innerHTML = `<div class="card tcard"><div class="tbig" data-k>${kwords(s.e)}</div><div class="tar">${seg(s.a)}</div></div>`;
    return VO.say([EK(s.e, st.querySelector('.tbig')), 200, R(s.a)]);
  },
  async w(st, s) {
    const cls = s.e.length > 16 ? 'xl' : s.e.length > 10 ? 'long' : '';
    st.innerHTML = `<div class="card"><div class="pic" id="wp">${pic(s.p)}</div><div class="wbig ${cls}" id="ww">${esc(s.e)}</div><div class="mean">${seg(s.a)}</div>
      <div class="yourturn" id="yt">🗣️ قُلْها معي!</div>${s.x ? `<div class="tip">${seg(s.x)}</div>` : ''}</div>`;
    const yt = st.querySelector('#yt');
    st.querySelector('#wp').onclick = st.querySelector('#ww').onclick = () => VO.say(E(s.e));
    return VO.say([E(s.e), 250, R(s.a), 250, () => yt.classList.add('on'), E(s.e), 1300, () => yt.classList.remove('on'), s.x ? R(s.x) : []]);
  },
  async s(st, s) {
    let html;
    if (s.who) {
      // the talk so far: earlier lines of the same conversation
      const prev = []; for (let j = P.i - 1; j >= 0 && prev.length < 3; j--) { const q = P.scenes[j]; if (q.k !== 's' || !q.who) break; prev.unshift(q); }
      const side = who => { const all = [...new Set(P.scenes.filter(q => q.k === 's' && q.who).map(q => q.who))]; return all.indexOf(who) % 2 ? ' r' : ''; };
      const av = who => PEOPLE[who] || esc(who[0]);
      html = `<div class="card"><div class="chat">${prev.map(q => `<div class="msg old${side(q.who)}"><span class="av">${av(q.who)}</span><span class="mb"><span class="who">${esc(q.who)}</span>${esc(q.e)}</span></div>`).join('')}
        <div class="msg cur${side(s.who)}"><span class="av">${av(s.who)}</span><span class="mb" data-k><span class="who">${esc(s.who)}</span>${kwords(s.e)}</span></div></div>
        <div class="mean" style="margin-top:10px">${seg(s.a)}</div>${s.x ? `<div class="tip note">${seg(s.x)}</div>` : ''}</div>`;
    } else {
      html = `<div class="card"><div class="sent" data-k>${kwords(s.e)}</div><div class="mean">${seg(s.a)}</div>${s.x ? `<div class="tip note">${seg(s.x)}</div>` : ''}</div>`;
    }
    st.innerHTML = html;
    const el = st.querySelector('[data-k]');
    el.onclick = () => VO.say(EK(s.e, el));
    return VO.say([EK(s.e, el), 250, R(s.a), s.x ? [300, R(s.x)] : []]);
  },
  async you(st, s, tok) {
    st.innerHTML = `<div class="card you"><div class="duo" style="margin:0">${OLLIE()}</div><div class="q" data-k>${kwords(s.e)}</div><div class="hint">${esc(s.h)}</div>
      <div class="mean" style="font-size:20px">${seg(s.a)}</div><div class="mic">🗣️</div><br><button class="go-btn" id="said">✔ قلتها</button></div>`;
    const el = st.querySelector('[data-k]');
    el.onclick = () => VO.say(EK(s.e, el));
    st.querySelector('#said').onclick = () => { sfx('ok'); burstAt(st.querySelector('#said')); VO.say(E(pick(PRAISE))).then(() => { if (live(tok)) step(1); }); };
    VO.say([EK(s.e, el), 250, C('you'), 200, R(s.a)]);
    return 'wait';
  },
  async tab(st, s) {
    st.innerHTML = `<div class="card tabc"><h3>${seg(s.a)}</h3><div class="grid">${s.rows.map((r, i) => `<div class="row" data-i="${i}"><span class="re" data-k>${kwords(r[0])}</span><span class="ra">${seg(r[1])}</span></div>`).join('')}</div></div>`;
    const rows = [...st.querySelectorAll('.row')];
    rows.forEach((el, i) => el.onclick = () => { rows.forEach(x => x.classList.remove('on')); el.classList.add('on'); VO.say([EK(s.rows[i][0], el.querySelector('.re')), 150, R(s.rows[i][1])]); });
    const list = [R(s.a), 300];
    s.rows.forEach((r, i) => list.push(() => { rows.forEach(x => x.classList.remove('on')); rows[i].classList.add('on'); rows[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, EK(r[0], rows[i].querySelector('.re')), 150, R(r[1]), 350));
    list.push(() => rows.forEach(x => x.classList.remove('on')));
    return VO.say(list);
  },
  async ch0(st, s) {
    const c = CHANTS[s.c];
    st.innerHTML = `<div class="card poem"><span class="tag">📜 قصيدة · Chant</span><h3>${esc(c.e)}</h3><h4>${seg(c.a)}</h4><div class="plines">${c.lines.map(l => `<div>${esc(l[0])}</div>`).join('')}</div></div>`;
    return VO.say([C('chant'), 200, E(c.e), 150, R(c.a)]);
  },
  async chl(st, s) {
    const c = CHANTS[s.c], l = c.lines[s.i], pv = c.lines[s.i - 1], nx = c.lines[s.i + 1];
    st.innerHTML = `<div class="card poem chl"><span class="tag">📜 ${esc(c.e)} · ${num(s.i + 1)}/${num(c.lines.length)}</span>
      <div class="ctx">${pv ? esc(pv[0]) : '&nbsp;'}</div><div class="cur" data-k>${kwords(l[0])}</div><div class="ctx">${nx ? esc(nx[0]) : '&nbsp;'}</div>
      <div class="mean">${seg(l[1])}</div></div>`;
    const el = st.querySelector('[data-k]');
    el.onclick = () => VO.say(EK(l[0], el));
    return VO.say([EK(l[0], el), 250, R(l[1])]);
  },
  async cha(st, s, tok) {
    const c = CHANTS[s.c];
    st.innerHTML = `<div class="card poem"><span class="tag">📜 نقرؤها كلها</span><h3>${esc(c.e)}</h3><div class="plines">${c.lines.map(l => `<div data-k>${kwords(l[0])}</div>`).join('')}</div>
      <div id="cend" hidden><div class="mean" style="font-size:20px;margin-top:8px">🗣️ دورك! اقرأها أنت</div><button class="go-btn" id="cread">✔ قرأتها</button> <button class="small-btn" id="cagain">🔁 مرة أخرى</button></div></div>`;
    const ls = [...st.querySelectorAll('.plines div')];
    const along = () => {
      const list = [C('along'), 300];
      c.lines.forEach((l, i) => list.push(() => { ls.forEach(x => x.classList.remove('on')); ls[i].classList.add('on'); ls[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, EK(l[0], ls[i]), 250));
      list.push(() => ls.forEach(x => x.classList.remove('on')));
      return VO.say(list);
    };
    ls.forEach((el, i) => el.onclick = () => VO.say(EK(c.lines[i][0], el)));
    st.querySelector('#cread').onclick = () => { sfx('ok'); burstAt(st.querySelector('#cread')); VO.say(E(pick(PRAISE))).then(() => { if (live(tok)) step(1); }); };
    st.querySelector('#cagain').onclick = () => along();
    const done = await along();
    if (done && live(tok)) { st.querySelector('#cend').hidden = false; VO.say(C('yourread')); }
    return 'wait';
  },
  async snd(st, s) {
    st.innerHTML = `<div class="card"><div class="team">${esc(s.l)}</div><div class="sndtxt">${seg(s.a)}</div>
      <div class="words">${s.w.map(w => `<span class="wchip">${teamWord(w, s.l)}</span>`).join('')}</div></div>`;
    const ch = [...st.querySelectorAll('.wchip')];
    ch.forEach((el, i) => el.onclick = () => VO.say(E(s.w[i])));
    const list = [R(s.a), 300];
    s.w.forEach((w, i) => list.push(() => { ch.forEach(x => x.classList.remove('on')); ch[i].classList.add('on'); }, E(w), 350));
    list.push(() => ch.forEach(x => x.classList.remove('on')));
    return VO.say(list);
  },
  async adv(st, s) {
    st.innerHTML = `<div class="card advc"><span class="badge">Advice Time</span><div class="aimg">🧕📜👳‍♂️</div><div class="aen" data-k>${kwords(s.e)}</div>
      <div class="mean">${seg(s.a)}</div>${s.x ? `<div class="tip">${seg(s.x)}</div>` : ''}</div>`;
    const el = st.querySelector('[data-k]');
    el.onclick = () => VO.say(EK(s.e, el));
    return VO.say([C('adv'), 200, EK(s.e, el), 250, R(s.a), s.x ? [300, R(s.x)] : []]);
  },
  async act(st, s, tok) {
    st.innerHTML = `<div class="card"><div class="pic">${pic(s.p)}</div><div class="wbig long" data-k>${kwords(s.e)}</div><div class="mean">${seg(s.a)}</div><div class="count" id="cnt">🎭</div></div>`;
    const el = st.querySelector('[data-k]'), cnt = st.querySelector('#cnt');
    const ok = await VO.say([C('act'), 150, EK(s.e, el), 200, R(s.a)]);
    if (!ok || !live(tok)) return;
    for (const n of [3, 2, 1]) { cnt.textContent = num(n); sfx('tick'); await wait(900); if (!live(tok)) return; }
    cnt.textContent = '👏'; sfx('ok'); burstAt(cnt);
    return VO.say(E(pick(PRAISE)));
  },
};
// a word with its letter team in colour (i_e marks the i and the final e)
function teamWord(w, l) {
  if (l.includes('_')) {
    const [a, b] = l.split('_'), re = new RegExp(`^(.*?)(${a})([^aeiou]+)(${b})(.*)$`, 'i'), m = w.match(re);
    if (m) return `${esc(m[1])}<u>${esc(m[2])}</u>${esc(m[3])}<u>${esc(m[4])}</u>${esc(m[5])}`;
    return esc(w);
  }
  const i = w.toLowerCase().indexOf(l.toLowerCase());
  return i < 0 ? esc(w) : esc(w.slice(0, i)) + `<u>${esc(w.slice(i, i + l.length))}</u>` + esc(w.slice(i + l.length));
}

/* ---------- questions ---------- */
function answered(i, ok, el) {
  const s = P.scenes[i]; let learned = false;
  if (!(i in P.ans)) {
    P.ans[i] = ok;
    if (s.k === 'q') {
      if (!s.re) ST.tot[ok ? 'ok' : 'no']++;
      learned = remember(s, ok);
      if (!ok && !s.re) P.scenes.push(Object.assign({}, s, { re: 1 }));   // once in the lesson; the review brings it back after
      tick(); save();
    }
  }
  score();
  if (ok) { sfx('ok'); burstAt(el); react('yay'); P.streak = (P.streak || 0) + 1; if (P.streak === 3 || P.streak === 6 || P.streak === 10) toast('🔥 ' + num(P.streak) + ' إجابات صحيحة متتالية!'); }
  else { sfx('no'); react('oops'); P.streak = 0; }
  if (learned) toast('🎉 أتقنته! خرج من قائمة الأخطاء');
  return learned;
}
// after a question: say the praise or the fix, then «learned» if it just left the mistakes list
const afterAll = (learned, fin) => learned ? Promise.resolve(fin).then(r => r === false ? r : VO.say(C('learned'))) : fin;
function praiseOrFix(ok, fix) { return ok ? (Math.random() < .5 ? E(pick(PRAISE)) : C('ok' + (1 + Math.floor(Math.random() * 4)))) : [C('no'), 150, fix]; }
// a choice question: options are {h: html, v: value, en: bool}; ans is the right value
function choices(st, head, body, opts, ans, after, cls = '') {
  return new Promise(resolve => {
    st.innerHTML = `<div class="card qc"><div class="qh">${head}</div>${body}<div class="opts ${cls}">${opts.map((o, i) => `<button class="opt ${o.en ? 'en' : ''} ${o.pic ? 'pico' : ''}" data-i="${i}">${o.h}</button>`).join('')}</div><div class="feedback" id="fb"></div></div>`;
    const bs = [...st.querySelectorAll('.opt')]; let done = false;
    bs.forEach((b, i) => b.onclick = async () => {
      if (done) return; done = true;
      const ok = opts[i].v === ans, right = bs[opts.findIndex(o => o.v === ans)];
      bs.forEach(x => { if (x !== b && x !== right) x.classList.add('dim'); });
      b.classList.add(ok ? 'ok' : 'no'); right.classList.add('ok');
      const learned = answered(P.i, ok, b);
      const fb = st.querySelector('#fb'); fb.className = 'feedback ' + (ok ? 'ok' : 'no'); fb.textContent = ok ? '✔ إجابة صحيحة' : '✘ الصحيحة باللون الأخضر';
      nextBtn(st);
      resolve(afterAll(learned, after ? after(ok) : true));
    });
  });
}
// a building question: tap tiles to put words or letters in order
function build(st, head, body, parts, joiner, ans, after) {
  return new Promise(resolve => {
    let order = mix(parts.map((p, i) => i)); if (parts.length > 1 && order.every((x, i) => x === i)) order = order.reverse();
    st.innerHTML = `<div class="card qc"><div class="qh">${head}</div>${body}<div class="built" id="built"></div><div class="tiles">${order.map(i => `<button class="tile" data-i="${i}">${esc(parts[i])}</button>`).join('')}</div><div class="feedback" id="fb"></div></div>`;
    const got = [], B = st.querySelector('#built'), tiles = [...st.querySelectorAll('.tile')];
    const draw = () => { B.innerHTML = got.map((i, k) => `<span data-k="${k}">${esc(parts[i])}</span>`).join(''); B.querySelectorAll('span').forEach(sp => sp.onclick = () => { const k = +sp.dataset.k; const i = got.splice(k, 1)[0]; tiles.find(t => +t.dataset.i === i).classList.remove('used'); sfx('tap'); draw(); }); };
    tiles.forEach(t => t.onclick = () => {
      if (t.classList.contains('used')) return;
      t.classList.add('used'); got.push(+t.dataset.i); sfx('tap'); draw();
      if (got.length === parts.length) {
        const said = got.map(i => parts[i]).join(joiner), ok = said === ans;
        B.classList.add(ok ? 'ok' : 'no');
        const learned = answered(P.i, ok, B);
        const fb = st.querySelector('#fb'); fb.className = 'feedback ' + (ok ? 'ok' : 'no'); fb.innerHTML = ok ? '✔ صحيح' : `✘ الصحيح: <b class="en">${esc(ans)}</b>`;
        tiles.forEach(x => x.disabled = true);
        nextBtn(st);
        resolve(afterAll(learned, after(ok)));
      }
    });
  });
}
function nextBtn(st) { if (SC.name !== 'player') return; const c = st.querySelector('.card'); if (!c || c.querySelector('.qnext')) return; const b = document.createElement('button'); b.className = 'go-btn qnext'; b.textContent = 'التالي ⬅'; b.onclick = () => { sfx('tap'); step(1); }; c.appendChild(b); }
const optWords = (ans, no) => mix([ans, ...no]).map(v => ({ h: esc(v), v, en: true }));
Object.assign(RUN, {
  async qp(st, s) {   // hear a word, pick its picture
    const ws = [s.e, ...(s.no || [])].map(wordOf).filter(Boolean), ans = wordOf(s.e);
    const opts = mix(ws).map(w => ({ h: pic(w.p), v: w.e, pic: true }));
    const p = choices(st, '👂 ' + seg(CORE.qp), `<div class="qbig">🔊</div>`, opts, ans.e, ok => VO.say([praiseOrFix(ok, E(ans.e)), 200, E(ans.e), 150, R(ans.a)]), opts.length > 3 ? '' : 'three');
    st.querySelector('.qbig').onclick = () => VO.say(E(ans.e));
    VO.say([C('qp'), 200, E(s.e)]);
    return p.then(x => x);
  },
  async qm(st, s) {   // what does it mean
    const w = wordOf(s.e) || { e: s.e, a: s.no[0] };
    let no = s.no && s.no.length ? s.no.slice(wordOf(s.e) ? 0 : 1) : [];
    if (no.length < 2) {
      const pool = mix(Object.values(WORDS).filter(x => x.u === (w.u != null ? w.u : s.un != null ? s.un : P.L.u ? P.L.u.n : 1) && plain(x.a) !== plain(w.a) && !x.a.includes('‹')));
      for (const x of pool) { if (no.length >= 2) break; if (!no.some(n => plain(n) === plain(x.a))) no.push(x.a); }
    }
    const opts = mix([w.a, ...no.slice(0, 2)]).map(v => ({ h: seg(v), v }));
    const p = choices(st, '🤔 ' + seg(CORE.qm), `<div class="qbig" data-k>${esc(w.e)}</div>`, opts, w.a, ok => VO.say([praiseOrFix(ok, R(w.a)), 200, E(w.e), 150, R(w.a)]), 'one');
    st.querySelector('.qbig').onclick = () => VO.say(E(w.e));
    VO.say([C('qm'), 200, E(w.e)]);
    return p;
  },
  async qg(st, s) {   // the missing word
    const m = s.e.match(/\[([^\]]+)\]/), ans = m[1], full = s.e.replace(/\[([^\]]+)\]/, '$1');
    const body = `<div class="qgap">${esc(s.e.slice(0, m.index))}<span class="blank" id="bl">?</span>${esc(s.e.slice(m.index + m[0].length))}</div>`;
    const p = choices(st, '🧩 ' + seg(CORE.qg), body, optWords(ans, s.no), ans, ok => { st.querySelector('#bl').textContent = ans; return VO.say([praiseOrFix(ok, []), 200, E(full)]); });
    VO.say(C('qg'));
    return p;
  },
  async ql(st, s) {   // the missing letters
    const parts = s.e.split(/\[|\]/), ans = s.e.match(/\[([^\]]+)\]/g).map(x => x.slice(1, -1)).join('_'), word = s.e.replace(/\[|\]/g, '');
    const body = `<div class="qbig" id="lw">${parts.map((x, i) => i % 2 ? `<span class="blank">${'_'.repeat(x.length)}</span>` : esc(x)).join('')}</div>`;
    const p = choices(st, '🔤 ' + seg(CORE.ql), body, optWords(ans, s.no), ans, ok => { st.querySelector('#lw').innerHTML = parts.map((x, i) => i % 2 ? `<u style="color:#ff4f8b;text-decoration:none">${esc(x)}</u>` : esc(x)).join(''); return VO.say([praiseOrFix(ok, []), 200, E(word)]); }, 'three');
    st.querySelector('#lw').onclick = () => VO.say(E(word));
    VO.say([C('ql'), 200, E(word)]);
    return p;
  },
  async qa(st, s) {   // the right reply
    const body = `<div class="qbig" data-k style="font-size:28px">${kwords(s.e)}</div>`;
    const p = choices(st, '💬 ' + seg(CORE.qa), body, optWords(s.ok, s.no), s.ok, ok => VO.say([praiseOrFix(ok, []), 200, E(s.ok)]), 'one');
    const el = st.querySelector('[data-k]'); el.onclick = () => VO.say(EK(s.e, el));
    VO.say([C('qa'), 200, EK(s.e, el)]);
    return p;
  },
  async qt(st, s) {   // true or false
    const body = `<div class="qbig" data-k style="font-size:27px">${kwords(s.e)}</div>`;
    const opts = [{ h: '✔ True صح', v: true }, { h: '✘ False خطأ', v: false }];
    const p = choices(st, '❓ ' + seg(CORE.qt), body, opts, s.ok, ok => VO.say([praiseOrFix(ok, E(s.ok ? 'True' : 'False')), s.x ? [250, R(s.x)] : []]));
    const el = st.querySelector('[data-k]'); el.onclick = () => VO.say(EK(s.e, el));
    VO.say([C('qt'), 200, EK(s.e, el)]);
    return p;
  },
  async qo(st, s) {   // put the words in order
    const parts = s.e.split(/\s+/);
    const p = build(st, '🧱 ' + seg(CORE.qo), '', parts, ' ', s.e, ok => VO.say([praiseOrFix(ok, []), 200, E(s.e)]));
    VO.say(C('qo'));
    return p;
  },
  async qk(st, s) {   // spell it
    const w = s.e, parts = w.replace(/[^A-Za-z]/g, '').split('');
    const body = `<div class="qbig" id="kq">🔊 ${wordOf(w) && isPic(wordOf(w).p) ? pic(wordOf(w).p) : ''}</div>`;
    const p = build(st, '✏️ ' + seg(CORE.qk), body, parts, '', parts.join(''), ok => VO.say([praiseOrFix(ok, []), 200, E(w), 150, { k: 'p', t: parts.join('') }]));
    st.querySelector('#kq').onclick = () => VO.say(E(w));
    VO.say([C('qk'), 200, E(w)]);
    return p;
  },
  async qc(st, s) {   // a missing word from the chant
    const q = chantGap(s.c, s.n);
    if (!q) return true;
    const body = `<div class="qgap">${esc(q.before)}<span class="blank" id="bl">?</span>${esc(q.after)}</div>`;
    const p = choices(st, '📜 ' + seg(CORE.qc), body, optWords(q.ans, q.no), q.ans, ok => { st.querySelector('#bl').textContent = q.ans; return VO.say([praiseOrFix(ok, []), 200, E(q.line)]); });
    VO.say(C('qc'));
    return p;
  },
});
// the missing-word questions made from a chant: a long word from a line a third or two thirds in
function chantGap(ci, n) {
  const c = CHANTS[ci], key = w => w.toLowerCase().replace(/[^a-z']/g, '');
  const lines = c.lines.map(l => l[0]).filter(l => l.split(/\s+/).length >= 3);
  if (!lines.length) return null;
  const line = lines[Math.min(lines.length - 1, Math.floor(lines.length * (n ? .7 : .3)))];
  const ws = line.split(/\s+/), best = ws.reduce((b, w, i) => key(w).length > key(ws[b]).length ? i : b, 0), ans = ws[best].replace(/[^A-Za-z'-]/g, '');
  const pool = [...new Set(c.lines.flatMap(l => l[0].split(/\s+/)).map(w => w.replace(/[^A-Za-z'-]/g, '')).filter(w => w.length > 2 && key(w) !== key(ans)))];
  const no = mix(pool).slice(0, 2);
  if (no.length < 2) return null;
  const at = line.indexOf(ws[best]), wi = ws[best].indexOf(ans);
  return { line, ans, no, before: line.slice(0, at + wi), after: line.slice(at + wi + ans.length) };
}
// the unit challenge: the workbook's quiz questions and new ones from the unit's words and sentences
function challenge(u) {
  const out = [], own = u.lessons.flatMap(L => L.scenes).filter(s => s.k === 'q');
  const facts = own.filter(s => s.t === 't' || s.t === 'a');
  out.push(...mix(facts).slice(0, 3));
  const ws = mix(unitWords(u).filter(w => isPic(w.p)));
  // wrong pictures: none like the right one, none like each other
  const distinct = (w, n) => { const used = new Set([w.p]); return mix(ws.filter(x => x.e !== w.e)).filter(x => !used.has(x.p) && used.add(x.p)).slice(0, n); };
  ws.slice(0, 4).forEach(w => { const no = distinct(w, 3); if (no.length >= 2) out.push({ k: 'q', t: 'p', e: w.e, no: no.map(x => x.e) }); });
  mix(unitWords(u).filter(w => !w.a.includes('‹'))).slice(0, 3).forEach(w => out.push({ k: 'q', t: 'm', e: w.e }));
  mix(unitWords(u).filter(w => /^[a-z]{3,8}$/i.test(w.e))).slice(0, 2).forEach(w => out.push({ k: 'q', t: 'k', e: w.e }));
  const sents = mix(u.lessons.flatMap(L => L.scenes).filter(s => s.k === 's' && /^[A-Za-z',.?! ]+$/.test(s.e)).map(s => s.e).filter(e => { const n = e.split(/\s+/).length; return n >= 3 && n <= 7; }));
  sents.slice(0, 2).forEach(e => out.push({ k: 'q', t: 'o', e }));
  return mix(out).slice(0, 12);
}

/* ---------- library: words, chants, rules, sounds ---------- */
function wordBook(unitN) {
  const tab = unitN == null ? 1 : unitN;
  const draw = n => {
    const ws = unitWords(UNITS.find(u => u.n === n));
    app.innerHTML = topBar('قاموسي المصوّر', 'اضغط الكلمة لتسمعها') + `<div class="tabs">${UNITS.map(u => `<button class="chip ${u.n === n ? 'on' : ''}" data-t="${u.n}">${u.n ? '<span class="en">Unit ' + u.n + '</span>' : '🗝️'}</button>`).join('')}</div>
      <div class="wgrid">${ws.map((w, i) => `<button class="wt" data-i="${i}"><span class="wp">${pic(w.p)}</span><span class="we">${esc(w.e)}</span><span class="wa">${seg(w.a)}</span></button>`).join('')}</div>`;
    app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { sfx('tap'); draw(+b.dataset.t); });
    const tiles = [...app.querySelectorAll('.wt')];
    tiles.forEach((b, i) => b.onclick = () => { tiles.forEach(x => x.classList.remove('on')); b.classList.add('on'); VO.say([E(ws[i].e), 200, R(ws[i].a)]); });
  };
  draw(tab);
  VO.say(C('words'));
}
function chantList(unitN) {
  const list = CHANTS.map((c, i) => ({ c, i })).filter(x => unitN == null || x.c.u === unitN);
  app.innerHTML = topBar('قصائد الكتاب', 'يقرؤها أولي بلا موسيقى') + `<div class="list">${list.map(({ c, i }) => `<button class="litem" data-c="${i}"><span style="font-size:30px">📜</span><span class="lx"><div class="le">${esc(c.e)}</div><div class="la">${seg(c.a)}</div></span><span class="lu en">Unit ${c.u}</span></button>`).join('')}</div>`;
  app.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { sfx('tap'); go('reader', CHANTS[+b.dataset.c]); });
  VO.say(C('chants'));
}
function reader(c) {
  let showM = true;
  app.innerHTML = topBar(esc(c.e), seg(c.a)) + `<div class="card poem reader"><div class="toolbar"><button class="go-btn" id="rall" style="margin:0">▶ اقرأ معي</button><button class="small-btn" id="rm">عرض المعنى ✔</button></div>
    <div class="plines">${c.lines.map((l, i) => `<div data-i="${i}" data-k>${kwords(l[0])}</div><div class="m">${seg(l[1])}</div>`).join('')}</div></div>`;
  const ls = [...app.querySelectorAll('.plines [data-i]')];
  ls.forEach((el, i) => el.onclick = () => { ls.forEach(x => x.classList.remove('on')); el.classList.add('on'); VO.say([EK(c.lines[i][0], el), 200, R(c.lines[i][1])]); });
  document.getElementById('rall').onclick = () => {
    const list = [];
    c.lines.forEach((l, i) => list.push(() => { ls.forEach(x => x.classList.remove('on')); ls[i].classList.add('on'); ls[i].scrollIntoView({ block: 'center', behavior: 'smooth' }); }, EK(l[0], ls[i]), 250));
    list.push(() => ls.forEach(x => x.classList.remove('on')));
    VO.say(list);
  };
  document.getElementById('rm').onclick = e => { showM = !showM; app.querySelectorAll('.plines .m').forEach(m => m.hidden = !showM); e.currentTarget.textContent = showM ? 'عرض المعنى ✔' : 'عرض المعنى'; };
}
function allScenes(k) { const out = []; UNITS.forEach(u => u.lessons.forEach(L => L.scenes.forEach(s => { if (s.k === k) out.push({ s, u, L }); }))); return out; }
function ruleList() {
  const list = allScenes('tab');
  app.innerHTML = topBar('القواعد', 'كل قاعدة في الكتاب') + `<div class="list">${list.map((x, i) => `<button class="litem" data-r="${i}"><span style="font-size:28px">🧠</span><span class="lx"><div class="la" style="color:var(--ink);font-size:17px">${seg(x.s.a)}</div><div class="le" style="font-size:14px;color:var(--soft)">${esc(x.s.rows.slice(0, 3).map(r => r[0]).join(' · '))}</div></span><span class="lu en">Unit ${x.u.n}</span></button>`).join('')}</div>`;
  app.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { sfx('tap'); const x = list[+b.dataset.r]; libScene('tab', x.s); });
  VO.say(C('rules'));
}
function soundList() {
  const list = allScenes('snd');
  app.innerHTML = topBar('الأصوات', 'كيف تُنطق الحروف معًا') + `<div class="wgrid">${list.map((x, i) => `<button class="wt" data-r="${i}"><span class="team" style="font-size:32px;padding:0 12px;box-shadow:0 4px 0 #c93a6b;animation:none;margin:0">${esc(x.s.l)}</span><span class="we">${esc(x.s.w.slice(0, 3).join(', '))}</span><span class="wa en">Unit ${x.u.n}</span></button>`).join('')}</div>`;
  app.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { sfx('tap'); libScene('snd', list[+b.dataset.r].s); });
  VO.say(C('sounds'));
}
// one table or sound card on its own page, played once
function libScene(k, s) {
  nav.push(SC); SC = { name: 'lib' };
  app.innerHTML = `<div class="top"><button class="icon-btn" id="lb">➡️</button><h2></h2></div><div class="stage" id="stage"></div><div class="toolbar"><button class="go-btn" id="lagain">🔁 اسمع مرة أخرى</button></div>`;
  const st = document.getElementById('stage'), play = () => { const T = ++libTok; RUN[k](st, s, T); };
  document.getElementById('lb').onclick = () => { VO.stop(); const p = nav.pop(); go(p.name, p.arg, false); };
  document.getElementById('lagain').onclick = play;
  play();
}
let libTok = 0;

/* ---------- memory game ---------- */
function memory(u) {
  const ws = [], seenP = new Set();
  for (const w of mix(unitWords(u).filter(w => isPic(w.p)))) { if (seenP.has(w.p)) continue; seenP.add(w.p); ws.push(w); if (ws.length === 6) break; }
  const cards = mix(ws.flatMap((w, i) => [{ i, t: 'p' }, { i, t: 'w' }]));
  let open = [], found = 0, moves = 0, lock = false;
  app.innerHTML = topBar('لعبة الذاكرة', '<span class="en">Unit ' + u.n + '</span>') + `<div class="memhead"><span>🔁 المحاولات: <b id="mv">${num(0)}</b></span><span>✔ <b id="fd">${num(0)}</b> / ${num(ws.length)}</span></div>
    <div class="mem">${cards.map((c, k) => `<button class="mc" data-k="${k}"><span class="b">❓</span><span class="f ${c.t === 'w' ? 't' : ''}">${c.t === 'w' ? esc(ws[c.i].e) : pic(ws[c.i].p)}</span></button>`).join('')}</div>`;
  const els = [...app.querySelectorAll('.mc')];
  els.forEach((el, k) => el.onclick = async () => {
    if (lock || el.classList.contains('open')) return;
    el.classList.add('open'); sfx('flip'); open.push(k);
    if (cards[k].t === 'w') VO.say(E(ws[cards[k].i].e));
    if (open.length < 2) return;
    moves++; document.getElementById('mv').textContent = num(moves);
    const [a, b] = open; open = [];
    if (cards[a].i === cards[b].i) {
      found++; document.getElementById('fd').textContent = num(found);
      setTimeout(() => { els[a].classList.add('done'); els[b].classList.add('done'); sfx('ok'); burstAt(els[b]); VO.say([E(ws[cards[a].i].e), 150, R(ws[cards[a].i].a)]); }, 350);
      if (found === ws.length) {
        const best = ST.mem[u.n]; if (!best || moves < best) { ST.mem[u.n] = moves; save(); }
        setTimeout(() => { FX.confetti(); sfx('win'); VO.say(C('memwin')); toast(`🏆 فزت في ${num(moves)} محاولة`); }, 1400);
      }
    } else { lock = true; setTimeout(() => { els[a].classList.remove('open'); els[b].classList.remove('open'); lock = false; }, 1000); }
  });
  VO.say(C('memory'));
}

/* ---------- mistakes that come back until they are learned, and the parents' report ---------- */
// Arabic counts: سؤال واحد، سؤالان، ٣ أسئلة، ١١ سؤالًا (and the same for minutes and days)
const count3 = (one, two, few, many) => n => n === 1 ? one : n === 2 ? two : num(n) + ' ' + (n <= 10 ? few : many);
const qCount = count3('سؤال واحد', 'سؤالان', 'أسئلة', 'سؤالًا');
const mCount = count3('دقيقة واحدة', 'دقيقتان', 'دقائق', 'دقيقة');
const dCount = count3('يوم واحد', 'يومان', 'أيام', 'يومًا');
const tCount = count3('مرة واحدة', 'مرتين', 'مرات', 'مرة');
const qkey = q => [q.t, q.e, q.c, q.n].join('|');
// what a question was about: its word, its sentence, or the line of the poem
function qlabel(q) {
  if (q.t === 'c') { const g = chantGap(q.c, q.n); return g ? g.line : CHANTS[q.c] ? CHANTS[q.c].e : ''; }
  if (q.t === 'g') return q.e.replace(/\[([^\]]+)\]/, '$1');
  if (q.t === 'l') return q.e.replace(/\[|\]/g, '');
  const short = t => { const w = t.split(/\s+/); return w.length > 7 ? w.slice(0, 6).join(' ') + '…' : t; };
  if (q.t === 'a') return short(q.e) + ' → ' + q.ok;
  if (q.t === 't') return short(q.e) + ' → ' + (q.ok ? 'True' : 'False');
  return q.e || '';
}
const flat = t => plain(t || '').replace(/[‹›#]/g, '');
const qmeaning = q => { const w = /^[pmkl]$/.test(q.t) && wordOf(qlabel(q)); return w ? flat(w.a) : ''; };
// a wrong answer puts the question on the list (ready at once); a right answer when it is ready counts once and
// brings it back the next day; the second one takes it off. A second try in the same lesson does not count.
const NEXT_DAY = 20 * 3600e3;
function remember(q, ok) {
  const k = qkey(q), m = ST.miss[k], now = Date.now();
  if (!ok) {
    if (m) { m.n++; m.r = 0; m.due = 0; m.t = now; return false; }
    const base = Object.assign({}, q); delete base.re; delete base.un; delete base.from;
    const L = P.L, inLesson = !!L.u;
    ST.miss[k] = { q: base, un: inLesson ? L.u.n : q.un, from: inLesson ? (L.kind === 'quiz' ? 'u' + L.u.n + 'q' : L.id) : q.from, n: 1, r: 0, due: 0, t: now };
    return false;
  }
  if (!m || q.re || (m.due || 0) > now) return false;
  m.r = (m.r || 0) + 1;
  if (m.r < 2) { m.due = now + NEXT_DAY; return false; }
  delete ST.miss[k];
  ST.learned++;
  ST.won = (ST.won || []).concat([{ l: qlabel(m.q), m: qmeaning(m.q), t: now }]).slice(-30);
  return true;
}
const dueMiss = () => { const now = Date.now(); return Object.values(ST.miss).filter(m => (m.due || 0) <= now); };
// a review round: up to ten of the questions that are ready, the most missed first
function startReview(push = true) {
  const qs = dueMiss().sort((a, b) => b.n - a.n || a.t - b.t).slice(0, 10);
  if (!qs.length) return;
  go('player', { id: 'review', kind: 'review', en: 'My Mistakes', a: CORE.revTitle, page: '', u: null,
    scenes: mix(qs.map(m => Object.assign({}, m.q, { un: m.un, from: m.from }))) }, push);
}
function reviewEnd(ok, qs) {
  const left = Object.keys(ST.miss).length, due = dueMiss().length;
  app.innerHTML = `<div class="stage"><div class="card endc">
    <div class="duo">${ROBO('talk')}${OLLIE()}</div>
    <div class="pic" style="font-size:72px">${left ? '🔁' : '🏆'}</div>
    <h2>${left ? 'أنهيت المراجعة!' : 'أتقنت كل أخطائك!'}</h2>
    <div style="font-weight:700;color:var(--soft)">${qs ? `أجبت صحيحًا ${num(ok)} من ${num(qs)}` : ''}</div>
    ${due ? `<div style="font-weight:700;color:var(--soft);margin-top:4px">جاهزة للمراجعة الآن: ${qCount(due)}</div>` : ''}
    ${left - due ? `<div style="font-weight:700;color:var(--soft);margin-top:4px">تعود إليك غدًا: ${qCount(left - due)}</div>` : ''}
    <div class="btns">${due ? `<button class="big-btn" id="eagain">🔁 راجع مرة أخرى</button>` : ''}<button class="small-btn" id="ehome">🏠 الصفحة الرئيسية</button></div></div></div>`;
  FX.confetti(); sfx('win');
  VO.say(C(left ? 'revend' : 'nomiss'));
  const a = document.getElementById('eagain'); if (a) a.onclick = () => { sfx('tap'); startReview(false); };
  document.getElementById('ehome').onclick = () => { sfx('tap'); nav.length = 0; go('home', null, false); };
}

// the parents' report: where he is, how long he learns, and what needs more practice
const dshort = t => { const d = new Date(t); return num(d.getDate()) + '/' + num(d.getMonth() + 1); };
const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const lname = L => (L.u.n ? 'Unit ' + L.u.n : 'Start here') + ' · ' + L.en;
function repData() {
  const all = UNITS.flatMap(u => u.lessons), done = all.filter(L => lsOf(L.id).d);
  const mins = k => Math.round((ST.days[k] || 0) / 60);
  const week = [...Array(7)].map((_, i) => { const d = new Date(Date.now() - i * 864e5); return { k: dayKey(d), d }; });
  const last = done.slice().sort((a, b) => (lsOf(b.id).t || 0) - (lsOf(a.id).t || 0))[0];
  const tot = ST.tot.ok + ST.tot.no;
  return {
    all, done, last, next: all.find(L => !lsOf(L.id).d), week: week.map(w => ({ ...w, m: mins(w.k) })),
    parts: all.reduce((a, L) => a + (L.parts ? L.parts.length : 0), 0),
    gold: all.reduce((a, L) => a + (L.parts ? L.parts.filter((_, i) => partRec(L, i) && partRec(L, i).gold).length : 0), 0),
    today: mins(dayKey()), wk: week.reduce((a, w) => a + mins(w.k), 0), wdays: week.filter(w => mins(w.k) >= 1).length,
    acc: tot ? Math.round(100 * ST.tot.ok / tot) : null, tot,
    focus: Object.values(ST.miss).sort((a, b) => b.n - a.n || b.t - a.t),
    units: UNITS.map(u => ({ u, d: u.lessons.filter(L => lsOf(L.id).d).length, n: u.lessons.length, s: u.lessons.reduce((a, L) => a + lsOf(L.id).s, 0) })),
  };
}
const iso = t => '\u2068' + t + '\u2069';
function lastLine(D, html) {
  if (!D.last) return 'لم يُنهِ أي درس بعد.';
  const v = lsOf(D.last.id), name = html ? `<b class="en">${esc(lname(D.last))}</b>` : iso(lname(D.last));
  return `${v.t ? '(' + dshort(v.t) + ') ' : ''}${name}${v.q && v.q[1] ? ` — أجاب صحيحًا ${num(v.q[0])} من ${num(v.q[1])}` : ''}`;
}
function reportText() {
  const D = repData(), L = [];
  L.push(`📘 تقرير «روبو يشرح We Can! 3» — ${dshort(Date.now())}`);
  L.push(`✅ الدروس المنتهية: ${num(D.done.length)} من ${num(D.all.length)} · ⭐ ${num(totalStars())}`);
  L.push(`🚩 المحطات: ${num(stickerCount())} من ${num(D.parts)} · 🎖️ ملصقات ذهبية: ${num(D.gold)}`);
  L.push(`⏱️ اليوم: ${mCount(D.today)} · آخر ٧ أيام: ${mCount(D.wk)} في ${dCount(D.wdays)}`);
  if (D.acc != null) L.push(`🎯 الإجابات الصحيحة من أول مرة: ${num(D.acc)}٪ (من ${qCount(D.tot)})`);
  L.push(`📍 آخر درس: ${lastLine(D)}`);
  if (D.next) L.push(`➡️ التالي: ${iso(lname(D.next))}`);
  if (D.focus.length) {
    L.push(`🔁 تحتاج تركيزًا (${qCount(D.focus.length)}):`);
    D.focus.slice(0, 15).forEach(m => { const mn = qmeaning(m.q); L.push(`• ${iso(qlabel(m.q))}${mn ? ' (' + mn + ')' : ''} — أخطأ ${tCount(m.n)}`); });
    if (D.focus.length > 15) L.push(`… و${num(D.focus.length - 15)} أخرى`);
  } else L.push('🔁 لا أخطاء تنتظر المراجعة الآن.');
  if (ST.learned) L.push(`🏆 أتقنها بعد المراجعة: ${num(ST.learned)}`);
  return L.join('\n');
}
function reportPage() {
  const D = repData(), maxm = Math.max(1, ...D.week.map(w => w.m));
  const kpi = (v, t) => `<div class="kpi"><b>${v}</b><span>${t}</span></div>`;
  const focus = D.focus.slice(0, 20).map(m => { const mn = qmeaning(m.q), now = (m.due || 0) <= Date.now();
    return `<div class="rr"><span class="nm"><b class="en">${esc(qlabel(m.q))}</b>${mn ? `<small>${esc(mn)}</small>` : ''}</span><span class="tag${now ? ' now' : ''}">${now ? 'للمراجعة الآن' : 'تعود غدًا'}</span><span class="tag">أخطأ ${tCount(m.n)}</span></div>`; }).join('');
  const won = (ST.won || []).slice(-10).reverse().map(w => `<div class="rr"><span class="nm"><b class="en">${esc(w.l)}</b>${w.m ? `<small>${esc(w.m)}</small>` : ''}</span><span class="tag ok">${dshort(w.t)}</span></div>`).join('');
  app.innerHTML = topBar('تقرير للوالدين', 'حتى ' + dshort(Date.now())) + `<div class="rep">
    <div class="kpis">
      ${kpi(`${num(D.done.length)} من ${num(D.all.length)}`, 'الدروس المنتهية')}
      ${kpi('⭐ ' + num(totalStars()), 'النجوم')}
      ${kpi(mCount(D.today), 'وقت التعلّم اليوم')}
      ${kpi(mCount(D.wk), 'آخر ٧ أيام، في ' + dCount(D.wdays))}
      ${kpi(D.acc == null ? '—' : num(D.acc) + '٪', 'صحيحة من أول مرة')}
      ${kpi(num(ST.learned), 'أتقنها بعد المراجعة')}
      ${kpi(`${num(stickerCount())} من ${num(D.parts)}`, 'المحطات المنتهية')}
      ${kpi('✨ ' + num(D.gold), 'ملصقات ذهبية (لعب بلا خطأ)')}
    </div>
    <div class="box"><h3>📍 أين وصل</h3>
      <div class="rr"><span class="nm">آخر درس أنهاه<small class="lt">${lastLine(D, true)}</small></span></div>
      ${D.next ? `<div class="rr"><span class="nm">الدرس التالي<small class="lt"><b class="en">${esc(lname(D.next))}</b> · ${esc(flat(D.next.a))}</small></span></div>` : '<div class="rr">أنهى كل الدروس! 🏆</div>'}
    </div>
    <div class="box"><h3>📚 الوحدات</h3>${D.units.map(x => `<div class="rr"><span class="nm">${x.u.n ? `<b class="en">Unit ${x.u.n}</b> ` : ''}${esc(flat(x.u.a))}<div class="bar"><i style="width:${Math.round(100 * x.d / x.n)}%"></i></div></span><span class="tag">${num(x.d)} من ${num(x.n)}</span><span class="tag">⭐ ${num(x.s)}</span></div>`).join('')}</div>
    <div class="box"><h3>🔁 تحتاج تركيزًا${D.focus.length ? ` (${qCount(D.focus.length)})` : ''}</h3>${focus || '<div class="rr">لا أخطاء تنتظر المراجعة الآن 🎉</div>'}${D.focus.length > 20 ? `<div class="rr">و${num(D.focus.length - 20)} أخرى</div>` : ''}
      <p class="hint">كل سؤال يخطئ فيه يعود إليه في «مراجعة أخطائي»، ويخرج من القائمة بعد أن يجيب عنه صحيحًا في يومين.</p></div>
    ${won ? `<div class="box"><h3>🏆 أتقنها بعد المراجعة</h3>${won}</div>` : ''}
    <div class="box"><h3>⏱️ دقائق التعلّم في آخر ٧ أيام</h3>${D.week.map(w => `<div class="rr"><span class="dn">${DAYS[w.d.getDay()]}</span><span class="nm"><div class="bar"><i style="width:${Math.round(100 * w.m / maxm)}%"></i></div></span><span class="tag">${mCount(w.m)}</span></div>`).join('')}</div>
    <button class="big-btn" id="rcopy" style="width:100%">📋 انسخ التقرير لإرساله</button>
    <textarea id="rtext" readonly hidden aria-label="نص التقرير"></textarea>
    <p class="hint">يُحفظ التقدّم في هذا الجهاز فقط.</p>
  </div>`;
  document.getElementById('rcopy').onclick = () => {
    sfx('tap');
    const t = reportText(), ta = document.getElementById('rtext');
    const manual = () => { ta.hidden = false; ta.value = t; ta.focus(); ta.select(); toast('يمكن نسخ النص من المربع'); };
    try { navigator.clipboard.writeText(t).then(() => toast('✔ نُسخ التقرير، ويمكن لصقه في أي رسالة'), manual); } catch (e) { manual(); }
  };
}

const stickerCount = () => UNITS.reduce((a, u) => a + u.lessons.reduce((b, L) => b + partsGot(L), 0), 0);
