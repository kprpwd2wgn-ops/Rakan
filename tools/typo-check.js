// Checks Typo Hunters without a browser: the words and lessons, the spelling brain, the text checker, the wrong words the games
// show, the clips, and four months of missions with a pretend clock. Takes a few seconds. The screens: node tools/typo-play.js.
// usage: node tools/typo-check.js
const fs = require('fs'), path = require('path'), cp = require('child_process');
const root = path.join(__dirname, '..'), src = f => path.join(root, 'src/typo', f), bad = [], note = (k, m) => bad.push(k + ': ' + m), plain = s => String(s).replace(/<[^>]+>/g, '');
const store = {}; global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
const TH = require(src('js/think.js')); require(src('js/text.js')); const SV = require(src('js/store.js')); globalThis.TH = TH;
TH.load(fs.readFileSync(src('dict.txt'), 'utf8'), fs.readFileSync(src('sounds.txt'), 'utf8'));

/* the content, through the same Python that builds the page */
const got = JSON.parse(cp.execFileSync('python3', ['-c', `
import importlib.util,json,sys
s=importlib.util.spec_from_file_location('c',sys.argv[1]);c=importlib.util.module_from_spec(s);s.loader.exec_module(c)
b,e=c.load(True);L=c.lines(b)
print(json.dumps({'book':b,'errors':e,'n':len(L)}))`, src('content.py')], { maxBuffer: 1e8, env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } }));
got.errors.forEach(e => note('content', e)); const book = got.book, W = {}, secrets = book.zones.flatMap(z => z.secrets), words = [];
secrets.forEach(s => { if (s.words.length < 10) note('content', s.id + ' has only ' + s.words.length + ' words'); s.words.forEach(w => { W[w.w] = { ...w, sp: s.sp, sec: s.id }; words.push(W[w.w]); }); });
if (book.zones.length !== 8 || secrets.length !== 48) note('content', `${book.zones.length} zones, ${secrets.length} secrets`);

/* which Typo made the mistake: the word, what he wrote, the kind (several where more than one is fair) */
const PAIRS = `elephant elefant copycat|clock clok nibbler|rabbit rabit twinzy|friend freind swapper|knee nee hush|cake cak snatch|pen pin wobbler|pizza bizza flipper|jumped jumpt tailer|forty fourty sticky|Monday monday shrinky|don't dont shrinky|football foot_ball sticky|because becos copycat|because becouse copycat|because becuase swapper|night nite copycat,hush|night nit hush|school scool hush|people peopel swapper|people pepole swapper|Wednesday Wensday hush|writing writeing snatch|weak week copycat|right write copycat|running runing twinzy|station stashon copycat|chocolate choclate nibbler|beautiful beautifull sticky|table tabel swapper|there their copycat|truck tuck nibbler|happier happyer tailer|boxes boxs tailer|phone fone copycat|bird berd copycat|beach beech copycat|boat bote copycat|butterfly buterfly twinzy|kitchen kichen nibbler,copycat|whale wale nibbler|three tree nibbler|castle casle hush|thumb thum hush|said sed copycat|train trane copycat|play plai copycat|making makeing snatch|swimming swiming twinzy|enough enuf copycat|answer anser hush|thought thot hush|picture pikture copycat|vacation vacasion copycat|disappear dissappear twinzy|misspell mispell twinzy|vegetable vegtable nibbler|different diffrent nibbler|February Febuary nibbler|colorful colourful ok|gray grey ok|farm fram swapper|frog fog nibbler|jump jup nibbler|hand had nibbler|circle sircle copycat|hair hare copycat|won't wont shrinky|I'm im shrinky|it's its shrinky|its it's shrinky|two tow swapper|dentist dintist wobbler|river riber flipper|every evry nibbler|shark chark copycat|chair shair copycat|spring srping swapper|thank thak nibbler|long lon nibbler|sock sok nibbler|teacher teecher copycat|sandwich sanwich nibbler`.split('|');
for (const t of PAIRS) { const [w, a, k] = t.split(' '), o = W[w] || { w }, r = TH.look(o, a.replace('_', ' ')), is = r.ok ? 'ok' : r.sp; if (!k.split(',').includes(is)) note('brain', `${w} ← ${a}: ${is}, not ${k}`); if (!r.ok && !TH.why(o, r).length) note('brain', `${w} ← ${a}: nothing to say about it`); }

