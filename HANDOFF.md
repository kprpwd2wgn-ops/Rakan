# ملف الاستكمال — كل ما وصلنا إليه

**آخر تحديث:** ١٩ ديسمبر ٢٠٢٦، الساعة ٢:٤٠ ظهرًا بتوقيت الرياض

## إذا انتهى حسابك وأردتِ الإكمال من حساب آخر

1. افتحي Claude Code في الحساب الجديد (claude.ai/code)، واربطيه بحساب GitHub نفسه، واختاري المستودع **kprpwd2wgn-ops/Rakan**.
2. اكتبي له: **«اقرأ ملف HANDOFF.md وأكمل العمل من حيث توقف»**.
3. إذا احتاج كتاب العلوم، فارفعي ملف PDF الكتاب له مرة أخرى. لم أرفع الكتاب إلى GitHub لأن المستودع مفتوح للجميع.

- كل عمل مكتمل يُرفع إلى GitHub بعد كل خطوة.
- العمل غير المكتمل يُحفظ تلقائيًا كل دقيقة في فرع اسمه `claude/friendly-gauss-rd7qct`، فلا يضيع شيء.

## ما أُنجز وما بقي

| العمل | الحالة |
|---|---|
| روبو يشرح We Can! 3: حذف الألعاب، ووضع المايك مكان زر «قلتها» ليجيب الطفل بصوته ويصحح له البرنامج | ✅ تمّ: سُجّلت الجمل بصوت سارا، وجُرّبت الوحدات كلها، وحُدّث الرابطان |
| روبو يشرح العلوم (الصف الثالث، الفصل الأول) | ✅ دروس «أعمل كالعلماء» والفصول الستة كلها مكتوبة ومراجَعة (٢١ درسًا، ٢٠٦ أسئلة) · ⏳ بقي: بناء البرنامج، وتسجيل صوت براين، والنشر |
| اختبار العلوم التفاعلي | ⏳ لم يبدأ بعد |
| اختبار العلوم الورقي (٥٠ سؤالًا) مع ورقة الإجابة | ⏳ لم يبدأ بعد |

---

## For Claude: how to continue (English)

