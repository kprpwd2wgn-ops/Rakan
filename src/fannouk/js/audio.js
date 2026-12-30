/* audio.js — short sound effects, each a burst of filtered noise made here with Web Audio, and the player for the recorded
   voice clips in voices/ (made ahead of time by tools/game-voices.py). No music of any kind: no notes, no tunes, no jingles. */
(() => {
'use strict';
const F = window.F;
let ctx = null, sfxBus, voiceBus, noiseBuf, stuck = false, quiet = null;
const now = () => ctx.currentTime;

/* The silent switch of an iPhone or iPad silences Web Audio too. A page that says it plays sound, or on an older one a page that is
   already playing a silent clip, is heard all the same; the game has its own sound buttons. */
const unmute = () => {
  if (document.hidden || !(F.root.sfx || F.root.voice)) return;
  try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) { /* not on this device */ }
  if (!quiet) {
    const n = 8000, v = new DataView(new ArrayBuffer(44 + n * 2)), put = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));   // one silent second, as a WAV file
    put(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); put(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, n, true); v.setUint32(28, n * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); put(36, 'data'); v.setUint32(40, n * 2, true);
    quiet = document.createElement('audio'); quiet.loop = true; quiet.setAttribute('playsinline', ''); quiet.setAttribute('x-webkit-airplay', 'deny'); quiet.src = URL.createObjectURL(new Blob([v.buffer], {type: 'audio/wav'}));
  }
  if (quiet.paused) quiet.play()?.catch(() => {});
};
/* Browsers allow sound only from a touch, and iPhones count the end of the touch, not its beginning: every kind is tried, and it costs nothing
   once sound runs. A sound clock that stopped (a call, a locked screen) and does not come back is replaced at the next touch. */
const start = () => {
  unmute();
  if (ctx && (stuck || ctx.state === 'closed')) { hush(); try { ctx.close().catch(() => {}); } catch (e) { /* already closed */ } ctx = null; clips.clear(); }
  stuck = false;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    const soft = ctx.createDynamicsCompressor(); soft.threshold.value = -10; soft.ratio.value = 6; soft.connect(ctx.destination);
    const bus = (v, to) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
    sfxBus = bus(1.15, soft); voiceBus = bus(.9, ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  const c = ctx, t = c.currentTime; setTimeout(() => { if (c === ctx && !document.hidden && c.currentTime === t) stuck = true; }, 900);
};
for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(ev, start, {capture: true, passive: true});
document.addEventListener('visibilitychange', () => { if (document.hidden) { quiet?.pause(); ctx?.suspend().catch(() => {}); } else if (ctx) { unmute(); ctx.resume().catch(() => {}); } });

/* ---------- effects: noise only ---------- */
const puff = (t, d, f, v, {to = 0, q = .8, type = 'bandpass', a = .004} = {}) => {       // begins after t seconds, lasts d, around f Hz, sliding to `to`
  const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(), at = now() + .005 + t;
  s.buffer = noiseBuf; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, at); if (to) b.frequency.exponentialRampToValueAtTime(to, at + d);
  g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(v, at + a); g.gain.exponentialRampToValueAtTime(.0001, at + d);
  s.connect(b).connect(g).connect(sfxBus); s.start(at, Math.random()); s.stop(at + d + .03);
};
const thud = (t, d, f, v, to) => puff(t, d, f, v, {type: 'lowpass', q: .7, to});
const claps = (t, n, v, gap = .05) => { for (let i = 0; i < n; i++) puff(t + i * gap + Math.random() * .035, .06, 1000 + Math.random() * 2000, v, {q: 1}); };
const glitter = (t, n, v) => { for (let i = 0; i < n; i++) puff(t + i * .045 + Math.random() * .02, .035, 5000 + Math.random() * 3500, v, {type: 'highpass'}); };
const FX = {
  tap: () => puff(0, .045, 2100, .5),
  pop: () => puff(0, .09, 1700, 1.1, {to: 600}),
  flip: () => puff(0, .11, 1700, .5, {to: 3600, a: .03}),
  good: () => { puff(0, .17, 1100, .8, {to: 5200, a: .02}); puff(.13, .06, 6000, .5); },
  great: () => { FX.good(); claps(.17, 12, .6); },
  bad: () => { thud(0, .24, 760, 1.4, 190); puff(.02, .12, 520, .7, {to: 300}); },
  coin: () => { for (let i = 0; i < 3; i++) puff(i * .06, .045, 6800, .5); },
  star: () => { puff(0, .24, 700, .5, {to: 5200, a: .1}); glitter(.2, 6, .3); },
  jump: () => puff(0, .2, 480, 1, {to: 2100, a: .04}),
  land: () => { thud(0, .16, 520, 2.2, 120); puff(0, .05, 1300, .5); },
  splash: () => { puff(0, .42, 1600, .9, {to: 420, q: .6}); for (let i = 0; i < 6; i++) puff(.12 + i * .06, .08, 700 + Math.random() * 900, .4, {to: 1500 + Math.random() * 900}); },
  whoosh: () => puff(0, .34, 450, .6, {to: 3000, a: .1}),
  hit: () => { thud(0, .22, 760, 2.7, 120); puff(0, .12, 1500, 1.3); },
  boom: () => { thud(0, .6, 420, 2, 60); puff(0, .34, 900, 1, {to: 220}); puff(.08, .5, 1800, .25, {to: 500}); },
  growl: () => { for (let i = 0; i < 7; i++) thud(i * .055, .075, 620 - i * 30, 1, 260); },
  tick: () => puff(0, .03, 3000, .4),
  plant: () => { thud(0, .13, 900, 1, 220); puff(.05, .09, 3500, .16, {type: 'highpass'}); },
  drop: () => puff(0, .09, 1300, 1, {to: 480}),
  lock: () => { puff(0, .035, 2600, .7); puff(.09, .05, 1500, .8); thud(.17, .13, 520, 1.2, 160); },
  gallop: () => { thud(0, .08, 760, .9, 220); puff(0, .02, 1900, .25); thud(.11, .08, 690, .75, 200); },
  open: () => { puff(0, .4, 500, .5, {to: 4400, a: .18}); glitter(.3, 9, .22); },
  win: () => { puff(0, .32, 450, .6, {to: 3800, a: .12}); claps(.24, 30, .55, .055); },
  lose: () => { thud(0, .3, 800, .9, 200); thud(.26, .36, 600, .8, 140); },
  crowd: () => { puff(0, 1.2, 700, .31, {to: 1500, q: .5, a: .22}); puff(.08, 1, 2300, .15, {q: .6, a: .3}); claps(.2, 14, .3, .06); },
};

