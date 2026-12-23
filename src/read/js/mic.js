/* The microphone: he reads aloud, the page writes what it heard and marks every word right or wrong.
   On the play link the platform's dictation is used where it is offered (Chrome on a computer, the desktop app);
   elsewhere the browser's own speech recognition (Safari on iPhone and iPad, Chrome), which is why the page's own
   address (RS.move.HOME) is the one to use on an iPhone. Only the words are kept for the moment, never the sound.
   A word counts as right when the recognizer wrote the same word, a word that sounds the same (to, too, two), or,
   for a long word, the word with one letter off. */
window.RS = window.RS || {};
(function () {
'use strict';
const U = RS.u;
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

const EAR = RS.ear = {
  dict: null, asked: false, blocked: false, cur: null, fake: null, why: '', on: false, gone: false,
  init() {
    if (this.asked) return; this.asked = true;
    try { if (window.claude && window.claude.use) window.claude.use('dictation').then(d => { this.dict = d || null; }, () => { }); } catch (e) { }
  },
  can() { return !!this.fake || !!this.dict || (!this.blocked && !!SR && location.protocol !== 'file:'); },
  inLink() { return !!(window.claude && window.claude.use); },
  stop() { try { if (this.cur) this.cur(); } catch (e) { } },
  /* he left the screen: stop listening, and nothing is checked or said ({err: 'left'}) */
  drop() { if (this.on) { this.gone = true; this.stop(); } },
  /* Call it straight from a tap (dictation must start inside it). o.word: one word, so it stops sooner.
     onLive(text) shows the words as they come. Resolves {text, alts} or {err}. */
  listen(onLive, o) {
    o = o || {};
    const idleMs = o.word ? 1400 : 2800, capMs = o.word ? 8000 : 30000, quietMs = o.word ? 6000 : 9000;
    RS.sp.stop();
    this.on = true; this.gone = false;
    const done = x => { this.on = false; if (this.gone) { this.gone = false; return { err: 'left' }; } return x; };
    if (this.fake) return new Promise(r => setTimeout(r, 250)).then(() => { const t = this.fake(o); onLive(t || ''); return done(t ? { text: t, alts: [] } : { err: 'no_speech' }); });
    if (this.dict) {
      const d = this.dict;
      return new Promise(res => {
        let text = '', live = '', fin = false, idle = 0;
        const subs = [], stop = () => { d.stop().catch(() => { }); };
        const end = x => { if (fin) return; fin = true; clearTimeout(idle); clearTimeout(cap); clearTimeout(quiet); subs.forEach(u => { try { u(); } catch (e) { } }); this.cur = null; res(done(x)); };
        const settle = () => { clearTimeout(idle); idle = setTimeout(stop, idleMs); };
        subs.push(d.onPartial(e => { live = e.text || ''; onLive((text + ' ' + live).trim()); if (live) settle(); }));
        subs.push(d.onFinal(e => { text = (text + ' ' + (e.text || '')).trim(); live = ''; onLive(text); settle(); }));
        subs.push(d.onState(e => {
          if (e.state !== 'idle') return; const why = e.reason || 'stopped';
          if (why === 'not_granted' || why === 'unavailable') { this.dict = null; this.why = 'dict-' + why; }
          const t = (text + ' ' + live).trim(); end(t ? { text: t, alts: [] } : { err: why === 'not_granted' ? 'not_granted' : 'no_speech' });
        }));
        const cap = setTimeout(stop, capMs), quiet = setTimeout(() => { if (!text && !live) stop(); }, quietMs);
        this.cur = stop;
        d.start({ language: 'en' }).catch(err => {
          const why = (err && err.code) || 'upstream_error';
          if (why === 'not_granted' || why === 'unavailable') { this.dict = null; this.why = 'dict-' + why; }
          end({ err: why === 'not_granted' ? 'not_granted' : why === 'unavailable' ? 'unavailable' : 'error' });
        });
      });
    }
    if (!SR || this.blocked) return Promise.resolve(done({ err: 'unavailable' }));
    return new Promise(res => {
      let r; try { r = new SR(); } catch (e) { this.blocked = true; return res(done({ err: 'unavailable' })); }
      r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 3; r.continuous = !o.word;
      const fin = [], alts = []; let live = '', ended = false, idle = 0, late = 0;
      /* Chrome on Android sends each longer guess as a new piece (I / I am / I am here): only the longest is kept */
      const pieces = () => {
        const t = [], a = [];
        fin.forEach((x, k) => {
          if (!x) return;
          const low = x.toLowerCase(), was = t.length ? t[t.length - 1].toLowerCase() : null;
          if (was !== null && (low === was || low.startsWith(was + ' '))) { t[t.length - 1] = x; a[a.length - 1] = alts[k]; } else { t.push(x); a.push(alts[k]); }
        });
        return { t: t.join(' '), a: a.filter(Boolean) };
      };
      const fine = () => {
        const p = pieces(), tail = live.trim(), t = (tail && p.t && tail.toLowerCase().startsWith(p.t.toLowerCase()) ? tail : p.t + ' ' + tail).replace(/\s+/g, ' ').trim();
        end(t ? { text: t, alts: p.a } : { err: 'no_speech' });
      };
      // some iPads never say that listening has ended (WebKit bug 321436): after a stop the page waits two and a half
      // seconds for that, then goes on with the words it has (and waits for nothing when he has left the screen)
      const stop = () => { if (ended) return; try { r.stop(); } catch (e) { } clearTimeout(late); late = setTimeout(fine, this.gone ? 0 : 2500); };
      // iPhone: the page asks for media playback (UNMUTE); while he reads it asks for recording instead
      const session = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) { } };
      const end = x => { if (ended) return; ended = true; [idle, cap, quiet, late].forEach(clearTimeout); this.cur = null; try { r.abort(); } catch (e) { } RS.vo.hold(false); session('playback'); RS.unmute.go(); res(done(x)); };
      const settle = () => { clearTimeout(idle); idle = setTimeout(stop, idleMs); };
      r.onresult = e => {
        live = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const R = e.results[i];
          if (R.isFinal) { fin[i] = R[0].transcript.trim(); alts[i] = Array.from(R).map(a => a.transcript.trim()).filter(Boolean); }
          else live += R[0].transcript;
        }
        const done0 = pieces().t, tail = live.trim();
        onLive(tail.toLowerCase().startsWith(done0.toLowerCase()) ? tail : (done0 + ' ' + tail).trim()); settle();
      };
      r.onerror = e => { if (['not-allowed', 'service-not-allowed', 'audio-capture'].includes(e.error)) { this.blocked = true; this.why = 'browser-' + e.error; end({ err: 'not_granted' }); } };
      r.onend = fine;
      const cap = setTimeout(stop, capMs), quiet = setTimeout(() => { if (!fin.length && !live) stop(); }, quietMs);
      this.cur = stop;
      RS.vo.hold(true); session('play-and-record');
      try { r.start(); } catch (e) { end({ err: 'error' }); }
    });
  }
};

