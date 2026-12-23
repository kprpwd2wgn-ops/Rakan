/* Azure voices: Sara (en-US-SaraNeural) and Ryan (en-US-RyanMultilingualNeural), the two voices she chose from
   Azure's sample page on 18 Dec 2026 («الصوت من ازور sara و Ryan»).
   tools/read-voices.py records every fixed line (src/read/lines.js lists them) and packs the clips in
   read-with-sara-brian/voices/: pack-*.mp3 and packs.json, which maps 's' (Sara) or 'r' (Ryan) + the FNV-1a hash
   of the text ('zs'/'zr' for the slow copies, 75% speed) to [pack, start, length].
   A line plays its own clip only when one was made from exactly its text. A single word may use Sara's clip.
   A line with no clip of its own is read word by word when every word has a clip, and otherwise by the fallback
   voice (Claude's on the play link, the device's on other pages), which is also what speaks before anything is
   recorded. Clips play through Web Audio, unlocked by the first tap; UNMUTE keeps them audible on an iPhone whose
   silent switch is on. */
window.RS = window.RS || {};
(function () {
'use strict';

const fnv = text => { let h = 2166136261; for (const ch of text) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); };

/* iPhone: Web Audio is muted by the silent switch unless the page asks for media playback (as in src/kit/base.js) */
const UNMUTE = RS.unmute = {
  a: null,
  url() {
    const sr = 8000, n = sr, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
  },
  go() {
    try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) { }
    if (document.hidden || RS.vo.held) return;
    try {
      if (!this.a) { const a = document.createElement('audio'); a.setAttribute('playsinline', ''); a.setAttribute('x-webkit-airplay', 'deny'); a.loop = true; a.preload = 'auto'; a.src = this.url(); this.a = a; }
      if (this.a.paused) { const p = this.a.play(); if (p && p.catch) p.catch(() => { }); }
    } catch (e) { }
  }
};

