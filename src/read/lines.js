#!/usr/bin/env node
/* Every fixed line «اقرأ مع سارا ورايان» (read-with-sara-brian.html) can say, with its voice and its pack.
   tools/read-voices.py runs this, records the missing lines with Azure and packs the clips.
   It loads the page's own content and helpers (js/content.js, js/stories.js, js/lex.js, js/engine.js), so the texts are built
   exactly as the page builds them. When a new spoken line is added to the page, add it here too, or it is read by
   the fallback voice.
     who 'sara' -> en-US-SaraNeural, clips in sara/voices/ (shared with the We Can! 3 programs)
     who 'ryan' -> en-US-RyanMultilingualNeural, clips in ryan/voices/
   A single word is recorded once, in Sara's voice, in lower case: the page plays it for every speaker, for a word
   tapped anywhere, for the words he read wrong, and to read his own texts word by word.
   usage: node src/read/lines.js > lines.json */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const DIR = path.join(__dirname, 'js');
const store = {};
const ctx = { console, Math, Date, JSON, setTimeout, clearTimeout, localStorage: { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; } } };
ctx.window = ctx; ctx.location = { protocol: 'file:' };
vm.createContext(ctx);
['content.js', 'stories.js', 'lex.js', 'engine.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(DIR, f), 'utf8'), ctx, { filename: f }));
const RS = ctx.RS, U = RS.u;

const out = new Map(), words = new Set();
const isWord = t => /^[A-Za-z][A-Za-z'’-]*$/.test(t);
const lw = t => t.toLowerCase().replace(/[’‘]/g, "'").replace(/^'+|'+$/g, '');
function wordsOf(text) { U.tokens(String(text)).forEach(t => { const w = lw(t.w); if (w) words.add(w); }); }
function line(who, text, pack, slow) {
  text = String(text == null ? '' : text).replace(/[’‘]/g, "'").trim();
  if (!text) return;
  wordsOf(text);
  if (isWord(text)) { words.add(lw(text)); return; }
  const k = who + '|' + text, o = out.get(k);
  if (o) { o.slow = o.slow || !!slow; return; }
  out.set(k, { who, text, pack, slow: !!slow });
}
const both = (text, pack, slow) => { line('sara', text, pack, slow); line('ryan', text, pack, slow); };

/* ---- the secrets ---- */
RS.secrets.forEach((s, idx) => {
  const who = RS.tx.teller(idx), pk = 'sec-' + s.g;
  line(who, s.say, pk, false);
  (s.words || []).forEach(w => line(who, U.plain(w), pk));
  (s.sent || []).forEach(x => line(who, U.plain(x), pk, true));
  if (s.pairs && (!s.type || s.type === 'heart')) s.pairs.forEach(([a, c]) => { line(who, RS.tx.pair(a, c), pk); line(who, a, pk); line(who, c, pk); });
  if (s.type === 'compound') s.pairs.forEach(([a, c]) => { line(who, RS.tx.join(a, c), pk); line(who, a, pk); line(who, c, pk); line(who, a + c, pk); });
  if (s.type === 'chunks' || s.type === 'plan') (s.items || []).forEach(it => { (it.s || it.c).forEach(x => line(who, x, pk)); line(who, RS.tx.clap(it), pk); line(who, it.w, pk); });
  if (s.type === 'prefix') (s.items || []).forEach(it => line(who, it.p + it.b, pk));
  if (s.type === 'suffix') (s.items || []).forEach(it => line(who, it.w, pk));
  (s.quiz || []).forEach(q => q.forEach(w => line('sara', w, pk)));
  (s.count || []).forEach(([w]) => line('sara', w, pk));
});

/* ---- the stories ---- */
let b = 0;
RS.stories.forEach(st => {
  const pk = 'st-' + st.id;
  st.lines.forEach(x => { if (x[0] !== 'scene') line(x[0], U.lineText(x[1]), pk, true); });
  (st.words || []).forEach(w => {
    line('sara', w.w, pk);
    if (w.d) line('sara', w.d, pk);
    if (w.x) both(w.x, pk, true);
    (w.s || w.ch || []).forEach(x => line('sara', x, pk));
  });
  (st.build || []).forEach(it => { const who = RS.tx.builder(b++); line(who, RS.tx.built(it), 'build', true); if (it.alt) line(who, RS.tx.built(it, true), 'build', true); });
});

/* ---- speed drills, sentence tips, the page's own lines ---- */
RS.phraseSets.forEach(ps => ps.items.forEach(x => line('ryan', x, 'drill', true)));
RS.tips.forEach(tp => { line('sara', tp.ok, 'core', true); tp.q.forEach(q => { line('ryan', q[0], 'core', true); q.forEach(wordsOf); }); });
line('sara', RS.ui.sample.sara, 'core'); line('ryan', RS.ui.sample.ryan, 'core');
line('sara', RS.ui.speed, 'core'); line('sara', RS.ui.ready, 'core'); line('ryan', RS.ui.train, 'core', true);
Object.values(RS.ui.t).concat(RS.cheer).forEach(t => both(t, 'core'));
U.splitText(RS.EXAMPLE).forEach(x => line('sara', U.lineText(RS.tx.myLine(x)), 'my', true));

/* ---- common words, so most texts he types can be read word by word in Sara's voice ---- */
const COMMON = `a about above across after again against all almost alone along already also always am among an and angry animal
animals another answer any anyone anything apple are arm around as ask asked at ate away baby back bad bag ball bank be beach bear
beautiful because bed been before began begin behind being believe below best better between big bike bird birthday black blue boat
body book books both bottle box boy bread break breakfast bring brother brought brown build bus but buy by cake call called came can
car care carry cat catch chair change child children city class clean close clothes cold color come comes coming cook cool could
country cousin cow cry cup cut dad dance dark day days dear did different dinner do does dog doing done door down draw dream drink
drive dry duck during each ear early earth easy eat egg end enough even evening ever every everyone everything eye eyes face fall
family far farm fast father favorite feel feet few field find fine finish fire first fish five floor flower fly follow food foot for
forest found four friend friends from front fruit full fun funny game garden gave get gets girl give glad go goes going gold good got
grandfather grandmother grass great green grew ground group grow had hair half hand hands happy hard has hat have he head hear heard
heart help her here high hill him his hold hole home hope horse hot hour house how hungry hurt i ice idea if important in inside into
is it its jump just keep kind king kitchen knew know lake land large last late laugh learn left leg let letter life light like line
lion listen little live long look looked lost lot love lunch made make man many may me mean meet milk mind minute money month moon
more morning most mother mountain mouth move much must my name near need never new next nice night nine no noon nose not nothing now
number of off often oh old on once one only open or orange other our out outside over own page paper park part people pick picture
pig pink place plant play played please pocket point poor present pretty pull push put question quick quiet rabbit rain read ready real
red remember rest ride right river road rock room round run sad said same sand sat saw say school sea see seen sell send seven shall
she ship shoe shoes shop short should show sick side sing sister sit six sky sleep slow small smile snow so some someone something
sometimes song soon sorry sound spring stand star start stay step still stop store story street strong student study summer sun
sure swim table take talk tall teacher tell ten than thank thanks that the their them then there these they thing things think
third this those thought three through time tired to today together told tomorrow too took top town toy train tree trees try turn
two under until up us use very visit wait walk want warm was wash watch water way we wear weather week well went were wet what wheel
when where which while white who why will win wind window winter with without woman wonderful word words work world would write
year years yellow yes yesterday you young your zoo`.split(/\s+/);
COMMON.forEach(w => { if (w) words.add(w); });

[...words].sort().forEach(w => { const c = w[0] >= 'a' && w[0] <= 'z' ? w[0] : 'x'; out.set('sara|' + w, { who: 'sara', text: w, pack: 'w-' + c, slow: true }); });
const lines = [...out.values()];
process.stdout.write(JSON.stringify({ voices: { sara: 'en-US-SaraNeural', ryan: 'en-US-RyanMultilingualNeural' }, lines }, null, 0) + '\n');
