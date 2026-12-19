// Checks the question bank of «اختبار العلوم» (src/sciencetest/bank.js):
//   - every question: a part 0-6, a skill, a question, four different choices (or tf 0/1), a reason, a known table
//   - pictures: emoji from 2021 or earlier (no newer than Emoji 13.1) without joined sequences, drawings that exist in
//     src/science/art.js or src/sciencetest/art.js; > and ? only in a question's picture
//   - numbers in Arabic-Indic digits, as in the book
//   - a test of 20 can be drawn from every single part (one question per group or table, at most 4 «صواب أو خطأ»)
//   - how often the right choice is the longest one (a child should not win by picking the longest)
// usage: node tools/science-test-check.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const ctx = { console };
vm.createContext(ctx);
for (const f of ['src/science/art.js', 'src/sciencetest/art.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'src/sciencetest/bank.js'), 'utf8') + '\n;this.BANK = BANK; this.TABLES = TABLES; this.UNITS = UNITS; this.SKILLS = SKILLS; this.ART = ART;', ctx);
const { BANK, TABLES, UNITS, SKILLS, ART } = ctx;

const errors = [];
const err = (i, m) => errors.push(`#${i} ${BANK[i] ? JSON.stringify(BANK[i].q).slice(0, 70) : ''}: ${m}`);

// Emoji 14.0 and later (2022 on phones), which older phones show as boxes
const NEW_EMOJI = [[0x1FAE0, 0x1FAFF], [0x1FAD7, 0x1FADF], [0x1FAC3, 0x1FAC5], [0x1FAB7, 0x1FABF], [0x1FAA9, 0x1FAAF],
  [0x1FA7B, 0x1FA7F], [0x1F6DD, 0x1F6DF], [0x1F9CC, 0x1F9CC], [0x1F7F0, 0x1F7F0], [0x1F979, 0x1F979], [0x1FA87, 0x1FA8F], [0x1FACE, 0x1FACF], [0x1FADA, 0x1FADB]];
const newEmoji = s => [...s].some(ch => { const c = ch.codePointAt(0); return NEW_EMOJI.some(([a, b]) => c >= a && c <= b); });
const emojis = new Set();

function checkPic(i, p, inQuestion) {
  for (let part of p.split('|')) {
    if (part === '>' || part === '?') { if (!inQuestion) err(i, `${part} in a choice`); continue; }
    if (part.startsWith('svg:')) { if (!ART[part.slice(4)]) err(i, 'no drawing ' + part); continue; }
    part = part.replace(/^(sm|md):/, '');
    if (!/\p{Extended_Pictographic}/u.test(part)) err(i, 'picture is not an emoji: ' + part);
    else if (newEmoji(part)) err(i, 'emoji newer than 2021: ' + part);
    else if (part.includes('\u200d')) err(i, 'a joined emoji (newer phones only): ' + part);
    emojis.add(part);
  }
}
const latin = s => /[0-9]/.test(s);

const seen = new Set();
let longest = 0, texts = 0;
BANK.forEach((b, i) => {
  if (!UNITS[b.u]) err(i, 'part ' + b.u);
  if (!SKILLS[b.k]) err(i, 'skill ' + b.k);
  if (!b.q || !b.q.trim()) err(i, 'no question');
  if (b.tf != null) {
    if (b.o) err(i, 'tf and o together');
    if (b.tf !== 0 && b.tf !== 1) err(i, 'tf is 0 or 1');
  } else if (!Array.isArray(b.o) || b.o.length !== 4) err(i, 'needs four choices');
  else {
    if (new Set(b.o.map(o => o.trim())).size !== 4) err(i, 'two choices are the same');
    b.o.forEach(o => { if (!o.trim()) err(i, 'empty choice'); if (o.startsWith('pic:')) checkPic(i, o.slice(4), false); else if (latin(o)) err(i, 'a Latin digit in a choice: ' + o); });
    if (b.o.some(o => o.startsWith('pic:')) && !b.o.every(o => o.startsWith('pic:'))) err(i, 'mix of picture and word choices');
    if (!b.o[0].startsWith('pic:')) {
      texts++;
      const len = b.o.map(o => o.length), max = Math.max(...len.slice(1));
      if (len[0] > max) longest++;
    }
  }
  if (!b.x || !/[\u0600-\u06ff]/.test(b.x)) err(i, 'no reason');
  if (latin(b.q) || latin(b.x)) err(i, 'a Latin digit in the question or its reason');
  if (b.tb && !TABLES[b.tb]) err(i, 'no table ' + b.tb);
  if (b.g != null && (typeof b.g !== 'string' || !b.g)) err(i, 'a group is a word');
  if (b.pic) checkPic(i, b.pic, true);
  const key = [b.u, b.q, b.o ? b.o[0] : b.tf, b.tb || '', b.pic || ''].join('|');
  if (seen.has(key)) err(i, 'the same question twice');
  seen.add(key);
});
for (const [k, t] of Object.entries(TABLES)) {
  if (!t.title || !t.head.length || !t.rows.length) errors.push(`table ${k}: title, head and rows`);
  t.rows.forEach(r => { if (r.length !== t.head.length) errors.push(`table ${k}: a row of ${r.length} cells under ${t.head.length} heads`); });
  if ([t.title, ...t.head, ...t.rows.flat()].some(latin)) errors.push(`table ${k}: a Latin digit`);
  if (!BANK.some(b => b.tb === k)) errors.push(`table ${k} is used by no question`);
}

// a test of 20 from one part alone
for (const u of Object.keys(UNITS)) {
  const pool = BANK.filter(b => b.u === +u), loose = pool.filter(b => !b.g && !b.tb);
  const groups = new Set(pool.filter(b => b.g || b.tb).map(b => b.g || 'tb:' + b.tb)).size;
  const usable = loose.filter(b => b.tf == null).length + Math.min(4, loose.filter(b => b.tf != null).length) + groups;
  if (usable < 20) errors.push(`part ${u}: only ${usable} questions can go in one test of 20`);
}

const table = {};
for (const b of BANK) { table[b.u] = table[b.u] || {}; table[b.u][b.k] = (table[b.u][b.k] || 0) + 1; }
console.log('questions:', BANK.length, '(«صواب أو خطأ»:', BANK.filter(b => b.tf != null).length + ')', 'tables:', Object.keys(TABLES).length,
  'with a picture:', BANK.filter(b => b.pic || (b.o && b.o[0].startsWith('pic:'))).length);
for (const u of Object.keys(table)) console.log(`  part ${u}: ` + Object.entries(table[u]).map(([k, n]) => `${k} ${n}`).join(', '));
console.log(`the right choice is the longest in ${longest} of ${texts} word questions (${Math.round(longest / texts * 100)}%)`);
console.log('emoji:', [...emojis].join(' '));
if (longest / texts > .45) errors.push('the right choice is the longest too often');
if (errors.length) { console.log('ERRORS:\n  ' + errors.join('\n  ')); process.exit(1); }
console.log('OK');
