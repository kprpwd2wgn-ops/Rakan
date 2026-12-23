/* روبو يشرح We Can! 3 — the microphone. Since 19 Dec 2026, at her request («بدل كلمة قلتها مايك يجيب الطفل ويصحح له»),
   a your-turn card has a microphone in place of the «قلتها» button: he answers out loud, and the page checks his
   sentence against the card's answer pattern and shows the right sentence with what was missing in colour (Ollie
   says it when it is a whole recorded sentence, such as «Yes, I can.»). After a chant he reads it into the microphone
   and sees the words he read. His words become text with the browser's own speech recognition (on GitHub Pages:
   Safari on iPad and iPhone, Chrome), or with the platform's dictation on the play link (Chrome on a computer).
   Nothing he says is kept as sound or sent anywhere by this page, and no device voice speaks. */

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const GH = APP.gh;
const EAR = {
  dict: null, asked: false, blocked: false, cur: null, fake: null, why: '',
  init() { if (this.asked) return; this.asked = true;
    try { if (window.claude && window.claude.use) window.claude.use('dictation').then(d => { this.dict = d || null; }, () => {}); } catch (e) {} },
  can() { return !!this.fake || !!this.dict || (!this.blocked && !!SR && location.protocol !== 'file:'); },
  stop() { try { if (this.cur) this.cur(); } catch (e) {} },
  // call it straight from a tap (dictation must start inside it); onLive(text) shows the words as they come. It ends
  // a moment after he stops talking (longer when he reads a chant), after a minute at most, or with the ⏹ button.
  listen(onLive, long) {
    const settleMs = long ? 2600 : 1800, capMs = long ? 60000 : 20000;
    if (this.fake) return wait(300).then(() => { const t = this.fake(); return t ? { text: t, alts: [t] } : { err: 'no_speech' }; });
    if (this.dict) {
      const d = this.dict;
      return new Promise(res => {
        let text = '', live = '', done = false, idle = 0;
        const subs = [], stop = () => { d.stop().catch(() => {}); };
        const end = x => { if (done) return; done = true; clearTimeout(idle); clearTimeout(cap); clearTimeout(quiet); subs.forEach(u => { try { u(); } catch (e) {} }); this.cur = null; res(x); };
        const settle = () => { clearTimeout(idle); idle = setTimeout(stop, settleMs); };
        subs.push(d.onPartial(e => { live = e.text || ''; onLive((text + ' ' + live).trim()); if (live) settle(); }));
        subs.push(d.onFinal(e => { text = (text + ' ' + (e.text || '')).replace(/\s+/g, ' ').trim(); live = ''; onLive(text); settle(); }));
        subs.push(d.onState(e => { if (e.state !== 'idle') return; const why = e.reason || 'stopped';
          if (why === 'not_granted' || why === 'unavailable') { this.dict = null; this.why = 'dict-' + why; }
          const t = (text + ' ' + live).trim(); end(t ? { text: t, alts: [t] } : { err: why === 'not_granted' || why === 'unavailable' ? why : 'no_speech' }); }));
        const cap = setTimeout(stop, capMs), quiet = setTimeout(() => { if (!text && !live) stop(); }, 9000);
        this.cur = stop;
        d.start({ language: 'en' }).catch(err => { const why = (err && err.code) || 'upstream_error';
          if (why === 'not_granted' || why === 'unavailable') { this.dict = null; this.why = 'dict-' + why; }
          end({ err: why === 'not_granted' || why === 'unavailable' ? why : 'no_speech' }); });
      });
    }
    if (!SR || this.blocked) return Promise.resolve({ err: 'unavailable' });
    return new Promise(res => {
      let r; try { r = new SR(); } catch (e) { this.blocked = true; return res({ err: 'unavailable' }); }
      r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 3; r.continuous = true;
      const fin = [], alts = []; let live = '', done = false, idle = 0;
      const stop = () => { try { r.stop(); } catch (e) {} };
      // iPhone and iPad: the page asks for media playback (UNMUTE); while he speaks it asks for recording instead
      const session = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) {} };
      const end = x => { if (done) return; done = true; clearTimeout(idle); clearTimeout(cap); clearTimeout(quiet); this.cur = null; try { r.abort(); } catch (e) {} session('playback'); UNMUTE.go(); res(x); };
      const settle = () => { clearTimeout(idle); idle = setTimeout(stop, settleMs); };
      r.onresult = e => { live = '';
        for (let i = e.resultIndex; i < e.results.length; i++) { const x = e.results[i];
          if (x.isFinal) { fin[i] = x[0].transcript.trim(); alts[i] = Array.from(x).map(a => a.transcript.trim()); }
          else live += x[0].transcript; }
        onLive((fin.filter(Boolean).join(' ') + ' ' + live).trim()); settle(); };
      r.onerror = e => { if (['not-allowed', 'service-not-allowed', 'audio-capture'].includes(e.error)) { this.blocked = true; this.why = 'browser-' + e.error; end({ err: 'not_granted' }); } };
      r.onend = () => { const t = (fin.filter(Boolean).join(' ') + ' ' + live).replace(/\s+/g, ' ').trim(), one = alts.filter(Boolean);
        end(t ? { text: t, alts: one.length === 1 ? one[0] : [t] } : { err: 'no_speech' }); };
      const cap = setTimeout(stop, capMs), quiet = setTimeout(() => { if (!fin.length && !live) stop(); }, 9000);
      this.cur = stop;
      if (UNMUTE.a) UNMUTE.a.pause(); session('play-and-record');
      try { r.start(); } catch (e) { end({ err: 'no_speech' }); }
    });
  },
};

