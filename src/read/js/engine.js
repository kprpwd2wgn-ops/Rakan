/* Engine: helpers, saved progress, letter-pattern finder, word chunker, voices, Ask Claude. */
window.RS = window.RS || {};
(function () {
'use strict';

/* ---------------- helpers ---------------- */
const U = RS.u = {};
U.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
U.today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
U.dayNum = s => { const [y, m, d] = s.split('-').map(Number); return Math.round(new Date(y, m - 1, d).getTime() / 864e5); };
U.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
U.pick = a => a[Math.floor(Math.random() * a.length)];
U.clean = w => String(w).toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z']/g, '').replace(/^'+|'+$/g, '');
U.plain = s => String(s).replace(/[{}]/g, '');
U.mark = (s, cls) => U.esc(s).replace(/\{([^}]*)\}/g, (m, x) => '<b class="mk ' + cls + '">' + x + '</b>');
U.fmtTime = sec => { sec = Math.max(0, Math.round(sec)); const m = Math.floor(sec / 60), s = sec % 60; return m + ':' + String(s).padStart(2, '0'); };

/* Split a line of text into word tokens with char offsets (punctuation kept outside the word). */
U.tokens = text => {
  const out = []; const re = /[A-Za-z][A-Za-z'’]*[A-Za-z]|[A-Za-z]/g; let m;
  while ((m = re.exec(text))) out.push({ s: m.index, e: m.index + m[0].length, w: m[0] });
  return out;
};
U.countWords = text => U.tokens(text).length;
/* What a reader line says: phrase breaks ("|") and curly quotation marks out, spaces tidied. src/read/lines.js uses
   the same, so the recorded clip of a line is found by its exact text. */
U.lineText = raw => String(raw).replace(/[“”]/g, '').replace(/\s*\|\s*/g, ' ').replace(/\s+/g, ' ').trim();
/* A text he typed, cut into sentences (a piece that starts with a small letter stays with the one before). */
U.splitText = t => {
  const out = [];
  String(t).replace(/\r/g, '').split(/\n+/).forEach(par => {
    par = par.replace(/\s+/g, ' ').trim(); if (!par) return;
    const re = /[^.!?]+[.!?]+["'”’)\]]*|[^.!?]+$/g; let m, first = true;
    while ((m = re.exec(par))) {
      const s = m[0].trim(); if (!s) continue;
      if (!first && /^[a-z]/.test(s) && out.length) out[out.length - 1] += ' ' + s; else out.push(s);
      first = false;
    }
  });
  return out.slice(0, 60);
};
/* the lines a secret's buttons say, built the same way here and in src/read/lines.js */
RS.tx = {
  pair: (a, c) => a + '. ' + c + '.',
  clap: it => (it.s || it.c).join('. ') + '. ' + it.w + '!',
  join: (a, c) => a + '. ' + c + '. ' + a + c + '!',
  myLine: s => s.replace(/,\s+/g, ', | '),
  teller: idx => idx % 2 ? 'ryan' : 'sara',
  builder: idx => idx % 2 ? 'ryan' : 'sara',
  /* a sentence to build; it.alt is a second right order (Sara and Ryan …, Ryan and Sara …) */
  built: (it, alt) => (alt ? it.alt.map(i => it.p[i]) : it.p).map(p => p[0]).join(' ') + it.e
};

/* ---------------- saved data ---------------- */
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } },
  raw(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
};
const P0 = { v: 1, stars: 0, days: [], sec: {}, st: {}, bld: {}, tips: {}, drills: {}, words: {}, my: { text: '', runs: [] }, texts: [], go: null, gen: [], dict: {}, seen: {}, certs: [], bg: {} };
RS.P = Object.assign({}, P0, LS.get('rs-p', {}));
for (const k of Object.keys(P0)) if (RS.P[k] == null) RS.P[k] = P0[k];
delete RS.P.plan;
/* a fresh start, for «Start again from zero» */
RS.fresh = () => JSON.parse(JSON.stringify(P0));
const S0 = { engine: 'auto', cv: { sara: 'airy', ryan: 'rounded' }, wv: { sara: '', ryan: '' }, rate: 0.9, size: 2, ar: false, colors: true, chunks: false, phr: false, setup: false };
RS.S = Object.assign({}, S0, LS.get('rs-s', {}));
// the boy was called Brian until 18 Dec 2026, when she chose Azure's Ryan voice: carry his saved voice picks over
for (const k of ['cv', 'wv']) { const o = RS.S[k] = Object.assign({}, S0[k], RS.S[k] || {}); if (o['bri' + 'an'] != null) { if (!o.ryan || o.ryan === S0[k].ryan) o.ryan = o['bri' + 'an']; delete o['bri' + 'an']; } }
/* The page may be open in two tabs. One that comes back to the screen first looks whether the other has saved since: then it
   starts again from what is saved, and never writes its older copy over it (his stars may just have arrived there).
   Nothing saved at all means that the browser threw it away: then this copy is the only one, and it stays. */
let mine = LS.raw('rs-p'), old = false;
RS.save = () => { if (old) return; LS.set('rs-p', RS.P); mine = LS.raw('rs-p'); };
RS.saveS = () => { if (!old) LS.set('rs-s', RS.S); };
const back = () => { const now = LS.raw('rs-p'); if (old || document.visibilityState === 'hidden' || now === mine || now === null) return; old = true; location.reload(); };
document.addEventListener('visibilitychange', back); window.addEventListener('pageshow', back);
RS.markDay = () => { const t = U.today(); if (RS.P.days[RS.P.days.length - 1] !== t) { RS.P.days.push(t); if (RS.P.days.length > 400) RS.P.days.shift(); } };
RS.streak = () => {
  const d = RS.P.days; if (!d.length) return 0;
  const today = U.dayNum(U.today()); let n = 0, want = today;
  for (let i = d.length - 1; i >= 0; i--) { const x = U.dayNum(d[i]); if (x === want) { n++; want--; } else if (x === today - 1 && n === 0) { n = 1; want = x - 1; } else if (x < want) break; }
  return n;
};

/* ---------------- letter patterns ---------------- */
const PH = RS.ph = {}, LX = RS.lex;
const HEART = PH.HEART = LX.heart, EASY = PH.EASY = LX.easy;
const CONTR = PH.CONTR = {};
/* short forms, also used by the microphone (mic.js) */
('i\'m=I am|you\'re=you are|we\'re=we are|they\'re=they are|he\'s=he is|she\'s=she is|it\'s=it is|that\'s=that is|what\'s=what is|there\'s=there is|here\'s=here is|who\'s=who is|' +
 'where\'s=where is|when\'s=when is|why\'s=why is|how\'s=how is|let\'s=let us|i\'ll=I will|you\'ll=you will|he\'ll=he will|she\'ll=she will|it\'ll=it will|we\'ll=we will|they\'ll=they will|' +
 'that\'ll=that will|there\'ll=there will|i\'ve=I have|you\'ve=you have|we\'ve=we have|they\'ve=they have|i\'d=I would|you\'d=you would|he\'d=he would|she\'d=she would|it\'d=it would|' +
 'we\'d=we would|they\'d=they would|don\'t=do not|doesn\'t=does not|didn\'t=did not|can\'t=can not|won\'t=will not|isn\'t=is not|aren\'t=are not|wasn\'t=was not|weren\'t=were not|' +
 'haven\'t=have not|hasn\'t=has not|hadn\'t=had not|couldn\'t=could not|wouldn\'t=would not|shouldn\'t=should not|mustn\'t=must not|needn\'t=need not|o\'clock=of the clock')
  .split('|').forEach(p => { const [a, b] = p.split('='); CONTR[a] = b; });
const V = c => !!c && 'aeiou'.includes(c);

/* The words a longer form may come from, best guess first: helped → help, making → make, hoping → hope, happiest →
   happy, wolves → wolf. Used for the letter rules (snowed goes with snow) and for the Arabic of a word (arOf). */
RS.bases = PH.bases = function (w) {
  const out = [], add = x => { if (x.length > 1 && x !== w && !out.includes(x)) out.push(x); };
  const stem = s => {                                             // what stood before -ed, -ing, -er, -est
    if (!/[aeiouy]/.test(s)) return;
    if (/([bdfgklmnprtvz])\1$/.test(s)) { add(s.slice(0, -1)); add(s); return; }
    if (/^[^aeiou]*[aeiou][bcdfgklmnprstvz]$/.test(s)) { add(s + 'e'); add(s); return; }
    add(s); add(s + 'e');
  };
  let m;
  w = w.replace(/'s$|'$/, '');
  if (/ves$/.test(w) && w.length > 4) { add(w.slice(0, -1)); add(w.slice(0, -3) + 'f'); add(w.slice(0, -3) + 'fe'); }
  else if (/ies$/.test(w)) { if (w.length > 4) add(w.slice(0, -3) + 'y'); add(w.slice(0, -1)); }
  else if (/(ss|x|zz|ch|sh)es$/.test(w) || (/oes$/.test(w) && w.length > 5)) { add(w.slice(0, -2)); add(w.slice(0, -1)); }
  else if (/[^s]s$/.test(w) && w.length > 3 && !/(us|is)$/.test(w)) add(w.slice(0, -1));
  if (/ied$/.test(w)) { if (w.length > 4) add(w.slice(0, -3) + 'y'); add(w.slice(0, -1)); }
  else if (/[^e]ed$/.test(w) && w.length > 3) stem(w.slice(0, -2));
  else if ((m = /ings?$/.exec(w)) && w.length > 4) { stem(w.slice(0, m.index)); if (/ying$/.test(w)) add(w.slice(0, -4) + 'ie'); }
  else if ((m = /i(er|ers|est)$/.exec(w))) add(w.slice(0, m.index) + 'y');
  else if ((m = /[^e](er|ers|est)$/.exec(w)) && w.length > 4) stem(w.slice(0, m.index + 1));
  if (/ily$/.test(w)) add(w.slice(0, -3) + 'y');
  else if (/ly$/.test(w) && w.length > 4) { add(w.slice(0, -2)); add(w.slice(0, -1)); add(w.slice(0, -1) + 'e'); }
  if ((m = /(ness|ful|less|ment|ship|hood)$/.exec(w)) && w.length > m[0].length + 2) { const b = w.slice(0, m.index); add(b); if (/i$/.test(b)) add(b.slice(0, -1) + 'y'); }
  return out;
};
/* a word, then the words it may come from, then theirs: [[flowers], [flower], [flow …]] */
const family = w => { const a = PH.bases(w); return [[w], a, a.flatMap(b => PH.bases(b))]; };
const inList = (set, w) => !!set && family(w).some(g => g.some(x => set.has(x)));
/* which of several lists a word is in: the nearest form counts first (shower is not show + er) */
const whichList = (w, o) => { for (const g of family(w)) for (const x of g) for (const k in o) if (o[k].has(x)) return k; return ''; };

const ED_NO = new Set('shed sled bled fled sped bred shred hundred sacred naked wicked crooked ragged rugged jagged kindred misled infrared biped sunbed flowerbed seabed riverbed airbed'.split(' '));
PH.edInfo = w => {
  if (!/ed$/.test(w) || w.length < 4 || /eed$/.test(w) || ED_NO.has(w)) return null;
  const stem = w.slice(0, -2);
  if (!/[aeiouy]/.test(stem)) return null;
  const last = stem.slice(-1);
  if (last === 't' || last === 'd') return 'id';
  if (/gh$/.test(stem)) return /(laugh|cough)$/.test(stem) ? 't' : 'd';
  if (/(sh|ch|ck|ph)$/.test(stem) || /[pkfxc]$/.test(stem)) return 't';
  if (last === 's') return (/ss$/.test(stem) || /[^aeiou]s$/.test(stem) || LX.sed_t.has(stem) || LX.sed_t.has(stem + 'e')) ? 't' : 'd';
  return 'd';
};
/* words with a magic e whose -ing, -er, -est forms are common: make → making, late → later */
const MAGIC_BASE = ('make take cake bake lake wake game name same came gate late plate skate grape shape tape wave gave save made fade side ride hide wide time line fine mine ' +
  'nine shine bike like mile smile white write kite bite home hole note rope hope nose rose bone stone phone close those joke woke smoke cute tube huge rule these race face place ' +
  'space nice rice dice slice page cage stage fire five drive alive size prize tune mule flute plane lane wipe pipe ripe slide pride bride inside outside escape behave ' +
  'shake brave safe trade paste blame flame frame shade grade glide guide hike dive arrive bake rake snake chase vote quote poke broke spoke wise rise tire hire wire tile file while ' +
  'strike life wife bride tribe type style use dance-no invite excite decide surprise exercise celebrate decorate shave slope globe stove froze whale scale tale pale lace trace grace ' +
  'spice twice price ice mice age rage wage amaze gaze maze blaze prune june dune pure cure code rode wade').split(' ').filter(x => !/-/.test(x));
const MB = new Set(MAGIC_BASE);

PH.analyze = function (raw) {
  const full = String(raw).toLowerCase().replace(/[’‘]/g, "'");
  const res = { w: full, spans: [], notes: [], heart: false };
  if (!/^[a-z']+$/.test(full)) return res;
  if (CONTR[full]) { res.short = CONTR[full]; res.notes.push({ cat: 'two', t: full === "o'clock" ? 'o\'clock is short for: of the clock.' : 'Short form: ' + full + ' = ' + CONTR[full] + '.', sec: null }); return res; }
  const w = full.replace(/'s$|'$/, ''), n = w.length;
  if (/^[A-Z]/.test(raw) && LX.names.has(w)) { res.name = true; res.notes.push({ cat: 'big', t: 'A name. Names can have their own sounds.', sec: null }); return res; }
  if (HEART.has(w)) {
    res.heart = true;
    if (!EASY.has(w)) res.spans.push({ s: 0, e: n, cat: 'heart', t: '' });
    res.notes.push({ cat: 'heart', t: 'Heart word: it does not follow the secrets. Learn it by heart.', sec: 'h1' });
    return res;
  }
  const used = new Array(n).fill(false), seen = new Set();
  const note = (cat, t, sec, s) => { if (t && !seen.has(t)) { seen.add(t); res.notes.push({ cat, t, sec: sec || null, s: s || 0 }); } };
  const free = (s, e) => { for (let i = s; i < e; i++) if (used[i]) return false; return s >= 0 && e <= n; };
  const add = (s, e, cat, t, sec, silent) => { if (!free(s, e)) return false; for (let i = s; i < e; i++) used[i] = true; res.spans.push({ s, e, cat, silent: !!silent, t }); note(cat, t, sec, s); return true; };
  /* every place of a letter team; t may be a text, a function of the place, or '' to leave it alone */
  const all = (re, cat, t, sec) => { re.lastIndex = 0; let m; while ((m = re.exec(w))) { const x = typeof t === 'function' ? t(m.index, m) : t; if (x) add(m.index, m.index + m[0].length, cat, x, sec); if (!m[0].length) re.lastIndex++; } };
  const is = k => inList(LX[k], w);
  const comp = COMP[w] || PH.bases(w).map(b => COMP[b]).find(Boolean), seam = comp ? comp[0].length : -1;
  const apart = (k, i, len) => (seam > i && seam < i + len) || inList(LX.split[k], w);

  /* a heart word with an ending: loved, friends, watching */
  const hb = LX.not_heart.has(w) ? '' : PH.bases(w).find(b => HEART.has(b) && !LX.not_heart.has(PH.bases(w)[0]));
  const ed = PH.edInfo(w);
  if (hb) {
    res.heart = true;
    let k = 0; while (k < hb.length && k < n && hb[k] === w[k]) k++;
    if (!EASY.has(hb)) add(0, k, 'heart', 'Heart word: ' + hb + '. Learn it by heart.', 'h1'); else note('heart', 'Heart word: ' + hb + '. Learn it by heart.', 'h1', 0);
    if (ed) { for (let i = n - 2; i < n; i++) used[i] = false; add(n - 2, n, 'end', '-ed here sounds like ' + ed + '.', 'ed'); }
    return res;
  }

  let m;
  /* ---- endings ---- */
  if ((m = /tion(?=(s|ed|ing|al|ally|ary|aries|er|ers|ist|less)?$)/.exec(w)) && m.index > 0) add(m.index, m.index + 4, 'end', w[m.index - 1] === 's' ? 'tion says chun after s: question.' : /^equa/.test(w) ? 'tion says zhun here: equation.' : 'tion says shun: station.', 'tion');
  if ((m = /sion(?=(s|ed|ing|al|ally|ary|er|ers)?$)/.exec(w)) && m.index > 1) add(m.index, m.index + 4, 'end', /[aeiour]/.test(w[m.index - 1]) ? 'sion says zhun here: television.' : 'sion says shun here: mission.', 'tion');
  if ((m = /cians?$/.exec(w))) add(m.index, m.index + 4, 'end', 'cian says shun: electrician.', 'tion');
  if ((m = /ture(?=(s|d|r|rs)?$)/.exec(w)) && m.index > 1 && !is('ture_no')) add(m.index, m.index + 4, 'end', 'ture says cher: picture.', 'tion');
  if (is('sure_zh') && (m = /sur/.exec(w))) add(m.index, Math.min(n, m.index + 4), 'end', 'sure says zher here: treasure.', 'tion');
  if ((m = /[ct]ious(?=(ly|ness)?$)/.exec(w))) add(m.index, m.index + 5, 'end', m[0] + ' says shus: delicious.', 'tion');
  if ((m = /[ct]ial(?=(s|ly|ist|ists|ity|ize)?$)/.exec(w)) && m.index > 1) add(m.index, m.index + 4, 'end', m[0] + ' says shul: special.', 'tion');
  if ((m = /ous(?=(ly|ness)?$)/.exec(w)) && m.index > 1) add(m.index, m.index + 3, 'end', 'ous at the end says us: famous.', 'suffix');
  if ((m = /stle(?=(s|d|r|rs)?$)/.exec(w))) { add(m.index + 1, m.index + 2, 'silent', 'The t is quiet here: castle, whistle.', 'silent', true); add(m.index + 2, m.index + 4, 'end', 'A consonant + le at the end says ul: table.', 'le'); }
  else if ((m = /ckle(?=(s|d)?$)/.exec(w))) { add(m.index, m.index + 2, 'two', 'ck says k.', 'ck'); add(m.index + 2, m.index + 4, 'end', 'A consonant + le at the end says ul: table.', 'le'); }
  else if ((m = /[bcdfgkptz]le(?=(s|d)?$)/.exec(w)) && m.index > 0) add(m.index, m.index + 3, 'end', 'A consonant + le at the end says ul: table.', 'le');
  if (ed) {
    if (/[^aeiou]ied$/.test(w) && n > 4) note('end', 'y turned into i: ' + w.slice(0, -3) + 'y, ' + w + '.', 'y', n - 3);
    add(n - 2, n, 'end', '-ed here sounds like ' + ed + '.', 'ed');
  }
  if (is('our_er') && (m = /our/.exec(w))) add(m.index, m.index + 3, 'bossy', 'our says er here: colour.', 'er');

  /* ---- quiet letters ---- */
  if (/^(un)?kn/.test(w)) add(w.indexOf('kn'), w.indexOf('kn') + 1, 'silent', 'In kn, the k is quiet: knee.', 'silent', true);
  if ((m = /^(re|un|hand|type|over|under|copy|ship|play|song|sky|screen)?wr/.exec(w))) add(m[0].length - 2, m[0].length - 1, 'silent', 'In wr, the w is quiet: write.', 'silent', true);
  if (/^gn/.test(w)) add(0, 1, 'silent', 'In gn, the g is quiet: sign.', 'silent', true);
  if ((m = /mb(?=(s|ed|ing)?$)/.exec(w)) || (is('mb') && (m = /mb/.exec(w)))) add(m.index + 1, m.index + 2, 'silent', 'After m, the b is quiet: lamb.', 'silent', true);
  if ((m = /[aeiou]gn(?=(s|ed|er|ers|ing|ment|ments|post|posts)?$)/.exec(w))) {
    const ig = m[0][0] === 'i' && !V(w[m.index - 1]);
    if (ig) add(m.index, m.index + 1, 'team', 'In sign and design, the i says its name.', 'silent');
    add(m.index + 1, m.index + 2, 'silent', 'In gn, the g is quiet: sign.', 'silent', true);
  }
  if (is('mn') && (m = /mn/.exec(w))) add(m.index + 1, m.index + 2, 'silent', 'In mn at the end, the n is quiet: autumn.', 'silent', true);
  if (is('t_quiet') && (m = /(s|f)t(?=(le|en|ma))|t(?=g)|et(?=s?$)/.exec(w))) { const i = m.index + m[0].length - 1; add(i, i + 1, 'silent', 'The t is quiet in ' + w + '.', 'silent', true); }
  if (is('p_quiet') && (m = /p(?=[stbn])/.exec(w))) add(m.index, m.index + 1, 'silent', 'The p is quiet in ' + w + '.', 'silent', true);
  if (is('d_quiet') && (m = /nd/.exec(w))) add(m.index + 1, m.index + 2, 'silent', 'The d is quiet in ' + w + '.', 'silent', true);
  if (is('h_quiet') && (m = /[gr]h|xh|eh/.exec(w))) add(m.index + 1, m.index + 2, 'silent', 'The h is quiet in ' + w + '.', 'silent', true);
  if (is('l_quiet_o') && (m = /ol[km]/.exec(w))) { add(m.index, m.index + 1, 'team', 'o says its name here, and the l is quiet: folk.', 'wild'); add(m.index + 1, m.index + 2, 'silent', '', 'silent', true); }
  if (is('al_quiet') && (m = /al/.exec(w))) add(m.index + 1, m.index + 2, 'silent', 'The l is quiet in ' + w + '.', 'silent', true);
  if ((m = /alk(?=(s|ed|er|ers|ing|ative|board|y)?$)/.exec(w))) { add(m.index, m.index + 1, 'team', 'In alk, a says aw and the l is quiet: talk.', 'aw'); add(m.index + 1, m.index + 2, 'silent', '', 'aw', true); }
  if ((m = /(ha|ca)l(f|v)(?=(s|way|time|es|ed)?$)/.exec(w))) add(m.index + 2, m.index + 3, 'silent', 'The l is quiet: half, calf.', 'silent', true);
  if (is('gu') && (m = /gu(?=[aeiy])/.exec(w))) add(m.index + 1, m.index + 2, 'silent', 'In gu, the u is quiet here: guess, guitar.', 'silent', true);
  if (is('ui_i') && (m = /ui/.exec(w))) add(m.index, m.index + 1, 'silent', 'In ui here, the u is quiet: build.', 'silent', true);
  if ((m = /gue(?=s?$)/.exec(w)) && m.index > 1 && !/(ar)gue/.test(w)) { add(m.index + 1, m.index + 3, 'silent', 'gue at the end says g: league.', 'silent', true); }
  if ((m = /que(?=(s|d)?$)/.exec(w)) && m.index > 1) add(m.index, m.index + 3, 'two', 'que at the end says k: mosque.', 'qu');
  if (!is('sc_sh') && !is('c_no')) all(/sc(?=[eiy])/g, 'soft', 'sc says s before e, i or y: science.', 'softc');

  /* ---- letter teams: consonants ---- */
  all(/eigh/g, 'team', is('eigh_i') ? 'eigh says the name of I here: height.' : 'eigh says the name of A: eight.', null);
  all(/augh/g, 'team', 'augh says aw: caught, daughter.', 'aw');
  all(/ough/g, 'heart', () => 'ough is tricky. ' + (/ought/.test(w) && !/drought/.test(w) ? 'Here it says aw: thought.' : /through/.test(w) ? 'Here it says oo: through.' : /(though|dough|thorough|borough|furlough)/.test(w) ? 'Here it says the name of O: though.' :
    /(tough|(^|[^t])rough|enough|slough)/.test(w) && !/drough/.test(w) ? 'Here it says uf: tough.' : /(cough|trough)/.test(w) ? 'Here it says off: cough.' : /(plough|bough|drough)/.test(w) ? 'Here it says ow: plough.' : 'It has many sounds.'), 'h5');
  all(/igh/g, 'team', 'igh says the name of I. The g and h are quiet.', 'igh');
  all(/tch/g, 'two', 'tch says ch (right after a short vowel).', 'ch');
  all(/dge/g, 'soft', 'dge says j: bridge.', 'softg');
  all(/dg(?=(ing|y|et)s?$)/g, 'soft', 'dg says j here: judging, budget.', 'softg');
  all(/ch/g, 'two', () => is('ch_k') ? 'ch says k in this word: school.' : is('ch_sh') ? 'ch says sh in this word: chef.' : 'ch says ch, like in chip.', 'ch');
  all(/sh/g, 'two', i => apart('sh', i, 2) ? '' : 'sh says sh, like in ship.', 'sh');
  all(/th/g, 'two', i => apart('th', i, 2) ? '' : 'th: put your tongue between your teeth (think, this).', 'th');
  all(/ph/g, 'two', i => apart('ph', i, 2) ? '' : 'ph says f: phone.', 'ph');
  all(/wh/g, 'two', /^who(?!a|op)/.test(w) ? 'In who and whole, wh says h.' : 'wh says w: what.', 'wh');
  all(/ck/g, 'two', 'ck says k.', 'ck');
  all(/ng/g, 'two', i => apart('ng', i, 2) || ('eiy'.includes(w[i + 2] || '-') && !is('ng_ok')) ? '' : 'ng makes a humming sound in your nose.', 'ng');
  all(/nk/g, 'two', i => apart('nk', i, 2) ? '' : 'nk sounds like in pink.', 'ng');
  all(/qu/g, 'two', () => /(mosquito|conquer|croquet|bouquet|lacquer|etiquette)/.test(w) ? 'qu says k here: mosquito.' : 'qu says kw: queen.', 'qu');
  all(/ti(?=(ent|ence|ents)$)/g, 'soft', 'ti says sh here: patient.', 'tion');
  if (!is('ci_sh_no')) all(/ci(?=[aeou])/g, 'soft', 'ci says sh before a vowel: special.', 'softc');
  if (/x/.test(w)) { const i = w.indexOf('x'); note('two', i === 0 ? 'x at the start says z: xylophone.' : is('x_gz') ? 'x says gz here: exam.' : /anxi/.test(w) ? '' : 'x says ks: box.', 'qu', i); }

  /* ---- wild old words ---- */
  if (is('wild_i') && !/wilder/.test(w) && (m = /i(?=nd|ld)/.exec(w))) add(m.index, m.index + 1, 'team', 'Before nd or ld, i can say its name: kind, child.', 'wild');
  if (!is('old_no') && (m = /(^|[^aeiou])old/.exec(w))) { const i = m.index + m[1].length; add(i, i + 1, 'team', 'Before ld, o says its name: old, cold.', 'wild'); }
  if (is('oll_o') && (m = /ol/.exec(w))) add(m.index, m.index + 1, 'team', 'Before ll or lt, o can say its name: roll, bolt.', 'wild');
  if (is('most') && (m = /ost/.exec(w))) add(m.index, m.index + 1, 'team', 'In most and post, o says its name.', 'wild');

  /* ---- bossy r teams ---- */
  all(/air/g, 'bossy', 'air says air: chair.', 'air');
  if (!is('ea_no')) {
    const k = whichList(w, { ear_er: LX.ear_er, ear_air: LX.ear_air, ear_ar: LX.ear_ar });
    all(/ear/g, 'bossy', w === 'tear' || w === 'tears' ? 'tear has two sounds: a tear from your eye (ear), and to tear paper (air).' : k === 'ear_er' ? 'ear says er here: learn, early.' : k === 'ear_air' ? 'ear says air here: bear, wear.' : k === 'ear_ar' ? 'ear says ar here: heart.' : 'ear says ear: hear, near.', 'air');
  }
  all(/eer/g, 'bossy', 'eer says ear: deer, cheer.', 'air');
  all(/oor/g, 'bossy', 'oor says or: door, floor.', 'or');
  all(/oar/g, 'bossy', 'oar says or: board.', 'or');
  all(/are(?=(s|d|less|ful|fully|lessly)?$)/g, 'bossy', 'are at the end says air: care, share.', 'air');
  all(/ore(?=(s|d)?$)/g, 'bossy', 'ore says or: more, store.', 'or');
  if (is('ou_or')) all(/our/g, 'bossy', 'our says or here: four, course.', 'or');
  if (is('ou_er')) all(/our/g, 'bossy', 'our says er here: journey.', 'er');
  if (is('ie_ear')) all(/ier/g, 'bossy', 'ier says ear here: fierce.', 'air');
  if (/^prayers?$/.test(w)) add(2, 6, 'bossy', 'ayer says air here: prayer.', 'air');

  /* ---- vowel teams ---- */
  all(/eau/g, 'team', 'eau says the name of O: plateau.', 'oa');
  all(/iew/g, 'team', 'iew says yoo: view.', 'ew');
  if (is('ai_in')) all(/ai(?=[nt])/g, 'team', w.includes('air') ? '' : 'ai says i here: mountain, captain.', 'ai');
  if (!is('ai_no')) all(/ai/g, 'team', 'ai says the name of A.', 'ai');
  all(/ay/g, 'team', 'ay says the name of A.', 'ai');
  if (!/^ree(lect|nt|st|mer|xam)/.test(w)) all(/ee/g, 'team', 'ee says the name of E.', 'ee');
  if (!is('ea_no') && !/^rea(ct|ppe|rra|ssu|sse|lig|dj|ffi|cti|ppl|wake)/.test(w)) all(/ea/g, 'team', i => apart('ea', i, 2) ? '' : w === 'read' ? 'ea says the name of E (I read now). For yesterday, it is a short e.' :
    LX.ea_a.test(w) ? 'ea says the name of A here: great, steak.' : LX.ea_short.test(w) ? 'ea says a short e here: bread, head.' : 'ea says the name of E: eat, sea.', 'ee');
  if (!is('oa_no')) all(/oa/g, 'team', /broad/.test(w) ? 'oa says aw here: broad.' : 'oa says the name of O.', 'oa');
  all(/oe(?=s?$)/g, 'team', 'oe says the name of O: toe, goes.', 'oa');
  if (!is('oi_no')) all(/oi/g, 'team', 'oi says oy: coin.', 'oi');
  if (w !== 'coyote') all(/oy/g, 'team', 'oy says oy: boy.', 'oi');
  if (!LX.oo_no.test(w)) all(/oo/g, 'team', i => LX.oo_u.test(w) ? 'oo says u here: blood, flood.' : (m = LX.oo_short.exec(w)) && m.index <= i && i < m.index + m[0].length ? 'oo makes a short sound here: book.' : 'oo makes a long sound here: moon.', 'oo');
  { const k = whichList(w, { oo: LX.ou_oo, u: LX.ou_u, o: LX.ou_o });
    all(/ou/g, 'team', k === 'oo' ? 'ou says oo here: soup, group.' : k === 'u' ? 'ou says u here: young, touch.' : k === 'o' ? 'ou says the name of O here: shoulder.' : 'ou says ow: house, out.', 'ou'); }
  { const k = whichList(w, { o: LX.ow_o, w: LX.ow_w });
    all(/ow/g, 'team', w === 'bow' ? 'bow has two sounds: a red bow (the name of O), and take a bow (ow).' : k === 'o' ? 'ow says the name of O here: snow.' : k === 'w' ? 'ow says ow here: cow.' : 'ow says ow (cow) or the name of O (snow). Try both!', k === 'o' ? 'oa' : 'ou'); }
  if (!is('au_no')) all(/au/g, 'team', 'au says aw: August.', 'aw');
  if (!/^aw(a|o)|awa(y|it|re)|hawaii/.test(w)) all(/aw/g, 'team', 'aw says aw: saw, draw.', 'aw');
  if (is('ew_o')) all(/ew/g, 'team', 'ew says the name of O here: sew.', 'oa');
  if (!inList(LX.split.ew, w)) all(/ew(?=$|s|ed$|ing$|e[rln]|est|ly|[ntdf])/g, 'team', 'ew says oo: new.', 'ew');
  all(/ue(?=(s|d|less|ful|ly|bird|print|sday|berry|berries|bell|y)?$)/g, 'team', i => w[i - 1] === 'q' || (w[i - 1] === 'g' && !/argue/.test(w)) ? '' : 'ue says oo: blue.', 'ew');
  if (is('ui_oo')) all(/ui/g, 'team', 'ui says oo: fruit, juice.', 'ew');
  if (is('ie_e')) all(/ie/g, 'team', 'ie says the name of E here: field, piece.', 'ee');
  if ((m = /ie(?=(s|d)?$)/.exec(w))) {
    const multi = /[aeiouy]/.test(w.slice(0, m.index)), y = /ies$/.test(w) && LX.y_end_i.has(w.slice(0, -3) + 'y');
    add(m.index, m.index + 2, 'team', !multi || y || is('ie_i') ? 'ie at the end says the name of I: pie, flies.' : 'ie at the end of a longer word says the name of E: cookie, babies.', multi ? 'y' : 'igh');
    if (/[^aeiou]ies$/.test(w) && n > 4 && !/(movie|cookie|zombie|selfie|hoodie|birdie|genie|calorie|rookie|brownie|smoothie|auntie|pixie|magpie|necktie|untie|eerie|prairie)s$/.test(w)) note('end', 'y turned into i: ' + w.slice(0, -3) + 'y, ' + w + '.', 'y', n - 3);
  }
  if (is('ei_e')) all(/ei/g, 'team', 'ei says the name of E here: ceiling.', 'ee');
  if (is('ei_a')) all(/ei/g, 'team', 'ei says the name of A here: vein.', 'ai');
  if ((m = /[^aeiou]ey(?=(s|ed|ing|board|hole|ball)?$)/.exec(w)) && !/^(beyond|eye)/.test(w)) add(m.index + 1, m.index + 3, 'team', is('ey_a') ? 'ey says the name of A here: hey, grey.' : 'ey at the end says the name of E: key, money.', 'y');
  if (!is('all_no') && (m = /(^|[bcfhmtw]|sm|st)all(?=(s|ed|er|ers|est|ing|way|ways|paper|en|room)?$)/.exec(w))) { const i = m.index + m[1].length; add(i, i + 2, 'team', 'al says aw: ball, tall.', 'aw'); }
  if (is('al_aw') && (m = /al/.exec(w))) add(m.index, m.index + 2, 'team', 'al says aw here: also, salt.', 'aw');
  if (is('wa') && (m = /(w|qu|wh)a/.exec(w))) { const i = m.index + m[1].length; add(i, i + 1, 'team', 'After w or qu, a often says o: swan, squash.', 'h1'); }
  if (is('o_u')) { const i = /come|came/.test(w) ? w.search(/ome/) : /^col/.test(w) ? 1 : w.search(/o(m|n|v|z|th)/); if (i >= 0) add(i, i + 1, 'heart', 'o says u here: monkey, come.', 'h3'); }

  /* ---- bossy r ---- */
  const re = /[aeiou]r/g;
  while ((m = re.exec(w))) {
    const i = m.index, v = w[i], nx = w[i + 2] || '', aft = w[i - 1] === 'w' || (w[i - 1] === 'u' && w[i - 2] === 'q');
    if (used[i] || used[i + 1] || nx === 'r') continue;
    const last = /ors?$/.test(w) && i >= n - 3 && v === 'o' && /[aeiouy]/.test(w.slice(0, i));
    if (V(nx) || nx === 'y') { if (v !== 'o' || !(is('or_v') || is('or_er') || is('ore')) || (nx === 'e' && i + 3 === n)) continue; }
    let t, sec;
    if (v === 'a') {
      if (is('ar_er') || (/[^e]wards?$/.test(w) && !/^(a|re)?wards?$/.test(w) && i >= n - 5)) { t = 'ar says er here: sugar, dollar.'; sec = 'er'; }
      else if (aft) { t = 'After w or qu, ar says or: warm, quarter.'; sec = 'ar'; }
      else if (/scarce/.test(w)) continue;
      else { t = 'Bossy r: ar says ar, as in car.'; sec = 'ar'; }
    } else if (v === 'o') {
      if (is('w_or')) { t = 'Bossy r: or says or, as in fork.'; sec = 'or'; }
      else if (aft) { t = 'After w, or says er: word, work.'; sec = 'or'; }
      else if (is('or_er') || (last && !is('or_end_or'))) { t = last ? 'or at the end of a longer word says er: doctor.' : 'or says er here: forget, history.'; sec = 'er'; }
      else { t = 'Bossy r: or says or, as in fork.'; sec = 'or'; }
    } else { t = 'Bossy r: er, ir and ur all say er.'; sec = 'er'; }
    add(i, i + 2, 'bossy', t, sec);
  }

  /* ---- magic e ---- */
  magic(w, ed, used, add, note);

  /* ---- soft c and g ---- */
  if (!is('c_no')) for (let i = 0; i < n; i++) {
    if (w[i] !== 'c' || used[i] || !'eiy'.includes(w[i + 1] || '-') || w[i - 1] === 'c' || w[i - 1] === 's') continue;
    add(i, i + 1, 'soft', 'c says s before e, i or y: city.', 'softc');
  }
  for (let i = 0; i < n; i++) {
    if (w[i] !== 'g' || used[i] || w[i - 1] === 'g' || !'eiy'.includes(w[i + 1] || '-')) continue;
    const endGe = /^ge(s|d|less|ful)?$/.test(w.slice(i)) || (/^gy$/.test(w.slice(i)) && n > 3) || (/^ging$/.test(w.slice(i)) && /(a|n|r|l)g(ing)$/.test(w) && !is('ng_ok') && PH.bases(w).some(b => /(ang|eng|ung|ing|erg|arg|urg|org|ulg|ag|og)e$/.test(b)));
    if (is('ge_zh') && /^ge/.test(w.slice(i))) add(i, i + 1, 'soft', 'g says zh here: garage.', 'softg');
    else if ((endGe && !is('ng_ok')) || is('soft_g')) add(i, i + 1, 'soft', 'g says j here (before e, i or y): page.', 'softg');
  }

  /* ---- y ---- */
  if (/[^aeiou]y$/.test(w) && !used[n - 1]) {
    const many = /[aeiou]/.test(w.slice(0, -1)) && !LX.y_end_i.has(w);
    add(n - 1, n, 'team', many ? 'y at the end of a longer word says the name of E: happy.' : 'y says the name of I here: my, fly.', 'y');
  }
  { const k = whichList(w, { i: LX.y_i, I: LX.y_eye }); if (k && (m = /y(?=[a-z])/.exec(w.replace(/^y/, '-')))) add(m.index, m.index + 1, 'team', k === 'i' ? 'y in the middle can say a short i: gym.' : 'y says the name of I here: cycle.', 'y'); }

  res.spans.sort((a, b) => a.s - b.s);
  res.notes.sort((a, b) => a.s - b.s);
  return res;
};
/* Magic e: the word itself (cake), the word with -s, -d or -ed (cakes, hoped, invited), and -ing, -er, -est of a word
   he surely knows (making, later) */
function magicOk(b) {
  const m = /([aeiouy])(?:[bcdfgklmnprstvz]|st|th)e$/.exec(b);
  if (!m || LX.magic_no.has(b) || V(b[m.index - 1]) && !/qu.$/.test(b.slice(0, m.index + 1)) || (/re$/.test(b) && 'aeo'.includes(m[1])) || (/(st|th)e$/.test(b) && !/([tpwhb]aste|[bl]athe|[rt]ithe|cythe)$/.test(b))) return -1;
  const single = !/[aeiouy]/.test(b.slice(0, m.index).replace(/^y|qu$/, ''));
  if (single || LX.magic_yes.has(b) || LX.magic_end.test(b) || MAGIC_BASE.some(x => x.length > 3 && b.length > x.length + 1 && b.endsWith(x) && COMP[b])) return m.index;
  return -1;
}
function magic(w, ed, used, add, note) {
  const n = w.length, nm = c => ({ a: 'A', e: 'E', i: 'I', o: 'O', u: 'U', y: 'I' }[c]);
  let i = magicOk(w);
  if (i >= 0) {
    if (used[i]) return;
    add(i, i + 1, 'magic', 'Magic e: the e at the end is quiet and makes ' + nm(w[i]) + ' say its name.', 'magic');
    if (!used[n - 1]) add(n - 1, n, 'magic', '', 'magic', true);
    return;
  }
  let b = '';
  if (/[^aeiou]es$/.test(w) && !/(ss|sh|ch|x|zz)es$/.test(w)) b = w.slice(0, -1);
  else if (ed && /[^aeiou]ed$/.test(w)) b = w.slice(0, -1);
  else if (/(ing|er|est|ers|ings)$/.test(w)) b = PH.bases(w).find(x => MB.has(x) && /e$/.test(x)) || '';
  if (!b || (i = magicOk(b)) < 0 || used[i]) return;
  // opened, visited, focused, buses come from open, visit, focus, bus: no magic e there
  if (/(ene|ete|ite|ope|ote|use|ase|ale|age)$/.test(b) && !MB.has(b) && !LX.magic_yes.has(b)) return;
  add(i, i + 1, 'magic', 'Magic e is in the base word ' + b + ': it makes ' + nm(w[i]) + ' say its name.', 'magic');
}

/* ---------------- word chunks: one vowel sound in each ---------------- */
const VT = ['eau', 'igh', 'ai', 'ay', 'ea', 'ee', 'ei', 'ey', 'ie', 'oa', 'oe', 'oi', 'oo', 'ou', 'ow', 'oy', 'ue', 'ui', 'au', 'aw', 'ew'];
const CD = ['tch', 'dge', 'ch', 'sh', 'th', 'ph', 'wh', 'ck', 'ng', 'gh', 'qu'];
const ONSET = new Set('bl br cl cr dr fl fr gl gr pl pr sc sk sl sm sn sp st sw tr tw wr kn squ scr spl spr str thr shr sch chr'.split(' '));
const COMP = {};
('foot|ball sun|flower rain|bow birth|day class|room home|work play|ground butter|fly snow|man tooth|brush cup|cake sun|shine in|side out|side every|one every|thing ' +
 'some|thing some|one some|times may|be to|day to|night my|self your|self grand|father grand|mother grand|ma grand|pa air|port bath|room bed|room book|shelf pop|corn ' +
 'pan|cake gold|fish star|fish sea|shell week|end up|stairs down|stairs with|out note|book rain|coat sail|boat fire|fly fire|man earth|quake key|board lunch|box ' +
 'back|pack basket|ball base|ball skate|board snow|ball sand|box tea|pot door|bell mail|box cow|boy hair|cut hand|shake head|ache sun|set sun|rise moon|light ' +
 'day|light flash|light water|fall water|melon straw|berry blue|berry news|paper play|time bed|time lunch|time any|one any|thing every|body no|body some|body after|noon ' +
 'every|where any|where some|where home|made rain|drop sea|side side|walk class|mate play|mate base|ment cup|board cook|book foot|print grass|hopper hand|bag ' +
 'lady|bug news|paper sun|glasses week|day pea|nut ship|wreck light|house green|house tree|house dog|house farm|house any|more out|doors in|doors')
  .split(' ').forEach(p => { const [a, b] = p.split('|'); COMP[a + b] = [a, b]; });

/* How many vowel sounds the letters of a chunk make: 1 in a good chunk (tion, ble and cake have one each). */
const vowelSounds = PH.vowelSounds = function (s) {
  s = s.toLowerCase().replace(/(ti|si|ci|gi|ge|ce)(on|ous|an|al|ent|ence)(?=(s|ed|ly)?$)/, 'xa')
    .replace(/([^aeiouy])le(s|d)?$/, (m, c, x) => c + 'a' + (x || '')).replace(/^y/, 'j').replace(/qu/g, 'k').replace(/gu(?=[aeiy])/, 'g').replace(/(ough|augh|eigh|igh)/, 'ay');
  if (/[aeiouy].*[^aeiou]es$/.test(s) && !/(s|x|z|ch|sh|c|g)es$/.test(s)) s = s.slice(0, -2);
  else if (/[aeiouy].*[^aeiou]ed$/.test(s) && !/[td]ed$/.test(s)) s = s.slice(0, -2);
  else if (/[aeiouy].*[^aeiou]e$/.test(s) || /(rse|se|ve|ce|ge|te)$/.test(s) && /[aeiou].*[^aeiou]e$/.test(s)) s = s.slice(0, -1);
  let n = 0, i = 0;
  while (i < s.length) {
    const t = VT.find(x => s.startsWith(x, i));
    if (t) { n++; i += t.length; continue; }
    if (V(s[i]) || s[i] === 'y') n++;
    i++;
  }
  return n;
};
const one = s => vowelSounds(s) === 1;

function units(s) {
  const out = []; let i = 0;
  while (i < s.length) {
    let u = null;
    for (const t of VT) if (s.startsWith(t, i)) { u = { t, v: true, i }; break; }
    if (!u) for (const t of CD) if (s.startsWith(t, i)) { u = { t, v: false, i }; break; }
    if (!u) { const c = s[i]; let v = V(c); if (c === 'y') v = i > 0 && !(out.length && out[out.length - 1].v); u = { t: c, v, i }; }
    out.push(u); i += u.t.length;
  }
  return out;
}
const DOUBLED = /([bdfgklmnprtvz])\1$/;
const START = /^(un|re|dis|mis|pre|non|in|im|over|under|out|up|down|super|inter)(?=[a-z]{3,})/;
/* the longest letters that can begin a word, counted back from the vowel */
const onsetAt = (us, a, b) => { for (let j = a; j < b; j++) { const on = us.slice(j, b).map(u => u.t).join(''); if (b - j === 1 || ONSET.has(on)) return j; } return b; };

/* the chunks of a lower-case word, or null when they are not sure */
function chunkOf(w, depth) {
  depth = depth || 0;
  const D = LX.chunks;
  if (D.has(w)) return D.get(w);
  if (depth > 3 || w.length < 3) return null;
  const whole = b => chunkOf(b, depth + 1) || (one(b) && (b.length < 5 || !DOUBLED.test(b) || /(ll|ss|ff|zz)$/.test(b)) ? [b] : null);
  const put = (c, f) => c && c.slice(0, -1).concat(f(c[c.length - 1]));
  const base = b => D.get(b) || (b.length > 4 ? chunkOf(b, depth + 1) : null);
  const known = b => D.has(b) || LX.er_base.has(b) || MB.has(b);
  let m, c;
  if (COMP[w]) { const a = whole(COMP[w][0]), b = whole(COMP[w][1]); if (a && b) return a.concat(b); }
  /* an ending on a word he can cut: hur·ried, sen·tenc·es, in·vit·ed, hap·pi·er, care·ful·ly */
  if ((m = /ie(s|d)$/.exec(w)) && w.length > 5 && (c = base(w.slice(0, -3) + 'y'))) return put(c, x => [x.slice(0, -1) + m[0]]);
  /* a beginning on a word he knows: un·hap·py, re·writ·ing */
  if ((m = START.exec(w))) {
    const r = w.slice(m[0].length);
    if (known(r) || PH.bases(r).some(known)) return ({ over: ['o', 'ver'], under: ['un', 'der'], super: ['su', 'per'], inter: ['in', 'ter'] }[m[0]] || [m[0]]).concat(chunkOf(r, depth + 1) || [r]);
  }
  if (/[^s]s$/.test(w) && !/(us|is)$/.test(w) && (c = chunkOf(w.slice(0, -1), depth + 1))) {
    if (/(c|g|s|z|ch|sh)es$/.test(w)) return put(c, x => [x.slice(0, -1), 'es']);
    return put(c, x => [x + 's']);
  }
  if (/(ss|x|zz|ch|sh)es$/.test(w) && (c = whole(w.slice(0, -2)))) return c.concat('es');
  if (/[^e]ed$/.test(w) && w.length > 4) {
    const s = w.slice(0, -2), id = PH.edInfo(w) === 'id', d = DOUBLED.test(s);
    if (D.has(s + 'e')) return id ? put(D.get(s + 'e'), x => [x.slice(0, -1), 'ed']) : put(D.get(s + 'e'), x => [x + 'd']);
    if (D.has(s)) return id ? D.get(s).concat('ed') : put(D.get(s), x => [x + 'ed']);
    if (d && D.has(s.slice(0, -1))) return id ? D.get(s.slice(0, -1)).concat(s.slice(-1) + 'ed') : put(D.get(s.slice(0, -1)), x => [x + s.slice(-1) + 'ed']);
    if (id && d && one(s)) return [s.slice(0, -1), s.slice(-1) + 'ed'];
    if (id && one(s)) return [s, 'ed'];
    if ((c = chunkOf(s, depth + 1) || (d ? null : put(chunkOf(s + 'e', depth + 1), x => [x.slice(0, -1)])))) return id ? c.concat('ed') : put(c, x => [x + 'ed']);
    return null;
  }
  if ((m = /(ing|ings|er|ers|est)$/.exec(w)) && w.length - m[0].length > 2) {
    const s = w.slice(0, m.index), k = m[0], er = k[0] === 'e';
    if (er && /i$/.test(s) && (c = base(s.slice(0, -1) + 'y'))) return put(c, x => [x.slice(0, -1) + 'i', k]);
    if (D.has(s + 'e')) return put(D.get(s + 'e'), x => [x.slice(0, -1), k]);
    if (D.has(s)) return D.get(s).concat(k);
    if (DOUBLED.test(s) && !/(ll|zz|ff)$/.test(s) && (D.has(s.slice(0, -1)) || one(s)) && (!er || LX.er_base.has(s.slice(0, -1)))) return (D.get(s.slice(0, -1)) || [s.slice(0, -1)]).concat(s.slice(-1) + k);
    if (one(s) && (!er || LX.er_base.has(s) || LX.er_base.has(s + 'e'))) return [s, k];
    if (!er) return (c = chunkOf(s, depth + 1) || put(chunkOf(s + 'e', depth + 1), x => [x.slice(0, -1)])) ? c.concat(k) : null;
  }
  if ((m = /(ful|less|ness|ment|ship|hood|ly)$/.exec(w)) && w.length - m[0].length > 2) {
    const s = w.slice(0, m.index).replace(/^(.*[^aeiou])i$/, '$1y');
    c = D.get(s) || (chunkOf(s, depth + 1)) || (one(s) ? [s] : null);
    if (c) return (/y$/.test(s) && !/y$/.test(w.slice(0, m.index)) ? put(c, x => [x.slice(0, -1) + 'i']) : c).concat(m[0]);
  }
  /* home·land, life·long, where·by: a first word that ends in a quiet e */
  for (let k = 4; k < 7 && k < w.length - 2; k++) {
    const r = w.slice(k);
    if (LX.first.has(w.slice(0, k)) && !/^[aeiouy]/.test(r) && (c = D.get(r) || (one(r) ? [r] : null))) return [w.slice(0, k)].concat(c);
  }
  return byRule(w);
}
/* A word that is in no list: cut it by its letters (rab·bit, nap·kin), but only when every chunk has one vowel sound. */
function byRule(w) {
  const suf = []; let s = w, m, guard = 0;
  while (guard++ < 3 && s.length >= 6) {
    if ((m = /(cious|tious|tion|sion|ture|cial|tial|cian)$/.exec(s))) { suf.unshift(m[0]); s = s.slice(0, -m[0].length); continue; }
    if (/ckle$/.test(s)) { suf.unshift('le'); s = s.slice(0, -2); continue; }
    if (/[bcdfgkptz]le$/.test(s)) { suf.unshift(s.slice(-3)); s = s.slice(0, -3); continue; }
    break;
  }
  if (/ie(?!ve|f|ld|ce|ge|w|nd|s?$)|ei(?!ve|gh|[ln])|ue(?!s?$)|oe(?!s?$)|ui(?!t$|ce|se)|^(rea|rei|coo[^kl]|coi[^n]|une)|sm$|eo/.test(s)) return null;   // letters that may hide two sounds
  const us = units(s), vi = [];
  us.forEach((u, k) => { if (u.v) vi.push(k); });
  const last = us.length - 1;
  if (us[last] && us[last].t === 'e' && last > 0 && !us[last - 1].v && vi.length > 1) vi.pop();
  const cuts = [];
  for (let k = 0; k < vi.length - 1; k++) {
    const a = vi[k], b = vi[k + 1], nC = b - a - 1;
    if (nC === 0) return null;                                    // two vowels side by side: not sure
    if (nC === 1) cuts.push(us[a + 1].t.length > 2 || us[a + 1].t === 'ck' || us[a + 1].t === 'x' ? us[b].i : us[a + 1].i);
    else if (nC === 2) cuts.push(us[a + 2].i);
    else cuts.push(us[onsetAt(us, a + 2, b)].i);
  }
  const parts = []; let p = 0;
  for (const c of cuts) if (c > p) { parts.push(s.slice(p, c)); p = c; }
  if (p < s.length) parts.push(s.slice(p));
  const all = parts.concat(suf).filter(Boolean);
  return all.length > 1 && all.every(one) ? all : null;
}
/* Returns the chunks in the word's own letters, or null: the word is short, has one vowel sound, or is not sure. */
PH.chunks = function (raw, min) {
  const w = String(raw), k = /['’]s?$/.exec(w), b = k ? w.slice(0, k.index) : w;
  if (b.length < (min || 6) || !/^[A-Za-z]+$/.test(b)) return null;
  const parts = chunkOf(b.toLowerCase());
  if (!parts || parts.length < 2 || parts.join('').length !== b.length) return null;
  const out = []; let p = 0;
  for (const x of parts) { out.push(w.slice(p, p + x.length)); p += x.length; }
  if (k) out[out.length - 1] += k[0];
  return out;
};

/* Render one word as HTML with pattern colours and chunk dots. */
PH.wordHTML = function (raw, opts) {
  const o = opts || {};
  const an = o.colors ? PH.analyze(raw) : { spans: [] };
  const ch = o.chunks ? (o.curChunks || PH.chunks(raw, o.min)) : null;
  const cuts = new Set(); if (ch) { let p = 0; ch.slice(0, -1).forEach(c => { p += c.length; cuts.add(p); }); }
  const marks = new Array(raw.length).fill(null);
  an.spans.forEach(sp => { for (let i = sp.s; i < sp.e && i < raw.length; i++) marks[i] = sp; });
  let html = '', cur = null, buf = '';
  const flush = () => { if (!buf) return; html += cur ? '<span class="ph c-' + cur.cat + (cur.silent ? ' quiet' : '') + '">' + U.esc(buf) + '</span>' : U.esc(buf); buf = ''; };
  for (let i = 0; i < raw.length; i++) {
    if (cuts.has(i)) { flush(); html += '<i class="cd">·</i>'; }
    if (marks[i] !== cur) { flush(); cur = marks[i]; }
    buf += raw[i];
  }
  flush();
  return html;
};

/* ---------------- voices ---------------- */
const SP = RS.sp = { eng: 'none', t: null, owned: false, soundOn: true, blocked: false, cvoices: ['buttery', 'airy', 'glassy', 'rounded'], web: [], cur: null, mpc: 70, fns: new Set(), state: 'idle' };
SP.on = fn => SP.fns.add(fn);
SP.emit = (ev, d) => SP.fns.forEach(fn => { try { fn(ev, d); } catch (e) { console.error(e); } });
const NOVELTY = /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|junior|kathy|ralph|grandma|grandpa|eddy|flo|reed|rocko|sandy|shelley/i;
SP.loadWeb = () => {
  try {
    const all = speechSynthesis.getVoices() || [];
    const en = all.filter(v => /^en([-_]|$)/i.test(v.lang));
    en.sort((a, b) => score(b) - score(a));
    SP.web = en;
    SP.emit('voices');
  } catch (e) { }
};
function score(v) {
  let s = 0;
  if (/en[-_](US|GB)/i.test(v.lang)) s += 3;
  if (/enhanced|premium|natural|neural|online/i.test(v.name + ' ' + (v.voiceURI || ''))) s += 4;
  if (NOVELTY.test(v.name)) s -= 10;
  if (/fred/i.test(v.name)) s -= 4;
  return s;
}
const FEM = /\bsara(h)?\b|samantha|ava|allison|susan|zoe|nicky|karen|serena|kate|moira|tessa|martha|catherine|joelle|noelle|aria|jenny|emma|michelle|libby|sonia|female|victoria|fiona|google us english|google uk english female/i;
const MAL = /\bryan\b|aaron|daniel|evan|nathan|\btom\b|alex|arthur|gordon|oliver|rishi|guy|andrew|christopher|eric|roger|steffan|ryan|thomas|male|lee|james|google uk english male/i;
SP.autoWeb = who => {
  const L = SP.web; if (!L.length) return null;
  const byName = who === 'sara' ? L.find(v => /\bsara(h)?\b/i.test(v.name)) : L.find(v => /\bryan\b/i.test(v.name));
  if (byName) return byName;
  const re = who === 'sara' ? FEM : MAL;
  return L.find(v => re.test(v.name) && !NOVELTY.test(v.name)) || L.find(v => !NOVELTY.test(v.name)) || L[0];
};
SP.wvoice = who => { const nm = RS.S.wv[who]; return (nm && SP.web.find(v => v.name === nm)) || SP.autoWeb(who); };
SP.cvoice = who => { const v = RS.S.cv[who]; if (SP.cvoices.includes(v)) return v; return who === 'ryan' ? (SP.cvoices.includes('rounded') ? 'rounded' : SP.cvoices[1] || SP.cvoices[0]) : (SP.cvoices.includes('airy') ? 'airy' : SP.cvoices[0]); };
SP.mode = () => {
  if (SP.blocked) return 'off';
  const pref = RS.S.engine;
  if (pref === 'web' && SP.hasWeb) return 'web';
  if (SP.t && pref !== 'web') return 'claude';
  if (SP.hasWeb) return 'web';
  return SP.t ? 'claude' : 'none';
};
SP.init = slot => {
  SP.hasWeb = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function';
  if (SP.hasWeb) { SP.loadWeb(); try { speechSynthesis.addEventListener('voiceschanged', SP.loadWeb); } catch (e) { } [300, 1200, 3500].forEach(t => setTimeout(SP.loadWeb, t)); }
  SP.slot = slot;
  RS.vo.onReady(() => SP.emit('engine'));
  if (window.claude && typeof window.claude.use === 'function') {
    window.claude.use('tts').then(t => { if (!t) return; SP.t = t; wire(t); SP.emit('engine'); }).catch(() => { });
  }
  SP.emit('engine');
};
async function wire(t) {
  try { const v = await t.voices(); if (Array.isArray(v) && v.length) SP.cvoices = v; } catch (e) { }
  t.onState(({ state, reason }) => {
    SP.state = state; SP.emit('state', { state, reason });
    if (reason === 'not_granted') block();
  });
  t.onLine(({ line, id }) => {
    const c = SP.cur && SP.cur.eng === 'seq' ? SP.cur.sub : SP.cur; if (!c || c.eng !== 'claude') return;
    const idx = id && id[0] === 'L' ? +id.slice(1) : line;
    if (c.li != null && c.lastMs > 400) { const pl = c.lines[c.li]; const chars = (pl && pl.text.length) || 1; const est = c.lastMs * (c.rate || 1) / chars; if (est > 25 && est < 220) SP.mpc = SP.mpc * 0.5 + est * 0.5; }
    c.li = idx; c.lastMs = 0;
    if (c.cb.onLine) c.cb.onLine(idx);
  });
  t.onPosition(({ ms, line, id }) => {
    const c = SP.cur && SP.cur.eng === 'seq' ? SP.cur.sub : SP.cur; if (!c || c.eng !== 'claude') return;
    const idx = id && id[0] === 'L' ? +id.slice(1) : c.li; c.lastMs = ms;
    const l = c.lines[idx]; if (!l || !c.cb.onWord || !l.words) return;
    const total = l.text.length * SP.mpc / (c.rate || 1);
    const pos = Math.min(l.text.length - 1, Math.floor(ms / total * l.text.length));
    c.cb.onWord(idx, wordAt(l, pos));
  });
  if (t.onSound) t.onSound(({ drawn, on }) => { SP.soundKnown = true; SP.owned = !!drawn; SP.soundOn = !!on; SP.emit('sound'); });
  await RS.vo.loading;
  if (!RS.vo.done()) await SP.soundButton();
  try { if (t.setRate) t.setRate(RS.S.rate); } catch (e) { }
}
SP.soundButton = async () => {
  const t = SP.t; if (!t || !t.soundButton || !SP.slot || SP.drawn) return;
  SP.drawn = true;
  try { const owned = await t.soundButton(SP.slot); SP.owned = !!owned; if (owned && !SP.soundKnown) SP.soundOn = false; SP.emit('sound'); } catch (e) { }
};
let needT = 0;
function needSound() {
  if (RS.pulseSound) RS.pulseSound();
  if (Date.now() - needT > 2500 && RS.toast) RS.toast('Turn on the sound first: tap the round sound button at the top, next to the star.');
  needT = Date.now();
}
function block() { SP.blocked = true; SP.stop(); SP.emit('engine'); RS.toast && RS.toast('Reading aloud is turned off for this page. You can turn it on again from the page\'s Permissions menu.'); }
function wordAt(l, pos) {
  const ws = l.words; if (!ws || !ws.length) return -1;
  for (let i = 0; i < ws.length; i++) { if (pos < ws[i].e + 1) return i; }
  return ws.length - 1;
}
SP.errMsg = e => {
  const c = e && e.code;
  if (c === 'not_granted') { block(); return; }
  const msg = { rate_limited: 'Too many sounds. Wait a few seconds, then try again.', no_gesture: 'Tap again to hear it.', busy: 'The microphone is busy. Try again in a moment.', unavailable: 'Voices are not available right now.', upstream_error: 'The voice stopped. Tap to try again.' }[c];
  if (c === 'stopped' && SP.owned && !SP.soundOn) { needSound(); return; }
  if (msg && RS.toast) RS.toast(msg);
};
/* Play lines: [{text, who, lang, words}] — cb: {onLine(i), onWord(i, w), onDone(reason)} */
/* Stop a reading that is being replaced or stopped, in whichever engine it is. */
function halt(c) {
  c.stopped = true; clearTimeout(c.gt);
  if (c.vo) c.vo.stop();
  const e = c.eng === 'seq' ? (c.sub && c.sub.eng) : c.eng;
  if (e === 'claude' && SP.t) { try { SP.t.stop().catch(() => { }); } catch (err) { } }
  if (e === 'web' && SP.hasWeb) { try { speechSynthesis.cancel(); } catch (err) { } }
}
/* With Azure clips (voices.js): each line plays its own clip, or its words' clips one by one,
   or, for a line that has neither (a text he typed, a story Claude wrote), the fallback voice. */
const NOWORDS = /[0-9&%$@#+=£€]/;
function wordParts(l, slow) {
  if (NOWORDS.test(l.text)) return null;
  const toks = l.words || U.tokens(l.text);
  if (!toks.length || toks.length > 60) return null;
  const out = [];
  for (const t of toks) { const k = RS.vo.wordKey(t.w, l.who, slow); if (!k) return null; out.push({ k, a: t.s, b: t.e }); }
  return out;
}
function fallbackLine(cur, l, idx, rate) {
  const mode = SP.mode();
  return new Promise(res => {
    if (cur.stopped) return res('stop');
    if (mode === 'claude') {
      if (!SP.drawn) SP.soundButton();
      if (SP.owned && !SP.soundOn) needSound();
      const sub = cur.sub = { eng: 'claude', lines: [l], rate, li: 0, lastMs: 0, cb: { onWord: cur.cb.onWord ? (j, w) => cur.cb.onWord(idx, w) : null } };
      const o = { text: l.text, voice: SP.cvoice(l.who), rate, id: 'L0' }; if (l.lang) o.language = l.lang;
      SP.t.speak([o]).then(() => { if (cur.sub === sub) cur.sub = null; res('end'); },
        e => { if (cur.sub === sub) cur.sub = null; if (!(e && e.code === 'stopped' && (e.reason === 'replaced' || e.reason === 'stopped'))) SP.errMsg(e); res(cur.stopped ? 'stop' : 'end'); });
      return;
    }
    if (mode === 'web') {
      const synth = window.speechSynthesis, u = new SpeechSynthesisUtterance(l.text);
      const v = SP.wvoice(l.who || 'sara'); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US';
      u.rate = rate;
      u.onboundary = e => { if (!cur.stopped && cur.cb.onWord && (!e.name || e.name === 'word')) cur.cb.onWord(idx, wordAt(l, e.charIndex)); };
      u.onend = () => { if (cur.sub && cur.sub.u === u) cur.sub = null; res('end'); };
      u.onerror = () => { if (cur.sub && cur.sub.u === u) cur.sub = null; res(cur.stopped ? 'stop' : 'end'); };
      cur.sub = { eng: 'web', u };
      if (synth.speaking || synth.pending) { synth.cancel(); setTimeout(() => { if (!cur.stopped) synth.speak(u); }, 60); } else synth.speak(u);
      return;
    }
    res('end');
  });
}
function seqPlay(lines, cb, opts, rate) {
  const VO = RS.vo, slow = rate < 0.85;
  const cur = SP.cur = { lines, cb, rate, eng: 'seq', li: null, stopped: false, sub: null, vo: null };
  let i = 0;
  const finish = r => { if (SP.cur !== cur) return; SP.cur = null; if (cb.onDone) cb.onDone(r); };
  const next = () => {
    if (cur.stopped || SP.cur !== cur) return;
    if (i >= lines.length) return finish('completed');
    const l = lines[i], idx = i; i++;
    cur.li = idx; cur.clipLine = false;
    if (cb.onLine) cb.onLine(idx);
    const after = r => {
      if (cur.stopped || SP.cur !== cur || r === 'stop') return;
      if (r === 'stuck') { if (RS.toast) RS.toast('The sound stopped. Tap again.'); return finish('stopped'); }
      if (i < lines.length && opts.gap !== 0) cur.gt = setTimeout(next, opts.gap || 260); else next();
    };
    const onPos = cb.onWord && l.words ? pos => { if (!cur.stopped && SP.cur === cur) cb.onWord(idx, wordAt(l, pos)); } : null;
    const k = VO.find(l.who, l.text, slow);
    const parts = k ? [{ k, a: 0, b: l.text.length }] : wordParts(l, slow);
    if (!parts) { fallbackLine(cur, l, idx, rate).then(after); return; }
    cur.clipLine = true;
    VO.run(cur, parts, onPos, k ? 0 : (slow ? 170 : 90)).then(r => { if (r === 'none') fallbackLine(cur, l, idx, rate).then(after); else after(r); });
  };
  next();
}
SP.play = (lines, cb, opts) => {
  cb = cb || {}; opts = opts || {};
  const old = SP.cur; SP.cur = null;
  if (old) { halt(old); if (old.cb.onDone) try { old.cb.onDone('replaced'); } catch (e) { } }
  if (RS.vo.paused) RS.vo.resume();
  const rate = opts.rate || RS.S.rate;
  if (lines.length && RS.vo.ok()) { seqPlay(lines, cb, opts, rate); return; }
  const mode = SP.mode();
  if (mode === 'off' || mode === 'none' || !lines.length) { if (mode === 'none' && RS.toast) RS.toast('This browser cannot read aloud.'); if (cb.onDone) cb.onDone('none'); return; }
  const cur = SP.cur = { lines, cb, rate, eng: mode, li: null, lastMs: 0, stopped: false };
  if (mode === 'claude') {
    if (SP.owned && !SP.soundOn) needSound();
    const list = lines.map((l, i) => { const o = { text: l.text, voice: SP.cvoice(l.who), rate, id: 'L' + i }; if (l.lang) o.language = l.lang; if (i && opts.gap !== 0) o.gapBeforeMs = opts.gap || 260; return o; });
    SP.t.speak(list).then(() => { if (SP.cur === cur) { SP.cur = null; if (cb.onDone) cb.onDone('completed'); } },
      e => { if (SP.cur === cur) { SP.cur = null; if (cb.onDone) cb.onDone((e && (e.reason || e.code)) || 'error'); } if (!(e && e.code === 'stopped' && (e.reason === 'replaced' || e.reason === 'stopped'))) SP.errMsg(e); });
    return;
  }
  const synth = window.speechSynthesis; let i = 0;
  const same = SP.wvoice('sara') && SP.wvoice('ryan') && SP.wvoice('sara').name === SP.wvoice('ryan').name;
  const next = () => {
    if (cur.stopped || SP.cur !== cur) return;
    if (i >= lines.length) { SP.cur = null; if (cb.onDone) cb.onDone('completed'); return; }
    const l = lines[i], idx = i; i++;
    const u = new SpeechSynthesisUtterance(l.text);
    const v = SP.wvoice(l.who || 'sara');
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US';
    u.rate = rate; u.pitch = same ? (l.who === 'ryan' ? 0.8 : 1.15) : 1;
    u.onstart = () => { if (!cur.stopped && cb.onLine) cb.onLine(idx); };
    u.onboundary = e => { if (!cur.stopped && cb.onWord && (!e.name || e.name === 'word')) cb.onWord(idx, wordAt(l, e.charIndex)); };
    u.onend = () => setTimeout(next, opts.gap === 0 ? 0 : 240);
    u.onerror = e => { if (cur.stopped) return; if (e.error === 'interrupted' || e.error === 'canceled') return; SP.cur = null; if (cb.onDone) cb.onDone('error'); };
    cur.u = u;
    synth.speak(u);
  };
  if (synth.speaking || synth.pending) { synth.cancel(); setTimeout(next, 60); } else next();
};
SP.say = (text, who, opts) => SP.play([{ text, who: who || 'sara', lang: (opts && opts.lang) || null }], (opts && opts.cb) || {}, opts);
SP.stop = () => {
  const c = SP.cur; SP.cur = null;
  if (c) { halt(c); if (c.cb.onDone) try { c.cb.onDone('stopped'); } catch (e) { } }
  if (RS.vo.paused) RS.vo.resume();
  if (SP.t) { try { SP.t.stop().catch(() => { }); } catch (e) { } }
  if (SP.hasWeb) { try { speechSynthesis.cancel(); } catch (e) { } }
};
SP.pause = () => {
  const c = SP.cur; if (!c) return; c.paused = true;
  const e = c.eng === 'seq' ? (c.sub && c.sub.eng) : c.eng;
  if (c.eng === 'seq') RS.vo.pause();
  if (e === 'claude') SP.t.pause().catch(() => { }); else if (e === 'web') try { speechSynthesis.pause(); } catch (err) { }
};
SP.resume = () => {
  const c = SP.cur; if (!c) return; c.paused = false;
  const e = c.eng === 'seq' ? (c.sub && c.sub.eng) : c.eng;
  if (c.eng === 'seq') RS.vo.resume();
  if (e === 'claude') SP.t.resume().catch(() => { }); else if (e === 'web') try { speechSynthesis.resume(); } catch (err) { }
};
/* something can speak: a recorded clip, Claude's voice or the device's */
SP.can = () => RS.vo.ok() || SP.mode() === 'claude' || SP.mode() === 'web';
SP.setRate = r => { RS.S.rate = r; RS.saveS(); if (SP.t && SP.t.setRate) { try { SP.t.setRate(r); } catch (e) { } } };
SP.busy = () => !!SP.cur;

/* ---------------- Ask Claude (optional) ---------------- */
const AI = RS.ai = { s: null, images: false, off: false };
AI.init = () => {
  if (!(window.claude && typeof window.claude.use === 'function')) return;
  window.claude.use('sample').then(async s => {
    if (!s) return; AI.s = s;
    try { const lim = await s.limits(); AI.images = !!(lim && lim.images); AI.lim = lim; } catch (e) { }
    SP.emit('ai');
  }).catch(() => { });
};
AI.ok = () => !!AI.s && !AI.off;
AI.json = async (prompt, opts) => {
  if (!AI.ok()) throw { code: 'unavailable' };
  try { return await AI.s.json(prompt, opts || {}); }
  catch (e) {
    if (['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'].includes(e && e.code)) { AI.off = true; SP.emit('ai'); }
    if (e && e.code === 'images_unavailable') { AI.images = false; SP.emit('ai'); }
    throw e;
  }
};
AI.msg = e => ({ not_granted: 'Ask Claude is not allowed for this page.', rate_limited: 'Too many questions right now. Try again later.', session_expired: 'Please sign in to Claude again.', image_rejected: 'That picture did not work. Try a clearer photo (JPG or PNG).', refused: 'Claude could not help with that.', invalid_json: 'The answer came back in a strange shape. Try again.', cancelled: '' }[e && e.code] ?? 'That did not work. Try again.');
})();
