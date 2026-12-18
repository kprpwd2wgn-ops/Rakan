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
/* What a reader line says: phrase breaks ("|") out, spaces tidied. src/read/lines.js uses the same, so the recorded
   clip of a line is found by its exact text. */
U.lineText = raw => String(raw).replace(/\s*\|\s*/g, ' ').replace(/\s+/g, ' ').trim();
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
  builder: idx => idx % 2 ? 'ryan' : 'sara'
};

/* ---------------- saved data ---------------- */
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
};
const P0 = { v: 1, stars: 0, days: [], sec: {}, st: {}, bld: {}, tips: {}, drills: {}, words: {}, my: { text: '', runs: [] }, texts: [], plan: {}, gen: [], dict: {}, seen: {} };
RS.P = Object.assign({}, P0, LS.get('rs-p', {}));
for (const k of Object.keys(P0)) if (RS.P[k] == null) RS.P[k] = P0[k];
const S0 = { engine: 'auto', cv: { sara: 'airy', ryan: 'rounded' }, wv: { sara: '', ryan: '' }, rate: 0.9, size: 2, ar: false, colors: true, chunks: false, phr: false, setup: false };
RS.S = Object.assign({}, S0, LS.get('rs-s', {}));
// the boy was called Brian until 18 Dec 2026, when she chose Azure's Ryan voice: carry his saved voice picks over
for (const k of ['cv', 'wv']) { const o = RS.S[k] = Object.assign({}, S0[k], RS.S[k] || {}); if (o['bri' + 'an'] != null) { if (!o.ryan || o.ryan === S0[k].ryan) o.ryan = o['bri' + 'an']; delete o['bri' + 'an']; } }
RS.save = () => LS.set('rs-p', RS.P);
RS.saveS = () => LS.set('rs-s', RS.S);
RS.markDay = () => { const t = U.today(); if (RS.P.days[RS.P.days.length - 1] !== t) { RS.P.days.push(t); if (RS.P.days.length > 400) RS.P.days.shift(); } };
RS.streak = () => {
  const d = RS.P.days; if (!d.length) return 0;
  const today = U.dayNum(U.today()); let n = 0, want = today;
  for (let i = d.length - 1; i >= 0; i--) { const x = U.dayNum(d[i]); if (x === want) { n++; want--; } else if (x === today - 1 && n === 0) { n = 1; want = x - 1; } else if (x < want) break; }
  return n;
};
RS.plan = () => { const t = U.today(); if (!RS.P.plan || RS.P.plan.d !== t) RS.P.plan = { d: t, done: {} }; return RS.P.plan; };

/* ---------------- letter patterns ---------------- */
const PH = RS.ph = {};
const HEART = PH.HEART = new Set(('the a to do you your of said was they are were where there here what who whose whole one two once eye eyes come comes some done love have give gives live could would should ' +
  'people because friend friends school again laugh enough does many any busy pretty sure eight great break through though thought buy women woman ' +
  'want wants wash watch water word words work world warm door floor poor four pour son front money month other mother brother another nothing none ' +
  'touch young country cousin double trouble only put push pull full both says been hour honest island listen often answer beautiful ocean minute ' +
  'early learn heard earth bear pear wear gone move prove lose shoe shoes won wonder oven cover above glove dove sugar machine police unique father mr mrs ms dr').split(' '));
/* Heart words he surely knows already: no colour, to keep the page calm */
const EASY = PH.EASY = new Set('the a to do you your of said was they are were what who one two have come some put says been there where here could would should'.split(' '));
const ED_NO = new Set('shed sled bled fled sped bred shred hundred sacred naked wicked crooked ragged rugged jagged kindred'.split(' '));
const CH_K = new Set('christmas character characters chorus stomach echo ache chemistry orchestra anchor mechanic choir chaos chord chrome technology scheme schedule orchid'.split(' '));
const CH_SH = new Set('chef machine parachute brochure chute mustache moustache'.split(' '));
const SOFT_G = new Set(('giant giants giraffe giraffes gentle gently gentleman germ germs general magic magical engine engineer imagine energy danger dangerous stranger strangers ' +
  'gem gems gym gymnastics ginger gel genius geography vegetable vegetables angel angels legend gesture oxygen digital original religion intelligent tragic logic ' +
  'fragile agent urgent emergency pigeon register gigantic arrange exchange largest larger').split(' '));
