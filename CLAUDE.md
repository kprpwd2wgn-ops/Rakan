# Family game workshop

This repo holds small browser games made with Claude. An adult (the son's mother) does the typing;
her 9-year-old son comes up with the ideas. Replies get read out or shown to him.

## The games

| Game | File | Play link (never changes) |
|---|---|---|
| عالم الألوان (Arabic colors) | `arabic-colors.html` | https://claude.ai/artifact/WgJDPdkMmw2MBJbLH14UjG |
| لوحة نجوم البطل (star board, behavior chart) | `stars.html` (icon `stars-icon.png`) | https://claude.ai/artifact/NBqa4CeS5jvizkcKZhARA8 |
| أبطال جدول الضرب: حرس القلعة (times tables 1–12 as castle defense: 12 kingdoms, monster armies in rows × columns, fog/train/gold waves, bosses, 12 dragons that teach each table's secrets, endless tower; shared hero and shop) | `times.html` (icon `times-icon-v2.png`) | https://claude.ai/artifact/CmKzHECmNEE6h54e6fMF3v |
| مدينة الكلام Talk Town (English speaking by voice: Robo's maze driven by spoken commands (18 mazes with keys and doors), a painter that draws what you describe plus 18 copy-the-picture challenges and a gallery of saved paintings, Leo the alien who asks questions and reacts, Leo's TV studio where the child is the reporter and asks Leo the questions (8 shows); star scoring for full sentences, typing fallback, my-words grouped by topic, city ranks, noise-only sound effects; shared hero and shop) | `talk-town.html` (icon `talk-town-icon-v2.png`) | https://claude.ai/artifact/2RVpNvvYo4R255Mp6wT7vQ |
| قراصنة القسمة (division 1–12 as a pirate voyage: share treasure fairly with the crew, pack barrels, Koko the parrot takes the remainder, torn maps, message bottles, gold ship, kraken and Captain Shanbo bosses, 12 crew animals that teach each number's secrets, shipyard, stormy sea; shared hero and shop) | `division.html` (icon `division-icon-v2.png`) | https://claude.ai/artifact/KxUGqCXTyvSjDuDXns71mK |
| صاروخ القراءة Reading Rocket (English reading as space missions: word monsters to zap for sounds and sight words, a picture planet where a sentence is read and the matching drawn picture chosen (12 levels: colors, numbers, sizes, on/under/in/next to/behind, not), a detective office where clues are read to catch the thief, 12 escape rooms solved by reading notes with on/under/in/behind/between, 8 choose-your-path stories with read-along word highlighting, read-aloud stars and many endings, tap any word for its meaning, a word book with a meaning quiz, astronaut ranks, noise-only sound effects; shared hero and shop) | `reading-rocket.html` (icon `reading-rocket-icon-v2.png`) | https://claude.ai/artifact/KQ8qtJN2HdDmqH6fGvqY6d |
| عالم الأبطال الصغار (behavior program for parents and kids: daily missions with stars and real rewards, a star-sprout friend that hatches and grows, 7 mini games, 7 choose-your-path stories plus Claude-written ones, calm corner with breathing, badges and certificate, protected parent area with approvals, behavior tracking, reports and tips; its own stars and gems, not the shared hero) | `little-heroes.html` | https://claude.ai/artifact/8vPtRDZAXhNvkq1EyfuakR |
| النجمة الصغيرة (short illustrated story read aloud sentence by sentence with the Azure voice, clips in `little-star/voices/`) | `little-star.html` | https://claude.ai/artifact/5WGrZYdLs2hk3EVd8cxjAA |
| My English Gap ماي إنجلش قاب (English speaking practice for the owner: the tutor asks in Arabic, you answer in English by mic or typing, it corrects in English with highlighted fixes and saves your mistakes; calls the Claude API with a key the user pastes into its settings, kept in that browser only; mic uses the browser's speech recognition, so no device voice is used; no listen buttons, since live corrections can't be pre-recorded with Azure) | `my-english-gap.html` | GitHub Pages only (the mic and API calls don't work inside a play link). In-Claude version without mic: https://claude.ai/artifact/UcquNcYuwX4hxZKwB1Vbtq |
| أولي Ollie (English course in parts, beginner to upper intermediate, then a second course at the same six levels as parts 7–12; each part has 5 worlds × 6 lessons, and a lesson is a conversation, a listening text, a reading text and a game; 19 word games, 12 of them added on 10 Nov 2026 in two rounds: true or false, hide and seek, missing word, Ollie's balloons, word search, Ollie's flight, then remember the order, word bingo, the rabbit race, missing letter, which sentence did you hear, story order; a timed challenge per world, a daily challenge with a day streak, a one-minute rush with a best score, a sticker album, Ollie's wardrobe of 12 clothes earned by progress and shared by the six parts, a story library, flashcards in every lesson, tricky-words practice, a picture dictionary, a "what is new" page and a parents corner; its own stars, which parents trade for star-board stars, not the shared hero) | `2.html` … `7.html` for parts 1–6 and `ollie-7.html` … `ollie-12.html` for parts 7–12 (built from `src/ollie/`, never edited by hand) | GitHub Pages only: https://kprpwd2wgn-ops.github.io/Rakan/2.html (its recorded voice is about 9,700 clips, too many for a play link) |
| مراجعة We Can! 3 الجزء الأول (final-exam review of the English textbook We Can! 3, Student's Book + Workbook, units 1–6: listening, speaking, reading, grammar, phonics, vocabulary, a comprehensive test, unit summaries, and a new-sounds lab of 40 phonics sounds; 564 questions with instant correction; every line recorded in Ollie's voice (`en-US-AvaNeural`) on 19 Nov 2026, so it no longer uses the device voice; `node tools/we-can-voices.js` copies the clips into `we-can-3-review/voices/` (with `map.json`) and reports what is still to record; the play link carries only the normal-speed clips (an artifact holds at most 512 files) and plays them for the slow setting too, while GitHub Pages also has the `-slow` copies; clips play through Web Audio with `UNMUTE` for the iPhone silent switch; noise-only effects) | `we-can-3-review.html` | https://claude.ai/artifact/JJnmYmqPzBYQAbrzVJNH1T |
| مراجعة لغتي الصف الثالث (final review of the grade 3 Arabic book لغتي, first term, units 1–4: listening, reading passages, sound rules, dictation, styles and word classes, vocabulary, reading aloud with the browser's Arabic speech recognition or self-check, comprehensive test, unit summaries; 144 questions; built by `node tools/school-review.js` from the shared engine `src/school-review/engine.html` and `src/school-review/lughati.js` (never edit the .html by hand); spoken only by Hamed (`ar-SA-HamedNeural`): every spoken line, fully vowelled, is in `lughati-3-review-lines.json`, and the page plays a clip only when `lughati-3-review/voices/manifest.json` lists that exact text, otherwise it stays silent and shows the text (no device voice); recorded on 20 Nov 2026 and published with every clip; after changing a line, rerun `python3 tools/game-voices.py lughati-3-review-lines.json --out lughati-3-review/voices` (only changed lines are remade) and republish with the clips and manifest under `lughati-3-review/voices/`; Web Audio + `UNMUTE`; noise-only effects) | `lughati-3-review.html` | https://claude.ai/artifact/LEiG9SG8XXzBRQHkHhVp2P |
| مراجعة الرياضيات الصف الثالث (final review of the grade 3 math book, first term, chapters 1–5: place value, addition, subtraction, multiplication 1 and 2; 115 questions, Arabic-Indic digits on screen; built by `node tools/school-review.js` from the shared engine `src/school-review/engine.html` and `src/school-review/math.js` (never edit the .html by hand); spoken only by Hamed (`ar-SA-HamedNeural`): every spoken line, fully vowelled, is in `math-3-review-lines.json`, and the page plays a clip only when `math-3-review/voices/manifest.json` lists that exact text, otherwise it stays silent and shows the text (no device voice); recorded on 20 Nov 2026 and published with every clip; after changing a line, rerun `python3 tools/game-voices.py math-3-review-lines.json --out math-3-review/voices` (only changed lines are remade) and republish with the clips and manifest under `math-3-review/voices/`; Web Audio + `UNMUTE`; noise-only effects) | `math-3-review.html` | https://claude.ai/artifact/KCgyS865wSRdaiPupuwqpN |
| مراجعة العلوم الصف الثالث (final review of the grade 3 science book, first term: work like scientists and chapters 1–6, living things, life cycles, ecosystems, changes in ecosystems, the changing Earth, Earth's resources; 94 questions; built by `node tools/school-review.js` from the shared engine `src/school-review/engine.html` and `src/school-review/science.js` (never edit the .html by hand); spoken only by Hamed (`ar-SA-HamedNeural`): every spoken line, fully vowelled, is in `science-3-review-lines.json`, and the page plays a clip only when `science-3-review/voices/manifest.json` lists that exact text, otherwise it stays silent and shows the text (no device voice); recorded on 20 Nov 2026 and published with every clip; after changing a line, rerun `python3 tools/game-voices.py science-3-review-lines.json --out science-3-review/voices` (only changed lines are remade) and republish with the clips and manifest under `science-3-review/voices/`; Web Audio + `UNMUTE`; noise-only effects) | `science-3-review.html` | https://claude.ai/artifact/JxX9nusTgBRPwfdtEcM9td |
| ألغاز الصور والحروف (picture-and-letter puzzles: an emoji stands for a word, then letters are added (+) or taken away (−, the last one of that letter) to make a new word, e.g. 🐪 جمل + ة = جملة; 4 levels of 30 puzzles (120 in all), a game is 10 of a level's puzzles, unsolved ones first, and every level is open from the start (she asked to pick any level): easy (name shown, pick 1 of 3, some with a letter before the picture like ك + 🚪 = كباب), medium (name hidden, 💡 hint, two steps, pick 1 of 4), hard (build the word from letter tiles), hardest (two pictures or a letter before the picture, more tiles); stars per puzzle; spoken only by Hamed: every line, fully vowelled, comes from the puzzle data in the page (`node tools/letter-puzzles-lines.js` writes `letter-puzzles-lines.json` and checks every puzzle adds up), then `python3 tools/game-voices.py letter-puzzles-lines.json --out letter-puzzles/voices`, and republish with the clips and manifest under `letter-puzzles/voices/`; recorded 22 Nov 2026; Web Audio + `UNMUTE`; noise-only effects) | `letter-puzzles.html` | https://claude.ai/artifact/Mm1Vc7hAEAnC1ABNGTR7ux |
| تحدي العباقرة (brain-teaser collection like the "test your IQ in 15 questions" video she sent: 3 worlds like the video's categories, visual focus, logic and investigation, mental math, with 26 kinds of puzzles and 844 puzzles in all, each kind running from easy to genius; a round is 10 puzzles of one kind (unsolved first) or a mix of a world; the IQ test is 15 questions, 5 per world, 15 seconds each, scored with the video's three levels (0–6, 7–10, 11+, worded kindly); stars per puzzle and ranks; Abqarino the brain is the mascot; built by `python3 src/build.py genius` from `src/genius/` (never edit the .html by hand: `core.js` helpers and screens' lines, `visual*.js`, `logic*.js`, `math*.js` the kinds, `ui.js` the screens); every puzzle is made from its kind and number with a fixed seed, so puzzle 7 is always the same; spoken only by Hamed: `node tools/genius-lines.js` checks every puzzle (one right answer, choices that look different) and writes `genius-challenge-lines.json` (491 lines, each with its pack), then `python3 tools/game-voices.py genius-challenge-lines.json --out genius-challenge/voices` and `python3 tools/voice-packs.py genius-challenge-lines.json genius-challenge/voices`, which joins the clips into 48 `pack-*.mp3` files with `packs.json` (an artifact holds about 500 files at most); the page plays a line only when its packed clip was made from that exact text; recorded 23 Nov 2026; republish with the packs and `packs.json` under `genius-challenge/voices/`; Web Audio + `UNMUTE`; noise-only effects) | `genius-challenge.html` | https://claude.ai/artifact/VBRWN71nCei8KnPDgakE3C |
| صقر الكلمات Word Falcon (English vocabulary for his 51Talk level 4, asked for on 25 Nov 2026: 762 words and class phrases in 33 topics on three stages (the basics, level-4 words, going further), chosen for a Muslim family (no pork, alcohol, music, magic or other faiths' holidays; Ramadan, Eid, the mosque and good manners are in); a lesson is about 6 words: he meets each one (picture, Ollie's voice, an example sentence and its Arabic), then answers 11 kinds of questions (listen and pick the picture, spell with letter tiles, fill the sentence, true or false, say it into the mic, which class phrase fits ...); smart review brings each word back after 1, 2, 4, 7, 14 and 30 days and back to the start after a mistake; a placement test and a per-topic check skip the words he knows; Shaheen the falcon grows through 6 ranks as words are learned and wears what he buys with feathers; 8 games, a word book, talk time with 64 questions like his online teacher's (mic, or word tiles where there is none), badges, and a parents' corner (behind a sum) with stats, hard words, settings and a word list to copy for the teacher; progress in `rakan-falcon-v1`, its own feathers, not the shared hero; built by `python3 src/build.py falcon` from `src/falcon/` (never edit the .html by hand: `words1-3.js` the words, `say.js` the spoken remarks, `art.js` the drawings, `app.js` screens and review, `quiz.js` the questions, `talk.js`, `games.js`); every English word and sentence in Ollie's Azure voice (`en-US-AvaNeural`, clips shared in `ollie/voices/`) and every Arabic line by Hamed, as she asked ("English Azure, Arabic Hamed"): the guide lines (`word-falcon/ar/`) and each word's meaning, its sentence's Arabic, each class phrase's situation and each talk question's Arabic (`word-falcon/arw/`); all joined into 102 pack files in `word-falcon/voices/` by `node tools/falcon-voices.js`; `node tools/falcon-play.js` plays it through, plan screens included; Web Audio + `UNMUTE`; noise-only effects. Since 26 Nov 2026 it carries his plan from the level test (`src/falcon/plan.js`, screens in `src/falcon/plan-app.js`), applied once per browser (`ST.plan`): new lessons start at stage 2, and every other lesson comes from «كلمات كبيرة» (a stage-3 topic of 30 B1 words such as journey, decide, environment, whose sentence questions take hand-picked wrong answers from column 7); a home card shows today's plan (lesson, spelling, rule, talk, review: about 20 minutes, the time the parents gave; talk means two answers in talk time, where, with a microphone, «قل جملة ثانية» asks «Can you tell me more?» for a second sentence of at least three words, because his spoken answers in the test were one short sentence each); the spelling workshop shows a word with its letter teams coloured (sh, ph, tt ...), then he writes it from tiles with two extra letters, is shown what was wrong and writes it again guided; each word has its own spelling box (back after 1, 3, 7, 14, 30 days, tomorrow after a mistake), and his test misses fish, elephant, butterfly come first; the rule of the day covers his five grammar slips (he plays, on/in/at, because/so, since/for, better/the best): Hamed explains in Arabic, Ollie says the English examples, then 8 sentences to complete, none taken from the test so a retest stays fair; a rule is learned after two rounds with at most one mistake on two days; the parents' corner shows the test summary, the start stage, the big-words switch and a note to copy for the teacher) | `word-falcon.html` (icon `word-falcon-icon-v2.png`) | https://claude.ai/artifact/RsX7z7h8CxtFGzofTbggWU |
| اختبار المستوى English level check (asked for on 26 Nov 2026: a test to find his level, after which Claude reads the results and sets his plan; 7 parts, each running from band 1 Pre-A1 (Cambridge Starters) to band 4 (B1 start): words heard → picture (16), words read → Arabic meaning (12), grammar gap-fill (16), sentences heard → a question (8), three short stories with questions (9), spelling with letter tiles (4), and speaking: six questions he answers into the microphone (the parents did not know how to rate him, so since 26 Nov 2026 no one rates on the page: the platform's `dictation` on the play link where it is offered (Chrome on a computer), the browser's own speech recognition elsewhere (Safari on iPhone or Chrome with the GitHub link, which `#speak` opens on the speaking part); only his words are kept, up to three tries a question, never the sound, and Claude rates them when reading the results; a «جزء الكلام فقط» button runs this part alone; with no microphone the page points to the GitHub link and lets the part be skipped); then five questions for the parents (does he understand the teacher, phonics, hardest skill, classes a week, minutes a day); the first result (26 Nov 2026, 14 minutes) was read: level A2 with listening and reading at the start of B1 (listening 88%, reading 100%, speaking first rated by the parent, who then said she could not judge it, so he answered the six questions into the microphone the same day (GitHub link, code `LT1S`): six full sentences the microphone understood the first time, four fully right, 16 of 18 points, A2, answers of one short sentence; at her request («احذف الأول وأثبت له هذا») her rating was deleted and these answers, rated 0–3 by Claude, now stand in its place in the attempt's own document `results/tmwxhh9wb` (speaking 89%, plus a `claude` field: overall A2, B1 in listening and reading; the page's own `summary.level` B1 counts parts 1–6 only); `results/speak-2026-11-26` is the raw copy of the microphone round, marked `merged_into`, words 86%, grammar 69%, spelling 25%), and the plan from it was built into Word Falcon (`src/falcon/plan.js`); a retest is planned after about six weeks; no right or wrong is shown, an "I don't know" button stops guessing, and a part stops early when a band goes badly; results are saved after every part in the play link's own database (published with `capabilities: {db: {}, dictation: {}}`, kept on redeploys by leaving `capabilities` out; collection `results`, one document per attempt with every answer, its time and replays, the parents' answers and a summary with an estimated level), which Claude reads with ArtifactData `list` (`url` = the play link, `collection` = `results`); on GitHub Pages there is no database, so the parents copy a short `LT1|…` code instead, followed by one line per spoken answer (`LT1S|…` for the speaking part alone; `code()` in `app.js` says how to read it); built by `python3 src/build.py leveltest` from `src/leveltest/` (`items.js` the questions, `app.js` the runner, `extra.css`) with Shaheen from `src/falcon/art.js` and Word Falcon's stylesheet; English lines are Ollie's Azure clips and Hamed's 23 lines are in `level-test/ar/`, all packed into `level-test/voices/` by `node tools/level-test-voices.js`; `node tools/level-test-play.js` takes the test like an A1 child (with scripted words for the microphone), then the speaking part alone, then a page with no microphone) | `level-test.html` (icon `level-test-icon-v2.png`) | https://claude.ai/artifact/9XJktU8JDPNwgH8LecYgHh |
| صقر الكلمات ٢ Word Falcon part 2 (asked for on 26 Nov 2026 together with parts 3–6: «بنفس الطريقة اريد الجزء الثاني والثالث والرابع والخامس والسادس بنفس كل شيء», each part a separate page with harder words than the one before; part 2 is A2: 352 new words and class phrases in 15 topics on three stages (home and school, places and nature, actions and describing), none taught in part 1 or another part; the same engine as Word Falcon (lessons, 11 kinds of questions, smart review, spelling workshop, rule of the day, talk time with 30 questions and «Can you tell me more?», games, word book, parents' corner), with its own six rules (past simple, how many/how much, going to, how often, comparatives, must/mustn't), progress `rakan-falcon-p2` and feathers; a «الأجزاء» pill on the home screen lists the six parts and opens the built ones on GitHub Pages; its data is `src/falcon/parts/p2/` (`src.txt`, one row per word with the vowelled Arabic, turned into `words.js` and `arvoice.js` by `node tools/falcon-part.js 2`; `part.js` the part's name, stages, Hamed's own lines and rules); `node tools/falcon-voices.js 2` checks it and writes what is to record (`word-falcon-2-en-lines.json` → `ollie/voices`, `word-falcon-2-lines.json` → `word-falcon-2/ar`, `word-falcon-2-ar2-lines.json` → `word-falcon/arw`), then, run again, packs every clip into `word-falcon-2/voices/`; `python3 src/build.py falcon` builds every part; `node tools/falcon-play.js 2` plays it through; recorded 26 Nov 2026; see `src/falcon/parts/README.md`) | `word-falcon-2.html` (icon `word-falcon-2-icon-v2.png`) | https://claude.ai/artifact/7AdbmScgVAHuy8wswxfQCh |
| صقر الكلمات ٣ Word Falcon part 3 (B1, built like part 2 from `src/falcon/parts/p3/`: 352 new words and class phrases in 15 topics on three stages (everyday life: chores, food and nutrition, money and work, news and media, the road; science and the world: experiments, space, environment and energy, the world and its peoples, weather and nature's power; thinking and feeling: feelings, character, thinking and opinions, linking words, class phrases), 30 talk questions and six rules (have done, was doing, if ... will, should, who/which/where, used to); progress `rakan-falcon-p3`; voices in `word-falcon-3/` (`node tools/falcon-voices.js 3`); recorded 26 Nov 2026) | `word-falcon-3.html` (icon `word-falcon-3-icon-v2.png`) | https://claude.ai/artifact/Vji27tLmGMR1YDwLM7ZXy5 |
| صقر الكلمات ٤ Word Falcon part 4 (B1+, built like part 2 from `src/falcon/parts/p4/`: 352 new words and class phrases in 15 topics on three stages (people and life: relationships, jobs, body and senses, school and university, shopping; science and history: inventions, the digital world, building and cities, seas, history with AlUla, Diriyah, Ibn Battuta and Ibn Sina; stronger language: phrasal verbs, strong adjectives, word partners such as make a decision, stronger linking words, class phrases), 30 talk questions and six rules (if ... would, the passive, reported speech, enjoy doing / want to do, have been doing, question tags); magnet and at first were swapped out because the level test uses them; progress `rakan-falcon-p4`; voices in `word-falcon-4/`; recorded 26 Nov 2026) | `word-falcon-4.html` (icon `word-falcon-4-icon-v2.png`) | https://claude.ai/artifact/EE6eWihS1cT34PbhMeaccz |
| صقر الكلمات ٥ Word Falcon part 5 (B2, built like part 2 from `src/falcon/parts/p5/`: 352 new words and class phrases in 15 topics on three stages (society and life: faith and good character first (prayer, fasting, pilgrimage, zakat, patience, honesty ...; the faith words carry the `s` flag, so like part 1's sacred words they stay out of the action games), society and the law, health and medicine, work and the economy, tourism; science and research: research and study, Earth and climate, the animal world, media and advertising, materials; thinking and expressing: idea words, thinking and discussing verbs, describing people, linking and ordering words, class phrases), 30 talk questions and six rules (had done, if ... would have, I wish, must / might / can't for guessing, whose and who in commas, so / such ... that); its picture games show Arabic meanings (few clear pictures); progress `rakan-falcon-p5`; voices in `word-falcon-5/`; recorded 26 Nov 2026) | `word-falcon-5.html` (icon `word-falcon-5-icon-v2.png`) | https://claude.ai/artifact/14Z7hpXTxgAPLbcSgUqSB9 |
| صقر الكلمات ٦ Word Falcon part 6 (B2+, the last part, built like part 2 from `src/falcon/parts/p6/`: 352 new words and class phrases in 15 topics on three stages (news and the world: news and events, helping the world, business and innovation, protecting our planet, technology and the future; opinions and expressions: opinions and persuasion, deeper feelings, kid-friendly English idioms (a piece of cake, break the ice ...; the ones that act like adjectives take hand-picked wrong answers in column 7), more phrasal verbs, academic words; the future and ambition: goals and ambition, advanced describing words, advanced linking words, presenting and discussing, class phrases for discussion), 30 talk questions and six rules (has been done / can be done, reported questions and advice, unless / provided that / even if, not only ... but also / both / either / neither, will be doing / will have done, be used to / get used to); its picture games show Arabic meanings; progress `rakan-falcon-p6`; voices in `word-falcon-6/`; recorded 26 Nov 2026) | `word-falcon-6.html` (icon `word-falcon-6-icon-v2.png`) | https://claude.ai/artifact/1m5SUAyG7tz6LhzqMzrUEB |
| ميزان غذائي (nutrition calculator for the mother, asked for on 29 Nov 2026: enter age and sex, pick the day's foods from 96 common Saudi and everyday foods (portion or grams, by meal), and it totals calories, protein, carbs, fat, fiber, 11 vitamins and 6 minerals against the US/Canada daily needs for that age and sex, with a day score, a salt warning, and for each low nutrient why it matters, the foods that cover most of it per portion (one tap adds one) and a tip; values per 100 g are approximate, from general food tables; opens on a marked example day; the day is kept in that browser (`rakan-nutrition-v1`); no voice, no sounds) | `nutrition.html` | https://claude.ai/artifact/DxVvWucpvRnzJMKLY1kuFt |
| روبو يشرح We Can! 3 (asked for on 17 Dec 2026, with the textbook as a PDF: «اريد منك شرح كل كلمه وحرف في هذا الكتاب / كل القواعد والاناشيد الموجوده وكل شيء / بطريقه ممتعه وشيقه بحيث تدخل وتثبت في ذهن طفلي ... بصوت ازور»: the whole of We Can! 3 Student's Book part 1 and its Workbook explained page by page: a «مفتاح الكتاب» start unit (the book's people, instructions, the alphabet and a/an), then units 1–6, each with five lessons (talk, grammar, rhythm and reading, phonics, and the phonics practice pages 50–61); Robo the robot explains in Arabic and Ollie the bird says every English word and sentence (since 18 Dec 2026 in the voices she chose, Brian for Robo and Sara for Ollie, after a few hours of Ana that day; Hamed and Ava before); a lesson is a row of scenes: words with pictures, the book's sentences with their Arabic and a note, grammar tables, letter teams, advice, act-it-out cards, «your turn» questions to answer aloud, and the book's 20 chants as spoken poems (Ollie reads each line with no tune, Robo gives its meaning, then a read-along and two gap questions; no music); 529 words, 62 sound cards and 377 quick questions of 8 kinds (picture, meaning, gap fill, word order, spell from tiles, missing letters, true or false, the right reply), a challenge per unit, a memory game, a word book, and pages of the poems, rules and sounds; 🐢 plays slow copies; stars per lesson in `rakan-wecan3-explain-v1`, not the shared hero; pictures are emoji from 2021 or earlier, drawn ones in `src/wecan/art.js` (no pig: «fat» is a hippo); built by `python3 src/build.py wecan` from `src/wecan/` (never edit the .html by hand: `content/u0.txt` … `u6.txt` the lessons in the line format described at the top of `content.py`, which also checks them and plans the stations; `app.js` the player, `games.js` the stations' map, games, gift, album and games room, `art.js`, `style.css`, `page.html`); every line recorded on 17 Dec 2026, again in Brian and Ana on 18 Dec 2026, then the English once more in Sara the same day, and packed per lesson by `tools/wecan-voices.py` (see the voices section); `node tools/wecan-play.js` plays every station of every lesson through (its scenes, its game played by a bot, its gift), then the album, every game in the games room, the mistakes review over two days and the report; the TikTok video she sent with the request (a parent who turned a textbook into a game with Claude: word cards, missed words coming back, a report for the parent) was opened once TikTok's two hosts were allowed, and she then said it was only for ideas («ليس بالذات ان يكون مثل شرحه، انا فقط اعطيك افكار»), so two of its ideas were added the same day: a question answered wrong comes back once before the lesson ends (it does not count for the stars), and every missed question joins «مراجعة أخطائي» on the home screen (`ST.miss`: ready at once, back the next day after a right answer, off the list after right answers on two days; a round is up to ten, the most missed first), and a parents' report (👪 on the home screen: lessons done, stars, minutes per day (`ST.days`, pauses over two minutes not counted), first-try accuracy, the last and next lesson, the questions that need focus and the ones learned, and a button that copies it all as text to send in a message); later that day she said it lacked fun and that each section should be split so it is not one rhythm («البرنامج يفتقر للمتعه والترفيه / وكل قسم من الوحده اريده يتقسم حتى ما يكون على رتم واحد ويمل الطالب»), so each lesson is now cut into 2–7 short stations (143 at first, 135 since Robo's extra lines were taken out, about one to two and a half minutes each; `plan_parts()` in `content.py` cuts at a new topic (a title card, a table, a chant, a sound card, the end of a run of questions), never inside a chant or a run of questions, splits long runs and joins short parts, and gives each part its title (another one for a second part of the same kind in a lesson, so no two stations of a lesson share a name), its sticker and, for a part of words, one of its pictures for the map); a lesson opens on its map (a winding path of stations, Robo standing at the next one, the game of each shown); a station plays its scenes, then one of seven short games made only from what it and the stations before it taught, chosen so a lesson's stations get different games (`src/wecan/games.js`: balloon pop, the hidden picture, quick memory, the rocket true-or-false race, the word train, which sentence did you hear, sound fishing), then a gift that opens to a sticker (the picture of one of its words, said by Ollie; gold when the game had no mistake) for the album «ملصقاتي»; the games room «ساحة الألعاب» plays any game with any unit's words (best scores in `ST.best`); three, six or ten right answers in a row show a streak, and Robo jumps or shakes his head; a station's answers and sticker are kept in `ST.ls[id].p`, the lesson's stars come from all its stations, and progress from before the stations is carried over by `migrate()`; the games say only lines already recorded (the lesson's English, Hamed's lines), and Hamed's 24 new lines (station numbers, game instructions, the gift, the album, the games room) were recorded the same day; that evening she asked for fewer Arabic instructions, in this program and the test («قلل التعليمات التي بالعربي / مثل المحطة الاولى بداية الدرس / ما يحتاج / فقط الترجمة والشرح»), so Robo now says only translations and explanations (word meanings, sentence translations, Robo's explanation lines, tips, table rows, chant meanings, sound cards, true-or-false reasons): no station or lesson start card, nothing spoken on the map, pages, games, gift or album, no spoken question prompts (they stay as text) and no Arabic praise (Ollie's English praise stays); `CORE` in `app.js` now holds only texts shown on screen, which `tools/wecan-voices.py` no longer packs (`pack-core` is Ollie's praise, True and False); a game's card stays 3.5 seconds, then the game starts; the gift opens by itself after 1.8 seconds and its word and meaning are said; a question asked again shows a small tag; `wecan-play.js` checks that Robo says none of the on-screen texts; later that evening she sent two of Robo's lines («الوحدة الأولى عنوانها:», «انظر إلى الصفحة الثانية: ولدان يتعارفان. هيا نسمعهما جملة جملة!») and said such talk was only noise («الكلام الذي يقال هنا وهناك والذي مثلهم لا داعي له انه فقط ازعاج»), so Robo's own lines (`>` in the lesson files) now hold only explanations (rules, meanings, how letters sound, tips): 143 of the 228 were taken out (the unit title announced, page and activity-book pointers, «now the dialogue / a chant», game and exercise rules, «your turn», praise, and the «now you can» summary ending each lesson and unit), 15 were cut down to their explaining part, 85 remain; keep new ones to that rule; the your-turn cards now show and say what Ollie's question means (`you` English | hint | its Arabic meaning) in place of an instruction such as «أجب عن نفسك»; with fewer scenes some lessons have fewer stations, so `migrate()` also marks a lesson done when all its stations are won; on 18 Dec 2026 she picked two voices from Azure's sample pages and asked for them here and in the test («ضع هذه الاصوات في الشرح والاختبار»): Brian (`en-US-BrianMultilingualNeural`, speaking Saudi Arabic) is now Robo's voice and Ana (`en-US-AnaNeural`) was Ollie's, for words, sentences, spelled letters and slow copies, and every line was recorded again in them; a few hours later she sent Sara's card from the English page («الصوت الانجليزي ضع لي»), so Ollie's English and the test's listening questions were recorded once more in Sara (`en-US-SaraNeural`); Web Audio + `UNMUTE`; noise-only effects) | `we-can-3-explain.html` (icon `we-can-3-explain-icon-v2.png`) | https://claude.ai/artifact/JjidRiKHX3JyrYWkmJ16xG |
| اختبار We Can! 3 (asked for on 17 Dec 2026 with photos of the teacher's online periodic test: «اصنع لي اختبار لهذا الكتاب متضمن اجزاء كثيره منه / تفاعليا يحله على الايباد / كأنه اختبار حقيقي»: a test that looks and works like the school's online test, with its own look (not the school site's name or logo): 20 multiple-choice questions, one mark each, choices lettered أ ب ج د, a header with «X من 20 أسئلة مكتملة», a progress bar, «غير مجاب», a countdown (20, 30 or 45 minutes, or none; it runs only while the page is open and hands the test in when it ends) and number buttons to jump, «تمت الإجابة / بانتظار الإجابة» on every card, a hand-in button that warns about unanswered questions; the result shows the mark, a grade word, the units and skills, every question corrected with an Arabic reason (and the line heard, for listening), a round to practise the mistakes with instant correction, the same test again, a new test, a text to copy for the parents, and the past results; questions come from a bank of 261 in `src/wecantest/bank.js` (units 1–6 of the book: words, grammar, sounds and spelling, conversation, reading texts from the book, listening), written like the teacher's (several of his questions are in it), drawn 3–4 per chosen unit with the skills spread, two listening questions from two units, one question per reading text, the least seen first; the units to test can be chosen; pictures are emoji from 2021 or earlier, drawings from `src/wecan/art.js`, drawn clocks and number cards; progress in `rakan-wecan3-test-v1`; built by `python3 src/build.py wecantest` from `src/wecantest/` (never edit the .html by hand); `node tools/wecan-test-check.js` checks the bank (four different choices, a reason, pictures, every listening clip) and `node tools/wecan-test-play.js <folder>` takes the test in a browser; it speaks only its listening questions, in Sara's clips `sara/voices/<sha1 of the line, 12 letters>.mp3` (`en-US-SaraNeural`, the English voice she chose on 18 Dec 2026, after a few hours of Ana; the same clips as روبو يشرح; Ollie's Ava clips before), which the play link carries under the same path; Hamed's 15 short lines (start, time warnings, hand-in, result, practice) were taken out that evening, when she asked for no spoken Arabic instructions, only translation and explanation (the time warnings stay as text, the sound setting covers only the sound effects, and `wecan-test-play.js` checks that only listening clips are loaded); Web Audio + `UNMUTE`; noise-only effects) | `we-can-3-test.html` (icon `we-can-3-test-icon-v2.png`) | https://claude.ai/artifact/2RZ48fXtCEjxUE2wGjpQdo |
| اقرأ مع سارا ورايان Read with Sara & Ryan (asked for on 18 Dec 2026 in a claude.ai chat: «اريد تقويه قراءته للغة الانجليزيه ... تكوين الجمل ضعيف ... والكلمات الصعبة لا يعرفها», «الاصوات سارا و براين», «اغلبه انجليزي يشرح بالانجليزي ويفسر الانجليزي بالانجليزي / العربي قليل», «يكون سريع بالقراءه ويكون عنده ثقه بنفسه / وتركيب الكلمه وكيف يقرأها», «اسرار قراءه الكلمات»: everything in simple English, Arabic only in the parents' guide and optional hints; 41 reading secrets in 9 groups (short vowels; sh, ch/tch, th, wh, ph, ck, ng/nk, qu/x; magic e; ai/ay, ee/ea, oa/ow, igh, y's three jobs, oo, ou/ow, oi/oy, aw/au/al, ew/ue; ar, or, er/ir/ur, air/are/ear; soft c, soft g/dge, quiet letters, wild old words; -ed's three sounds, -tion/-ture, -le; chunks, word + word, start chunks, end chunks, a big-word plan; 5 sets of heart words), each told by Sara or Ryan (by turns, `RS.tx.teller`), with words to read then tap to check, sentences and a listen-and-choose quiz (learned at 3 of 4 first-try answers); 6 Sara-and-Ryan dialogue stories (levels 1–4; the fourth is about Ryan beating his nerves) with warm-up words explained in simple English, five modes (listen with word highlighting, echo, turns as Sara or Ryan, read alone, timer with words a minute, missed words tapped by a grown-up for accuracy, and a chart of his runs) and 3 questions each; speed drills (heart words, phrases); my-words flash cards; a sentence builder with coloured who/does/what/where/when cars (30 sentences from the stories) and 8 sentence rules with which-is-right; «My text» takes any lines from his book, colours their letter patterns, chunks long words and explains any tapped word's rule (`PH.analyze` and `PH.chunks` in the page); on the play link, Claude also reads a photo of a page, explains a word and writes new stories (`sample`); stars, badges, today's plan and an Arabic parents' guide; progress in `rs-p` and settings in `rs-s`, its own stars, not the shared hero; no music.. The boy was called Brian until the evening of 18 Dec 2026, when she sent Azure's cards of Sara and Ryan («انت لم تفهمني / الصوت من ازور sara و Ryan»): the voices are Azure's Sara (`en-US-SaraNeural`) and the American Ryan (`en-US-RyanMultilingualNeural`, "Assistant, Gaming"), so Brian became Ryan everywhere (saved voice picks are carried over in `engine.js`). Built by `python3 src/build.py read` from `src/read/` (never edit the .html by hand: `page.html`, `js/content.js` the secrets, `RS.ui` (the page's own spoken lines) and `RS.EXAMPLE`, `js/stories.js`, `js/voices.js` the clip player, `js/engine.js` helpers and speech, `js/mic.js` the microphone and `RS.check`, `js/app.js` the screens). The same evening she asked for the microphone and for wrong choices to be said («المايك لا يعمل / لا استطيع الجواب بصوتي / يكتب ما يسمعه ويصحح», «اذا اخترت خطأ ينطقها لي حتى اعرف الفرق بينهم»): he reads to the microphone in Echo, Turns and You read (each word of the line is marked right or wrong, «I heard: …» is written under it, Sara says the wrong words, a perfect line moves on by itself, and the mode's end says how many words the microphone heard right), in the secrets (a microphone switch over the words, a microphone beside each sentence), in the word sheet («Say it») and on the flash cards; `RS.check` aligns the text with what was heard (homophones, contractions, numbers and, for long words, one letter off count as right). It uses the platform's `dictation` on the play link where it is offered (Chrome on a computer, the desktop app) and the browser's speech recognition elsewhere; inside the Claude app on an iPhone neither exists, so the microphone shows a box with the GitHub link to open in Safari, where it works. In listen-and-choose a wrong choice is said, then the word again. Every line was recorded on 18 Dec 2026 (the night she sent the program back with «راجع كل شيء وتحقق وسجل الاصوات وانتبه لمشكله التسجيل»), through the proxy's Azure key (`AZURE_SPEECH_KEY=dummy python3 tools/read-voices.py --record`): 1,686 Sara lines (268 lines, the 1,152 single words of `lines.js` and 266 single words of We Can! 3) and 275 Ryan lines, about 26,000 characters, with 1,792 `-slow` copies, packed into 88 packs (26.6 MB) in `read-with-sara-brian/voices/`, and the play link carries them all under that path (published with `capabilities: {tts: {}, sample: {images: true}, ui: {claims: "all"}, dictation: {}}`, kept on redeploys by leaving them out). The recording problems found and fixed are in the voices section below. Since `packs.json` says `done`, every fixed line plays its own clip (the 🐢 speed its slow copy, words lit in step), the settings show only Sara and Ryan, the platform's sound button is drawn only when a line needs Claude's voice, and a text he types in «My text» is read word by word in Sara's voice when every word has a clip, otherwise by the fallback voice (Claude's voices on the play link, the device voice on GitHub Pages). A new spoken line must be added to `src/read/lines.js`, or it is read by the fallback voice) | `read-with-sara-brian.html` | https://claude.ai/artifact/Sc4HgYRf44Dn25bNvvzmtX |
| اختبار We Can! 3 الورقي (asked for on 18 Dec 2026: «اريد اختبار ورقي من خمسين سؤال / فيه موضوعي وفيه مقالي / واعطني ورقة اجابه»: a printable A4 test of 50 questions, one mark each, on units 1–6 of the book, 7–9 questions a unit: part one objective (30: A look and circle, B grammar, C sounds, D match questions to answers, E a reading text «Meet Fahad» with ✓ or ✗), part two written (20: F missing letter teams, G two drawn clocks, H the word in brackets, I word order, J questions on the reading text, K four answers about himself); the answer key «ورقة الإجابة» on its own pages: every answer, how to mark (a word or two in place of a sentence, or a small spelling slip, is half a mark), the school grades for 50, and each unit's questions with a box for its score; the questions and the key come from one data list in the page, so they cannot disagree; on screen two tabs (`#questions`, `#answers`), a print button only where printing works (GitHub Pages, not the play link, whose frame ignores `window.print`) and a link to the PDF on GitHub Pages; `node tools/paper-pdf.js we-can-3-paper-test.html we-can-3-paper-test` prints both views with Chromium to `we-can-3-paper-test/test.pdf` (5 pages) and `answers.pdf` (2 pages), so remake them after any change; no voice and no sounds; pictures are emoji from 2021 or earlier, Robo from `src/wecan/art.js`) | `we-can-3-paper-test.html` | https://claude.ai/artifact/5nxGHTk6ZBWX7zreufiZjv |

Add a row here for every new game.

Shared hero: the games share one hero and one gem wallet (browser storage key `rakan-world-v1`). This only
works on the GitHub Pages links, where all games live on the same site; each play link keeps its own copy.
Some games are built from `src/` (a shared kit plus one folder per game): for those, step 1 of "Changing a game"
means editing the files in `src/` and then running `python3 src/build.py <game>`, which rewrites `<game>.html`.
The six Ollie parts are built the same way from `src/ollie/` (their own engine, not the kit):
`python3 src/build.py ollie` rewrites `2.html` … `7.html`. For them, step 2 is `node tools/ollie-check.js`
(every game playable, every spoken line recorded) and `node tools/ollie-play.js <part>` (plays the part in a browser),
and step 3 is skipped, since they have no play link.

Each game is one standalone HTML file in the repo root: a full `<!DOCTYPE html>` document with all
its CSS and JavaScript inline, made for phone screens and touch, with a start button.

## No music

She asked for no music at all, in every game: no background music, melodies, jingles or musical tones.
Spoken voices (speech) are fine. Avoid music-themed content too (songs, singing, dancing, musical chairs).

## Making a new game

When she describes a game that isn't in the table yet:

1. Build it as a new file named after the game, such as `cat-jump.html`. Make it fun and polished:
   drawn characters (canvas or SVG, not plain shapes), sound effects that start after the first tap,
   a score, and a way to play again.
2. Then do steps 2 to 5 of "Changing a game". In step 3, publish it as a new artifact (no `url`) and
   add its row to the table above, with the play link the publish returns, in the same commit.

## Changing a game

Unless she names another game, "the game" means the one changed most recently.
These steps are the routine: do all of them, every time, without stopping to ask first.

1. Make the change in the game file.
2. Check it still works: `node tools/check-game.js <file>`. Fix anything it reports before going on.
   It saves a screenshot; look at it when the change is visual.
3. Update the play link in place, so it stays the same:
   - The current Artifact server (`claude-artifacts` tools) wants one complete document starting with `<!DOCTYPE html>`:
     publish the game file itself with `publish_files` (`as: index.html`, the artifact's slug and live version from `get_artifact`).
     The two steps below are for the older Artifact tool.
   - `python3 tools/artifact-page.py <file> <scratchpad>/<file>` writes the page version
     (the same game without the outer html/head/body tags, which the Artifact tool adds itself).
   - If this session hasn't read or published that artifact yet, read it first
     (Artifact `action: "read"` with its play link).
   - Publish the page version with `url` set to the game's play link from the table.
     Never make a second artifact for a game that already has one.
4. Commit with a short message that says what changed, and push straight to `main`.
   The repo owner allows this: no branches or pull requests.
5. Reply, and end with both links: first the play link, then the GitHub Pages link that opens the
   game directly: `https://<owner>.github.io/<repo>/<file>` (owner and repo come from `git remote get-url origin`).
   She asked for a GitHub link at the end of every update, one that opens the game, not the code. No technical details in the reply,
   unless something is broken and she has to act.

"Undo that" or "put it back" means revert the last change to that game (`git revert`), then do steps 2 to 5.

## How to reply

- Write so it can be read out to a 9-year-old: short sentences, simple words, no code or tech terms.
- Say what changed in one to three short bullet points, then suggest two or three fun ideas to try next.
- End every reply, even one that changed no game, with the GitHub Pages link that opens the game page
  itself (`https://<owner>.github.io/<repo>/<file>`, for the game being talked about or the one changed most
  recently), never a link to the code on GitHub.
- Be encouraging. If something can't be done, say why in simple words and offer the closest thing that can.
- Keep everything kid-friendly: cartoon action is fine; no gore, horror, bad language, or real brands and logos.
- Don't ask for personal details such as the boy's full name, school or address.

## Helper scripts

If `tools/check-game.js` or `tools/artifact-page.py` is missing, create it with the code below
and commit it together with the first game.

### tools/check-game.js

```js
// Opens a game in headless Chromium, presses its first button (Start / Launch / Play),
// flies around for a few seconds and reports script errors.
// usage: node tools/check-game.js my-game.html
const os = require('os');
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const file = path.resolve(process.argv[2] || 'my-game.html');
  const shot = path.join(os.tmpdir(), path.basename(file, '.html') + '-check.png');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

  await page.goto('file://' + file);
  await page.waitForTimeout(2000);
  const start = page.locator('button:visible').first();
  if (await start.count()) await start.click().catch(() => {});
  for (let i = 0; i < 80; i++) {
    await page.mouse.move(195 + Math.sin(i / 6) * 140, 620);
    await page.waitForTimeout(50);
  }
  await page.screenshot({ path: shot });
  await browser.close();

  console.log('screenshot: ' + shot);
  if (errors.length) {
    console.log('ERRORS:\n' + errors.map(e => '  ' + e).join('\n'));
    process.exit(1);
  }
  console.log('OK: no errors');
})();
```

### tools/artifact-page.py

```python
#!/usr/bin/env python3
"""Turn a standalone game file into the page version the Artifact tool publishes.

The Artifact tool wraps every page in its own <!DOCTYPE html>/<head>/<body>
skeleton, so the published file keeps only what goes inside those tags.

usage: python3 tools/artifact-page.py my-game.html /path/to/out.html
"""
import re
import sys

src, out = sys.argv[1], sys.argv[2]
html = open(src, encoding='utf-8').read()
head = re.search(r'<head[^>]*>(.*?)</head>', html, re.S | re.I)
body = re.search(r'<body[^>]*>(.*)</body>', html, re.S | re.I)
if not head or not body:
    sys.exit(f'{src}: expected a full HTML document with <head> and <body>')

# the skeleton already has the charset and viewport tags
head_inner = re.sub(r'<meta\s+(charset|name="viewport")[^>]*>\s*', '', head.group(1), flags=re.I)
with open(out, 'w', encoding='utf-8') as f:
    f.write(head_inner.strip() + '\n\n' + body.group(1).strip() + '\n')
print(f'wrote {out}')
```

# Spoken voices in games and programs

Spoken lines in games and programs here come from Microsoft Azure neural text-to-speech; the owner picked
it after listening to it, Gemini and the device's own voice. Lines are generated ahead of time with
`tools/game-voices.py` and shipped as MP3 files next to the game, so games work offline, cost nothing per
player and never hold the key. Never call Azure from a page: anyone who opens it could take the key.

The owner wants this voice only: every game and story that speaks uses these Azure clips, never the
device's own voice (speechSynthesis). New games are built that way, and older games move over to it one
at a time, each after the owner has checked its vowelled lines.

## Writing the lines

- Full tashkeel on every word. Azure follows the diacritics it is given and guesses the rest, and its
  guesses were wrong often enough to hear. The script warns about any Arabic word with no haraka. Write
  the grammatical case ending on a sentence's last word too; Azure pauses there by itself («قَادِمٌ.» is
  read «قَادِمْ»).
- Show the owner the vowelled lines before generating, so they can check the tashkeel.
- Voice: `ar-SA-HamedNeural` (male, Saudi) by default; `ar-SA-ZariyahNeural` (female, Saudi) is the other
  one the owner liked. `python3 tools/game-voices.py --check` lists every Arabic voice.
- On 18 Dec 2026 she heard every Azure voice on two sample pages (not in the repo): «أصوات أزور العربية»
  https://claude.ai/artifact/YCDZVjKZG8kqf4KDLLYWjh (25 Arabic and 12 multilingual voices) and «أصوات أزور الإنجليزية»
  https://claude.ai/artifact/RxLuiDGk8Po5YLdCoriLyz (115 English voices). She chose Brian (`en-US-BrianMultilingualNeural`,
  a multilingual voice) for Arabic and Ana (`en-US-AnaNeural`) for English, for روبو يشرح and the We Can! 3 test only
  («ضع هذه الاصوات في الشرح والاختبار»); the other games keep Hamed and Ava. Brian speaks Arabic inside
  `<lang xml:lang='ar-SA'>`, which gives exactly the clip of the sample page (Azure's output is the same each time).
  A few hours later she sent Sara's card from the English page («الصوت الانجليزي ضع لي»), so the English of those two
  is Sara (`en-US-SaraNeural`, no style given, which matches the page's clip) and Ana is no longer used.

## Generating

Keep the lines in a JSON file beside the game, e.g. `star-blaster-lines.json`:

```json
{"voice": "ar-SA-HamedNeural",
 "lines": [{"id": "start", "text": "مَرْحَبًا يَا بَطَلُ!"},
           {"id": "boss",  "text": "تَحْذِيرٌ! التِّنِّينُ قَادِمٌ."}]}
```

```
python3 tools/game-voices.py star-blaster-lines.json --out star-blaster/voices
```

It writes `<id>.mp3` per line and `manifest.json`, and remakes only lines whose text or voice changed.
Commit the lines file, the clips and the manifest. When a game is published as an Artifact, pass the clips
and the manifest in `files` under the same `voices/` path the game loads them from.

## Playing them in a game

```js
// voices.start() inside the first tap (the Start button), then voices.say('boss') from anywhere.
// A game with its own Web Audio context passes it and its output node: voices.start(AU.ctx, AU.master).
const voices = {
  ctx: null, out: null, buf: {},
  async start(ctx, out, dir = 'voices'){
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = ctx || (AC ? new AC() : null);
    if (!this.ctx) return;
    this.out = out || this.ctx.destination;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    try {
      const m = await (await fetch(dir + '/manifest.json')).json();
      await Promise.all(m.lines.map(async l => {
        this.buf[l.id] = await this.ctx.decodeAudioData(await (await fetch(dir + '/' + l.file)).arrayBuffer());
      }));
    } catch (e) { console.warn('voices not loaded', e); }
  },
  say(id){
    const b = this.buf[id];
    if (!b) return;
    const s = this.ctx.createBufferSource();
    s.buffer = b; s.connect(this.out); s.start();
  },
};
```

Web Audio unlocked by that first tap is what lets a line play later from a game event on iPhone; there,
`new Audio(...).play()` outside a tap is blocked.

## Games moving over

- Talk Town (`talk-town.html`) and Reading Rocket (`reading-rocket.html`), moving over since 17 Nov 2026, when she asked
  for "the new voice" (Ollie's `en-US-AvaNeural`). That session had no `AZURE_SPEECH_KEY` and could not reach Azure, so it
  recorded nothing: the games now say every line that already has an Ollie clip in that voice, and the device voice says
  the rest until it is recorded. How it works: `src/kit/enclips.js` (`EN`, loaded only by these two games) is asked first by
  `speak()` in `src/kit/voice.js`; it plays `ollie/voices/<id>.mp3` when the game's clip map `ollie/voices/<game>.json`
  (`{s:{text:id},slow:[ids]}`) has the whole line, or each of its sentences, or the `parts` the caller gives
  ("Try like this:" + the example, the two halves of an "and" clue, "Here you go!" + the painted words), or every word
  when the caller passes `words:true` (picture sentences are read word by word). Read-along lights each word in step with
  the clip. The 🐢 speed setting plays the `-slow` copies of sentences.
  `node tools/en-lines.js talk|reading` lists every line the game can say, writes its clip map and `<game>-en-lines.json`
  with the lines still to record (17 Nov: Reading Rocket 446 lines, about 10,600 characters; Talk Town 1,433 lines, about
  29,400 characters, mostly Leo's full-sentence models built from each word the child may say). In the first session
  with the key: `python3 tools/english-voices.py reading-rocket-en-lines.json --out ollie/voices`, the same for
  `talk-town-en-lines.json`, then `node tools/en-lines.js reading --slow` and `... talk --slow` (rewrites the maps, makes the
  slow copies), build both, check, publish, push. A new spoken line in either game must be added to `tools/en-lines.js`,
  or it stays in the device voice. Recorded on 17 Nov 2026 in a later session: every line of both games now has a clip
  (`en-lines.js` reports 0 to record), so on GitHub Pages they speak only in Ollie's voice. The play links do not carry the clips (about 900 and 1,800 files), so they still use
  the device voice; the GitHub Pages links are the ones with the new voice.
  Their drawn objects (`src/kit/things.js`) and noise-only sound effects (`src/kit/sfx.js`, switched off with the 🔊
  button on the home screen, kept under `rakan-sfx`) are shared by the two. Since 18 Nov 2026 the Arabic intro pages and the
  hero's voice test speak with Hamed: `ARV` in `src/kit/enclips.js` plays `APP.arvoices/<id>.mp3` (`reading-rocket/voices`,
  `talk-town/voices`, from `<game>-ar-lines.json` via `tools/game-voices.py`) when `guide()`/`speak()` get `{arclip:id}`.
  She asked for it directly; the vowelled lines were shown to her afterwards for checking.
- iPhone silent switch (18 Nov 2026, she reported "no sound at all"): Web Audio, which plays every recorded clip, is muted by
  the silent switch. `UNMUTE` (in `src/kit/base.js`, copied into `src/ollie/engine.js` and `little-star.html`) sets
  `navigator.audioSession.type='playback'` and, for older iOS, loops a silent WAV in an `<audio>` element after the first
  tap (paused when the page is hidden). Every new game that plays clips needs the same.

- Word Falcon (`word-falcon.html`, 25 Nov 2026): every English line (the 762 words and phrases (732 at first, 30 big words added on 26 Nov), their example sentences, the 64 talk questions and answers, and the short praise in `EN_UI`) is a clip in Ollie's voice in `ollie/voices/<sha1>.mp3`; 885 were recorded that day, with `-slow` copies of the sentences. Hamed's 88 guide lines are `AR` in `src/falcon/say.js`, recorded into `word-falcon/ar/` the same day. Then she asked for "English Azure, Arabic Hamed", so every Arabic text shown with a word is spoken by Hamed too: the meaning after the English word, the sentence's Arabic after the English sentence (not when the parents hide translations), the class phrase's situation, the Arabic prompt of a question, the talk question's Arabic. Those 1,527 lines are written fully vowelled in `src/falcon/arvoice1-3.js` (one row per word, in the order of `words1-3.js`: meaning | sentence; `TALKV` for talk), recorded the same day with `tools/english-voices.py` (it takes `"lufs": -14.5` to match Hamed's other clips) into `word-falcon/arw/<sha1>.mp3`; the page asks for each by the plain text it shows (`VO.say({r: text})`). The vowelled lines were not shown to the owner first: show them when she asks, or if a word sounds wrong. `node tools/falcon-voices.js` checks the word data (each sentence holds its word, no two clear pictures alike, every Arabic word vowelled), checks every vowelled Arabic row has the same letters as the text shown, writes what is still to record to `word-falcon-en-lines.json`, `word-falcon-lines.json` and `word-falcon-ar2-lines.json`, and packs every clip into `word-falcon/voices/` (`pack-w-<topic>` words, `pack-s-<topic>` sentences, `pack-z-<topic>` slow sentences, `pack-core`, `pack-talk`, `pack-rules` (the rule of the day's English sentences, from `RULES` in `src/falcon/plan.js`), and `packs.json`, keyed by a hash of the text, so a changed line stays silent until it is recorded). After changing a word or sentence: run it, then `python3 tools/english-voices.py word-falcon-en-lines.json --out ollie/voices` (for Arabic `python3 tools/game-voices.py word-falcon-lines.json --out word-falcon/ar` and `python3 tools/english-voices.py word-falcon-ar2-lines.json --out word-falcon/arw`), run it again, build, and republish with every file of `word-falcon/voices/` in `files`.
- Word Falcon parts 2–6 (`word-falcon-2.html` … `word-falcon-6.html`, 26 Nov 2026, asked for as «بنفس كل شيء»): the same voices as part 1. English clips are shared in `ollie/voices/`, Hamed's word lines (meaning, sentence Arabic, talk Arabic) in `word-falcon/arw/`, shared guide lines in `word-falcon/ar/`, and each part's own lines (welcome, topic names, rules) in `word-falcon-<N>/ar/`; its packs are in `word-falcon-<N>/voices/`. `node tools/falcon-voices.js <N>` checks the part's data (a word is taught in one part only, each sentence holds its word, every Arabic word vowelled), writes what is left to record (`word-falcon-<N>-en-lines.json`, `word-falcon-<N>-lines.json`, `word-falcon-<N>-ar2-lines.json`) and packs; its `packs.json` says `done` once nothing is missing, and only such parts are listed in every part's parts menu. A shared guide line added to `src/falcon/say.js` is recorded through part 1 (`node tools/falcon-voices.js`, then `python3 tools/game-voices.py word-falcon-lines.json --out word-falcon/ar`) and then every part is packed again. The vowelled lines were not shown to the owner first: show them when she asks, or if a word sounds wrong. Parts 3–6 teach ideas more than things, so few words have a clear picture; there the picture games (catch, memory, one-minute rush, mystery word, true or false, odd one out) show each word's Arabic meaning in place of its picture (`PICS_OK` in `src/falcon/games.js`, true when a part has 60 clear pictures), with their own spoken lines (`g-*-m`, `g-odd-w`).
- روبو يشرح We Can! 3 (`we-can-3-explain.html`, 17 Dec 2026; voices she chose on 18 Dec 2026): English in Sara's voice (`en-US-SaraNeural`, clips in `sara/voices/`, shared with the We Can! 3 test's listening questions, with `-slow` copies), letters spelled one by one by Sara (SSML `say-as characters`) in `sara/spell/`, and Arabic by Brian (`en-US-BrianMultilingualNeural` inside `<lang xml:lang='ar-SA'>`) in `brian/voices/`. Until 18 Dec they were Ava (`ollie/voices/`, `we-can-3-explain/sp/`) and Hamed (`we-can-3-explain/ar/`, `word-falcon/arw/`); `we-can-3-explain/ar/` and `sp/`, used by nothing else, were removed then, and so was `ana/` when Sara replaced Ana the same day (all are in the git history), while `ollie/voices/` and `word-falcon/arw/` stay for the other games. To change a voice again, see the top of `tools/wecan-voices.py`. In the lesson files, English inside an Arabic line is written ‹word› (said by Sara) or ‹#abc› (spelled), so a line is played as Arabic and English pieces in turn. `content.py` refuses an Arabic piece of one letter and one that ends in «ـ» (such as «بِـ» or «الْـ» before an English piece), and a lone «وَ» between two English pieces is shown but not said. After changing a line: `python3 src/wecan/content.py` (checks), `python3 tools/wecan-voices.py --record` (records only the missing lines, makes the slow copies, then packs: `pack-core`, `pack-u<N>l<M>` per lesson, `pack-u<N>q` the unit challenge's spelled words, `pack-z<N>` slow copies, and `packs.json`, keyed by a hash of the text, so a changed line stays silent until it is recorded; each pack's address carries `?v=<hash of its bytes>` and the page asks for `packs.json` afresh, so a phone never mixes a new `packs.json` with a pack it kept), then build, `node tools/wecan-play.js`, and republish with every file of `we-can-3-explain/voices/` (47 packs, about 44 MB; the page fetches only the pack of the lesson being played). The vowelled lines were not shown to the owner first: show them when she asks, or if a word sounds wrong.
- اقرأ مع سارا ورايان (`read-with-sara-brian.html`, 18 Dec 2026): Sara (`en-US-SaraNeural`, `sara/voices/`, shared with the We Can! 3 programs) and Ryan (`en-US-RyanMultilingualNeural`, `ryan/voices/`), the voices she chose from Azure's English sample page. Recorded on 18 Dec 2026 (see its row). `python3 tools/read-voices.py --record` records what is missing and packs it into `read-with-sara-brian/voices/` (`pack-sec-<group>`, `pack-st-<story>`, `pack-w-<letter>` single words, `pack-core`, `pack-build`, `pack-drill`, `pack-my`, and `z…` packs of the slow copies; `packs.json` keys are 's'/'r' (or 'zs'/'zr' for slow) + FNV-1a of the text). Its clips are its own (named sha1 of `read` + what Azure was asked), not the We Can! 3 clips, whose first and last line of each batch kept 0.4 s and 0.8 s of silence (word-by-word reading stumbled on them). How Azure is asked, all in the tool's notes: Ryan's lines go inside `<lang xml:lang='en-US'>` (the same audio as her sample, but a short line is never taken for another language); the sound spellings of chunks (`CHUNK`: cher, treh, rih, oo, ull, mem, nee …) are said from IPA, because as plain text Azure said «cher» as «share», «treh» as «tray», «oo» as «oh oh», «ull» as «yule» and spelled out «tas», «erd» and «rih»; a few words said alone (`ALONE`: live, does, bow, row, august) are given their sound too; hyphenated chunks (fan-tas-tic) get a short pause each; a batch is cut only when every piece is there, and each clip is trimmed to 50 ms of silence at each end and levelled to -16 LUFS. Every clip was then checked with an offline recognizer (pocketsphinx, in a scratch folder, not in the repo): each clip against the other lines of its batch, and every clip it doubted (183, mostly short words such as and/an) against Azure saying each choice (MFCC + DTW); all 1,961 were right, and the page found and decoded all 3,753 clips over HTTP. A clip with sharp consonants (tap. tape., architect) is up to 2 LU quieter than the rest, as in the other voice tools: the -2 dBFS limiter keeps its peaks clean.
- Times tables (`times.html`) and Division (`division.html`): every line is drafted in `times-lines.json`
  and `division-lines.json`. They are built by `python3 src/voices/make-lines.py`, so fix the script, not the JSON;
  the facts are made from its number words. Sent to the owner for the tashkeel check on 2 Nov 2026.
  Both games already play these clips and no longer use the device voice (`src/kit/clips.js`, `CLIPS.say(id)`;
  it loads `times/voices/manifest.json` or `division/voices/manifest.json` and stays silent until they exist).
  Each line id says when it is spoken: `intro-N` on the intro pages, `tut-N` in the first lesson,
  `m-A-B` / `d-D-Q` after every answer and on the learn pages, `dragon-N` / `mate-N` when a friend joins,
  and the rest for waves, rounds, bosses, wins and losses.
  She approved the lines on 3 Nov 2026; the clips are in `times/voices` and `division/voices` and both games are
  published with them. After changing a line, rerun `tools/game-voices.py` for that file (only changed lines are
  remade) and republish the game with every clip and the manifest in `files`.
- Ollie English parts (`2.html` … `7.html`, parts 1–6, uploaded by the owner; GitHub Pages only, no play link):
  English, so the voice is `en-US-AvaNeural` and there is no tashkeel check. They say about 8,000 different
  sentences and words, recorded in batches by `tools/english-voices.py` from `ollie-lines.json` into the shared
  folder `ollie/voices/<hash>.mp3` (plus `-slow` copies for the listening and reading passages). Each part loads
  `ollie/voices/part<N>.json`, which maps its sentences (`s`) and lowercase words (`w`) to clip ids; `say()`
  splits text into sentences and plays each clip, and a line with no clip stays silent. After changing a part's
  text, rebuild `ollie-lines.json` and the part's json from the part's `LV` data, then rerun the script (it records
  only missing clips).
  Since 10 Nov 2026 the six pages are built from one source, `src/ollie/`: `engine.js` and `style.css` are shared,
  `data/part<N>.js` holds a part's lessons (`PART` and `LV`) and `icons/part<N>.png` its home-screen icon.
  Everything new that day (six games, daily challenge, sticker album, tricky words) reuses lines that were already
  recorded, so nothing had to be recorded; the session had no Azure key. Keep to that rule when there is no key:
  a new game may speak only a lesson's words (`v`) and its sentences (`c` answers, `l`, `r`), and Ollie's own
  remarks come from the `SAY` block at the top of `engine.js`, where each line must already be a clip
  (`src/build.py ollie` adds such a line to every part's json, or stops and names the line if no clip exists).
  Arabic meanings, pictures and wrong answers are never spoken, so they can be changed freely.
  Sound effects are short noise bursts made in the page (`sfx()`), with no notes or tunes, to keep the no-music rule.
  A part's progress lives in that browser under `ollie-english-part<N>`: `s` lesson stars (the only ones that count
  for the star board), `x` stars of extra games, `m` tricky words, `d` the daily challenge day, streak and count,
  `hi` the best one-minute rush, `rd` the library stories heard to the end, `nw` the last "what is new" seen.
  Ollie's wardrobe is the one thing the six parts share: `ollie-english-look` (`have` the clothes earned, `on` the
  piece worn in each of the slots head, eyes, neck and back, `fresh` the ones not looked at yet). The clothes are
  drawn in `ART` in the bird's own 64-unit box, and `WEAR` says what earns each one.
  The second round that day (the six later games, wardrobe, library, flashcards, one-minute rush) again recorded
  nothing: the owner asked once more for "the new voice", and Ollie has had it since 4 Nov (Azure, `en-US-AvaNeural`;
  Little Star's Hamed is an Arabic voice). She was told so, and that another English speaker means recording again
  with the key. `VER` in `engine.js` is the version shown in the parents corner and on the "what is new" page, so a
  family can tell which copy a phone is showing: raise `VER.n`, set `VER.day` and rewrite `NEWS` with every update.
  `tools/ollie-play.js` now takes about ten minutes a part; run two parts at a time at most, because its bots are
  timed, and do not rebuild while it runs (it reloads the page near the end).
  Six pictures were corrected (crow, wing, sugar, swing, beach, glass). Two of them were emoji from 2022, which
  older phones show as an empty box or as two symbols: keep to emoji from 2021 or earlier. Sentences cut inside a quotation are kept out of the two sentence games.
  The word search now accepts a word wherever its letters are found (AGREE inside DISAGREE used to count as a miss).
  Music in the owner's lesson texts was taken out on 11 Nov 2026 without recording anything: sentences were dropped
  or swapped for ones already recorded (`ollie/voices/part2.json` got seven such lines by hand), wrong answers and
  pictures were changed, and part 2's "Sounds and Rhythm" became "Loud and Quiet". Left on purpose: clapping hands,
  the referee's whistle, oud perfume, birds singing in a tree, rhyme and rhythm as words of the poetry lesson.
  She also asked for six more parts (7–12) and 12 links, and said not to ask her questions. They are planned in
  `src/ollie/plan-parts-7-12.md` but not built: about 8,000 new lines need the Azure key, and a silent Ollie would
  break her own voice rule. Build them part by part in the first session that has `AZURE_SPEECH_KEY`.
  The conversation has a microphone since 11 Nov 2026 (`micListen` in `engine.js`): after the right reply is chosen,
  the child taps the mic and says it; the browser's own speech recognition (not a device voice, so the voice rule
  holds) tells whether about 60% of the words were heard. The old "I said it" button stays, so nothing is blocked
  where recognition is missing or refused. It was tested with a pretend microphone only, not on a real phone.
  Parts 7-12 (a second course at the levels of parts 1-6, planned in `src/ollie/plan-parts-7-12.md`) are built as
  `ollie-7.html` ... `ollie-12.html` (9.html is another page). `src/build.py ollie` builds every part that has both
  `src/ollie/data/part<N>.js` and `ollie/voices/part<N>.json`, sets `PARTS` above the part's data, and the pages link
  to each other with `PAGE(n)` in `engine.js`. To add or change a part: write `data/part<N>.js` (icon
  `icons/part<N>.png`), run `node tools/ollie-voice-map.js <N> <scratch>/pN.json` (writes the clip map, lists only the
  lines without a clip and adds them to `ollie-lines.json`), then `python3 tools/english-voices.py <scratch>/pN.json
  --out ollie/voices`, then build, `ollie-check` and `ollie-play <N>`. A part costs about 20,000-45,000 Azure characters,
  since many words are already recorded. All six (7-12) were built and recorded on 11 Nov 2026.

## Setup and limits

- `AZURE_SPEECH_KEY` is an environment variable in the cloud environment (not a Network secret: Azure
  reads the key from its own header). Network access is Full, or Limited with
  `qatarcentral.tts.speech.microsoft.com` under Allowed domains. The region is qatarcentral unless
  `AZURE_SPEECH_REGION` says otherwise.
- Azure's free tier: 500,000 characters a month (about 10,000 vowelled lines) and about 20 requests a
  minute; the script waits when told to slow down. When the month's quota runs out, Azure refuses until
  the next month and nothing is charged.
- If a limit stops the work part way (Azure's monthly quota, or any other limit that lifts later), she asked on 18 Dec 2026
  for a timer and then to carry on («اذا انتهى الحد ضع مؤقت ثم أكمل»): finish what does not need it, schedule a message to
  this session for when the limit lifts (`send_later`; for the monthly quota, the first day of next month), and resume
  then. The per-minute limit needs no timer: the voice scripts wait it out by themselves.
- Some sessions have no `AZURE_SPEECH_KEY` but list `qatarcentral.tts.speech.microsoft.com` as a connected
  service whose proxy adds the key itself: there, give the scripts any stand-in value, e.g.
  `AZURE_SPEECH_KEY=dummy python3 tools/wecan-voices.py --record` (this is how 18 Dec 2026 was recorded).
- The GitHub Pages site (the repo without `.git`) was about 876 MB on 18 Dec 2026, and about 936 MB once اقرأ مع سارا ورايان got its voices that night; Pages allows 1 GB.
  Before adding many clips, remove clips nothing uses any more (they stay in the git history).