const VO = RS.vo = {
  dir: 'read-with-sara-brian/voices', ctx: null, idx: null, packs: {}, bufs: {}, order: [], loading: null, src: null, held: false, fns: [],
  fnv,
  /* packs.json is fetched afresh at each visit; a pack's address carries ?v=<hash of its bytes> */
  load() {
    if (this.loading) return this.loading;
    if (location.protocol === 'file:') return this.loading = Promise.resolve();
    return this.loading = fetch(this.dir + '/packs.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null)
      .then(j => { if (j && j.c && j.packs) { this.idx = j; this.fns.forEach(f => { try { f(); } catch (e) { } }); } })
      .catch(() => { });
  },
  onReady(f) { this.fns.push(f); },
  /* inside a tap: an AudioContext made there is allowed to play on iPhone. One that will not start again after the
     lock screen or a call (stuck) is replaced by a new one. */
  unlock() {
    UNMUTE.go();
    if (this.ctx && (this.stuck || this.ctx.state === 'closed')) { try { const p = this.ctx.close(); if (p && p.catch) p.catch(() => { }); } catch (e) { } this.ctx = null; this.bufs = {}; this.order = []; }
    this.stuck = false;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      try { this.ctx = AC ? new AC() : null; } catch (e) { this.ctx = null; }
    }
    this.wake();
  },
  /* start the sound again: 'suspended', or 'interrupted' on an iPhone after the lock screen, a call or the microphone */
  wake() {
    const c = this.ctx;
    if (!c || this.paused || c.state === 'running' || c.state === 'closed') return;
    try { const p = c.resume(); if (p && p.catch) p.catch(() => { }); } catch (e) { }
  },
  ok() { return !!(this.idx && this.ctx); },
  done() { return !!(this.idx && this.idx.done); },
  has(k) { return !!(this.idx && this.idx.c[k]); },
  key(who, text, slow) { return (slow ? 'z' : '') + (who === 'ryan' ? 'r' : 's') + fnv(text); },
  /* the clip for a line: its own voice first, then (for one word) the lower-case word in Sara's or Ryan's voice */
  find(who, text, slow) {
    if (!this.idx) return '';
    const t = String(text || '').replace(/[’‘]/g, "'").trim();
    if (!t) return '';
    const tries = [[who === 'ryan' ? 'ryan' : 'sara', t]];
    if (/^[A-Za-z][A-Za-z'-]*$/.test(t)) { const lw = t.toLowerCase(); tries.push([tries[0][0], lw], ['sara', lw], ['ryan', lw]); }
    for (const [w, x] of tries) {
      if (slow) { const k = this.key(w, x, true); if (this.has(k)) return k; }
      const k = this.key(w, x, false); if (this.has(k)) return k;
    }
    return '';
  },
  wordKey(w, who, slow) { return this.find(who, String(w).replace(/^'+|'+$/g, ''), slow); },
  pack(name) {
    if (!this.idx || !this.idx.packs[name]) return Promise.resolve(null);
    // an MP3 starts with an ID3 tag or a frame; anything else, such as a page sent in its place, is refused
    const mp3 = ab => { const b = new Uint8Array(ab, 0, Math.min(3, ab.byteLength)); return b.length === 3 && ((b[0] === 73 && b[1] === 68 && b[2] === 51) || (b[0] === 255 && (b[1] & 224) === 224)); };
    const url = this.dir + '/' + this.idx.packs[name], get = u => fetch(u).then(r => r.ok ? r.arrayBuffer() : null).then(ab => ab && mp3(ab) ? ab : null).catch(() => null);
    // a host that will not serve an address with ?v= gets the plain address
    return this.packs[name] || (this.packs[name] = get(url).then(ab => ab || (url.includes('?') ? get(url.split('?')[0]) : null)).then(ab => { if (!ab) delete this.packs[name]; return ab; }));
  },
  prefetch(names) { (names || []).forEach(n => { if (this.idx && this.idx.packs[n]) this.pack(n); }); },
  clip(k) {
    if (this.bufs[k]) return this.bufs[k];
    const e = this.idx && this.idx.c[k];
    if (!e || !this.ctx) return Promise.resolve(null);
    const p = this.pack(e[0]).then(ab => ab ? new Promise(res => {
      try { const d = this.ctx.decodeAudioData(ab.slice(e[1], e[1] + e[2]), res, () => res(null)); if (d && d.catch) d.catch(() => res(null)); } catch (err) { res(null); }
    }) : null).then(b => { if (!b) delete this.bufs[k]; return b; });
    this.bufs[k] = p; this.order.push(k);
    if (this.order.length > 160) delete this.bufs[this.order.shift()];
    return p;
  },
  /* play parts of one line in a row: [{k, a, b}] where a..b are the characters of the line each clip says.
     onPos(charIndex) follows the voice for word highlighting. Resolves 'end', 'stop', 'none' (a clip failed) or
     'stuck' (the sound clock stands still and will not start again: the next tap makes a new context). */
  run(job, parts, onPos, gap) {
    const self = this;
    return new Promise(res => {
      let i = 0, timer = 0, watch = 0;
      const finish = r => { clearInterval(timer); clearInterval(watch); if (job.vo === fin) job.vo = null; res(r); };
      const fin = { stop() { clearInterval(timer); clearInterval(watch); if (self.src) { try { self.src.onended = null; self.src.stop(); } catch (e) { } self.src = null; } finish('stop'); } };
      job.vo = fin;
      const nextPart = () => {
        if (job.stopped) return finish('stop');
        if (i >= parts.length) return finish('end');
        const p = parts[i++];
        self.clip(p.k).then(buf => {
          if (job.stopped || job.vo !== fin) return;
          if (!buf) return finish('none');
          self.wake();
          const s = self.ctx.createBufferSource(); s.buffer = buf; s.connect(self.ctx.destination);
          const t0 = self.ctx.currentTime, dur = buf.duration || 0.01;
          s.onended = () => { if (self.src === s) self.src = null; clearInterval(timer); clearInterval(watch); if (job.stopped || job.vo !== fin) return; if (i < parts.length && gap) setTimeout(nextPart, gap); else nextPart(); };
          self.src = s; s.start();
          let seen = t0, still = 0;
          clearInterval(watch);
          watch = setInterval(() => {
            const t = self.ctx.currentTime;
            if (self.paused || document.hidden || t > seen) { seen = t; still = 0; return; }
            still += 500;
            if (still % 1000 === 0) self.wake();
            if (still >= 3500) { self.stuck = true; s.onended = null; if (self.src === s) self.src = null; try { s.stop(); } catch (e) { } finish('stuck'); }
          }, 500);
          if (onPos) {
            onPos(p.a);
            timer = setInterval(() => { const f = Math.min(1, Math.max(0, (self.ctx.currentTime - t0) / dur)); onPos(Math.min(p.b - 1, Math.floor(p.a + f * (p.b - p.a)))); }, 50);
          }
        });
      };
      nextPart();
    });
  },
  pause() { this.paused = true; if (this.ctx && this.ctx.state === 'running') this.ctx.suspend().catch(() => { }); },
  resume() { this.paused = false; this.wake(); },
  /* while the microphone listens, the page holds its own sounds */
  hold(on) { this.held = !!on; if (on && UNMUTE.a) { try { UNMUTE.a.pause(); } catch (e) { } } if (!on) this.wake(); }
};

if (typeof document !== 'undefined' && document.addEventListener) {
  ['touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, () => VO.unlock(), { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => { if (UNMUTE.a) { if (document.hidden) UNMUTE.a.pause(); else UNMUTE.go(); } if (!document.hidden && VO.src) VO.wake(); });
  VO.load();
}
})();
