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
      const fin = [], alts = []; let live = '', done = false, idle = 0, late = 0;
      // some iPads never say that listening has ended (WebKit bug 321436): after a stop the page waits two and a half
      // seconds for that, then goes on with the words it has
      const fine = () => { const t = (fin.filter(Boolean).join(' ') + ' ' + live).replace(/\s+/g, ' ').trim(), one = alts.filter(Boolean);
        end(t ? { text: t, alts: one.length === 1 ? one[0] : [t] } : { err: 'no_speech' }); };
      const stop = () => { if (done) return; try { r.stop(); } catch (e) {} clearTimeout(late); late = setTimeout(fine, 2500); };
      // iPhone and iPad: the page asks for media playback (UNMUTE); while he speaks it asks for recording instead
      const session = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) {} };
      const end = x => { if (done) return; done = true; [idle, cap, quiet, late].forEach(clearTimeout); this.cur = null; try { r.abort(); } catch (e) {} session('playback'); UNMUTE.go(); res(x); };
      const settle = () => { clearTimeout(idle); idle = setTimeout(stop, settleMs); };
      r.onresult = e => { live = '';
        for (let i = e.resultIndex; i < e.results.length; i++) { const x = e.results[i];
          if (x.isFinal) { fin[i] = x[0].transcript.trim(); alts[i] = Array.from(x).map(a => a.transcript.trim()); }
          else live += x[0].transcript; }
        onLive((fin.filter(Boolean).join(' ') + ' ' + live).trim()); settle(); };
      r.onerror = e => { if (['not-allowed', 'service-not-allowed', 'audio-capture'].includes(e.error)) { this.blocked = true; this.why = 'browser-' + e.error; end({ err: 'not_granted' }); } };
      r.onend = fine;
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
const numW = n => n < 20 ? NUMW[n] : n < 100 ? TENW[Math.floor(n / 10)] + (n % 10 ? ' ' + NUMW[n % 10] : '')
  : n < 1000 ? NUMW[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + numW(n % 100) : '') : n < 1e6 ? numW(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? ' ' + numW(n % 1000) : '') : 'many';
const ORDW = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
const NOT_BASE = { ca: 'can', wo: 'will', sha: 'shall', ai: 'am' };
const IS_AFTER = new Set('it that what he she there here where who how name this'.split(' '));
// words that sound the same: either one is taken for the other
const SAME = {};
('to two too|for four|eight ate|one won|right write|see sea|blue blew|pair pear|son sun|our hour|by buy bye|be bee|here hear|' +
 'new knew|meet meat|week weak|flower flour|tail tale|road rode|where wear|whole hole|night knight|peace piece|wait weight|dear deer|' +
 'hair hare|plane plain|sale sail|tea tee|mail male|mom mum mommy mummy|dad daddy|okay ok|grey gray|favorite favourite|color colour|there their|red read')
  .split('|').forEach(g => { const ws = g.split(' '); ws.forEach(w => { SAME[w] = ws[0]; }); });
// short forms the microphone may write without their mark, or as one word
const OPEN = { im: 'i am', its: 'it is', dont: 'do not', doesnt: 'does not', didnt: 'did not', isnt: 'is not', cant: 'can not', hes: 'he is', shes: 'she is', thats: 'that is', whose: 'who is',
  wanna: 'want to', gonna: 'going to', arose: 'a rose' };