const MAGIC_BASE = ('make take cake bake lake wake game name same came gate late plate skate grape shape tape wave gave save made fade side ride hide wide time line fine mine ' +
  'nine shine bike like mile smile white write kite bite home hole note rope hope nose rose bone stone phone close those joke woke smoke cute tube huge rule these race face place ' +
  'space nice rice dice slice page cage stage fire five drive alive size prize tune mule flute plane lane wipe pipe ripe slide pride bride inside outside escape behave').split(' ');
const MAGIC_NO = new Set(('have give live love come some done none gone one were are there where here eye move prove lose whose dove glove above olive active native office notice ' +
  'practice justice promise purchase surface palace necklace service favorite favourite opposite minute police machine engine imagine examine determine medicine chocolate ' +
  'pirate private climate delicate village cabbage message damage garbage manage image package cottage sausage luggage courage average orange senate menace furnace ' +
  'granite definite infinite genuine marine routine vaccine magazine sardine').split(' '));
const Y_I = new Set('july reply apply supply rely deny imply multiply butterfly firefly dragonfly'.split(' '));
const MOST = new Set('most post host ghost almost mostly postman'.split(' '));
const CONTR = PH.CONTR = { "don't": 'do not', "doesn't": 'does not', "didn't": 'did not', "can't": 'cannot', "won't": 'will not', "isn't": 'is not', "aren't": 'are not',
  "wasn't": 'was not', "weren't": 'were not', "haven't": 'have not', "hasn't": 'has not', "couldn't": 'could not', "wouldn't": 'would not', "shouldn't": 'should not',
  "i'm": 'I am', "i'll": 'I will', "i've": 'I have', "i'd": 'I would', "you're": 'you are', "we're": 'we are', "they're": 'they are', "it's": 'it is', "that's": 'that is',
  "what's": 'what is', "there's": 'there is', "let's": 'let us', "he's": 'he is', "she's": 'she is', "you'll": 'you will', "we'll": 'we will', "you've": 'you have',
  "we've": 'we have', "they've": 'they have', "who's": 'who is', "where's": 'where is', "here's": 'here is' };
const V = c => 'aeiou'.includes(c);

PH.edInfo = w => {
  if (!/ed$/.test(w) || w.length < 4 || /eed$/.test(w) || ED_NO.has(w)) return null;
  const stem = w.slice(0, -2);
  if (!/[aeiouy]/.test(stem)) return null;
  const last = stem.slice(-1);
  if (last === 't' || last === 'd') return 'id';
  if (/(sh|ch|ck|gh|ph)$/.test(stem) || /[pkfxc]$/.test(stem)) return 't';
  if (last === 's') return (/ss$/.test(stem) || /[^aeiou]s$/.test(stem)) ? 't' : 'd';
  return 'd';
};