/* ---------- his words, as the microphone may write them: lower case, numbers and times in words, short forms opened ---------- */
const NUMW = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const TENW = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const numW = n => n < 20 ? NUMW[n] : n < 100 ? TENW[Math.floor(n / 10)] + (n % 10 ? ' ' + NUMW[n % 10] : '') : String(n);
const ORDW = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
const NOT_BASE = { ca: 'can', wo: 'will', sha: 'shall', ai: 'am' };
const IS_AFTER = new Set('it that what he she there here where who how name this'.split(' '));
// words that sound the same: either one is taken for the other
const SAME = {};
('to two too|for four|eight ate|one won|right write|see sea|blue blew|pair pear|son sun|our hour|by buy bye|be bee|here hear|' +
 'new knew|meet meat|week weak|flower flour|tail tale|road rode|where wear|whole hole|night knight|peace piece|wait weight|dear deer|' +
 'hair hare|plane plain|sale sail|tea tee|mail male|mom mum mommy mummy|dad daddy|okay ok|grey gray|favorite favourite|color colour')
  .split('|').forEach(g => { const ws = g.split(' '); ws.forEach(w => { SAME[w] = ws[0]; }); });
// [{w: the word, r: the place of the word it came from in the text}]
function spoken(text) {
  const out = [];
  String(text || '').replace(/[’‘`´]/g, "'").split(/\s+/).filter(Boolean).forEach((raw, ri) => {
    let t = raw.toLowerCase().replace(/(\d{1,2}):(\d{2})/g, (_, h, m) => numW(+h) + (+m ? ' ' + numW(+m) : ' oclock'));
    t = t.replace(/o'clock/g, 'oclock').replace(/(\d{1,2})(?:st|nd|rd|th)\b/g, (_, n) => ORDW[+n] || n).replace(/\d+/g, n => +n < 100 ? numW(+n) : n);
    t.replace(/[^a-z' ]+/g, ' ').split(/\s+/).forEach(w => {
      w = w.replace(/^'+|'+$/g, '');
      if (!w) return;
      const add = x => out.push({ w: SAME[x] || x, r: ri });
      let m;
      if (w === 'cannot') { add('can'); add('not'); return; }
      if ((m = w.match(/^([a-z]+)n't$/))) { add(NOT_BASE[m[1]] || m[1]); add('not'); return; }
      if ((m = w.match(/^([a-z]+)'(s|re|m|ve|ll|d)$/))) {
        add(m[1]);
        if (m[2] === 's') { if (IS_AFTER.has(m[1])) add('is'); else if (m[1] === 'let') add('us'); return; }   // his name's, her mother's
        add({ re: 'are', m: 'am', ve: 'have', ll: 'will', d: 'would' }[m[2]]); return;
      }
      add(w.replace(/'/g, ''));
    });
  });
  return out;
}

/* ---------- a your-turn answer, checked against the card's answer pattern (the rules are at the top of content.py) ---------- */
function answerPieces(alt) {
  const out = [], re = /\(([^)]*)\)([.,!?]*)|(\S+)/g; let m;
  while ((m = re.exec(alt))) {
    // (words) may be left out; (words!) are shown even when the microphone missed them, such as the small «a» in «a bike, a rose»
    if (m[1] != null) { const w = m[1].trim(), soft = w.endsWith('!'); out.push({ k: 'opt', core: soft ? w.slice(0, -1) : w, tail: m[2], soft }); continue; }
    const raw = m[3], core = raw.replace(/[.,!?;:]+$/, ''), tail = raw.slice(core.length);
    out.push(/^_+$/.test(core) ? { k: 'slot', core: '', tail } : core === '*' ? { k: 'star', core: '', tail } : { k: 'w', core, tail });
  }
  return out;
}
const answerAlts = s => (s.c || s.h).split(' / ').map(a => a.trim()).filter(Boolean);
// the sentence from its pieces: shown[i] is {t, c} (its text and how it is coloured) or null (left out: its end mark goes to the piece before)
function renderAnswer(ps, shown, html) {
  const out = [];
  let first = true;
  ps.forEach((p, i) => {
    const x = shown[i];
    if (!x || !x.t) { if (p.tail && out.length) out[out.length - 1] += html ? esc(p.tail) : p.tail; return; }
    let t = x.t;
    if (first) { t = t.charAt(0).toUpperCase() + t.slice(1); first = false; }
    out.push((html ? `<span class="${x.c}">${esc(t)}</span>` : t) + (html ? esc(p.tail) : p.tail));
  });
  return out.join(' ');
}
// the best way his words fit one alternative: each word of it found, his own words in each ____, extra words passed over
function fitAlt(ps, H) {
  const T = [];
  ps.forEach((p, pi) => {
    if (p.k === 'slot' || p.k === 'star') return T.push({ k: p.k, pi });
    if (p.k === 'w' && p.core.includes('/')) return T.push({ k: 'w', pi, acc: new Set(p.core.split('/').map(x => spoken(x).map(t => t.w).join(' '))) });
    spoken(p.core).forEach(t => T.push({ k: p.k, pi, acc: new Set([t.w]) }));
  });
  const n = T.length, m = H.length, NEG = -1e9;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(NEG)), back = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(null));
  dp[0][0] = 0;
  const relax = (i, j, v, from) => { if (v > dp[i][j] + 1e-9) { dp[i][j] = v; back[i][j] = from; } };
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
    const v = dp[i][j];
    if (v === NEG) continue;
    // a word of his that is not in the pattern: nearly free before and after the sentence, but dearer than one more word in a
    // ____ there, or «I get up at six thirty» would be shown as «I get up at six.»
    if (j < m) relax(i, j + 1, v - (i === 0 || i === n ? .02 : .3), [i, j, 'x']);
    if (i === n) continue;
    const t = T[i];
    if (t.k === 'w') { if (j < m && t.acc.has(H[j].w)) relax(i + 1, j + 1, v + 1, [i, j, 'hit']); relax(i + 1, j, v, [i, j, 'miss']); }
    else if (t.k === 'opt') { if (j < m && t.acc.has(H[j].w)) relax(i + 1, j + 1, v + .05, [i, j, 'hit']); relax(i + 1, j, v, [i, j, 'miss']); }
    else if (t.k === 'slot') { relax(i + 1, j, v, [i, j, 'miss']); const most = T.slice(i + 1).every(x => x.k === 'opt') ? 12 : 5; for (let k = 1; k <= most && j + k <= m; k++) relax(i + 1, j + k, v + 1 - k * .01, [i, j, 'span']); }
    else for (let k = 0; k <= 10 && j + k <= m; k++) relax(i + 1, j + k, v - k * .01, [i, j, 'span']);
  }
  // back from the end: what each word of the pattern got
  const got = new Array(n).fill(null), extra = [];
  for (let i = n, j = m; i > 0 || j > 0;) {
    const b = back[i][j];
    if (!b) break;
    if (b[2] === 'x') extra.push(b[1]);
    else got[b[0]] = b[2] === 'hit' ? { hit: b[1] } : b[2] === 'span' ? { a: b[1], b: j } : null;
    [i, j] = [b[0], b[1]];
  }
  const units = T.filter(t => t.k === 'w' || t.k === 'slot').length;
  const have = T.filter((t, i) => (t.k === 'w' && got[i] && got[i].hit != null) || (t.k === 'slot' && got[i] && got[i].b > got[i].a)).length;
  return { T, got, extra, units, have };
}
// {ok, said, fix: the right sentence, html: it with what was missing in colour, clip: a recorded sentence Ollie can say}
function checkAnswer(s, text) {
  const H = spoken(text), raw = String(text || '').split(/\s+/).filter(Boolean);
  let best = null;
  answerAlts(s).forEach(alt => {
    const ps = answerPieces(alt), f = fitAlt(ps, H);
    // "not" said but not in the answer (or the other way round) changes its meaning
    const hasNot = f.T.some(t => t.k === 'w' && t.acc.has('not')), saidNot = H.some(h => h.w === 'not');
    const score = f.have / Math.max(1, f.units) - (hasNot !== saidNot ? .5 : 0) - f.extra.length * .01;
    if (!best || score > best.score) best = Object.assign(f, { ps, score, alt, notOk: hasNot === saidNot });
  });
  const { ps, T, got, units, have } = best;
  const ok = best.notOk && (have === units || (units >= 7 && have >= units - 1));
  // his own words in a ____ or a *, as the microphone wrote them
  const his = g => { const rs = [...new Set(H.slice(g.a, g.b).map(h => h.r))]; return rs.map(r => raw[r].replace(/[.,!?;:]+$/, '')).join(' '); };
  const shown = ps.map((p, pi) => {
    const ts = T.map((t, i) => [t, i]).filter(([t]) => t.pi === pi);
    if (p.k === 'slot') { const g = got[ts[0][1]]; return g && g.b > g.a ? { t: his(g), c: 'mine' } : { t: '…', c: 'need' }; }
    if (p.k === 'star') { const g = got[ts[0][1]]; return g && g.b > g.a ? { t: his(g), c: 'mine' } : null; }
    const all = ts.every(([, i]) => got[i] && got[i].hit != null);
    if (p.k === 'opt') return all || p.soft ? { t: p.core, c: 'okw' } : null;
    if (p.core.includes('/')) { const g = got[ts[0][1]]; const said = g && g.hit != null ? H[g.hit].w : null;
      return { t: p.core.split('/').find(x => spoken(x).map(y => y.w).join(' ') === said) || null, c: all ? 'okw' : 'need', opts: p.core.split('/') }; }
    return { t: p.core, c: all ? 'okw' : 'need' };
  });
  // a choice he did not say: a or an by the word after it, his or her by the family word he said
  const MEN = /^(father|dad|brother|grandfather|grandpa|uncle|son|he)$/, WOMEN = /^(mother|mom|sister|grandmother|grandma|aunt|daughter|she)$/;
  shown.forEach((x, i) => {
    if (!x || !x.opts || x.t) return;
    const low = x.opts.map(o => o.toLowerCase()), nextT = (shown.slice(i + 1).find(y => y && y.t && y.t !== '…') || {}).t || '';
    let k = 0;
    if (low.includes('a') && low.includes('an')) k = low.indexOf(/^[aeiou]/i.test(nextT) ? 'an' : 'a');
    else if (low.includes('his') && low.includes('her')) k = H.some(h => MEN.test(h.w)) ? low.indexOf('his') : H.some(h => WOMEN.test(h.w)) ? low.indexOf('her') : 0;
    x.t = x.opts[k];
  });
  const fix = renderAnswer(ps, shown, false), whole = !ps.some(p => p.k === 'slot' || p.k === 'star');
  return { ok, said: String(text || '').trim(), fix, html: renderAnswer(ps, shown, true), clip: whole ? fix : null };
}

/* ---------- a chant read aloud: which of its words he read, in order ---------- */
function readCheck(lines, text) {
  const H = spoken(text).map(h => h.w), W = [];
  lines.forEach(l => l.split(/\s+/).forEach(raw => W.push(spoken(raw).map(t => t.w))));
  const T = W.flatMap((ws, k) => ws.map(w => ({ w, k }))), n = T.length, m = H.length;
  const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = T[i].w === H[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const hit = new Array(n).fill(false);
  for (let i = 0, j = 0; i < n && j < m;) { if (T[i].w === H[j]) { hit[i] = true; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
  const read = W.map((ws, k) => ws.length ? T.every((t, i) => t.k !== k || hit[i]) : null);
  const words = read.filter(x => x !== null);
  return { read, got: words.filter(Boolean).length, all: words.length };
}

/* ---------- the microphone on a card: o = {lab, long, check(text) -> {ok, html, say}, done(ok, res, first)} ---------- */
function micBox(st, tok, o) {
  const box = st.querySelector('.micbox');
  box.innerHTML = `<button class="micbtn" id="mic" aria-label="اضغط وتكلّم">🎤</button><div class="miclab" id="mlab">${o.lab}</div>
    <div class="heard" id="heard" hidden></div><div class="fixbox" id="fix" hidden></div>
    <div class="microw" id="mrow" hidden><button class="small-btn" id="mtry">🎤 حاول مرة ثانية</button><button class="go-btn" id="mnext">التالي ⬅</button></div><div id="nomic"></div>`;
  const $ = id => box.querySelector('#' + id), mic = $('mic');
  let on = false, tries = 0;
  const idle = () => { on = false; mic.classList.remove('on'); mic.textContent = '🎤'; mic.setAttribute('aria-label', 'اضغط وتكلّم'); };
  const next = () => { sfx('tap'); VO.stop(); if (live(tok)) step(1); };
  const noMic = () => {
    mic.hidden = true; $('mlab').hidden = true; $('heard').hidden = true; $('fix').hidden = true; $('mrow').hidden = true;
    // in the play link the platform's dictation is offered only in Chrome on a computer; elsewhere the GitHub link works
    const inLink = !!(window.claude && window.claude.use), msg = inLink
      ? (EAR.why === 'dict-not_granted' ? 'رُفض استعمال المايك في هذه الصفحة. اسمحوا به من الأذونات، أو افتحوا البرنامج من هذا الرابط في Safari أو Chrome:'
        : 'المايك لا يعمل في هذا الرابط على هذا الجهاز. افتحوا البرنامج من هذا الرابط في Safari أو Chrome ليعمل المايك:')
      : EAR.blocked ? 'لم يُسمح للصفحة باستعمال المايك. اسمحوا به من إعدادات المتصفح، وفي الآيباد والآيفون فعّلوا «الإملاء» (الإعدادات ← عام ← لوحة المفاتيح)، ثم افتحوا الصفحة من جديد.'
      : 'هذا المتصفح لا يحوّل الكلام إلى كتابة. افتحوا البرنامج في Safari أو Chrome.';
    $('nomic').innerHTML = `<div class="nomic">🎤 ${esc(msg)}${inLink ? `<br><a class="en" href="${GH}" target="_blank" rel="noopener">${esc(GH.replace('https://', ''))}</a>` : ''}</div><button class="go-btn" id="mskip">التالي ⬅</button>`;
    $('mskip').onclick = next;
  };
  const go = () => {
    if (!live(tok)) return;
    if (on) { EAR.stop(); return; }
    if (!EAR.can()) return noMic();
    on = true; VO.stop(); mic.classList.add('on'); mic.textContent = '⏹'; mic.setAttribute('aria-label', 'انتهيت');
    $('mlab').textContent = o.long ? 'أستمع… اقرأ الآن، ثم اضغط ⏹ عندما تنتهي' : 'أستمع… تكلّم الآن';
    const heard = $('heard'); heard.hidden = false; heard.textContent = '…'; $('fix').hidden = true; $('mrow').hidden = true;
    EAR.listen(t => { if (live(tok)) heard.innerHTML = `<span class="en">${esc(t)}</span>`; }, o.long).then(r => {
      if (!live(tok)) return;
      idle(); $('mlab').textContent = o.lab;
      if (r.err === 'not_granted' || r.err === 'unavailable') return noMic();
      if (r.err) { heard.textContent = 'لم أسمعك 🙉 اقترب، واضغط 🎤، وتكلّم بصوت واضح.'; return; }
      tries++;
      const res = o.check(r.text);
      heard.innerHTML = `<small>${o.long ? 'سمعتك تقرأ:' : 'قلتَ:'}</small> <span class="en">${esc(r.text)}</span>`;
      const fx = $('fix'); fx.hidden = false; fx.className = 'fixbox ' + (res.ok ? 'ok' : 'no'); fx.innerHTML = res.html;
      o.done(res.ok, res, tries === 1);
      if (res.ok) {
        sfx('ok'); burstAt(fx); react('yay');
        // the right answer stays on screen at least about two seconds before the next card
        const t0 = Date.now();
        VO.say([E(pick(PRAISE)), 300]).then(fine => { if (fine) setTimeout(() => { if (live(tok)) step(1); }, Math.max(0, 2200 - (Date.now() - t0))); });
        $('mrow').hidden = false; $('mtry').hidden = true;
      } else {
        sfx('pop'); react('oops');
        $('mrow').hidden = false; $('mtry').hidden = false;
        if (res.say) VO.say(res.say);
      }
    });
  };
  mic.onclick = go;
  $('mtry').onclick = go;
  $('mnext').onclick = next;
}
