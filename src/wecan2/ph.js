/* The letter rules behind a word's card: which letters of a word work as a team, are silent or are a word ending, and how a long
   word is cut into chunks. Taken on 23 Dec 2026 from the reading program (src/read/js/engine.js, as it was on 19 Dec 2026) and
   kept here on its own, because letters.js (SAYS, LIKE, CUT) and PH_AR in windows.js were checked against it word by word. */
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