PH.analyze = function (raw) {
  const w = String(raw).toLowerCase().replace(/[’‘]/g, "'");
  const res = { w, spans: [], notes: [], heart: false };
  if (!/^[a-z']+$/.test(w)) return res;
  if (CONTR[w]) { res.short = CONTR[w]; res.notes.push({ cat: 'two', t: 'Short form: ' + w + ' = ' + CONTR[w] + '.', sec: null }); return res; }
  const bare = w.replace(/'s$/, '');
  if (HEART.has(w) || HEART.has(bare)) {
    res.heart = true;
    if (!EASY.has(w)) res.spans.push({ s: 0, e: w.length, cat: 'heart' });
    res.notes.push({ cat: 'heart', t: 'Heart word: it does not follow the secrets. Learn it by heart.', sec: 'h1' });
    return res;
  }
  const n = w.length, used = new Array(n).fill(false), seen = new Set();
  const note = (cat, t, sec, s) => { if (t && !seen.has(t)) { seen.add(t); res.notes.push({ cat, t, sec, s }); } };
  const free = (s, e) => { for (let i = s; i < e; i++) if (used[i]) return false; return s >= 0 && e <= n; };
  const add = (s, e, cat, t, sec, silent) => { if (!free(s, e)) return false; for (let i = s; i < e; i++) used[i] = true; res.spans.push({ s, e, cat, silent: !!silent }); note(cat, t, sec, s); return true; };
  const all = (re, cat, t, sec, skip) => { re.lastIndex = 0; let m; while ((m = re.exec(w))) { if (skip && skip(m.index)) continue; add(m.index, m.index + m[0].length, cat, typeof t === 'function' ? t(m.index) : t, sec); } };

  /* endings */
  if (/tion$/.test(w) && n > 4) add(n - 4, n, 'end', /stion$/.test(w) ? 'tion says chun here (question).' : 'tion at the end says shun.', 'tion');
  else if (/sion$/.test(w) && n > 4) add(n - 4, n, 'end', 'sion at the end says shun or zhun.', 'tion');
  if (/ture$/.test(w) && n > 4) add(n - 4, n, 'end', 'ture at the end says cher.', 'tion');
  if (/ous$/.test(w) && n > 4) add(n - 3, n, 'end', 'ous at the end says us.', 'suffix');
  if (/stle$/.test(w)) { add(n - 3, n - 2, 'silent', 'The t is quiet here: castle, whistle.', 'silent', true); add(n - 2, n, 'end', 'A consonant + le at the end says ul.', 'le'); }
  else if (/[bcdfgkptz]le$/.test(w) && n > 3) add(n - 3, n, 'end', 'A consonant + le at the end says ul.', 'le');
  const ed = PH.edInfo(w);
  if (ed) add(n - 2, n, 'end', '-ed here sounds like ' + ed + '.', 'ed');

  /* quiet letters */
  if (/^kn/.test(w)) add(0, 1, 'silent', 'In kn, the k is quiet.', 'silent', true);
  if (/^wr/.test(w)) add(0, 1, 'silent', 'In wr, the w is quiet.', 'silent', true);
  if (/^gn/.test(w)) add(0, 1, 'silent', 'In gn, the g is quiet.', 'silent', true);
  let m;
  if ((m = /mb(s|ed|ing)?$/.exec(w))) add(m.index + 1, m.index + 2, 'silent', 'After m, the b is quiet: lamb, climb.', 'silent', true);
  if ((m = /[aeiou]gn(s|ed)?$/.exec(w))) add(m.index + 1, m.index + 2, 'silent', 'In gn, the g is quiet: sign.', 'silent', true);
  if ((m = /stle$/.exec(w))) add(m.index + 1, m.index + 2, 'silent', 'The t is quiet here: castle, whistle.', 'silent', true);
  if ((m = /sten$/.exec(w))) add(m.index + 1, m.index + 2, 'silent', 'The t is quiet here: listen, fasten.', 'silent', true);
  if ((m = /alk(s|ed|ing)?$/.exec(w))) { add(m.index, m.index + 1, 'team', 'In alk, a says aw and the l is quiet: talk, walk.', 'aw'); add(m.index + 1, m.index + 2, 'silent', '', 'aw', true); }
  if ((m = /(ha|ca)lf$/.exec(w))) add(m.index + 2, m.index + 3, 'silent', 'The l is quiet: half, calf.', 'silent', true);

  /* letter teams */
  all(/eigh/g, 'team', 'eigh says the name of A: eight, weigh.', null);
  all(/augh/g, 'team', 'augh says aw: caught, daughter.', 'aw');
  all(/ough/g, 'heart', 'ough is tricky: it has many sounds (though, through, tough).', 'h5');
  all(/igh/g, 'team', 'igh says the name of I. The g and h are quiet.', 'igh');
  all(/tch/g, 'two', 'tch says ch (right after a short vowel).', 'ch');
  all(/dge/g, 'soft', 'dge says j.', 'softg');
  all(/sh/g, 'two', 'sh says sh, like in ship.', 'sh');
  all(/ch/g, 'two', () => CH_K.has(w) ? 'ch says k in this word.' : CH_SH.has(w) ? 'ch says sh in this word.' : 'ch says ch, like in chip.', 'ch');
  all(/th/g, 'two', 'th: put your tongue between your teeth (think, this).', 'th');
  all(/wh/g, 'two', 'wh says w.', 'wh');
  all(/ph/g, 'two', 'ph says f.', 'ph');
  all(/ck/g, 'two', 'ck says k.', 'ck');
  all(/ng(?![eiy])/g, 'two', 'ng makes a humming sound in your nose.', 'ng');
  all(/nk/g, 'two', 'nk sounds like in pink.', 'ng');
  all(/qu/g, 'two', 'qu says kw.', 'qu');

  /* wild old words */
  if (w !== 'wind' && (m = /(^|[^aeiou])i(nd|ld)(s|er|est|ly|ness)?$/.exec(w))) { const i = m.index + m[1].length; add(i, i + 1, 'team', 'Before nd or ld, i says its name: kind, child.', 'wild'); }
  if ((m = /(^|[^aeiou])old(s|er|est|en|ing)?$/.exec(w))) { const i = m.index + m[1].length; add(i, i + 1, 'team', 'Before ld, o says its name: old, cold.', 'wild'); }
  if (MOST.has(w)) { const i = w.indexOf('o'); add(i, i + 1, 'team', 'In most and post, o says its name.', 'wild'); }

  /* bossy r teams */
  all(/air/g, 'bossy', 'air says air: chair.', 'air');
  all(/ear/g, 'bossy', 'ear says ear (hear), or air (bear), or er (learn).', 'air');
  all(/eer/g, 'bossy', 'eer says ear: deer, cheer.', 'air');
  all(/are(?=(s|d)?$)/g, 'bossy', 'are at the end says air: care, share.', 'air');
  all(/ore(?=(s|d)?$)/g, 'bossy', 'ore says or: more, store.', 'or');

  /* vowel teams */
  all(/ai/g, 'team', 'ai says the name of A.', 'ai');
  all(/ay/g, 'team', 'ay says the name of A.', 'ai');
  all(/ee/g, 'team', 'ee says the name of E.', 'ee');
  all(/ea/g, 'team', 'ea usually says the name of E (eat). Sometimes a short e (bread).', 'ee');
  all(/oa/g, 'team', 'oa says the name of O.', 'oa');
  all(/oe(?=s?$)/g, 'team', 'oe says the name of O: toe, goes.', 'oa');
  all(/oi/g, 'team', 'oi says oy.', 'oi');
  all(/oy/g, 'team', 'oy says oy.', 'oi');
  all(/oo/g, 'team', 'oo says oo as in moon, or oo as in book. Try both!', 'oo');
  all(/ou/g, 'team', 'ou usually says ow, as in house.', 'ou');
  all(/ow/g, 'team', 'ow says ow (cow) or the name of O (snow). Try both!', 'ou');
  all(/au/g, 'team', 'au says aw.', 'aw');
  all(/aw/g, 'team', 'aw says aw.', 'aw');
  all(/ew/g, 'team', 'ew says oo, as in new.', 'ew');
  all(/ue/g, 'team', 'ue says oo, as in blue.', 'ew', i => w[i - 1] === 'g' || w[i - 1] === 'q');
  all(/ui/g, 'team', 'ui says oo: fruit, juice.', 'ew', i => !'rjs'.includes(w[i - 1] || '#'));
  if ((m = /ie(s|d)?$/.exec(w))) { const multi = /[aeiouy]/.test(w.slice(0, m.index)); add(m.index, m.index + 2, 'team', multi ? 'ie at the end of a longer word says the name of E: cookie, movie.' : 'ie at the end says the name of I: pie, tie.', multi ? 'y' : 'igh'); }
  if (/[^aeiou]ey$/.test(w)) add(n - 2, n, 'team', 'ey at the end says the name of E: key, money.', 'y');
  if ((m = /all(s|ed|er|est|ing)?$/.exec(w)) && !/^(shall)$/.test(w)) add(m.index, m.index + 2, 'team', 'al says aw: ball, tall.', 'aw');
  if (/^al(so|ways|most|ready|though)/.test(w)) add(0, 2, 'team', 'al says aw here: also, always.', 'aw');

  /* bossy r */
  const re = /[aeiou]r/g;
  while ((m = re.exec(w))) {
    const i = m.index, v = w[i], nx = w[i + 2] || '';
    if (used[i] || used[i + 1]) continue;
    if (nx === 'r') continue;
    if ('aeiouy'.includes(nx) && nx && v !== 'o') continue;
    let t, sec;
    if (v === 'a') { t = w[i - 1] === 'w' ? 'After w, ar says or: warm.' : 'Bossy r: ar says ar, as in car.'; sec = 'ar'; }
    else if (v === 'o') { t = w[i - 1] === 'w' ? 'After w, or says er: word, work.' : 'Bossy r: or says or, as in fork.'; sec = 'or'; }
    else { t = 'Bossy r: er, ir and ur all say er.'; sec = 'er'; }
    add(i, i + 2, 'bossy', t, sec);
  }

  /* magic e */
  let base = w;
  if (/[^aeiou]es$/.test(w) && !/(ss|sh|ch|x|z)es$/.test(w)) base = w.slice(0, -1);
  if (ed && /[^aeiou]ed$/.test(w) && /[aeiouy][^aeiouy]e$/.test(w.slice(0, -1))) base = w.slice(0, -1);
  if ((m = /([aeiouy])([bcdfgklmnprstvz])e$/.exec(base)) && !MAGIC_NO.has(w) && !MAGIC_NO.has(base) && !(m[2] === 'r' && 'ae'.includes(m[1]))) {
    const vi = m.index, ei = base.length - 1;
    const before = base.slice(0, vi);
    const okPrev = !V(base[vi - 1] || '#') && !used[vi];
    const single = !/[aeiouy]/.test(before.replace(/^y/, ''));
    const compound = MAGIC_BASE.some(b => b.length >= 4 && base.endsWith(b) && base.length - b.length >= 1);
    if (okPrev && (single || compound)) {
      const nm = { a: 'A', e: 'E', i: 'I', o: 'O', u: 'U', y: 'I' }[base[vi]];
      add(vi, vi + 1, 'magic', 'Magic e: the e at the end is quiet and makes ' + nm + ' say its name.', 'magic');
      if (!used[ei]) add(ei, ei + 1, 'magic', '', 'magic', true);
    }
  }

  /* soft c and g */
  for (let i = 0; i < n; i++) {
    if (w[i] !== 'c' || used[i]) continue;
    const nx = w[i + 1] || '', nn = w[i + 2] || '';
    if (!nx || !'eiy'.includes(nx)) continue;
    if (w[i - 1] === 'c' || w[i - 1] === 's') continue;
    if ((nx === 'i' || nx === 'e') && V(nn)) continue;
    add(i, i + 1, 'soft', 'c says s before e, i or y.', 'softc');
  }
  for (let i = 0; i < n; i++) {
    if (w[i] !== 'g' || used[i] || w[i - 1] === 'g') continue;
    const nx = w[i + 1] || '';
    if (!nx || !'eiy'.includes(nx)) continue;
    const endGe = (i === n - 2 && nx === 'e') || (i === n - 3 && /g(es|ed)$/.test(w)) || (i === n - 2 && nx === 'y' && n > 3);
    if (endGe || SOFT_G.has(w)) add(i, i + 1, 'soft', 'g says j before e, i or y (often).', 'softg');
  }

  /* y at the end */
  if (/[^aeiou]y$/.test(w) && !used[n - 1]) {
    const stem = w.slice(0, -1), many = /[aeiou]/.test(stem) && !Y_I.has(w);
    add(n - 1, n, 'team', many ? 'y at the end of a longer word says the name of E: happy.' : 'y at the end of a short word says the name of I: my, fly.', 'y');
  }
  res.spans.sort((a, b) => a.s - b.s);
  res.notes.sort((a, b) => a.s - b.s);
  return res;
};

/* ---------------- word chunker (only safe splits) ---------------- */
const VT = ['eau', 'igh', 'ai', 'ay', 'ea', 'ee', 'ei', 'ey', 'ie', 'oa', 'oe', 'oi', 'oo', 'ou', 'ow', 'oy', 'ue', 'ui', 'au', 'aw', 'ew'];
const CD = ['tch', 'dge', 'ch', 'sh', 'th', 'ph', 'wh', 'ck', 'ng', 'gh', 'qu'];
const ONSET = new Set('bl br cl cr dr fl fr gl gr pl pr sc sk sl sm sn sp st sw tr tw wr kn squ scr spl spr str thr shr sch chr'.split(' '));
const ER_BASE = new Set(('teach farm play read sing help paint jump run swim speak lead keep sleep clean build tall fast slow small long short high low cold warm quick kind old young ' +
  'strong smart soft loud bright dark light great new near deep big hot sad thin fat wet rich sweet green hard full cool thick weak fresh win shop hop').split(' '));
const PRE_NO = new Set('regular president present presents recipe benefit relative delicate definite decimal record records rescue desert deserts devil remedy rebel'.split(' '));
const COMP = {};
('foot|ball sun|flower rain|bow birth|day class|room home|work play|ground butter|fly snow|man tooth|brush cup|cake sun|shine in|side out|side every|one every|thing ' +
 'some|thing some|one some|times may|be to|day to|night my|self your|self grand|father grand|mother grand|ma grand|pa air|port bath|room bed|room book|shelf pop|corn ' +
 'pan|cake gold|fish star|fish sea|shell week|end up|stairs down|stairs with|out note|book rain|coat sail|boat fire|fly fire|man earth|quake key|board lunch|box ' +
 'back|pack basket|ball base|ball skate|board snow|ball sand|box tea|pot door|bell mail|box cow|boy hair|cut hand|shake head|ache sun|set sun|rise moon|light ' +
 'day|light flash|light water|fall water|melon straw|berry blue|berry news|paper play|time bed|time lunch|time any|one any|thing every|body no|body some|body after|noon ' +
 'every|where any|where some|where home|made rain|drop sea|side side|walk class|mate play|mate base|ment cup|board cook|book foot|print grass|hopper hand|bag ' +
 'lady|bug news|paper sun|glasses week|day pea|nut ship|wreck light|house green|house tree|house dog|house farm|house any|more out|doors in|doors')
  .split(' ').forEach(p => { const [a, b] = p.split('|'); COMP[a + b] = [a, b]; });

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
function core(s) {
  if (s.length < 4 || HEART.has(s)) return [s];
  let m;
  if (!PRE_NO.has(s) && (m = /^(be|de|re|pre)/.exec(s))) {
    const rest = s.slice(m[1].length);
    if (rest.length >= 3 && /^([bcdfghjklmnpqrstvwxz]|bl|br|cl|cr|dr|fl|fr|gl|gr|pl|pr|sc|sk|sl|sm|sn|sp|st|sw|tr|tw|str|spr|scr|ch|sh|th|wh)[aeiouy]/.test(rest)) {
      return [m[1]].concat(core(rest));
    }
  }
  const us = units(s);
  /* a quiet e in -ed (jumped) or -es (makes) is not a vowel sound */
  const edq = /ed$/.test(s) && PH.edInfo(s) && PH.edInfo(s) !== 'id';
  const esq = /[^aeiou]es$/.test(s) && !/(s|x|z|ch|sh|c|g)es$/.test(s);
  if (edq || esq) { const q = us.find(u => u.i === s.length - 2 && u.t === 'e'); if (q) q.v = false; }
  const vi = []; us.forEach((u, k) => { if (u.v) vi.push(k); });
  const last = us.length - 1;
  if (us[last] && us[last].t === 'e' && us[last].v && last > 0 && !us[last - 1].v && vi.length > 1) vi.pop();
  if (vi.length < 2) return [s];
  const cuts = [];
  for (let k = 0; k < vi.length - 1; k++) {
    const a = vi[k], b = vi[k + 1], nC = b - a - 1;
    let cu = null;
    if (nC === 0) cu = b;
    else if (nC === 2) cu = a + 2;
    else if (nC >= 3) { cu = b - 1; for (let j = a + 2; j < b; j++) { const on = us.slice(j, b).map(u => u.t).join(''); if (ONSET.has(on)) { cu = j; break; } } }
    if (cu !== null) cuts.push(us[cu].i);
  }
  const parts = []; let p = 0;
  for (const c of cuts) { if (c > p) { parts.push(s.slice(p, c)); p = c; } }
  parts.push(s.slice(p));
  return parts.filter(Boolean);
}
function peel(s) {
  const suf = []; let guard = 0, m;
  const take = k => { suf.unshift(k); s = s.slice(0, -k.length); return true; };
  while (guard++ < 3 && s.length >= 6) {
    if ((m = /(cious|tious)$/.exec(s)) && s.length >= 7) { take(m[1]); continue; }
    if (/(tion|sion|ture)$/.test(s)) { take(s.slice(-4)); continue; }
    if (/ous$/.test(s)) { take(/(rous|ious)$/.test(s) ? 'ous' : s.slice(-4)); continue; }
    if ((m = /(ful|less|ness|ment|ship|hood)$/.exec(s))) { take(m[1]); continue; }
    if (/[^aeiou]ly$/.test(s)) { take('ly'); continue; }
    if (/ckle$/.test(s)) { take('le'); continue; }
    if (/[^aeiouy]le$/.test(s)) { take(s.slice(-3)); continue; }
    if (/ing$/.test(s) && /[aeiouy]/.test(s.slice(0, -3))) {
      const st = s.slice(0, -3);
      if (/([bcdfgklmnprstvz])\1$/.test(st)) { suf.unshift(st.slice(-1) + 'ing'); s = st.slice(0, -1); } else take('ing');
      continue;
    }
    if (/ed$/.test(s) && PH.edInfo(s) === 'id') {
      const st = s.slice(0, -2);
      if (/([td])\1$/.test(st)) { suf.unshift(st.slice(-1) + 'ed'); s = st.slice(0, -1); } else take('ed');
      continue;
    }
    if ((m = /(est|er)$/.exec(s))) {
      const k = m[1], st = s.slice(0, -k.length);
      if (ER_BASE.has(st)) { take(k); continue; }
      if (/([bdgmnpt])\1$/.test(st) && ER_BASE.has(st.slice(0, -1))) { suf.unshift(st.slice(-1) + k); s = st.slice(0, -1); continue; }
    }
    break;
  }
  return [s, suf];
}
function chunkLower(s) {
  if (COMP[s]) return COMP[s].flatMap(x => x.length >= 6 ? chunkLower(x) : [x]);
  const [stem, suf] = peel(s);
  let head = HEART.has(stem) || stem.length < 4 ? [stem] : (COMP[stem] ? COMP[stem].flatMap(x => x.length >= 6 ? chunkLower(x) : [x]) : core(stem));
  return head.concat(suf).filter(Boolean);
}
/* Returns chunk strings in the word's own letters, or null when the word is short. */
PH.chunks = function (raw) {
  const w = String(raw);
  if (w.length < 6 || !/^[A-Za-z]+$/.test(w)) return null;
  const lw = w.toLowerCase();
  if (HEART.has(lw)) return null;
  const parts = chunkLower(lw);
  if (parts.length < 2) return null;
  const out = []; let p = 0;
  for (const x of parts) { out.push(w.slice(p, p + x.length)); p += x.length; }
  return out.join('').length === w.length ? out : null;
};

/* Render one word as HTML with pattern colours and chunk dots. */
PH.wordHTML = function (raw, opts) {
  const o = opts || {};
  const an = o.colors ? PH.analyze(raw) : { spans: [] };
  const ch = o.chunks ? (o.curChunks || PH.chunks(raw)) : null;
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
