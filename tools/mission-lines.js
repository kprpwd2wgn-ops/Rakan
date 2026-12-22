// يكتب mission-lines.json من جمل «نداء المهمة» في src/mission/ready.js، ويتأكد أن كل كلمة مشكولة وأن الرموز من ٢٠٢١ أو قبلها.
// بعده: python3 tools/game-voices.py mission-lines.json --out mission/voices   (يسجّل الجمل التي تغيّرت فقط)
// usage: node tools/mission-lines.js
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const { READY, LINES, PICS } = new Function(fs.readFileSync(path.join(root, 'src/mission/ready.js'), 'utf8') + ';return{READY,LINES,PICS}')();
const lines = [...Object.entries(LINES), ...READY.map(r => [r[0], r[3]])], bad = [];
const ids = lines.map(l => l[0]); ids.forEach((id, i) => { if (ids.indexOf(id) !== i) bad.push('المعرّف مكرر: ' + id); });
for (const [id, text] of lines) for (const w of text.match(/[\u0621-\u0652\u0670]+/g)) if (!/[\u064b-\u0652\u0670]/.test(w)) bad.push(id + ': كلمة بلا تشكيل: ' + w);
for (const e of [...READY.map(r => r[1]), ...PICS]) if (/[\u{1FAE8}-\u{1FAFF}\u{1FA75}-\u{1FA77}\u{1F6DC}\u{1FACE}\u{1FACF}\u{1FABB}-\u{1FABF}\u{1FA87}-\u{1FA8F}]/u.test(e)) bad.push('رمز أحدث من ٢٠٢١: ' + e);
if (bad.length) { console.log(bad.join('\n')); process.exit(1); }
fs.writeFileSync(path.join(root, 'mission-lines.json'), JSON.stringify({ voice: 'ar-SA-HamedNeural', lines: lines.map(([id, text]) => ({ id, text })) }, null, 1) + '\n');
console.log(lines.length + ' جملة، ' + lines.reduce((n, l) => n + l[1].length, 0) + ' حرفًا في mission-lines.json');