/* ---------- recorded voice: the MP3 clips lie end to end in a few files; voices/packs.json says which bytes belong to which line ---------- */
const clips = new Map(), packs = new Map(); let index = null, voiceRun = 0, src = null, speaking = null, wish = 0;
const DIR = 'voices';
F.voiceReady = location.protocol === 'file:' ? Promise.resolve() : fetch(DIR + '/packs.json', {cache: 'no-cache'}).then(r => r.ok ? r.json() : null).then(j => { if (j?.c && j.packs) { index = j; document.documentElement.classList.add('has-voice'); } }).catch(() => {});
const held = (map, key, max, make) => {                                // keeps the last few, forgets what was used longest ago
  let p = map.get(key); map.delete(key); if (!p) { p = make(); p.catch(() => map.delete(key)); }
  map.set(key, p); while (map.size > max) map.delete(map.keys().next().value);
  return p;
};
const grab = url => fetch(url).then(r => { if (!r.ok) throw new Error('no ' + url); return r.arrayBuffer(); });
const pack = name => held(packs, name, 12, () => { const url = `${DIR}/${index.packs[name]}`; return grab(url).catch(() => grab(url.split('?')[0])); });
const clip = id => held(clips, id, 40, () => { const [name, at, len] = index.c[id]; return pack(name).then(b => ctx.decodeAudioData(b.slice(at, at + len))); });
const has = id => !!index && id in index.c;
/* fetches ahead what the next screen will say */
const warm = ids => F.voiceReady.then(() => { if (F.root.voice) new Set([].concat(ids).filter(has).map(i => index.c[i][0])).forEach(n => pack(n).catch(() => {})); });
const hush = () => { voiceRun++; speaking = null; if (src) { try { src.stop(); } catch (e) { /* already over */ } src = null; } };
const say = (ids, always) => {
  ids = [].concat(ids); if (!ctx || (!F.root.voice && !always) || !ids.every(has)) return Promise.resolve(false);
  hush(); const p = tell(ids, voiceRun); speaking = p; p.then(() => { if (speaking === p) speaking = null; }); return p;
};
/* says it once the line being said is over; anything asked for in the meantime takes its place, and so does a screen that has moved on (still) */
const after = async (ids, still) => { const run = voiceRun, my = ++wish; while (speaking) await speaking; return run === voiceRun && my === wish && (!still || still()) ? say(ids) : false; };
const tell = async (ids, run) => {
  try {
    const bufs = await Promise.all(ids.map(clip)); if (run !== voiceRun) return false;
    for (const b of bufs) {
      await new Promise(done => { src = ctx.createBufferSource(); src.buffer = b; src.connect(voiceBus); src.onended = done; src.start(); });
      if (run !== voiceRun) return false;
    }
    return true;
  } catch (e) { return false; }
};

F.audio = {
  get ctx() { return ctx; },
  sfx: n => { if (ctx && F.root.sfx && ctx.state === 'running') FX[n]?.(); },
  can: ids => [].concat(ids).every(has),
  say, after, hush, warm, FX,
  get busy() { return !!speaking; },
};
F.sfx = n => F.audio.sfx(n);
})();
