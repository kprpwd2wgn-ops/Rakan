/* The spelling brain of Typo Hunters. It needs no page: tools/typo-check.js runs it in node.
   TH.look(word, wrote)   compares what he wrote with a word, sound by sound, and says which Typo did it
   TH.spoil(word)         plausible wrong spellings of a word, for the games
   TH.text(text)          checks free writing: spelling, capitals, end marks, little words that sound the same, small grammar slips
   TH.line(sentence, wrote)  compares a dictated sentence word by word
   A word here is {w: 'elephant', g: 'e:EH l:L e:AH ph:F a:AH n:N t:T', m: [[3, 5]], sp: 'copycat'}: its letters, its sounds
   (src/typo/phones.json), the letters its lesson is about, and the lesson's kind of Typo. */
(function (root) {
'use strict';
const TH = root.TH = {};
const VOW = 'aeiou';
const isV = c => VOW.includes(c);
const uniq = a => [...new Set(a)];
TH.norm = s => String(s || '').replace(/[’‘`´]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();

/* how a sound can be written: what children mix up with the right letters */
const WAYS = {
  AA: 'o a au aw ah oh', AE: 'a ai e', AH: 'u a o e i ou oo uh er y', AO: 'o aw au a ough augh oa al ou or aw ol', AW: 'ou ow au aw ough', AY: 'i y ie igh ai ei uy eye ay ye iy eigh ey', B: 'b bb',
  CH: 'ch tch t c tsh', D: 'd dd ed', DH: 'th d dh v f z', EH: 'e ea a ai ie i ay ae', ER: 'er ir ur or ear ar re our r ure ier yr', EY: 'a ai ay ey ei e eigh ea ae eh', F: 'f ff ph gh fe v', G: 'g gg gh gu', HH: 'h wh hh',
  IH: 'i e y ee ie ea a u', IY: 'e ee ea y ie i ey ei eo ey', JH: 'j g dge ge dg dj gg', K: 'k c ck ch q cc kk', L: 'l ll', M: 'm mm mb', N: 'n nn kn gn', NG: 'ng n nn nk', OW: 'o oa ow oe ou oh ough oo ew', OY: 'oi oy oye oiy', P: 'p pp',
  R: 'r rr wr', S: 's ss c ce se sc z cc', SH: 'sh s ch ti ci ss si', T: 't tt ed d', TH: 'th t f', UH: 'oo u ou o oul', UW: 'oo u ue ew ou ui o oe wo ough', V: 'v ve vv f fe', W: 'w wh u', Y: 'y i', Z: 'z zz s se ze ss es', ZH: 's z g si sh',
  'AH+L': 'le el al il ul ol l all ell', 'SH+AH+N': 'tion sion shun shon shen shin cian ssion tian tien chon chen shan', 'ZH+AH+N': 'sion tion shun shon zhun shen gion', 'CH+AH+N': 'tion chun chen tian shun shon tchen chin sion', 'CH+ER': 'ture cher tcher chur chure tcher tur chir ter shure',
  'W+AH+N': 'one won wun wan on', 'K+S': 'x ks cks cs xs xx ckes kes', 'K+W': 'qu kw cw q cu kwu qw', 'Y+UW': 'u ue ew yoo you yu eau iu ewe oo', 'EH+R': 'air are ear ere eir eyr er ar ayr aer eer ier err aire arr eare', 'IH+R': 'ear eer ere ier ir er eir ire', 'IY+R': 'ear eer ere ier ir er eir',
  'AA+R': 'ar are a arr er or ear aar', 'AO+R': 'or ore oar our oor ar orr aur aw ur oer er', 'AW+ER': 'our ower owr ouer hour owe ouwer', 'IH+D': 'ed id d t ide ad ud', 'AH+D': 'ed id d t ad ud', 'IY+Z': 'ies ees eez ys eys es ie yes eas ises is iez', 'AH+N': 'n en on an in un',
  'T+S': 'zz ts tz z tts dz', 'Y+ER': 'ur er our ure', 'V': 'v ve vv f fe vf', 'IH+Z': 'es iz s is z ez ses', 'AH+Z': 'es iz s is z ez ses', 'Y+AH': 'u you yu yo eu oo', 'AY+ER': 'ire ier yer ir ior ayer iar ira', 'G+Z': 'x gz ks gs xs', 'UH+R': 'ur oor our ure or er',
};
for (const k in WAYS) WAYS[k] = uniq(WAYS[k].split(' '));
/* ways that sound near, not the same: hed is head before it is had */
const OFF = { AE: 'e ai', EH: 'a i ie', IH: 'e ee ea a u', AA: 'au aw ah', IY: 'i', TH: 't f', DH: 'd v f z', V: 'f fe', F: 'v', K: 'ch' };
for (const k in OFF) OFF[k] = OFF[k].split(' ');
const PAIRS = ['pb', 'fv', 'td', 'gk', 'sz', 'bd', 'mn', 'pq', 'jg', 'ck', 'cg', 'gj', 'dt', 'lr', 'vw', 'ye'];
const pair = (a, b) => PAIRS.some(p => p === a + b || p === b + a);
TH.ways = s => WAYS[s] || [];

/* 'e:EH l:L' -> [{l, s, i}]: letter teams with their sound and place in the word */
const cut = TH.cut = g => { let i = 0; return String(g || '').split(' ').filter(Boolean).map(x => { const k = x.lastIndexOf(':'), o = { l: x.slice(0, k), s: x.slice(k + 1), i }; i += o.l.length; return o; }); };
/* a word with no sounds of its own (one he added himself): letter by letter, with the usual teams kept together */
const TEAMS = ['tch', 'dge', 'igh', 'sh', 'ch', 'th', 'wh', 'ph', 'ck', 'ng', 'qu', 'kn', 'wr', 'ee', 'ea', 'ai', 'ay', 'oa', 'ow', 'ou', 'oo', 'oi', 'oy', 'au', 'aw', 'ar', 'or', 'er', 'ir', 'ur'];
const LETTER = { a: 'AE', b: 'B', c: 'K', d: 'D', e: 'EH', f: 'F', g: 'G', h: 'HH', i: 'IH', j: 'JH', k: 'K', l: 'L', m: 'M', n: 'N', o: 'AA', p: 'P', q: 'K', r: 'R', s: 'S', t: 'T', u: 'AH', v: 'V', w: 'W', x: 'K+S', y: 'IY', z: 'Z' };
const TSOUND = { tch: 'CH', dge: 'JH', igh: 'AY', sh: 'SH', ch: 'CH', th: 'TH', wh: 'W', ph: 'F', ck: 'K', ng: 'NG', qu: 'K+W', kn: 'N', wr: 'R', ee: 'IY', ea: 'IY', ai: 'EY', ay: 'EY', oa: 'OW', ow: 'OW', ou: 'AW', oo: 'UW', oi: 'OY', oy: 'OY', au: 'AO', aw: 'AO', ar: 'AA+R', or: 'AO+R', er: 'ER', ir: 'ER', ur: 'ER' };
TH.sounds = w => TH.guess(w);                                               // text.js knows the real sounds of the usual words
TH.guess = w => {
  const low = w.toLowerCase(), out = [];
  for (let i = 0; i < w.length;) {
    const t = TEAMS.find(x => low.startsWith(x, i)) || (low[i] === low[i + 1] && /[a-z]/.test(low[i]) ? low.slice(i, i + 2) : low[i]);
    const quietE = t === 'e' && i === w.length - 1 && w.length > 2 && !isV(low[i - 1]);
    out.push(w.slice(i, i + t.length) + ':' + (quietE ? '-' : TSOUND[t] || LETTER[t[0]] || '-'));
    i += t.length;
  }
  return out.join(' ');
};

/* The cheapest way to read what he wrote as the sounds of the word. Each step: {t, g (first team), n (teams), a, b (his letters)}.
   ok right · same another spelling of that sound · dbl one or two letters · quiet a quiet letter left out · miss a team left out ·
   part some letters of a team left out · vow another vowel · flip a consonant's neighbour · cons another consonant ·
   turn the letters of a team turned round · swap two teams changed places · extra letters too many */
function align(teams, a) {
  const n = teams.length, m = a.length, T = teams.map(t => t.l.toLowerCase());
  // «rane»: the quiet e at his end makes the vowel long, so it fits rain better than ran; «caik» needs no e at the end
  const magic = /[aeiou](?:[^aeiou]|ch|th|sh)e$/.test(a), LONG = /^(EY|IY|AY|OW|UW|Y\+UW|AO\+R|EH\+R|IH\+R|AA\+R|AY\+ER)$/, SHORTV = /^(AE|EH|IH|AA|AH|UH)$/, NAME = { a: /EY/, e: /IY/, i: /AY/, o: /OW/, u: /UW/ };
  const own = magic && a[/(?:ch|th|sh)e$/.test(a) ? m - 4 : m - 3]; let lastV = ''; for (const t of teams) if (t.s !== '-' && /^[aeiouy]/.test(t.l.toLowerCase())) lastV = t.s;
  const long2 = /[aeiou][aeiouyw][^aeiou]+$/.test(a);
  // letters that make this sound only in some places: c says s before e, i, y; kn and wh stand at the start; re at the end
  const odd = (x, s, i, j, k) => {
    const nx = a[j + k] || '', soft = nx && 'eiy'.includes(nx);
    return (x === 're' && i < n - 1) || (x === 'c' && s === 'S' && !soft) || (/^(kn|gn|wr|wh)$/.test(x) && j) || (x === 'ed' && s === 'D' && isV(a[j - 1] || 'a')) ? 0.4 : (x === 'g' && s === 'JH' && !soft) || (x === 'c' && s === 'K' && soft) ? 0.2 : 0;
  };
  const best = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(null));
  best[0][0] = { c: 0 };
  const put = (i, j, c, step, from) => { if (!best[i][j] || c < best[i][j].c - 1e-9) best[i][j] = { c, step, from }; };
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
    const here = best[i][j];
    if (!here) continue;
    if (j < m) {                                                     // a letter too many
      const twin = a[j] === a[j - 1] || a[j] === a[j + 1];
      put(i, j + 1, here.c + (twin ? 0.65 : j === m - 1 && a[j] === 'e' && i === n && !isV(a[j - 1]) ? (!magic ? 0.6 : NAME[own] && NAME[own].test(lastV) ? 0.12 : LONG.test(lastV) ? 0.45 : SHORTV.test(lastV) ? 1.25 : 1.02) : j === 0 ? 1.5 : isV(a[j]) && (isV(a[j - 1] || '') || isV(a[j + 1] || '')) ? 1.2 : 1.02), { t: 'extra', g: i, n: 0, a: j, b: j + 1 }, [i, j]);
    }
    if (i === n) continue;
    const g = T[i], s = teams[i].s, ways = WAYS[s] || [], q = s === '-';
    put(i + 1, j, here.c + (q ? (g === 'e' && i === n - 1 ? (long2 ? 0.35 : 0.62) : 0.7) : s === 'AH' && g.length === 1 && i ? 0.8 : 0.98 + 0.3 * (g.length - 1)), { t: q ? 'quiet' : 'miss', g: i, n: 1, a: j, b: j }, [i, j]);
    for (let k = 1; k <= Math.min(m - j, Math.max(g.length + 2, 4)); k++) {
      const x = a.substr(j, k);
      let c = null, t = '';
      if (x === g) { c = 0; t = 'ok'; }
      else if (x + x === g || g + g === x) { c = 0.45; t = 'dbl'; }
      else if (g.length > 1 && x.length === g.length && [...x].sort().join('') === [...g].sort().join('')) { c = 0.62; t = 'turn'; }
      else if (ways.includes(x)) { c = 0.6 + 0.02 * ways.indexOf(x) + 0.05 * Math.abs(x.length - g.length) + (OFF[s] && OFF[s].includes(x) ? 0.15 : 0) + odd(x, s, i, j, k); t = 'same'; }
      else if (g.length > x.length && sub(x, g)) { c = 0.7 + 0.2 * (g.length - x.length - 1); t = 'part'; }
      else if (k === 1 && g.length === 1 && isV(x) && (isV(g) || g === 'y')) { c = 1; t = 'vow'; }
      else if (k === 1 && g.length === 1 && pair(x, g)) { c = /^(pb|bp|fv|vf)$/.test(x + g) ? 0.75 : 0.9; t = 'flip'; }
      else if (k === 1 && g.length === 1 && !isV(x) && !isV(g) && x !== "'" && g !== "'") { c = 1.4; t = 'cons'; }
      else if (k === 1 && g.length === 1 && x !== "'" && g !== "'") { c = 1.5; t = 'cons'; }
      else if (k <= 3 && g.length > 1 && [...x].every(ch => isV(ch) || ch === 'y' || ch === 'w') && isV(g[0])) { c = 1.05; t = 'vow'; }
      else if (k === 2 && g.length === 2 && !isV(g[0]) && /^(sh|ch|th|ph|wh|ck|gh)$/.test(x) && (x[0] === g[0] || x[1] === g[1])) { c = 1; t = 'cons'; }
      else if (k === 1 && g.length === 2 && g[0] === g[1] && pair(x, g[0])) { c = 1.05; t = 'flip'; }
      else if (k === 2 && g.length === 2 && g[0] === g[1] && x[0] === x[1] && pair(x[0], g[0])) { c = 0.8; t = 'flip'; }
      else if (k === 1 && g.length > 1 && !isV(x) && !isV(g[0]) && x !== "'") { c = 1.4 + 0.15 * (g.length - 1); t = 'cons'; }
      if (c !== null) put(i + 1, j + k, here.c + c, { t, g: i, n: 1, a: j, b: j + k }, [i, j]);
    }
    if (i + 1 < n) {                                                 // two teams changed places
      const y = T[i + 1] + T[i];
      if (T[i] !== T[i + 1] && a.startsWith(y, j)) put(i + 2, j + y.length, here.c + 0.72, { t: 'swap', g: i, n: 2, a: j, b: j + y.length }, [i, j]);
    }
  }
  const steps = [];
  for (let i = n, j = m; i || j;) { const b = best[i][j]; steps.unshift(b.step); [i, j] = b.from; }
  return { cost: best[n][m].c, steps };
}
TH.near = (g, wrote) => align(cut(g), wrote).cost;          // how far what he wrote is from a word with these sounds
const minus = (g, x) => { let i = 0, o = ''; for (const ch of g) if (ch === x[i]) i++; else o += ch; return o; };   // the letters of g that x does not have
const sub = (x, g) => { let i = 0; for (const ch of g) if (ch === x[i]) i++; return i === x.length; };   // x is g with letters left out

const NATURAL = { same: 'copycat', dbl: 'twinzy', quiet: 'hush', miss: 'nibbler', part: 'nibbler', vow: 'wobbler', flip: 'flipper', cons: 'flipper', turn: 'swapper', swap: 'swapper', extra: 'sticky' };
/* where the mistake is in the letters the lesson is about, the lesson's own Typo did it, if it can do that kind of thing */
const CAN = {
  copycat: ['same', 'vow', 'part', 'cons', 'extra'], nibbler: ['miss', 'part', 'same', 'quiet', 'vow'], twinzy: ['dbl', 'extra', 'miss'], swapper: ['turn', 'swap'], hush: ['quiet', 'miss', 'part', 'same', 'extra'],
  snatch: ['quiet', 'miss', 'extra', 'same'], wobbler: ['vow', 'same'], flipper: ['flip', 'same', 'cons'], tailer: ['same', 'miss', 'part', 'extra', 'vow', 'dbl', 'quiet', 'cons'], sticky: ['extra', 'dbl'], shrinky: ['miss'],
};
const BRITISH = { gray: 'grey', neighbor: 'neighbour', colorful: 'colourful', favorite: 'favourite', center: 'centre', color: 'colour' };

/* words that sound the same */
const HOMO = ('write right,know no,buy by bye,meet meat,week weak,sea see,son sun,hole whole,there their they\'re,to too two,your you\'re,here hear,its it\'s,where wear ware,one won,four for,eight ate,hour our,night knight,plane plain,tail tale,' +
  'sail sale,flower flour,piece peace,road rode,which witch,weather whether,new knew,blue blew,red read,be bee,eye i,dear deer,bear bare,pear pair pare,hair hare,stairs stares,through threw,would wood,wait weight,way weigh,made maid,mail male,rain reign,knot not,' +
  'nose knows,cell sell,cent sent scent,steal steel,heal heel,great grate,break brake,board bored,allowed aloud,beach beech,some sum,rap wrap,aunt ant,thyme time,toe tow,threw through,cereal serial,ring wring,rose rows,role roll,shore sure,soar sore,stationary stationery,waist waste,vain vein,groan grown,knight night,none nun,past passed,peak peek,pole poll,pour poor pore,course coarse,tide tied,find fined,mist missed,guest guessed').split(',').map(x => x.split(' '));
TH.twins = w => uniq(HOMO.filter(g => g.includes(w.toLowerCase())).flat()).filter(x => x !== w.toLowerCase());

TH.look = (word, wrote, opt = {}) => {
  const w = word.w, a = TH.norm(wrote), lw = w.toLowerCase(), la = a.toLowerCase();
  if (a === w || (opt.anyCase && la === lw)) return { ok: true };
  if (BRITISH[lw] && BRITISH[lw] === la) return { ok: true, british: true };
  const teams = cut(word.g || TH.sounds(w)), whole = [{ sp: 'shrinky', t: 'cap', g: 0, n: teams.length, a: 0, b: a.length }];
  if (la === lw) return { ok: false, sp: 'shrinky', kind: w[0] !== w[0].toLowerCase() || w.includes('I') ? 'cap' : 'nocap', bad: whole, teams, letters: letters(a, whole, w) };
  if (/\s|-/.test(a) && la.replace(/[\s-]/g, '') === lw) return { ok: false, sp: 'sticky', kind: 'space', bad: [{ sp: 'sticky', t: 'space', a: a.search(/[\s-]/), b: a.search(/[\s-]/) + 1, g: 0, n: 0 }], teams, letters: [...a].map(ch => ({ c: ch === ' ' ? '␣' : ch, bad: /[\s-]/.test(ch) })) };
  if (la.replace(/'/g, '') === lw.replace(/'/g, '')) {
    const at = lw.indexOf("'"), own = la.indexOf("'");
    return { ok: false, sp: 'shrinky', kind: at < 0 ? 'noapos' : 'apos', bad: [{ sp: 'shrinky', t: 'apos', g: 0, n: 0, a: own < 0 ? at : own, b: own < 0 ? at : own + 1 }], teams, letters: [...a].map((c, i) => ({ c, bad: i === own, gap: own < 0 && i === at })) };
  }
  if (TH.twins(w).includes(la)) return { ok: false, sp: 'copycat', kind: 'homo', bad: [{ sp: 'copycat', t: 'homo', g: 0, n: teams.length, a: 0, b: a.length }], teams, letters: [...a].map(c => ({ c, bad: true })), other: la };
  const r = align(teams, la), bad = [];
  for (const s of r.steps) {
    if (s.t === 'ok') continue;
    const from = s.g < teams.length ? teams[s.g].i : w.length, to = s.n ? teams[s.g + s.n - 1].i + teams[s.g + s.n - 1].l.length : from;
    const right = w.slice(from, to), wrong = a.slice(s.a, s.b), marked = (word.m || []).some(([x, y]) => (to > x && from < y) || (s.t === 'extra' && from >= x && from <= y));
    let sp = NATURAL[s.t];
    if (s.t === 'quiet' && right === 'e') sp = from >= w.length - 1 || word.sp === 'snatch' ? 'snatch' : 'hush';
    if (s.t === 'extra' && wrong === 'e' && s.a === a.length - 1) sp = 'snatch';
    if (s.t === 'extra' && (wrong === a[s.a - 1] || wrong === a[s.b])) sp = 'twinzy';
    const low = right.toLowerCase(), lx = wrong.toLowerCase(), left = s.t === 'same' && lx.length < low.length && sub(lx, low), more = s.t === 'same' && lx.length > low.length && sub(low, lx);
    if (left && low[0] !== low[1] && (!/[aeiou]/.test(low) || !/[aeiouy]/.test(lx))) sp = 'nibbler';
    if (marked && word.sp && CAN[word.sp] && CAN[word.sp].includes(s.t)) sp = word.sp === 'hush' && s.t === 'same' && !left ? 'copycat' : word.sp;
    if (marked && word.sp === 'sticky' && more) sp = 'sticky';
    bad.push({ sp, t: s.t, g: s.g, n: s.n, a: s.a, b: s.b, from, to, right, wrong, marked, lost: left || s.t === 'part' ? minus(low, lx) : '', more: more ? minus(lx, low) : '' });
  }
  // a letter left out next to the same letter added is one change of place: «pepole» for «people»
  if (bad.length === 2 && bad.some(x => x.t === 'extra') && bad.some(x => x.t === 'miss' || x.t === 'quiet' || x.t === 'part' || (x.t === 'same' && x.lost)) && [...la].sort().join('') === [...lw].sort().join('')) bad.forEach(x => { x.sp = 'swapper'; });
  const far = la.length === 0 || r.cost > Math.max(1.9, 0.42 * teams.length) || bad.length > 3;
  const main = bad.find(x => x.marked) || bad[0];
  return { ok: false, sp: far ? 'far' : main.sp, kind: main.t, main, bad, teams, cost: r.cost, letters: letters(a, bad, w) };
};
/* his letters, each marked right or wrong, with a gap where something is missing */
function letters(a, bad, w) {
  const out = [];
  const capOnly = bad.length === 1 && bad[0].t === 'cap';
  for (let i = 0; i <= a.length; i++) {
    const gap = bad.some(x => x.a === x.b && x.a === i && x.t !== 'space');
    if (i === a.length) { if (gap) out.push({ c: '', bad: true, gap: true }); break; }
    out.push({ c: a[i], bad: capOnly ? a[i] !== w[i] : bad.some(x => i >= x.a && i < x.b), gap });
  }
  return out;
}

/* short sentences that explain the mistakes, shown after the second try: one for each spoiled part, three at most */
const q = s => `<b class="lt">${esc(s)}</b>`;
TH.why = (word, r) => {
  const w = word.w;
  switch (r.kind) {
    case 'cap': return [w === 'I' || /^I'/.test(w) ? `The word ${q('I')} is always a capital letter.` : `${q(w)} is a name, so it starts with a capital letter.`];
    case 'nocap': return ['No capital letter here. Capitals are for names and for the start of a sentence.'];
    case 'space': return [`It is one word. No space inside ${q(w)}.`];
    case 'apos': return [`The little mark sits where a letter is lost: ${q(w)}.`];
    case 'noapos': return [`No little mark here: ${q(w)}.`];
    case 'homo': return [`${q(r.other)} sounds the same, but it means something else. Here we need ${q(w)}.`];
  }
  if (r.sp === 'far' && r.bad.length > 3) return [`Look at it piece by piece: ${q((word.c && word.c.length > 1 ? word.c : r.teams.map(t => t.l)).join(' · '))}.`];
  if (r.bad.length === 2 && r.bad.every(x => x.sp === 'swapper' && x.t !== 'swap' && x.t !== 'turn')) return [`You have all the letters, but not in the right order: ${q(w)}.`];
  return uniq(r.bad.map(m => why1(word, m))).slice(0, 3);
};
function why1(word, m) {
  const w = word.w, R = m.right, X = m.wrong, vowels = /^[aeiouyw]+$/i.test(R);
  switch (m.sp) {
    case 'copycat': return m.t === 'vow' || m.t === 'cons' ? `Not ${q(X)}. In ${q(w)} we write ${q(R)}.` : m.t === 'extra' ? `There is no ${q(X)} here in ${q(w)}.` : m.t === 'part' ? `${q(R)} is a team. Do not lose the ${q(m.lost || R)}!` : `${q(X)} can sound the same, but in ${q(w)} we write ${q(R)}.`;
    case 'nibbler': return m.lost && m.lost.length < R.length ? `Somebody ate the ${q(m.lost)}! We write ${q(R)}.` : `Somebody ate a letter! Here we need ${q(R)}.`;
    case 'twinzy': return m.t === 'extra' ? `Only one ${q(X)} here.` : /^(.)\1$/i.test(R) ? `Two of them here: ${q(R)}.` : R.length === 1 ? (m.t === 'dbl' ? `Only one ${q(R)} here.` : `Here we need ${q(R)}.`) : `Here we write ${q(R)}.`;
    case 'swapper': return `The letters changed places. It is ${q(R)}, not ${q(X)}.`;
    case 'hush': return m.t === 'extra' ? `There is no ${q(X)} here in ${q(w)}.` : `You cannot hear it, but it is there: ${q(m.lost && !vowels ? m.lost : R)}.`;
    case 'snatch': return m.t === 'extra' ? `No ${q('e')} here.` : m.t === 'quiet' ? `The quiet ${q('e')} has a job. Do not lose it!` : `Here we write ${q(R)}.`;
    case 'wobbler': return `The vowel is ${q(R)}, not ${q(X)}. Say it slowly.`;
    case 'flipper': return `It is ${q(R)}, not ${q(X)}. Say it slowly and feel your mouth.`;
    case 'tailer': return `Look at the end: ${q(w.slice(word.m && word.m.length ? word.m[word.m.length - 1][0] : m.from))}.`;
    case 'sticky': return m.t === 'dbl' && X.length > R.length ? `Only one ${q(R)} here.` : m.t === 'extra' ? `Take out the ${q(X)}.` : m.more ? `Take out the ${q(m.more)}. We write ${q(R)}.` : `Here we write ${q(R)}.`;
  }
  return `Here we write ${q(R)}.`;
}
const esc = TH.esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ---------- wrong spellings that look right, for the games ---------- */
const RUDE = /shit|sht|shart|cuk|kuk|cum|suk|suck|fuk|fuc|fack|dik|dic$|cok|coc$|kok$|cunt|kunt|^ass|ass$|arse|tits|titt|fag|nig|sex|seks|piss|pis$|pus|slut|hor$|hore|whor|crap|krap|damn|bich|bitch|pee$|^pee|poop|fart|turd|penis|rape|anus|kil|die$|dum|hell$|boob|nud|porn|pig|beer|wine|vodk|devil|satan|gun$/;
const EASY = {   // the wrong spellings children really write for a team, most usual first
  same: { ph: ['f'], gh: ['f'], ck: ['k', 'c'], c: ['k', 's'], k: ['c', 'ck'], ch: ['sh', 'tch', 'c'], tch: ['ch'], sh: ['ch', 's'], dge: ['j', 'ge'], ge: ['j', 'g'], g: ['j'], j: ['g'], wh: ['w'], w: ['wh'], s: ['c', 's'], ce: ['s', 'se'], se: ['s', 'z', 'ce'],
    ee: ['ea', 'e', 'i'], ea: ['ee', 'e'], ai: ['ay', 'a', 'ae'], ay: ['ai', 'a', 'ey'], oa: ['ow', 'o', 'oe'], ow: ['oa', 'o', 'ou'], ou: ['ow', 'au'], oo: ['u', 'ou', 'o'], oi: ['oy'], oy: ['oi'], au: ['aw', 'o'], aw: ['au', 'o'], igh: ['i', 'ie'], y: ['i', 'ie', 'ee'], ie: ['ei', 'e'], ey: ['y', 'ee'],
    er: ['ir', 'ur', 'ar'], ir: ['er', 'ur'], ur: ['er', 'ir'], or: ['ar', 'ore'], ar: ['or', 'a'], air: ['are', 'ear'], are: ['air', 'ear'], ear: ['eer', 'air', 'are'], le: ['el', 'al'], el: ['le', 'al'], al: ['le', 'el'], tion: ['shun', 'sion', 'shon'], sion: ['tion', 'shun'], ture: ['cher', 'chur'], augh: ['au', 'ough'], ough: ['augh', 'o'], eigh: ['ay', 'a', 'ai'], ed: ['d', 't'], ies: ['ys', 'ies'], x: ['ks', 'cks'], qu: ['kw', 'q'], ere: ['ear', 'are'], eir: ['ier', 'air'], ew: ['oo', 'u'], ue: ['oo', 'u'], ui: ['u', 'oo'], f: ['ph', 'ff'], z: ['s'], our: ['or', 'ower'], one: ['won'], eo: ['ee', 'e'], ve: ['v'], u: ['oo', 'o'] },
  vow: { a: ['e', 'u'], e: ['i', 'a'], i: ['e'], o: ['u', 'a'], u: ['o', 'a'] }, flip: { p: 'b', b: 'p', f: 'v', v: 'f', d: 't', t: 'd' },
};
TH.spoil = (word, max = 6) => {
  const w = word.w, teams = cut(word.g || TH.sounds(w)), out = [], seen = new Set([w.toLowerCase()]);
  const add = (i, x, sp, score) => {
    const t = teams[i], v = w.slice(0, t.i) + x + w.slice(t.i + t.l.length), l = v.toLowerCase();
    if (seen.has(l) || l.length < 2 || /(.)\1\1/.test(l) || RUDE.test(l.replace(/'/g, '')) || (TH.known && TH.known(l)) || /^(.)\1/.test(l) || /[^aeiouy']{5}/.test(l)) return;
    seen.add(l);
    const marked = (word.m || []).some(([a, b]) => t.i < b && t.i + t.l.length > a);
    out.push({ w: v, sp, s: score + (marked ? 3 : 0) });
  };
  teams.forEach((t, i) => {
    const l = t.l.toLowerCase(), last = i === teams.length - 1;
    if (t.s === '-') { add(i, '', l === 'e' && last ? 'snatch' : l === "'" ? 'shrinky' : 'hush', 2.4); return; }
    const next = i < teams.length - 1 ? teams[i + 1].l[0].toLowerCase() : '', soft = 'eiy'.includes(next) && next;
    (EASY.same[l] || []).forEach((x, k) => { const at = (WAYS[t.s] || []).indexOf(x); if (at < 0 || at > 5 && x.length < 3 && !/^(sh|c|s|z)$/.test(x) || (x === 'j' && last) || (x === 'c' && !!soft !== (t.s === 'S')) || (x === 'ck' && i < 2) || (x === 'ph' && k === 0 && l === 'f' && i) || (l === 'j' && !soft) || (last && /^(oa|ou|oi|ai)$/.test(x))) return; add(i, x, x.length < l.length && sub(x, l) && !/[aeiou]/.test(l) ? 'nibbler' : 'copycat', (l === 'f' || l === 'w' ? 0.6 : 2) - 0.5 * k); });
    if (/^([a-z])\1$/.test(l) && !isV(l[0])) add(i, l[0], 'twinzy', 2);
    if (l.length === 1 && !isV(l) && i > 0 && !last && isV((teams[i - 1].l.slice(-1) || '').toLowerCase()) && teams[i - 1].l.length === 1 && isV(teams[i + 1].l[0]) && 'bdglmnprt'.includes(l)) add(i, l + l, 'twinzy', 1);
    if (l.length === 1 && isV(l) && ['AH', 'EH', 'IH', 'AE', 'AA'].includes(t.s)) EASY.vow[l].forEach((x, k) => add(i, x, 'wobbler', 1.1 - 0.3 * k));
    if (EASY.flip[l]) add(i, EASY.flip[l], 'flipper', 0.7);
    if (l.length === 2 && isV(l[0]) && isV(l[1]) && l[0] !== l[1]) add(i, l[1] + l[0], 'swapper', 1.6);
    if (l === 'le') add(i, 'el', 'swapper', 2);
    if (l === 'r' && i > 0 && !last && isV(teams[i - 1].l.slice(-1))) add(i, '', 'nibbler', 0.4);
    if ((l === 'n' || l === 'l' || l === 'r') && i > 0 && !last) add(i, '', 'nibbler', 0.5);
  });
  // what children really write: the lists of text.js (wensday, becos, nite), makeing, happyer, babys, carefull, piza
  const real = (v, k = 0) => { const l = v.toLowerCase(); if (l === w.toLowerCase() || RUDE.test(l) || (TH.known && TH.known(l) === true)) return; const at = out.findIndex(x => x.w.toLowerCase() === l), r = TH.look(word, v); if (r.ok) return; if (at >= 0) out.splice(at, 1); seen.add(l); out.push({ w: v, sp: r.sp === 'far' ? 'copycat' : r.sp, s: 5.3 - 0.3 * k }); };
  const low = w.toLowerCase(), cap = v => w[0] !== low[0] ? v[0].toUpperCase() + v.slice(1) : v, is = v => TH.known && TH.known(v) === true; let m;
  ((TH.kids && TH.kids[low]) || []).slice(0, 4).forEach((v, k) => real(cap(v), k));
  if ((m = /^(.+)ing$/.exec(low)) && !is(m[1]) && is(m[1] + 'e')) real(cap(m[1] + 'eing'));
  if ((m = /^(.+)i(er|est|ed|es)$/.exec(low)) && is(m[1] + 'y')) real(cap(m[1] + (m[2] === 'es' ? 'ys' : 'y' + m[2])));
  if (/ful$/.test(low)) real(w + 'l');
  if (/[^e]ight$/.test(low)) real(w.slice(0, -4) + 'ite');
  if ((m = /([b-df-hj-np-tv-z])\1/.exec(low))) real(w.slice(0, m.index) + w.slice(m.index + 1), 1);
  if (out.length < 3) for (let i = 0; i < w.length - 1; i++) {        // short words: the last letter doubled, an e too many, two letters change places
    const t = { i, l: w[i] }, tries = [[w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2), 'swapper', i ? 0.2 : 0.02], [w + w[w.length - 1], 'twinzy', /[^aeiou][aeiou][bdfglmnprt]$/.test(low) ? 0.4 : 0.01], [w.slice(0, i + 1) + w[i] + w.slice(i + 1), 'twinzy', i ? 0.1 : 0.01], [w + 'e', 'snatch', 0.3]];
    for (const [v, sp, sc] of tries) { const x = v.toLowerCase(); if (w[i] !== "'" && w[i + 1] !== "'" && !seen.has(x) && !RUDE.test(x) && !(TH.known && TH.known(x)) && !/^(.)\1/.test(x)) { seen.add(x); out.push({ w: v, sp, s: sc, t }); } }
  }
  return out.sort((a, b) => b.s - a.s).slice(0, max).map(({ w, sp }) => ({ w, sp }));
};
if (typeof module !== 'undefined' && module.exports) module.exports = TH;
})(typeof window !== 'undefined' ? window : globalThis);