Read `CLAUDE.md` first (the family's rules: no music, Azure voices only, reply style, the routine for changing a game).
Keep this file up to date after every step: the table above (Arabic, for her) and the log at the end.

### Autosave
`tools/autosave.sh` runs in the background of the session that started it. Every minute it pushes a snapshot of the
whole working folder, saved or not, to the branch `claude/friendly-gauss-rd7qct` (always a fast-forward; it never
touches the real index or branch). Real, finished work is committed and pushed to `main` as usual.
- To get the latest snapshot in a new session: `git fetch origin claude/friendly-gauss-rd7qct`, then
  `git diff HEAD FETCH_HEAD --stat` to see what it holds, and `git checkout FETCH_HEAD -- <paths>` for what you need.
- Start it again in a new session: `bash tools/autosave.sh &` (Bash tool, `run_in_background: true`).

### Task A — روبو يشرح We Can! 3: games out, microphone in (asked 19 Dec 2026)
Her words: «في روبو يشرح الانجليزي اريد منك ان تحذف الالعاب وتضيف المايك», then (when told of a speaking round in place
of the games, which she did not want) «اريد بدل كلمه قلتها مايك يجيب الطفل ويصحح له».

DONE on 19 Dec 2026 14:40 (Riyadh): built, every unit played through by `tools/wecan-play.js` with no errors, the 13
answers recorded in Sara (7 were new; their batch silence trimmed), the play link updated with `dictation` declared, the
`CLAUDE.md` row rewritten. What it is, in `src/wecan/`:
- `mic.js` (new): `EAR` turns speech into text (browser `SpeechRecognition` on GitHub Pages: Safari on iPad/iPhone,
  Chrome; the platform's `dictation` capability on the play link, Chrome on a computer only); `spoken()` normalises
  words (numbers and times to words, contractions opened, homophones); `checkAnswer(scene, text)` fits his answer to
  the card's answer pattern (dynamic programming, `fitAlt`) and returns `{ok, fix, html, clip}`; `readCheck()` marks
  the chant words he read (LCS); `micBox()` is the UI (🎤, live words, ✔ or the corrected sentence with the missing
  words in orange, «🎤 حاول مرة ثانية», «التالي», a notice with the GitHub link where no microphone works).
- Your-turn cards (`you` lines, 33 cards): the microphone replaced «✔ قلتها». An optional 4th field is the answer
  pattern (rules at the top of `src/wecan/content.py`: ` / ` alternatives, `____` his words, `*` any words, `(…)`
  optional, `a/an` either word); 18 cards have one, the rest use the hint. 50 sample answers were checked (all as
  expected) with a scratch script: right ones pass, «he like football» → «He likes football.», «no I can» →
  «No, I can't.» etc.
- Chant read-along (`cha`): the microphone replaced «✔ قرأتها»; 80% of the words read passes.
- Games removed: `games.js` became `stations.js` (map, gift, album only); the memory game and the games room are gone
  from `app.js`; a station goes straight to its gift; a sticker is gold when every answer in the station was right
  (questions and microphone answers).
- Parents' report: microphone accuracy (`ST.mic`) and the last sentences it corrected (`ST.fix`).
- `content.py`: `fixed_answers()` adds the 13 whole-sentence model answers («Yes, I can.», «No, I don't.», …) to
  the spoken lines, so Ollie (Sara) says the corrected sentence when it is one of them. They are NOT recorded yet.

What was left then (all done now; kept for the record):
1. Update `tools/wecan-play.js`: it still plays the 7 games, the games room and the memory game (all gone). New
   flow: station → reward. Answer `you` cards through `EAR.fake = () => '<answer>'` (a right answer built from the
   pattern; with `--wrong` a wrong one) and check `.fixbox.ok` / `.fixbox.no`; read `cha` chants through `EAR.fake`
   (all the lines, or half with `--wrong`) and check `.kw.rd`; a run with no microphone (`EAR.fake = null` on
   `file://`) shows `.nomic` and «التالي»; no «قلتها» or «قرأتها» anywhere.
2. Record the 13 lines: `AZURE_SPEECH_KEY=dummy python3 tools/wecan-voices.py --record` (only missing lines are
   recorded, then everything is packed; `dummy` works where the session lists qatarcentral.tts.speech.microsoft.com
   as a connected service, otherwise a real key is needed).
3. `python3 src/build.py wecan`, `node tools/check-game.js we-can-3-explain.html`, `node tools/wecan-play.js`.
4. Play link: artifact slug `8fa23fef-823a-410a-ac8b-0f5820c00209`
   (https://claude.ai/artifact/JjidRiKHX3JyrYWkmJ16xG). First `read_declaration`, then `declare_capabilities` with
   `{"dictation": {}}` (a page gaining a capability: declare first, then publish), then `publish_files`
   (`index.html` = `we-can-3-explain.html`, plus every changed file under `we-can-3-explain/voices/`).
5. Update the روبو يشرح row of `CLAUDE.md` (games removed 19 Dec 2026, microphone on the your-turn cards and the
   chants, the answer patterns, `mic.js`/`stations.js`), commit, push `main`.
6. Reply to her in simple Arabic: what changed; on the iPad the microphone works on the GitHub link (Safari asks
   for the microphone once; «الإملاء» must be on in the iPad settings); the play link's microphone works only in
   Chrome on a computer. End with the play link, then https://kprpwd2wgn-ops.github.io/Rakan/we-can-3-explain.html

### Task B — روبو يشرح العلوم (science explainer), asked 18–19 Dec 2026
Her words, with the grade 3 science book (first term, 204 pages, a scan with no text layer): «بنفس كل شيء / الطريقه
والصوت العربي وكل شيء / شرح واختبار تفاعلي وورقي» — the same three things as for We Can! 3: an explainer, an
interactive test and a paper test, with Brian's Arabic voice (`en-US-BrianMultilingualNeural` inside
`<lang xml:lang='ar-SA'>`). Then «حط لك مؤقت واكمل»: keep going without waiting for her.

Done: `src/science/content.py` (line format at its top, checker, station planner) and the lessons
`src/science/content/u0.txt` … `u6.txt` — أعمل كالعلماء, then chapters 1–6 (chapter 6 written 19 Dec 14:30:
التربة, الأحافير والوقود الأحفوري, أعمل كالعلماء ومراجعة الفصل السادس; drawings it needs: soil, soils, amber, mold,
cast, pump, coal, solar, wind). With chapter 6: 21 lessons, 615 scenes, 206 questions, 62 terms, 95 stations,
827 spoken lines, about 78,800 characters. Chapters 1–5 alone were:
1 التعرف على المخلوقات الحية, 2 المخلوقات الحية تنمو وتتغير, 3 المخلوقات الحية في النظام البيئي,
4 التغيرات في النظام البيئي, 5 الأرض تتغير. `python3 src/science/content.py` checks them: 18 lessons, 484
scenes, 157 questions, 51 terms, 75 stations, 629 spoken lines, about 57,500 characters, no problems.

Left to do (step 1 is DONE):
1. `src/science/content/u6.txt`: chapter 6 «موارد الأرض» (الوحدة الثالثة · الفصل السادس, colour `#e09a00`), book
   pages 156–182: L1 التربة (156–163: minerals, rock bits, humus الدبال, ants and earthworms, topsoil/subsoil/bedrock,
   colours: dark = humus, red = iron, white = limestone; sandy/silt/clay/loam (طفلية); natural resource; protecting
   soil), «استخدام المتغيرات» (164–165), L2 الأحافير والوقود الأحفوري (166–173: fossils (shells, bones, leaves,
   footprints, amber, tar, ice), molds and casts, sea fossils in the desert, coal from swamps via peat الخث, oil
   drilling, renewable and nonrenewable resources, solar, wind, water, geothermal and biofuel energy), the reading
   «موارد الطاقة المتجددة» (174–175), the chapter review (176–182). Glossary: الأحفورة (آثار أو بقايا مخلوقات حية
   عاشت في الماضي البعيد), التربة (مخلوط من المعادن وفتات الصخور …), الدبال (بقايا النباتات والحيوانات المتحللة
   في التربة), المورد الطبيعي (مادة موجودة على الأرض ضرورية ومفيدة للإنسان والمخلوقات الحية), المورد المتجدد /
   غير المتجدد, الوقود (مادة يتم حرقها للحصول على الطاقة), الطاقة الشمسية.
   The book is needed: in a new session ask her to upload the PDF again. Make page images with
   `pdftoppm -r 110 -jpeg -f 156 -l 182 book.pdf pages/p` and look at them (the OCR, `tesseract -l ara` with
   `OMP_THREAD_LIMIT=1`, loses the harakat; the pages show the book's exact vowelled words).
2. The page: fork `src/wecan/` into `src/science/` (`app.js`, `stations.js`, `style.css`, `page.html`, `art.js`):
   Arabic only, Robo in Brian's voice, no Ollie; progress key `rakan-science3-explain-v1`; clips in
   `science-3-explain/voices/`. Scene handlers for the science lines: `t` heading (shown, not said), `v` a Quran
   verse (shown only, never said by the voice), `w` term, `f` fact, `tab`, `seq` (a cycle or steps), `exp`
   (an experiment), `think` (question, then its answer), and the questions `qc` `qt` `qp` `qo` `qs` `qg`.
   `pic()` must take `svg:name`, `sm:🐪` / `md:🐪` (smaller emoji) and plain emoji. Drawings to make in
   `src/science/art.js`: cells, plant, photo, seed, flower, peach, frogeggs, tadpole, froglet, pupa, fisheggs, pond,
   chain, web, algae, heron, glowfish, houbara, gazelle, layers, plates, quake, volcano, jar (and any in u0/u6).
   No games (she had them removed from the English explainer on 19 Dec 2026, and asked for "the same everything");
   stations → gift sticker → album; mistakes review and parents' report as in We Can! 3.
3. `tools/science-voices.py` (fork of `tools/wecan-voices.py`: Brian only, packs per lesson), record
   (`AZURE_SPEECH_KEY=dummy …`, about 60,000 characters; Azure's free tier is 500,000 a month and about 180,000 were
   used in December), `tools/science-play.js` (fork of `wecan-play.js`), `build_science()` in `src/build.py`.
4. Check, publish a new artifact (`publish_files`, `as: index.html` plus the voice packs), add its row to `CLAUDE.md`,
   commit, push `main`.

### Task C — اختبار العلوم التفاعلي (interactive science test)
Like اختبار We Can! 3 (`src/wecantest/` → `src/sciencetest/`, `science-3-test.html`): a bank of about 240 Arabic
questions from all chapters (taken from the lessons' questions and terms), 20 questions a test drawn across the
chosen chapters, choices أ ب ج د, «X من 20 أسئلة مكتملة», a countdown, hand-in, result with an Arabic reason for each
question, practice of the mistakes, the same test again or a new one, past results. No voice is needed (no
listening). New artifact, `CLAUDE.md` row.

### Task D — اختبار العلوم الورقي (paper test)
Like `we-can-3-paper-test.html`: RTL, A4, 50 questions (30 objective: choose, true/false with ✓/✗, match, order;
20 written: fill in, short answers, label a drawing, explain), each mark one point, and the answer key «ورقة الإجابة»
on its own pages from the same data list. PDFs with
`node tools/paper-pdf.js science-3-paper-test.html science-3-paper-test`. New artifact, `CLAUDE.md` row.

### Rules to keep (from her)
- No music at all; noise-only sound effects.
- Only recorded Azure voices, never the device voice. Spoken Arabic lines fully vowelled, case endings included.
- Robo says only explanations: no instructions, announcements, page pointers or praise (17 Dec 2026).
- Quran verses are shown as text only, never spoken by the voice.
- Emoji from 2021 or earlier (not 🫘 🫙 🫧), no 🍑 or 🍾; no brands; kid-friendly.
- Replies: simple Arabic, 1–3 bullets, 2–3 fun ideas, the play link then the GitHub Pages link last.

### Log (newest last)
- 19 Dec 2026 14:25 (Riyadh): Task A written and its answer checker tested; all work committed to `main` (the built
  We Can! 3 page left at its old version until tested); this file and the autosave started.
- 19 Dec 2026 14:40 (Riyadh): Task A finished and its play link updated (see Task A). Science chapter 6 written
  (`u6.txt`), so every lesson of the science explainer is written; next: the science page (Task B step 2).