/* whole texts: right ones stay unmarked, wrong ones are found with the right word to write */
const RIGHT = `We wear a uniform at school.|They wear glasses.|I will show you where it is.|Do you know where we were?|I ate the cake at eight o'clock.|She is eight years old.|My father has one son.|I walked through the park.|She threw the ball.|I had a piece of cake.|The desert is hot.|We had dessert after lunch.|My bike has a brake.|We have a break at ten.|I was quite happy.|Be quiet, please.|Which one do you like?|I feel weak today.|Last week we went to the zoo.|We eat meat and rice.|I want to meet my friend.|The hour is late.|Our house is big.|It took two hours.|That book is ours.|I would like some water.|The door is made of wood.|It was a long tale.|The cat has a short tail.|You see, the sea is blue.|I do not know whether he is here.|Do not lose your bag.|My tooth is loose.|The plain is wide and flat.|I travel by plane.|They were running.|There were many people.|Where are you going?|I hear a bird.|Come here.|You are right.|We won the game.|The dog wags its tail.|She is hugging her cat.|Does he go to school? I saw my dad go home. He read the book and put it on the table.|I'd like two apples and an hour of rest.|If he were here, he'd help. My mom and dad like tea.|Mars is red. The Earth is blue. My friend Zuhair lives in Tabuk.|He is one of the best players. You are too kind. That is too bad.|Is there a dog in there? Your right hand is dirty.|My dog's name is Max. It wagged its tail.|She helped my brother eat his food. Can my sister play?|I have been here since Monday. I waited for two hours.|He and I are friends.|I like to read at night, and in the morning I play.`.split('|');
RIGHT.push(...words.map(w => w.s), ...book.stories.flatMap(s => s.s), ...book.prompts.map(p => p.t), ...Object.values(book.news).map(n => n.t.replace(/\{[^=}]+=([^}]+)\}/g, '$1')));
let marked = 0; for (const s of RIGHT) { const r = TH.text(s); if (r.issues.length) { marked++; note('text', `right, but marked: ${s} → ${r.issues.map(i => i.x + '/' + i.fix.join(',')).join('; ')}`); } }
const WRONG = `We went to the beech>beach|I swim in the see.>sea|I sea a big ship.>see|Last weak I was sick.>week|I feel week.>weak|I want to meat my friend.>meet|I like to eat meet.>meat|We eight pizza.>ate|Hour house is big.>Our|It takes an our.>hour|I wood like tea.>would|We walked threw the park.>through|He through the ball.>threw|I ate a peace of cake.>piece|We go by plain.>plane|The camel lives in the dessert.>desert|The whether is hot.>weather|Witch one is yours?>Which|Please be quite.>quiet|I do not want to loose.>lose|Do not brake the glass.>break|They where happy.>were|I where glasses.>wear|my freind go to school in monday>friend|he dont like fish becos it is smelly>because|he dont like fish>doesn't,don't|Its a sunny day>It's|Their is a big whale in the pool!>There|the the cat is here.>The|i am nine years old.>I|What is your name.>?|I want too go home.>to|lets go to the park>Let's|She didn't went to the park.>go`.split('|');
for (const x of WRONG) { const [s, f] = x.split('>'), r = TH.text(s); if (!r.issues.some(i => f.split(',').some(k => i.fix.includes(k) || i.fix.some(v => String(v).includes(k) && k.length < 2)))) note('text', `not found: ${s} (wanted ${f}) got ${r.issues.map(i => i.x + '>' + i.fix.join(',')).join('; ')}`); }
/* dictation: a right line is right, with or without the comma's friends; a wrong one is not */
for (const [a, b, ok] of [['The fish swims in the sea.', 'The fish swims in the sea.', true], ['The fish swims in the sea.', 'the fish swim in sea', false], ['When does the bus come?', 'Wen dose the bus come.', false], ['Dinner is ready!', 'Diner is redy.', false], ["Now, let's go.", 'Now lets go.', false]]) { const r = TH.line(a, b); if (!!r.ok !== ok) note('dictation', `${a} | ${b} → ${r.ok}`); }

/* the wrong words the games show: at least two a word, none of them a real word */
let shown = 0; for (const w of words) { const r = TH.spoil(w, 6); shown += r.length; if (r.length < 2 && !['to', "I'm"].includes(w.w)) note('games', `${w.w} has only ${r.length} wrong spellings`); if (new Set(r.map(x => x.w)).size !== r.length) note('games', `${w.w}: the same wrong spelling twice`); for (const x of r) if (x.w === w.w || (TH.known && TH.known(x.w))) note('games', `${w.w}: «${x.w}» is a real word`); }

