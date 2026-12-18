// Checks the question bank of «اختبار We Can! 3» (src/wecantest/bank.js) and lists the English clips it needs.
//   - every question: a unit 1-6, a skill, a question, four different choices, an Arabic reason, a known text or picture
//   - pictures: emoji from 2021 or earlier (Emoji 13.1), drawings that exist in src/wecan/art.js, clocks and cards that parse
//   - listening: each line must have Sara's clip sara/voices/<sha1(text)[:12]>.mp3 (en-US-SaraNeural, since 18 Dec 2026);
//     the missing ones are written to we-can-3-test-en-lines.json, to record with:
//     python3 tools/english-voices.py we-can-3-test-en-lines.json --out sara/voices
//   - a test of 20 can be drawn from every single unit
// usage: node tools/wecan-test-check.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const ctx = { console };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'src/wecan/art.js'), 'utf8') + '\n;this.ART = ART;', ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'src/wecantest/bank.js'), 'utf8') + '\n;this.BANK = BANK; this.TEXTS = TEXTS; this.UNITS = UNITS; this.SKILLS = SKILLS;', ctx);
const { BANK, TEXTS, UNITS, SKILLS, ART } = ctx;

const errors = [];
const err = (i, m) => errors.push(`#${i} ${BANK[i] ? JSON.stringify(BANK[i].q).slice(0, 60) : ''}: ${m}`);

// Emoji 14.0 and later (2022 on phones), which older phones show as boxes
const NEW_EMOJI = [[0x1FAE0, 0x1FAFF], [0x1FAD7, 0x1FADF], [0x1FAC3, 0x1FAC5], [0x1FAB7, 0x1FABF], [0x1FAA9, 0x1FAAF],
  [0x1FA7B, 0x1FA7F], [0x1F6DD, 0x1F6DF], [0x1F9CC, 0x1F9CC], [0x1F7F0, 0x1F7F0], [0x1F979, 0x1F979], [0x1FA87, 0x1FA8F], [0x1FACE, 0x1FACF], [0x1FADA, 0x1FADB]];
const newEmoji = s => [...s].some(ch => { const c = ch.codePointAt(0); return NEW_EMOJI.some(([a, b]) => c >= a && c <= b); });

function checkPic(i, p) {
  for (const part of p.split('|')) {
    if (part.startsWith('svg:')) { if (!ART[part.slice(4)]) err(i, 'no drawing ' + part); }
    else if (part.startsWith('clock:')) { const m = part.slice(6).match(/^(\d{1,2}):(\d\d)$/); if (!m || +m[1] < 1 || +m[1] > 12 || +m[2] > 59) err(i, 'bad clock ' + part); }
    else if (part.startsWith('card:')) { if (!part.slice(5)) err(i, 'empty card'); }
    else if (!/\p{Extended_Pictographic}/u.test(part)) err(i, 'picture is not an emoji: ' + part);
    else if (newEmoji(part)) err(i, 'emoji newer than 2021: ' + part);
  }
}

const sha = t => crypto.createHash('sha1').update(t, 'utf8').digest('hex').slice(0, 12);
const seen = new Set(), say = new Map();
BANK.forEach((b, i) => {
  if (!UNITS[b.u]) err(i, 'unit ' + b.u);
  if (!SKILLS[b.k]) err(i, 'skill ' + b.k);
  if (!b.q || !b.q.trim()) err(i, 'no question');
  if (!Array.isArray(b.o) || b.o.length !== 4) err(i, 'needs four choices');
  else {
    if (new Set(b.o.map(o => o.trim().toLowerCase())).size !== 4) err(i, 'two choices are the same');
    b.o.forEach(o => { if (!o.trim()) err(i, 'empty choice'); if (o.startsWith('pic:')) checkPic(i, o.slice(4)); });
    if (b.o.some(o => o.startsWith('pic:')) && !b.o.every(o => o.startsWith('pic:'))) err(i, 'mix of picture and word choices');
  }
  if (!b.x || !/[\u0600-\u06ff]/.test(b.x)) err(i, 'no Arabic reason');
  if ((b.x.match(/‹/g) || []).length !== (b.x.match(/›/g) || []).length) err(i, 'unbalanced ‹ › in the reason');
  if (b.t && !TEXTS[b.t]) err(i, 'no text ' + b.t);
  if (b.pic) checkPic(i, b.pic);
  if ((b.k === 'l') !== !!b.say) err(i, 'listening questions, and only they, have say');
  if (b.say) say.set(b.say, sha(b.say));
  const key = b.u + '|' + b.q + '|' + b.o[0] + '|' + (b.t || '') + '|' + (b.say || '') + '|' + (b.pic || '');
  if (seen.has(key)) err(i, 'the same question twice');
  seen.add(key);
  if (b.q.includes('___') && b.o.some(o => o.startsWith('pic:'))) err(i, 'a gap with picture choices');
});

// a test of 20 from one unit: at most 2 listening, one question per text
for (const u of Object.keys(UNITS)) {
  const pool = BANK.filter(b => b.u === +u);
  const texts = new Set(pool.filter(b => b.t).map(b => b.t)).size;
  const usable = pool.filter(b => !b.t && b.k !== 'l').length + texts + Math.min(2, pool.filter(b => b.k === 'l').length);
  if (usable < 20) errors.push(`unit ${u}: only ${usable} questions can go in one test of 20`);
}

const missing = [...say].filter(([t, id]) => !fs.existsSync(path.join(ROOT, 'sara/voices', id + '.mp3'))).map(([t]) => t);
const out = path.join(ROOT, 'we-can-3-test-en-lines.json');
if (missing.length) fs.writeFileSync(out, JSON.stringify({ voice: 'en-US-SaraNeural', lufs: -16.0, lines: missing }, null, 1) + '\n');
else if (fs.existsSync(out)) fs.unlinkSync(out);

const table = {};
for (const b of BANK) { table[b.u] = table[b.u] || {}; table[b.u][b.k] = (table[b.u][b.k] || 0) + 1; }
console.log('questions:', BANK.length, 'texts:', Object.keys(TEXTS).length, 'listening lines:', say.size);
for (const u of Object.keys(table)) console.log(`  unit ${u}: ` + Object.entries(table[u]).map(([k, n]) => `${k} ${n}`).join(', '));
console.log('clips:', say.size - missing.length, 'recorded,', missing.length, 'to record' + (missing.length ? ' (we-can-3-test-en-lines.json)' : ''));
console.log('clip files:', [...say.values()].map(id => `sara/voices/${id}.mp3`).join(' '));
if (errors.length) { console.log('ERRORS:\n  ' + errors.join('\n  ')); process.exit(1); }
console.log('OK');