// two words the microphone may write for one
const joined = t => String(t || '').replace(/[’‘`´]/g, "'").replace(/\b(head|tooth|stomach|ear) (aches?)\b/gi, '$1$2').replace(/\byour welcome\b/gi, "you're welcome");
// [{w: the word, r: the place in joined(text) of the word it came from, s: true for «football's», which may be «football is»}]
function spoken(text) {
  const out = [];
  joined(text).split(/\s+/).filter(Boolean).forEach((raw, ri) => {
    let t = raw.toLowerCase().replace(/(\d{1,2}):(\d{2})/g, (_, h, m) => numW(+h) + (+m ? ' ' + numW(+m) : ' oclock'));
    t = t.replace(/o'clock/g, 'oclock').replace(/(\d{1,2})(?:st|nd|rd|th)\b/g, (_, n) => ORDW[+n] || n).replace(/(\d),(?=\d{3})/g, '$1').replace(/\d+/g, n => numW(+n));
    t.replace(/[^a-z' ]+/g, ' ').split(/\s+/).forEach(w => {
      w = w.replace(/^'+|'+$/g, '');
      if (!w) return;
      const add = x => out.push({ w: SAME[x] || x, r: ri });
      let m;
      if (w === 'cannot') { add('can'); add('not'); return; }
      if (OPEN[w]) { OPEN[w].split(' ').forEach(add); return; }
      if ((m = w.match(/^([a-z]+)n't$/))) { add(NOT_BASE[m[1]] || m[1]); add('not'); return; }
      if ((m = w.match(/^([a-z]+)'(s|re|m|ve|ll|d)$/))) {
        add(m[1]);
        if (m[2] === 's') { if (IS_AFTER.has(m[1])) add('is'); else if (m[1] === 'let') add('us'); else out[out.length - 1].s = true; return; }   // his name's, her mother's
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
// the sentence from its pieces: shown[i] is {t, c} (its text and how it is coloured), {seq: [{t, c}]} (his words in a ____, some
// of them put right) or null (left out: its end mark goes to the piece before)
function renderAnswer(ps, shown, html) {
  const out = [], mark = (t, x) => (html ? `<span class="${x.c}">${esc(t)}</span>` : t), cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  let first = true;
  ps.forEach((p, i) => {
    const x = shown[i], seq = !x ? [] : x.seq || (x.t ? [x] : []);
    if (!seq.length) { if (p.tail && out.length) out[out.length - 1] += html ? esc(p.tail) : p.tail; return; }
    if (p.core === 'please' && out.length && !/[,.!?]$/.test(out[out.length - 1])) out[out.length - 1] += ',';   // «pizza, please»
    // a * between two sentences is a sentence of his own
    const own = p.k === 'star' && /[.!?]$/.test(i ? ps[i - 1].tail : '');
    out.push(seq.map((y, k) => mark(k === 0 && (first || own) ? cap(y.t) : y.t, y)).join(' ') + (html ? esc(p.tail) : p.tail) + (own && !p.tail ? '.' : ''));
    first = false;
  });
  return out.join(' ');
}
// two forms of one verb («like», «likes»; «go», «went»): he nearly said the word, so its right form is shown in colour
const FORMS = {};
('am is are was were|go goes going went gone|eat eats ate eight eating|get gets got getting|do does did doing|have has had having|drink drinks drank|' +
 'see sees saw|by buys bought|make makes made|take takes took|win wins won one|feel feels felt|sleep sleeps slept|start starts started|red reads reading')
  .split('|').forEach(g => g.split(' ').forEach((w, i, ws) => { FORMS[w] = ws[0]; }));
const stem = w => FORMS[w] || w.replace(/(ing|ed|es|s)$/, '');
const nearly = (acc, w) => [...acc].some(x => x !== w && stem(x).length > 1 && stem(x) === stem(w));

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
  const cut = j => j > 0 && j < m && H[j].r === H[j - 1].r;   // inside one of his words, as between «I» and «'m»: no ____ starts or ends there
  const relax = (i, j, v, from) => { if (v > dp[i][j] + 1e-9) { dp[i][j] = v; back[i][j] = from; } };
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
    const v = dp[i][j];
    if (v === NEG) continue;
    // a word of his that is not in the pattern: nearly free before and after the sentence, but dearer than one more word in a
    // ____ there, or «I get up at six thirty» would be shown as «I get up at six.»
    if (j < m) relax(i, j + 1, v - (i === 0 || i === n ? .02 : .3), [i, j, 'x']);
    if (i === n) continue;
    const t = T[i];
    if (t.k === 'w') {
      if (j < m && t.acc.has(H[j].w)) relax(i + 1, j + 1, v + 1, [i, j, 'hit']);
      else if (j < m && nearly(t.acc, H[j].w)) relax(i + 1, j + 1, v + .6, [i, j, 'near']);
      if (j > 0 && H[j - 1].s && t.acc.has('is')) relax(i + 1, j, v + 1, [i, j, 'in']);   // «football's the most exciting»
      relax(i + 1, j, v, [i, j, 'miss']);
    } else if (t.k === 'opt') {
      if (j < m && t.acc.has(H[j].w)) relax(i + 1, j + 1, v + .05, [i, j, 'hit']);
      else if (j < m && nearly(t.acc, H[j].w)) relax(i + 1, j + 1, v + .04, [i, j, 'near']);
      relax(i + 1, j, v, [i, j, 'miss']);
    } else if (t.k === 'slot') {
      relax(i + 1, j, v, [i, j, 'miss']);
      // at the end of the pattern it takes up to twelve words; before a * it ends where his next sentence begins («it's big it can swim»)
      const star = !!T[i + 1] && T[i + 1].k === 'star', most = star ? 8 : T.slice(i + 1).every(x => x.k === 'opt') ? 12 : 5;
      if (!cut(j)) for (let k = 1; k <= most && j + k <= m; k++) if (!cut(j + k) && (!star || j + k === m || /^(it|they)$/.test(H[j + k].w))) relax(i + 1, j + k, v + 1 - k * .01, [i, j, 'span']);
    }
    else for (let k = 0; k <= 10 && j + k <= m; k++) if (!k || (!cut(j) && !cut(j + k))) relax(i + 1, j + k, v - k * .01, [i, j, 'span']);
  }
  // back from the end: what each word of the pattern got
  const got = new Array(n).fill(null), extra = [], inner = [], lead = [];
  let near = 0, rest = 0, slip = false;
  for (let i = n, j = m; i > 0 || j > 0;) {
    const b = back[i][j];
    if (!b) break;
    if (b[2] === 'x') { extra.push(b[1]); if (i === 0) lead.push(b[1]); else if (i < n) inner.push(b[1]); }
    else { got[b[0]] = b[2] === 'hit' ? { hit: b[1] } : b[2] === 'in' ? { hit: b[1] - 1, in: true } : b[2] === 'span' ? { a: b[1], b: j } : b[2] === 'near' ? { near: b[1] } : null; if (b[2] === 'near') { if (T[b[0]].k === 'opt') { got[b[0]] = { hit: b[1] }; slip = true; } else near++; }
      if (b[2] === 'span' && T[b[0]].k === 'star') rest += j - b[1]; }
    [i, j] = [b[0], b[1]];
  }
  const hit = i => !!got[i] && got[i].hit != null, full = i => T[i].k === 'slot' && !!got[i] && got[i].b > got[i].a;
  const units = T.filter(t => t.k === 'w' || t.k === 'slot').length, hits = T.filter((t, i) => t.k === 'w' && hit(i)).length, filled = T.filter((t, i) => full(i)).length;
  // words that may be left out, but were cut short at the end of his answer («I'm nine years»)
  if (m) T.forEach((t, i) => { if (t.k === 'opt' && hit(i) && got[i].hit === m - 1 && T[i + 1] && T[i + 1].k === 'opt' && T[i + 1].pi === t.pi) slip = true; });
  return { T, got, extra, inner, lead, units, hits, near, filled, rest, slip, have: hits + filled, gaps: T.map((t, i) => i).filter(full), hit };
}

/* ---------- the mistakes a beginner makes, so that the sentence shown as the right one is really right ----------
   A ____ takes any words, so what he put in it may be wrong by itself: «I go to park» for last week, «I want jacket». Only sure
   mistakes are caught, and put right in place («I went to the park.»); where that cannot be done, the card's own example is shown. */
const WS = s => new Set(s.split(' '));
const PAST = {}, BASE = {};
('go went|eat ate|drink drank|swim swam|run ran|write wrote|see saw|buy bought|make made|take took|sleep slept|ride rode|get got|give gave|come came|win won|' +
 'have had|do did|feel felt|fall fell|break broke|lose lost|find found|meet met|draw drew|sit sat|stand stood|speak spoke|tell told|say said|wear wore|' +
 'drive drove|fly flew|catch caught|throw threw|build built|grow grew|wake woke|feed fed|sweep swept|bring brought|study studied|tidy tidied|try tried|' +
 'carry carried|shop shopped|stop stopped|travel traveled|play|watch|visit|walk|help|clean|wash|cook|stay|learn|jump|climb|paint|pray|fast|start|finish|open|use|' +
 'live|think thought|hope|know knew|raise|respect|count|move|smile|laugh|cry cried|enjoy|exercise|practice|practise|share|send sent|pay paid|spend spent|keep kept|hold held|bake|' +
 'call|talk|listen|look|camp|fish|work|brush|plant|water|teach taught|sell sold|fix|treat|save|repair|design|own|protect|fight fought')
  .split('|').forEach(p => { const [a, b] = p.split(' '); PAST[a] = b || a.replace(/e$/, '') + 'ed'; });
const ing = w => (/^(swim|run|get|win|sit|shop|stop)$/.test(w) ? w + w.slice(-1) : /[^e]e$/.test(w) ? w.slice(0, -1) : w) + 'ing';
const sForm = w => ({ go: 'goes', do: 'does', have: 'has' })[w] || (/(s|x|z|ch|sh)$/.test(w) ? w + 'es' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : w + 's');
Object.keys(PAST).concat('read').forEach(v => { [PAST[v], ing(v), sForm(v)].forEach(x => { if (x) BASE[x] = v; }); });
const NO_PAST = {};   // «goed», «eated», «buyed»
Object.keys(PAST).forEach(v => { if (!/ed$/.test(PAST[v])) [v + 'ed', v + 'd', v + v.slice(-1) + 'ed'].forEach(x => { if (x !== PAST[v]) NO_PAST[x] = PAST[v]; }); });
['feed', 'need', 'seed', 'fed', 'red', 'bed'].forEach(x => { delete NO_PAST[x]; });
Object.assign(PAST, { am: 'was', is: 'was', are: 'were' });
const VERB = WS('go play eat drink swim run read write watch visit see buy make take sleep walk ride study get give come travel cook learn draw have');
const VERB_S = new Set([...VERB, 'work', 'do'].map(sForm)), S_OF = Object.fromEntries([...VERB, ...'work do like love want need know have'.split(' ')].map(v => [sForm(v), v]));
const OWN = WS('i you he she it we they yes no not am is are was were do does did can will would should like want');   // a sentence of its own: «It's I like it.»
const ADJ = WS('happy sad sick tired hungry thirsty bored excited interested scared proud angry afraid nervous surprised busy good bad great fine okay big small tall short nice beautiful ' +
  'pretty funny scary cute lovely delicious yummy tasty sweet cold hot fresh warm long new old huge tiny little cool easy difficult hard boring exciting interesting amazing awesome ' +
  'excellent perfect brilliant super best better worse famous careful wonderful fantastic terrible dangerous smart clever strong weak quiet loud noisy dirty kind friendly healthy sunny rainy cloudy important different fun fast slow clean free dry');
const COLOUR = WS('red blue green yellow black white brown orange pink purple gray grey');
// not a verb: «I happy», «I to the park», «I football»
const NO_VERB = new Set([...ADJ, ...COLOUR, ...('a an the my your his her our their this that some very nothing in on at to for from with by football basketball volleyball tennis golf soccer ' +
  'baseball game games computer lunch breakfast dinner homework dishes bed table school park museum mall zoo beach home pizza').split(' ')].filter(w => !/^(cool|warm|fast|slow|clean|free|dry|kind|hard)$/.test(w)));
const DOING = new Set([...VERB, 'do', 'camp', 'fish', 'shop', 'climb', 'jump'].map(ing).concat('hiking skiing sightseeing skating jogging cycling'.split(' ')));
const ING_OK = WS('bring ring sing swing sting');
// things are boring, people are bored
const FEEL = { bored: 'boring', excited: 'exciting', interested: 'interesting', scared: 'scary' }, FELT = Object.fromEntries(Object.entries(FEEL).map(x => x.reverse()));
const CITY = WS('abha riyadh jeddah makkah mecca madinah medina dammam taif alula tabuk khobar jazan najran hail qassim yanbu dubai egypt turkey kuwait bahrain qatar oman jordan');
const FILLER = WS('hi hello hey um uh well so and oh ok okay yes no yeah yep teacher please');   // before an answer
const isNum = w => /^\d/.test(w) || NUMW.includes(w) || (!!w && TENW.includes(w)) || /^(hundred|thousand)$/.test(w);
const COUNT = w => isNum(w) || /^(a|an|half|many|some|about|only|just|and|few|lots?|of|so)$/.test(w);
const PREP = WS('in on at to for from with by of near');
// one of these needs a or an («I want a jacket»), or the after «to» («to the park»); after «I like» there are many («I like bananas»)
const THING = WS('jacket shirt dress hat cap coat skirt scarf sweater blouse belt bag backpack uniform ball bike bicycle car toy doll book pen pencil notebook phone sandwich burger ' +
  'hamburger cookie banana apple orange egg ticket robot kite film movie story house room bedroom bathroom kitchen garden brother sister friend cat dog bird horse camel lion tiger ' +
  'elephant monkey rabbit giraffe shark whale dolphin octopus crab seal turtle doctor teacher policeman nurse pilot engineer dentist fireman driver farmer apartment villa flat tent taxi truck bus train plane ship boat tree mountain building mouse ant bee penguin');
const PLACE = WS('park zoo mall beach museum library supermarket market restaurant desert sea farm mosque bank bakery airport playground gym pool club hospital office company factory');
const COUNTED = new Set([...THING, ...'student boy girl kid cousin uncle aunt cup window door table chair bed tree day team goal floor riyal game picture word'.split(' ')]);
const AFTER_NOUN = WS('and with to in on at for from by yesterday today last every because please too');
const TAKES_A = WS('buy bought get got want have had has see saw eat ate make made take took ride rode find found lose lost win won need be was with drive drives drove rides riding');
const GO_ING = WS('shopping swimming camping fishing hiking sightseeing skiing skating climbing running jogging walking cycling riding diving sailing surfing');   // «I'm going shopping»
const plural = w => /(s|x|ch|sh)$/.test(w) ? w + 'es' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : w + 's';
const ONE = Object.fromEntries([...COUNTED].map(w => [plural(w), w]));   // «one brothers»
const anFor = w => /^(hour|honest)/i.test(w) || (/^[aeiou]/i.test(w) && !/^(uni|use|eu|one\b)/i.test(w)) ? 'an' : 'a';

/* What kind of words he said: 'adj' (big, very good), 'num' (two, six thirty), 'many' (two brothers), 'doing' (swimming), 'verb' (go home), 'place' (in the
   park), 'noun' (football, my mother, names and every word not known here) or 'odd' (hello, because, what is this). */
const ODD = WS('hello hi hey bye goodbye thank thanks welcome what who where when why how because if or but morning nothing nowhere nobody just sorry wow ooh yay congratulations alhamdulillah inshallah mashallah mabrook mabrouk'), DET = WS('a an the my your his her our their this that some'),
  SMALL = WS('i you he she it we they am is are was were do does did not the a an my your his her have would to');   // small words, heard in any answer
const VEHICLE = WS('car bus bike bicycle taxi train plane boat ship van metro truck motorcycle motorbike scooter foot horse camel subway airplane');
const PERSON = WS('mother father mom dad brother sister friend boy girl uncle aunt cousin grandmother grandfather grandma grandpa baby family');
const JOB = WS('doctor teacher policeman nurse pilot engineer dentist fireman firefighter driver farmer cook chef vet scientist astronaut player officer housewife manager soldier writer artist builder baker lawyer');
const isJob = w => JOB.has(w) || (/[a-z]{2}(er|or|ist|ian|man|woman|eer|ant|ent|ect|ic)$/.test(w) && !wordOf(w) && !PERSON.has(w) && !THING.has(w) && !ADJ.has(w)
  && !/^(water|paper|flower|dinner|number|computer|river|summer|winter|weather|colou?r|door|floor|letter|finger|shoulder|ruler|sweater|never|ever|after|under|over|other|another|together|remember|elephant|plant|restaurant|present|tent|parent|went|sent|want|picnic|plastic|traffic|.*(bigg|small|fast|tall|slow|strong|long|short|old)er)$/.test(w)) || /^(boss|guard|judge|king)$/.test(w);
const ACHE = WS('headache toothache stomachache earache fever cold cough flu throat arm leg pain');
const NOUN_TOO = WS('water fish work watch help call look paint brush plant shop camp'), PASTS = new Set(Object.values(PAST)), S_FORMS = new Set(Object.keys(PAST).map(sForm));
const isVerb = w => VERB.has(w) || !!PAST[w] || PASTS.has(w) || S_FORMS.has(w) || /^(like|love|want|need|set|put|be|let|cut|hit|hurt|likes|loves|wants|needs|sets|puts|cuts|hits|hurts)$/.test(w);
function kindOf(ws) {
  const a = ws[0], z = ws[ws.length - 1], plain = w => ADJ.has(w) || COLOUR.has(w) || /^(very|so|and|too|really|not)$/.test(w);
  if (!a || ws.some(w => ODD.has(w)) || DET.has(z) || /^(and|or|very|so|too|to|in|at|of|with)$/.test(z)) return 'odd';
  if (isNum(a) || /^(half|quarter)$/.test(a)) return ws.every(w => isNum(w) || /^(half|quarter|past|to|o'clock|oclock|am|pm|in|at|the|morning|evening|night)$/.test(w)) ? 'num' : 'many';
  if (ws.every(plain)) return ws.some(w => ADJ.has(w) || COLOUR.has(w)) ? 'adj' : 'odd';
  if (/^(many|some|lots)$/.test(a) || (a === 'a' && /^(lot|few)$/.test(ws[1]))) return 'many';
  if (DOING.has(a) || DOING.has(z) || (/ing$/.test(a) && !wordOf(a))) return 'doing';
  if (PREP.has(a) || /^(next|behind|under|over|between|there|here|home|outside)$/.test(a)) return 'place';
  if (isVerb(a) && !(NOUN_TOO.has(a) && (ws.length === 1 || !(DET.has(ws[1]) || PREP.has(ws[1]))))) return 'verb';
  return ws.some((w, k) => k && !NOUN_TOO.has(w) && isVerb(w)) ? 'odd' : 'noun';
}
// may his words fill this ____, when the rest of the sentence was not heard? prev, prev2, prev3: the words of the card before it
function mayFill(L, prev, prev2, prev3, nx) {
  // «the park with my brother», «football because it's fun»: the words up to «with» and «because» say what it is
  const to = L.findIndex((x, k) => k && AFTER_NOUN.has(x.w)), ws = (to > 0 ? L.slice(0, to) : L).map(x => x.w), name = !!L[ws.length - 1].name;
  const k = kindOf(ws), z = ws[ws.length - 1], who = ws.some(w => PERSON.has(w)), is = (...ks) => ks.includes(k), after = s => s.split(' ').some(w => prev.has(w)), known = w => !!wordOf(w) || ADJ.has(w) || THING.has(w) || PLACE.has(w) || PERSON.has(w) || isVerb(w);
  if (k === 'odd') return false;
  if (prev2.has('name')) return is('noun') && ws.length < 4 && ws.every(w => !known(w)) && L.slice(0, ws.length).every(x => /^[A-Z]/.test(x.t));
  if (nx.has('grade') || (after('in') && (prev2.has('am') || prev2.has('was')))) return ws[0] === 'grade' || ws.some(w => ORDW.includes(w) || /^\d+(st|nd|rd|th)$/.test(w));
  if (after('at')) return is('num') || /^(about|around|noon|night|midnight|dawn|sunrise|sunset|fajr)$/.test(ws[0]);
  if (after('in') && prev2.has('live')) return is('noun') && !who && (PLACE.has(z) || CITY.has(ws[0]) || /^(house|home|apartment|flat|villa|city|village|town|street)$/.test(z) || (!known(z) && /^[A-Z]/.test(L[ws.length - 1].t) && !/^(english|arabic|pe|tv|i|islam)$/.test(z)));
  if (after('by') || (after('in on') && prev2.has('go'))) return is('noun') && VEHICLE.has(z);
  if (after('with')) return is('noun') && (who || !known(z));
  if (after('my') && prev2.has('love')) return who;
  if (after('a an') && (DET.has(ws[0]) || name)) return false;
  if (after('a an') && prev2.has('have') && prev3.has('i') && !prev3.has('we')) return is('noun') && ACHE.has(z) && !ws.some(w => DET.has(w)) && (ws.length > 1 || !/^(arm|leg|throat)$/.test(z));   // «What's the matter?»
  if (after('a an') && (prev2.has('be') || prev2.has('become') || prev3.has('he') || prev3.has('she'))) return is('noun') && isJob(z) && !ws.some(w => DET.has(w));
  if (after('a an my little')) return nx.has('helper') ? is('adj') : is('noun') && !DET.has(ws[0]) && !name && !(prev2.has('is') && prev3.has('there') && (isJob(z) || who || /^(football|basketball|volleyball|tennis|soccer|golf|math|science|english|trip|time|day|week)$/.test(z)));
  if (after('the')) return is('noun') && !DET.has(ws[0]) && !name;
  if (after('are') && prev2.has('there')) return is('many') || (is('noun') && /s$/.test(z)) || (is('num') && !nx.has('cup'));
  if (after('are')) return is('adj');
  if (after('am')) return is('adj', 'doing');
  if (after('is was')) return is('adj') || ((prev2.has('sport') || prev2.has('subject')) && (is('doing') || (is('noun') && !!wordOf(z)))) || (is('noun') && !who && (prev2.has('it') || prev2.has('that')) && (DET.has(ws[0]) || THING.has(z) || (z === 'school' && ws.length > 1)));
  if (after('felt feel be')) return is('adj');
  if (after('to')) return (is('noun') && !(who && ws[0] !== 'my') && !VEHICLE.has(z) && (PLACE.has(z) || CITY.has(z) || (DET.has(ws[0]) && (!THING.has(z) || /^(house|room|garden|villa|building|mountain|tent|apartment|flat)$/.test(z))) || !known(z) || /^(school|bed|work)$/.test(z)) && !isJob(z)) || (is('verb') && prev2.has('going'));
  if (after('going')) return is('doing') || ws[0] === 'to';
  if (after('i we should not will can you')) return is('verb') && !(/^ha(ve|s|d)$/.test(ws[0]) && who);
  if (after('has') && prev2.has('it') && (who || ACHE.has(z))) return false;
  if (after('up')) return /^(early|late|at|on|before|after)$/.test(ws[0]);
  if (after('play played') && DET.has(ws[0])) return /^(game|match|ball)s?$/.test(z);
  if (after('and') && prev2.has('straight')) return /^(turn|go|you|it|then|left|right|cross|walk|take)$/.test(ws[0]);
  if (after('he') && prev2.has('is')) return is('adj') || /^(okay|ok|fine|better|well|alright|at|in)$/.test(ws[0]);
  if (after('try')) return is('doing') || (is('noun') && !who && !DET.has(ws[0]) && !PLACE.has(z) && !VEHICLE.has(z) && !THING.has(z) && !/^(school|work|home|water|it)$/.test(z));
  if (after('like likes want need')) return !who && (is('noun', 'doing', 'many') || (ws[0] === 'to' && isVerb(ws[1] || '')));
  if (after('have had has respect bring')) return is('noun', 'many');
  if (nx.has('is') && !prev.size) return is('doing') || (is('noun') && !who && !DET.has(ws[0]) && !THING.has(z) && !PLACE.has(z) && !/^(name|this|that)$/.test(z));
  if (after('as')) return prev2.has('is') ? is('adj') : is('noun');
  if (after('works')) return is('place');
  return is('noun', 'many');
}

// his words in the ____ at T[i]: null when nothing is wrong with them, '' when the card's example must be shown, {none: true} when
// they are words of the card and no answer, or {seq: the words put right, each {t, w, c}, noTo: the «to» before them goes}.
// past: the question is about the past.
function mendGap(T, i, f, L, past, fits) {
  let q = i - 1, changed = false, noTo = false;
  while (q >= 0 && T[q].k === 'opt' && !f.hit(q)) q--;
  const said = k => k < 0 || !T[k].acc ? new Set() : f.hit(k) && f.word(k) ? new Set([f.word(k)]) : T[k].acc;
  const prev = said(q), prev2 = said(q - 1), after = s => s.split(' ').some(w => prev.has(w)), next = s => !!T[i + 1] && !!T[i + 1].acc && s.split(' ').some(w => T[i + 1].acc.has(w));
  const ins = (k, w) => { L.splice(k, 0, { t: w, w, c: 'need' }); changed = true; }, put = (k, w) => { L[k] = { t: w, w, c: 'need' }; changed = true; };
  const del = k => { L.splice(k, 1); if (L[k]) L[k].c = 'need'; changed = true; };   // the word after the one that goes is shown in colour
  const w = k => (L[k] || {}).w || '', would = after('like') && prev2.has('would'), last = T.slice(i + 1).every(x => x.k === 'opt'), end = () => w(L.length - 1);
  const thingIs = prev2.has('it') || prev2.has('that'), own = () => { const to = L.findIndex((x, k) => k && AFTER_NOUN.has(x.w)); return (to > 0 && last ? L.slice(0, to) : L).some(x => spoken(x.t).some(h => OWN.has(h.w))); };   // «teacher and he works in a school» is no such sentence
  L.forEach((x, k) => { if (NO_PAST[x.w]) put(k, NO_PAST[x.w]); });                                        // «I eated»
  // words of the pattern itself are no answer: «Yes, please. I want please.»
  if (!fits && L.every(x => spoken(x.t).every(h => T.some((t, k) => t.k === 'opt' && !f.hit(k) && t.acc.has(h.w))))) return { none: true };
  if (next('cup cups glass glasses riyals students oclock years')) {
    if (after('am') && w(0) === 'have' && isNum(w(1))) del(0);                                             // «I have nine years»
    return !L.every(x => COUNT(x.w)) || (next('riyals students') && /^(one|1|a|an)$/.test(end())) || /^(lots?|so|and|about|only|just|of)$/.test(end()) ? '' : changed ? { seq: L } : null;
  }
  if (after('like') && w(0) === 'most' && L.length > 1) { L.shift(); L.push({ t: 'most', w: 'most', c: 'need' }); changed = true; }   // «I like most math»
  if (!fits && L.length > 1 && end() === 'please' && !T.some(t => t.acc && t.acc.has('please'))) L.pop();
  if (next('milk') && !/^(of|some|little|no|much|any)$/.test(end())) return '';
  if (q < 0 && next('please') && own()) return '';                                                         // «I want pizza please» is no «____ please»
  const ORD = n => ORDW[NUMW.indexOf(n) >= 0 ? NUMW.indexOf(n) : +n];
  if (L.length === 2 && isNum(w(0)) && w(1) === 'grade') { const n = L[0].t; put(0, 'grade'); L[1] = { t: n, w: n, c: 'need' }; }   // «I'm in three grade»
  else if (after('the') && next('grade') && f.hit(i + 1) && L.length === 1 && isNum(w(0)) && ORD(w(0))) put(0, ORD(w(0)));
  if (!fits && after('in') && L.length === 2 && ORDW.includes(w(0)) && w(1) === 'grade') ins(0, 'the');   // «third grade»
  if (after('the') && w(0) === 'grade') return '';                                                        // «in the grade three»
  if (after('in') && !next('grade') && (prev2.has('am') || prev2.has('was')) && !L.some(x => x.w === 'grade' || x.w === 'class')) return '';   // «I'm in third», «in the sea»
  if (after('because')) {
    if (/^(yes|no)$/.test(w(0))) return '';
    if (L.length === 1) { if (!ADJ.has(w(0))) return ''; ins(0, 'is'); ins(0, 'it'); }                    // «Because sweet»
    else if (w(0) === 'is') ins(0, 'it');                                                                  // «Because is sweet»
    else if (/^(it|he|she|they)$/.test(w(0)) && (ADJ.has(w(1)) || /^(very|so)$/.test(w(1)))) ins(1, w(0) === 'they' ? 'are' : 'is');
    else if (L.length === 2 && w(0) === 'i' && /^(like|love)$/.test(w(1))) ins(2, 'it');
    return changed ? { seq: L } : null;
  }
  const before = T.slice(0, i + 1).filter(t => t.k !== 'opt' || t === T[q]).map(t => t.acc || new Set()).slice(0, -1), at = k => before[before.length - k] || new Set();
  if (!fits) {
    while (L.length > 1 && /^(want|wants|like|likes|need|love)$/.test(w(0))) L.splice(0, 1);              // «I want pizza» for «I'd like ____»
    if (own() || (L.length === 1 && w(0) === 'nothing')) return '';
  }
  if (after('by') && /^(the|a)$/.test(w(0)) && VEHICLE.has(w(1))) del(0);                                 // «by the bus»
  if (CITY.has(w(0)) && !after('to in from name visit visited') && !prev2.has('name')) return '';
  // «I go school», «listen the teacher»
  for (let k = 0; k < L.length - 1; k++) if ((/^(go|goes|going|went)$/.test(w(k)) && (PLACE.has(w(k + 1)) || CITY.has(w(k + 1)) || /^(school|bed|work)$/.test(w(k + 1))))
    || (/^listen(s|ed|ing)?$/.test(w(k)) && (DET.has(w(k + 1)) || PERSON.has(w(k + 1)) || w(k + 1) === 'teacher'))) ins(k + 1, 'to');
  if (after('i we should not will can') && !prev2.has('name')) {
    const must = !after('i we');              // the verb as it is, after should, can, will and don't
    if (must && w(0) === 'to' && L.length > 1) del(0);                                                     // «I should to drink water»
    if (/^(am|is|are|was|were)$/.test(w(0)) && (VERB.has(w(1)) || (PAST[w(1)] && /^(my|the|a|an|your|his|her|our|their|some|with|at|to)$/.test(w(2))))) del(0);   // «I am play», «I was play»
    if (NO_VERB.has(w(0)) || (!must && /^(be|not|sorry)$/.test(w(0))) || (!must && /^(want|like|love|need|know|can)$/.test(w(0))) || (!must && !past && w(0) === 'am' && ADJ.has(end()))) return '';   // «I like it» says nothing he did
    const b = BASE[w(0)];
    if (/ing$/.test(w(0)) && !ING_OK.has(w(0))) {                                                           // «I playing football and eating»
      if (!b) return '';
      L.forEach((x, k) => { if ((!k || w(k - 1) === 'and') && BASE[x.w] && /ing$/.test(x.w)) put(k, must || !past ? BASE[x.w] : PAST[BASE[x.w]] || BASE[x.w]); });
    }
    else if (must && b) put(0, b);                                                                         // «I should ate», «Don't runs»
    else if (!must && past && (PAST[w(0)] || (b && w(0) === sForm(b)))) put(0, PAST[w(0)] || PAST[b]);     // «I go to the park» last week
    else if (!must && !past && b && w(0) === sForm(b)) put(0, b);                                          // «I goes»
    // «I went to the park and play football»
    if (past && !must) L.forEach((x, k) => { if (k && k < L.length - 1 && w(k - 1) === 'and' && VERB.has(x.w) && PAST[x.w] && !L.slice(0, k).some((y, j) => y.w === 'to' && isVerb(w(j + 1)))) put(k, PAST[x.w]); });
  }
  // «He teach math», «My dad is engineer» (that one is for «He's a ____»)
  if (after('he she') && prev2.has('hope')) { if (isVerb(w(0)) && !BASE[w(0)] && !/^(is|are|was|were|will|can)$/.test(w(0))) put(0, sForm(w(0))); }   // «I hope he get better»
  else if (after('he she dad father mom mother') && !next('name')) {
    const b = BASE[w(0)] || S_OF[w(0)] || (isVerb(w(0)) ? w(0) : undefined);
    if (/^(is|are|am|was|were|not|does|did|do|will|can)$/.test(w(0)) || (!b && (!/[^s]s$/.test(w(0)) || L.length < 2 || wordOf(w(0))))) return '';
    if (b && w(0) !== sForm(b)) put(0, sForm(b));
  }
  for (let k = 0; k < L.length; k++) if ((k ? w(k - 1) === 'works' : after('works')) && (JOB.has(w(k)) || (/^(a|an)$/.test(w(k)) && JOB.has(w(k + 1))))) { if (JOB.has(w(k))) ins(k, anFor(w(k))); ins(k, 'as'); }   // «He works doctor»
  if (after('want wants need going like likes try') && w(0) === 'to' && BASE[w(1)]) put(1, BASE[w(1)]);     // «I want to playing»
  if ((after('want wants need') || would) && /ing$/.test(w(0)) && BASE[w(0)]) put(0, BASE[w(0)]);          // «I want swimming»
  if ((after('want wants need going') || would) && PASTS.has(w(0)) && BASE[w(0)]) put(0, BASE[w(0)]);      // «I want went home»
  if (after('want wants need going') || would) { if (VERB.has(w(0)) || (L[0].c === 'need' && isVerb(w(0)))) ins(0, 'to'); }   // «I want go»
  else if (after('am') && w(0) === 'have') return '';
  else if (after('like likes try am') && (VERB.has(w(0)) || DOING.has(w(0)))) L.forEach((x, k) => { if ((!k || w(k - 1) === 'and') && VERB.has(x.w)) put(k, ing(x.w)); });   // «I like swim and run», «I'm go»
  else if (after('is are was') && !prev2.has('there') && ((VERB.has(w(0)) && w(0) !== 'read') || VERB_S.has(w(0)))) return '';
  if (after('am') && VERB_S.has(w(0))) return '';
  if (after('going') && T[i - 1] && T[i - 1].k === 'opt' && BASE[w(0)] && /ing$/.test(w(0)) && !GO_ING.has(w(0))) { put(0, BASE[w(0)]); ins(0, 'to'); }   // «I'm going visiting my uncle»
  if (after('went') && w(0) === 'to' && DOING.has(w(1))) { if (GO_ING.has(w(1))) del(0); else put(1, BASE[w(1)]); }   // «I went to shopping»
  if (after('to')) {
    if (DOING.has(w(0)) && !/^(mall|center|centre|market|pool|club|trip|bag|suit)$/.test(w(1))) {          // «I'm going to shopping»
      if (T[q].k === 'opt' && GO_ING.has(w(0))) { noTo = true; L[0].c = 'need'; } else if (prev2.has('going') && BASE[w(0)]) put(0, BASE[w(0)]); else return '';
    } else if (prev2.has('went')) { if (VERB.has(w(0))) return ''; }
    else if (prev2.has('going') && BASE[w(0)] && !THING.has(w(0))) put(0, BASE[w(0)]);
  }
  if (after('was') && DOING.has(w(0))) return '';
  if (after('at') && !L.some(x => isNum(x.w) || /^(half|quarter|noon|night|midnight|dawn|sunrise|sunset|time|prayer|fajr)$/.test(x.w))) return '';   // «at home» is no time
  if (after('my') && T.length === 2 && !L.some((x, k) => k && (PASTS.has(x.w) || /ed$/.test(x.w)))) return '';   // «My mother» tells nothing that happened
  if (after('went') && !DOING.has(w(0)) && !/^(home|there|outside|abroad|back|up|down|out|away|on)$/.test(w(0))) return '';
  if (after('in on at to for from with by near') && PREP.has(w(0))) return '';                            // «I live in from Riyadh»
  if (after('are') && /^(a|an|one)$/.test(w(0))) return '';
  if (after('a an') && last && (isNum(w(0)) || /^(some|lots|go)$/.test(w(0)) || VERB_S.has(w(0)) || (L.length < 3 && /[^aisu]s$/.test(end())) || (L.length === 1 && ADJ.has(w(0)) && w(0) !== 'cold'))) return '';
  L.forEach((x, k) => {
    if (/^an?$/.test(x.w) && L[k + 1] && x.w !== anFor(w(k + 1))) put(k, anFor(w(k + 1)));                   // «a ice cream»
    if (PERSON.has(x.w) && /^(house|home|car|room|farm|birthday|phone|bike|shop|school)$/.test(w(k + 1)) && k && DET.has(w(k - 1))) put(k, x.t + "'s");   // «my grandmother house»
    if (thingIs && after('is was') && FEEL[x.w]) put(k, FEEL[x.w]);                                         // «That's bored»
    if (FELT[x.w] && k === L.length - 1 && (after('felt feel') || (after('am was') && prev2.has('i')))) put(k, FELT[x.w]);   // «I was exciting»
  });
  // «three bedroom»: the noun after a number
  for (let k = 0; k < L.length - 1; k++) if (/^(one|1|a|an)$/.test(w(k)) && ONE[w(k + 1)]) put(k + 1, ONE[w(k + 1)]);   // «one brothers»
  for (let k = 0; k < L.length - 1; k++) if ((isNum(w(k)) || w(k) === 'many') && w(k) !== 'one' && w(k) !== '1' && !isNum(w(k + 1)) && !AFTER_NOUN.has(w(k + 1))) {
    let e = k + 1; while (e + 1 < L.length && !AFTER_NOUN.has(w(e + 1))) e++;
    if (COUNTED.has(w(e))) put(e, plural(w(e)));
  }
  // a noun that needs a, an or the: the last of the ____, or before «and», «with», «yesterday» …
  if (!prev2.has('name')) for (let k = L.length - 1; k >= 0; k--) {
    const thing = THING.has(w(k)) || (w(k) === 'school' && ADJ.has(w(k - 1))), place = PLACE.has(w(k));
    if ((!thing && !place) || (k < L.length - 1 && !AFTER_NOUN.has(w(k + 1)))) continue;
    let b = k; while (b > 0 && (ADJ.has(w(b - 1)) || COLOUR.has(w(b - 1)))) b--;
    if (b > 0 && /^(very|and)$/.test(w(b - 1))) continue;
    const before = b > 0 ? new Set([w(b - 1)]) : prev, is = s => s.split(' ').some(x => before.has(x));
    if (place && b > 0 && /^visit(ed|s|ing)?$/.test(w(b - 1))) ins(b, anFor(w(b)));                        // «visit museum»
    else if (place && is('to in at')) ins(b, is('in at') && prev.has('works') ? 'a' : 'the');                  // «I went to park»
    else if (is('like likes') && !would) put(k, plural(w(k)));                                            // «I like banana»
    else if (b === 0 && is('are')) return '';
    else if (thing && ((b === 0 && q < 0) || [...before].some(x => TAKES_A.has(x)) || (b > 0 && w(b - 1) === 'in' && /^(house|apartment|villa|flat|tent)$/.test(w(k))) || (b === 0 && (would || is('is am as think in'))))) ins(b, anFor(w(b)));   // «I want jacket»
  }
  if (!fits && !mayFill(L, at(1), at(2), at(3), (T[i + 1] || {}).acc || new Set())) return '';
  if (next('name') && L.length > 1 && /^(his|her|their)$/.test(end())) L.pop();                            // «my father his name is Saad»
  if (next('name') && !/s['’]?$/.test(end())) { const x = L[L.length - 1]; put(L.length - 1, x.t + "'s"); }   // «my mother name is Nora»
  return changed || noTo ? { seq: L, noTo } : null;
}

// {ok, said, fix: the right sentence, html: it with what was missing in colour, clip: a recorded sentence Ollie can say}
function checkAnswer(s, text) {
  text = String(text || '').replace(/\b(name is|name's|names)\s+sad\b/gi, '$1 Saad');                     // a name the microphone writes as a word
  const said = text.trim(), H = spoken(text), raw = joined(text).split(/\s+/).filter(Boolean), alts = answerAlts(s);
  const past = /\b(did|happened|yesterday|last (week|year))\b/i.test(s.e);
  // his words in a ____ or a *, as the microphone wrote them
  const his = g => [...new Set(H.slice(g.a, g.b).map(h => h.r))].map(r => { let t = raw[r].replace(/[.,!?;:]+$/, '');
    const w = t.toLowerCase(), k = r === 0 && w !== t && (wordOf(w) || {}).e;   // «Football» alone: a capital only for a name
    if (k && k === w) t = w;
    return { t, w: w.replace(/^[^a-z\d]+/, ''), c: 'mine', name: r > 0 && /^[A-Z]/.test(t) }; });
  const AND = /^(and|so|then|also)$/, sentence = (L, own) => { while (own && L.length > 1 && AND.test(L[0].w)) L.shift(); while (L.length > 1 && AND.test(L[L.length - 1].w)) L.pop(); return L; };
  let best = null;
  alts.forEach((alt, k) => {
    const ps = answerPieces(alt), f = fitAlt(ps, H), { T, got } = f, fits = f.have === f.units, mend = {};
    f.word = i => got[i].in ? 'is' : H[got[i].hit].w;
    // "not" said but not in the answer (or the other way round) changes its meaning; inside a ____ it is his own
    const notOk = !T.some((t, i) => t.k === 'w' && (t.acc.has('not') || t.acc.has('no')) && !f.hit(i)) && !f.extra.some(j => H[j].w === 'not' && (f.inner.includes(j) || got.some(g => g && (g.hit === j - 1 || g.near === j - 1)))), saidNo = T.some((t, i) => t.k === 'w' && t.acc.has('no') && f.hit(i));
    f.gaps.forEach(i => { const L = !T[i + 1] || T[i + 1].k === 'star' ? sentence(his(got[i])) : his(got[i]);   // «it's big and it can swim»: that «and» is in neither sentence
      if (got[i + 1] && got[i + 1].in) { const x = L[L.length - 1]; x.t = x.t.replace(/['’]s$/i, ''); x.w = x.w.replace(/['’]s$/, ''); }
      const r = mendGap(T, i, f, L, past, fits); if (r && r.none) f.filled--; else mend[i] = r === null ? { seq: L } : r === '' ? { bad: true } : Object.assign(r, { fixed: true }); });
    // «I am like football», «He is likes»: the word after the extra one is shown in colour
    const over = new Set(f.inner.filter(j => /^(am|is|are|was|were|do|does|did|he|she|it|they)$/.test(H[j].w)).map(j => T.findIndex((t, i) => t.k === 'w' && got[i] && got[i].hit > j)));
    const ms = Object.values(mend), verb = x => VERB.has(x) || !!PAST[x], few = f.gaps.length && ((!fits && f.inner.length > 1) || (!f.hits && !f.near && f.gaps.length < T.filter(t => t.k === 'slot').length))
      || (fits && f.inner.length > 1 && f.inner.some(j => isVerb(H[j].w) || /^(because|and|but)$/.test(H[j].w)))   // «I am going to swim in the sea» is not «I'm in the sea»
      || f.inner.some(j => /^(name|would)$/.test(H[j].w))                                                                // «my mother name is Nora» is not «My mother is Nora»
      || (f.gaps.length && f.inner.some(j => verb(H[j].w) && /^(am|is|are)$/.test((H[j - 1] || {}).w) && !/^(am|is|are)$/.test(H[j].w)));   // «He's work in a bank» is not «He's a bank»
    // an answer of the card that is not its first one: a word of its own must be heard, or its yes or no
    const noName = /^my name/i.test(alts[0]) && f.gaps.some(i => { const x = his(got[i])[0]; return ADJ.has(x.w) || isNum(x.w) || ODD.has(x.w); });   // «I'm happy» is no name
    const thin = !fits && k > 0 && !T.some((t, i) => t.k === 'w' && (f.hit(i) || (got[i] && got[i].near != null)) && (![...t.acc].every(x => SMALL.has(x)) || t.acc.has('not')))
      || (!fits && k > 0 && !f.gaps.length && !notOk && !saidNo);
    // sharks are, a shark is
    T.forEach((t, i) => { if (t.k !== 'w' || !t.acc.has('is') || !t.acc.has('are') || !mend[i - 1] || !mend[i - 1].seq) return;
      const L = mend[i - 1].seq, z = L[L.length - 1].w, right = /^(a|an|it|he|she|this|that|my|the)$/.test(L[0].w) && !/[^aisu]s$/.test(z) && !L.some(x => x.w === 'and') ? 'is' : /[^aisu]s$/.test(z) || L.some(x => x.w === 'and') ? 'are' : '';
      f.verb = right || null; if (right && f.hit(i) && f.word(i) !== right) f.slip = true; });
    // one cup, two cups
    T.forEach((t, i) => { if (t.k !== 'w' || !t.acc.has('cup') || !mend[i - 1] || !mend[i - 1].seq) return;
      const z = mend[i - 1].seq[mend[i - 1].seq.length - 1].w, said = f.hit(i) ? f.word(i) : '', kind = /^glass/.test(said) ? 'glass' : 'cup';
      f.unit = /^(one|1|a|an|half)$/.test(z) ? kind : plural(kind); if (said && said !== f.unit) f.slip = true; });
    const bad = !!few || thin || noName || /^i do not know$/.test(H.map(h => h.w).join(' ')) || ms.some(m => m.bad), fixed = ms.some(m => m.fixed) || over.size > 0 || f.slip, lead = f.lead.some(j => !FILLER.has(H[j].w)) && f.lead.map(j => H[j].w).reverse().join(' ') !== 'i think';
    // an answer that fits goes first, the one with most of his words before the others; among answers that do not fit, the one that
    // needs the least: a word of it he said tells more than a ____, which takes anything
    const fine = fits && !bad && !fixed && !lead && notOk;   // of two, the one that keeps all his words («a headache and a fever»)
    const score = fine ? 1 + .01 * f.hits - .011 * f.extra.length - .02 * f.inner.length - .0001 * k
      : .08 * (f.hits + .5 * f.near + .4 * f.filled) - .02 * (f.units - f.hits - f.near - f.filled) - .045 * Math.min(k, 3) - (f.hits + f.near ? 0 : .1) - (bad ? .3 : fixed ? .05 : 0) - (notOk || saidNo ? 0 : .3) - .02 * f.extra.length - .01 * f.rest;
    if (!best || score > best.score) best = Object.assign(f, { ps, score, notOk, mend, over, bad, fixed, lead });
  });
  const { ps, T, got, units, have, mend } = best;
  const ok = best.notOk && !best.bad && !best.fixed && !best.lead && (have === units || (units >= 7 && have >= units - 1));
  // «Ali» is shown as «My name's Ali.», but when he said something else, or left the ____ empty, his words would only make a wrong
  // sentence: then the card's own example is the right sentence, all of it in colour
  const known = new Set(alts.flatMap(a => answerPieces(a).filter(p => p.k === 'w').flatMap(p => p.core.split('/').flatMap(x => spoken(x).map(h => h.w)))));
  const far = best.gaps.length && !best.hits && !best.near && !/_|\*/.test(alts[0]) && !H.some(h => h.w.length > 3 && known.has(h.w));
  if (!ok && (best.bad || far || !(best.hits + best.near + best.filled) || T.some((t, i) => t.k === 'slot' && !mend[i]))) {
    const ex = answerPieces((s.h || alts[0]).split(' / ')[0]), show = ex.map(p => ({ t: p.k === 'slot' ? '…' : p.core.split('/')[0], c: 'need' }));
    const fix = renderAnswer(ex, show, false);
    return { ok, said, fix, html: renderAnswer(ex, show, true), clip: ex.some(p => p.k === 'slot') ? null : fix };
  }
  // «my name is Omar I am nine»: a full stop where his next sentence begins
  const LINK = WS('and because but so when if that then where what who think hope know as than say said or while after before until why how'), BE = WS('am is are was were do does did can will have has');
  const stops = L => { L.forEach((x, k) => { const p = L[k - 1], one = spoken(x.t).map(h => h.w), nxt = one[1] || (L[k + 1] ? spoken(L[k + 1].t)[0] || {} : {}).w || '';
    if (!k || !/^(i|he|she|we|they|it)$/.test(one[0]) || LINK.has(p.w) || PREP.has(p.w) || isVerb(p.w) || !(BE.has(nxt) || (p.name && isVerb(nxt)))) return;
    if (!/[.!?]$/.test(p.t)) p.t += '.'; x.t = x.t.charAt(0).toUpperCase() + x.t.slice(1); }); return L; };
  const shown = ps.map((p, pi) => {
    const ts = T.map((t, i) => [t, i]).filter(([t]) => t.pi === pi), i0 = ts.length ? ts[0][1] : -1;
    if (p.k === 'slot') return { seq: stops(mend[i0].seq) };
    if (p.k === 'star') { const g = got[i0]; return g && g.b > g.a && (ok || best.hits + best.near + best.filled >= units) ? { t: (pi && /[.!?]$/.test(ps[pi - 1].tail) ? stops(sentence(his(g), true)) : /[.!?]$/.test(p.tail) ? stops(sentence(his(g))) : his(g)).map(x => x.t).join(' '), c: 'mine' } : null; }
    const all = ts.every(([, i]) => best.hit(i)), c = all && !ts.some(([, i]) => best.over.has(i)) ? 'okw' : 'need';
    if (p.k === 'opt') return (mend[i0 + ts.length] || {}).noTo ? null : all || p.soft || (!ok && ts.some(([, i]) => best.hit(i))) ? { t: p.core, c: all && !(best.slip && ts.some(([t, i]) => !t.acc.has(best.word(i)))) || p.soft ? 'okw' : 'need' } : null;
    if (p.core.includes('/')) { const w = best.hit(i0) ? best.word(i0) : null, n = got[i0] && got[i0].near != null ? H[got[i0].near].w : null, of = x => spoken(x).map(y => y.w).join(' ');
      return { t: p.core.split('/').find(x => of(x) === w) || (n && p.core.split('/').find(x => nearly([of(x)], n))) || null, c, opts: p.core.split('/') }; }
    return { t: p.core, c };
  });
  // a or an by the word after it, whatever he said; a choice he did not say: his or her by the family word he said
  const MEN = /^(father|dad|brother|grandfather|grandpa|uncle|son|he|friend)$/, WOMEN = /^(mother|mom|sister|grandmother|grandma|aunt|daughter|she)$/;
  const textOf = y => !y ? '' : y.seq ? y.seq.map(x => x.t).join(' ') : y.t || '';
  shown.forEach((x, i) => {
    if (!x || !x.opts) return;
    const low = x.opts.map(o => o.toLowerCase()), nextT = textOf(shown.slice(i + 1).find(y => textOf(y)));
    if (low.includes('a') && low.includes('an')) { const t = x.opts[low.indexOf(anFor(nextT))]; if (x.t && x.t !== t) x.c = 'need'; x.t = t; return; }
    if (low.includes('cup') && best.unit) { if (x.t !== best.unit) x.c = 'need'; x.t = best.unit; return; }
    if (low.includes('is') && low.includes('are') && best.verb) { if (x.t !== best.verb) x.c = 'need'; x.t = best.verb; return; }
    if (x.t) return;
    x.t = x.opts[low.includes('his') && low.includes('her') ? (H.some(h => MEN.test(h.w)) ? low.indexOf('his') : H.some(h => WOMEN.test(h.w)) ? low.indexOf('her') : 0) : 0];
  });
  const fix = renderAnswer(ps, shown, false), whole = !ps.some(p => p.k === 'slot' || p.k === 'star');
  return { ok, said, fix, html: renderAnswer(ps, shown, true), clip: whole ? fix : null };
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
    const inLink = !!(window.claude && window.claude.use), icon = navigator.standalone === true, msg = inLink
      ? (EAR.why === 'dict-not_granted' ? 'رُفض استعمال المايك في هذه الصفحة. اسمحوا به من الأذونات، أو افتحوا البرنامج من هذا الرابط في Safari أو Chrome:'
        : 'المايك لا يعمل في هذا الرابط على هذا الجهاز. افتحوا البرنامج من هذا الرابط في Safari أو Chrome ليعمل المايك:')
      : EAR.blocked ? 'لم يُسمح للصفحة باستعمال المايك. اسمحوا به من إعدادات المتصفح، وفي الآيباد والآيفون فعّلوا «الإملاء» (الإعدادات ← عام ← لوحة المفاتيح)، ثم افتحوا الصفحة من جديد.' + (icon ? ' وإن بقي المايك لا يعمل من أيقونة الشاشة الرئيسية، فافتحوا البرنامج في Safari نفسه.' : '')
      : icon ? 'المايك لا يعمل من أيقونة الشاشة الرئيسية على هذا الجهاز. افتحوا البرنامج في Safari نفسه.' : 'هذا المتصفح لا يحوّل الكلام إلى كتابة. افتحوا البرنامج في Safari أو Chrome.';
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
      const seeIt = () => requestAnimationFrame(() => { if (live(tok)) $('mrow').scrollIntoView({ block: 'nearest', behavior: REDUCED ? 'auto' : 'smooth' }); });   // on a phone the right sentence is below the edge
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
        $('mrow').hidden = false; $('mtry').hidden = true; seeIt();
      } else {
        sfx('pop'); react('oops');
        $('mrow').hidden = false; $('mtry').hidden = false; seeIt();
        if (res.say) VO.say(res.say);
      }
    });
  };
  mic.onclick = go;
  $('mtry').onclick = go;
  $('mnext').onclick = next;
}