/* every line has its clip */
const pk = JSON.parse(fs.readFileSync(path.join(root, 'typo-hunters/voices/packs.json'), 'utf8')); let miss = cp.spawnSync('python3', [path.join(root, 'tools/typo-voices.py'), '--missing'], { encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } }).stdout.trim();
if (miss) note('voices', miss.split('\n').slice(0, 5).join(' | '));

/* 120 days with a pretend clock: a boy who gets three of four words right and skips every sixth day */
let t = Date.UTC(2026, 11, 23, 13); SV.now = () => new Date(t); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, real = Math.random; Math.random = rnd;
SV.load(JSON.parse(JSON.stringify(book))); const kinds = {}, day1 = SV.mission().map(x => x.k).join(); if (day1 !== 'test,secret,game') note('days', 'the first day is ' + day1);
SV.place(SV.TEST.flat().slice(0, 12).map((w, i) => [w, i < 7, i < 7 ? w : 'x', 'copycat'])); SV.fill();
let days = 0, caught = 0, best = 0;
for (let d = 0; d < 120; d++, t += 864e5) {
  if (d % 6 === 5) continue; days++; const st = SV.mission(); if (st.length < 3 || st.length > 4) note('days', `day ${d}: ${st.length} steps`);
  for (let x; (x = SV.step());) {
    kinds[x.k] = (kinds[x.k] || 0) + 1; if (x.k === 'secret' && !SV.S[x.s]) { note('days', `day ${d}: no secret «${x.s}»`); break; }
    const list = x.k === 'warm' ? SV.words(8) : x.k === 'secret' ? SV.S[x.s].words : x.k === 'boss' ? SV.words(10) : SV.words(6); if (list.length < 5 || list.some(w => !w)) note('days', `day ${d}, ${x.k}: ${list.length} words`);
    for (const w of list) { const ok = rnd() < 0.75; SV.mark(w.w, ok, ok ? '' : 'zz', ok ? '' : SV.pick(['copycat', 'nibbler', 'hush'])); t += 9000; SV.tick(); }
    if (x.k === 'secret') { if (rnd() < 0.85) { SV.catch(x.s, 1 + Math.floor(rnd() * 3)); caught++; } } if (x.k === 'boss') SV.beat(x.z, 2);
    if (!SV.stepDone(x.k)) { note('days', `day ${d}: ${x.k} does not end`); break; }
  }
  if (!SV.today().end) note('days', `day ${d} does not end`); best = Math.max(best, SV.streak()); SV.newBadges();
}
if (SV.next()) note('days', 'after 120 days some signs are still broken: ' + SV.next().id); if (best !== 5) note('days', 'the longest streak is ' + best + ', not 5'); if (Object.keys(SV.d.b).length < 6) note('days', 'only ' + Object.keys(SV.d.b).length + ' bosses'); if (!kinds.master) note('days', 'no master round after the last sign'); if (!Object.values(SV.d.w).some(r => r[0] >= 5)) note('days', 'no word became strong');
Math.random = real; const code = SV.pack(), coins = SV.d.co, size = JSON.stringify(SV.d).length; SV.wipe(); if (!SV.unpack(code) || SV.d.co !== coins) note('store', 'the code for another device does not work'); if (SV.unpack('TYPO1:hello')) note('store', 'a wrong code is taken'); if (size > 4e5) note('store', 'the saved data is ' + size + ' characters');

console.log(`${words.length} words in ${secrets.length} secrets · ${PAIRS.length} mistakes named · ${RIGHT.length} right texts (${marked} marked) · ${WRONG.length} wrong ones · ${shown} wrong spellings for the games · ${got.n} lines, ${Object.keys(pk).length ? 'packs there' : 'NO PACKS'} · ${days} days: ${Object.entries(kinds).map(([k, n]) => k + ' ' + n).join(', ')} (${caught} signs fixed, saved data ${Math.round(size / 1000)} kB)`);
if (bad.length) { console.log('PROBLEMS (' + bad.length + '):\n  ' + bad.slice(0, 60).join('\n  ')); process.exit(1); } console.log('OK');