/* ---------------- comparing what he read with the text ---------------- */
const NUM = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
const TENS = { 30: 'thirty', 40: 'forty', 50: 'fifty', 60: 'sixty', 70: 'seventy', 80: 'eighty', 90: 'ninety', 100: 'hundred' };
/* short forms are opened on both sides (I'm = I am); some also sound like one other word (they're, their, there) */
const CONTR = { cannot: 'can not', gonna: 'going to', wanna: 'want to', gotta: 'got to' };
Object.keys(RS.ph.CONTR).forEach(k => { CONTR[k] = RS.ph.CONTR[k].toLowerCase(); });
const LIKE = {};
('they\'re=there their|you\'re=your|it\'s=its|who\'s=whose|there\'s=theirs|here\'s=hears|where\'s=wears|let\'s=lets|i\'ll=aisle isle|he\'ll=heel heal|we\'ll=wheel will well|' +
 'you\'ll=yule|we\'re=were|we\'d=weed|he\'d=heed|i\'d=eyed|we\'ve=weave|what\'s=watts|aren\'t=aunt|can\'t=cant|won\'t=wont')
  .split('|').forEach(p => { const [a, b] = p.split('='); LIKE[a] = new Set(b.split(' ')); });
const SAME = [
  'to too two', 'there their', 'for four', 'by buy bye', 'right write', 'hear here', 'no know', 'new knew', 'one won', 'sea see', 'son sun',
  'eight ate', 'blue blew', 'meet meat', 'week weak', 'flower flour', 'tail tale', 'pair pear', 'road rode', 'sail sale', 'wait weight', 'whole hole',
  'night knight', 'hi high', 'i eye', 'be bee', 'dear deer', 'red read', 'ok okay', 'mom mum mommy', 'grey gray', 'which witch', 'wear where',
  'bear bare', 'our hour', 'made maid', 'plain plane', 'peace piece', 'some sum', 'would wood', 'weather whether', 'through threw', 'not knot',
  'nose knows', 'so sew', 'way weigh', 'great grate', 'steal steel', 'tide tied', 'whale wail', 'board bored', 'break brake', 'heal heel', 'mail male',
  'pale pail', 'rain reign rein', 'seem seam', 'stake steak', 'won one', 'sara sarah', 'ryan rian', 'colour color', 'favourite favorite', 'mr mister',
  'mrs missus', 'dr doctor', 'ball bowl', 'cent sent scent', 'flew flu', 'groan grown', 'herd heard', 'hymn him', 'lead led', 'rose rows',
  'tow toe', 'wore war', 'hare hair', 'fair fare', 'stair stare', 'tea tee', 'roll role', 'cereal serial', 'allowed aloud', 'bean been'
];
const CANON = {}; SAME.forEach(g => { const ws = g.split(' '); ws.forEach(w => { CANON[w.replace(/'/g, '')] = ws[0]; }); });
const FILL = new Set(['um', 'uh', 'er', 'erm', 'hmm', 'mm', 'ah', 'oh']);
const numWord = n => { n = +n; if (n <= 20) return NUM[n]; if (n < 100) { const t = Math.floor(n / 10) * 10, u = n % 10; return TENS[t] + (u ? ' ' + NUM[u] : ''); } if (n === 100) return 'one hundred'; return String(n); };
/* words of a text, lower case, contractions opened; each word knows which word of the text it came from.
   The text is cut into words as the reader shows them (U.tokens); what he said may also hold numbers, spelled here. */
function norm(text, heard) {
  const out = [], src = String(text).replace(/[’‘]/g, "'");
  const toks = heard ? (src.match(/[A-Za-z][A-Za-z']*|\d+/g) || []) : U.tokens(src).map(t => t.w);
  toks.forEach((t, i) => {
    let w = t.toLowerCase().replace(/^'+|'+$/g, '');
    if (/^\d+$/.test(w)) { numWord(w).split(' ').forEach(x => out.push({ w: x, i })); return; }
    const c = CONTR[w]; if (c) { const xs = c.split(' '); xs.forEach((x, k) => out.push({ w: x, i, c: w, k, n: xs.length })); return; }
    w = w.replace(/'s$/, 's').replace(/'/g, '');
    if (!w) return;
    out.push({ w, i });
  });
  return out;
}
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  let p = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const q = [i];
    for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    p = q;
  }
  return p[b.length];
}
function same(t, h) {
  if (t === h) return true;
  if ((CANON[t] || t) === (CANON[h] || h)) return true;
  if (t.length >= 6 && lev(t, h) <= (t.length >= 9 ? 2 : 1)) return true;
  return false;
}
/* align the text's words with the heard words: each text word is right, wrong (with what was heard) or missed */
function align(T, H) {
  const n = T.length, m = H.length, INF = 1e9;
  const D = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(INF)), B = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(null));
  D[0][0] = 0;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
    const d = D[i][j]; if (d >= INF) continue;
    const go = (a, b, c, how) => { if (d + c < D[a][b]) { D[a][b] = d + c; B[a][b] = [i, j, how]; } };
    if (i < n && j < m) go(i + 1, j + 1, same(T[i].w, H[j].w) ? 0 : 1, 'm');
    if (i < n && j + 1 < m && T[i].w === H[j].w + H[j + 1].w) go(i + 1, j + 2, 0, 'j2');          // "sandcastle" heard as "sand castle"
    if (i + 1 < n && j < m && T[i].w + T[i + 1].w === H[j].w) go(i + 2, j + 1, 0, 'j1');          // "every day" heard as "everyday"
    if (i + 1 < n && j < m && T[i].c && !T[i].k && T[i].n === 2 && LIKE[T[i].c] && LIKE[T[i].c].has(H[j].w)) go(i + 2, j + 1, 0, 'j1');   // "they're" heard as "there"
    if (i < n && j + 1 < m && H[j].c && !H[j].k && H[j].n === 2 && LIKE[H[j].c] && LIKE[H[j].c].has(T[i].w)) go(i + 1, j + 2, 0, 'j2');   // "your" heard as "you're"
    if (i < n) go(i + 1, j, 1, 'd');                                                                // a word he left out
    if (j < m) go(i, j + 1, FILL.has(H[j].w) ? 0.1 : 0.6, 'x');                                     // an extra word
  }
  const res = T.map(() => null);
  let i = n, j = m;
  while (i > 0 || j > 0) {
    const b = B[i][j]; if (!b) break;
    const [pi, pj, how] = b;
    if (how === 'm') res[pi] = same(T[pi].w, H[pj].w) ? { st: 'ok' } : { st: 'bad', h: H[pj].w };
    else if (how === 'j2' || how === 'j1') { for (let k = pi; k < i; k++) res[k] = { st: 'ok' }; }
    else if (how === 'd') res[pi] = { st: 'miss' };
    i = pi; j = pj;
  }
  return res;
}
/* target: the text he read; heard: what the recognizer wrote; alts: other guesses it offered.
   Returns {words: [{w, st, h}] (one per word of the text), right, total, heard} */
RS.check = (target, heard, alts) => {
  const toks = U.tokens(target), T = norm(target, false);
  // other guesses: each part he said, swapped for the recognizer's second and third guess for it
  const cands = [heard];
  if (Array.isArray(alts) && alts.length) {
    const top = alts.map(a => (Array.isArray(a) ? a[0] : a) || '');
    alts.forEach((a, k) => (Array.isArray(a) ? a.slice(1) : []).forEach(x => { const c = top.slice(); c[k] = x; cands.push(c.join(' ')); }));
  }
  // with several guesses, keep the one that agrees best with the text (the recognizer often has the right one second)
  let best = null;
  cands.filter((x, k, a) => x && a.indexOf(x) === k).slice(0, 10).forEach(c => {
    const H = norm(c, true), r = align(T, H);
    const byTok = toks.map(() => ({ st: 'ok' }));
    T.forEach((t, k) => { const x = r[k] || { st: 'miss' }; const cur = byTok[t.i]; if (!cur) return; if (x.st !== 'ok' && cur.st === 'ok') byTok[t.i] = x; });
    const right = byTok.filter(x => x.st === 'ok').length;
    if (!best || right > best.right) best = { byTok, right, heard: c };
  });
  if (!best) best = { byTok: toks.map(() => ({ st: 'miss' })), right: 0, heard: '' };
  return { words: toks.map((t, k) => ({ w: t.w, st: best.byTok[k].st, h: best.byTok[k].h || '' })), right: best.right, total: toks.length, heard: best.heard || heard || '' };
};
/* what to do where the microphone does not work; link: the page's own address is shown too, for the Claude app on a phone
   and for an icon on the home screen, where Safari often gives no microphone */
RS.micHelp = () => {
  const icon = navigator.standalone === true, link = EAR.inLink() || icon;
  const en = link ? 'The microphone works when this page is open in Safari' + (icon ? ' itself.' : ' or Chrome.') : EAR.blocked ? 'This page may not use the microphone yet.' : 'This browser cannot write what you say.';
  const ar = icon ? 'من أيقونة الشاشة الرئيسية قد لا يعمل الميكروفون. افتحوا Safari نفسه واكتبوا فيه هذا العنوان:'
    : link ? 'الميكروفون لا يعمل داخل تطبيق Claude على هذا الجهاز. افتحوا البرنامج من هذا الرابط في Safari (آيفون وآيباد) أو Chrome، وسيكتب ما يقرؤه ويصحّحه:'
    : EAR.blocked ? 'لم يُسمح للصفحة باستعمال الميكروفون. اسمحوا به من إعدادات المتصفح، وفي الآيفون فعّلوا «الإملاء» (الإعدادات ← عام ← لوحة المفاتيح)، ثم افتحوا الصفحة من جديد.'
      : 'هذا المتصفح لا يكتب الكلام. افتحوا هذه الصفحة في Safari (آيفون وآيباد) أو Chrome.';
  return { en, ar, link };
};
})();
