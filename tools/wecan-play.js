// Plays روبو يشرح We Can! 3 (we-can-3-explain.html) through in headless Chromium: every station of every lesson
// (its scenes, answering each question right, or wrong with --wrong; each your-turn card answered into a pretend
// microphone, `EAR.fake`, with a right answer made from its pattern, or a wrong one, and each chant read into it, all
// of it or half), the gift and its sticker, and each unit challenge; then the lesson map, the album, the word book,
// the poems, the rules and the sounds pages, a your-turn card where no microphone works, then the mistakes review (a
// lesson answered wrong first, two review rounds a day apart) and the parents' report. The games were taken out on
// 19 Dec 2026, and the book key (unit 0) the same day. Timers run 20 times faster. Saves one screenshot of each kind of scene.
// With --2 it plays the second part (we-can-3-explain-2.html), and then its own screens: every lesson's window, every word of the
// lesson and its card (letters, meaning, an example, said into the microphone), the lesson's text, its challenge, and the words
// that come back to be kept in mind.
// usage: node tools/wecan-play.js [--2] [unit numbers...] [--shots <dir>] [--wrong]
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

(async () => {
  const args = process.argv.slice(2);
  const shotsAt = args.indexOf('--shots'), shots = shotsAt >= 0 ? args[shotsAt + 1] : null;
  const wrong = args.includes('--wrong');
  const two = args.includes('--2');
  const only = args.filter((a, i) => /^\d+$/.test(a) && args[i - 1] !== '--shots').map(Number);
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const file = path.resolve(__dirname, '..', two ? 'we-can-3-explain-2.html' : 'we-can-3-explain.html');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => { const st = window.setTimeout; window.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / 20, ...a); });
  // a pretend speech recognition, used only by the check «a microphone that never ends» below: HEARS is what it hears
  await page.addInitScript(() => { window.HEARS = null; window.SpeechRecognition = class { start() { const t = window.HEARS; if (t) setTimeout(() => this.onresult && this.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: t }], { isFinal: false })] }), 400); } stop() {} abort() {} }; });
  await page.goto('file://' + file);
  // every Arabic line Robo says, to check that none is an instruction (since 17 Dec 2026 he says only translations and explanations)
  await page.evaluate(() => { const play = VO.play.bind(VO); window.SAID = []; VO.play = (x, tok) => { if (x && x.k === 'r') SAID.push(x.t); return play(x, tok); }; });
  await page.click('#start');
  await page.waitForTimeout(200);
  const units = await page.evaluate(() => UNITS.map(u => ({ n: u.n, lessons: u.lessons.map(L => ({ id: L.id, parts: L.parts ? L.parts.length : 0 })) })));
  const seen = new Set();
  const shot = async name => { if (shots && !seen.has(name)) { seen.add(name); await page.waitForTimeout(250); await page.screenshot({ path: path.join(shots, `${name}.png`) }); } };
  let scenes = 0, questions = 0, parts = 0, mics = 0, reads = 0;

  // play the scenes on screen until the player is left; mode says how to answer: 'right', 'wrong', or 'first-wrong'
  // (wrong, then right when the question comes back)
  async function playOn(label, mode) {
    for (let guard = 0; guard < 500; guard++) {
      await page.waitForTimeout(60);
      const st = await page.evaluate(() => SC.name === 'player' ? { i: P.i, n: P.scenes.length, k: P.scenes[P.i].k, t: P.scenes[P.i].t, re: P.scenes[P.i].re || 0 } : { end: SC.name });
      if (st.end) return st.end;
      scenes++;
      await shot(st.k === 'q' ? (st.re ? 'qretry' : 'q' + st.t) : st.k);
      if (st.k === 'q') {
        questions++;
        await page.waitForTimeout(80);
        const bad = mode === 'wrong' || (mode === 'first-wrong' && !st.re);
        if (await page.$('.tile')) {
          // build questions: tap the tiles in the right order (tile data-i is the place in the answer)
          const n = await page.$$eval('.tile', ts => ts.length);
          const order = [...Array(n).keys()];
          if (bad) order.push(order.shift());   // the first tile last (a word such as «did» reads the same backwards)
          for (const i of order) await page.click(`.tile[data-i="${i}"]`);
        } else if (await page.$('.opt')) {
          const right = await page.evaluate(() => {
            // find the right option the way a careful child would: by trying the stored answer
            const s = P.scenes[P.i]; const bs = [...document.querySelectorAll('.opt')];
            const txt = b => b.textContent.trim();
            let want = null;
            if (s.t === 'p') { const d = document.createElement('div'); d.innerHTML = pic(WORDS[s.e.toLowerCase()].p); return bs.findIndex(b => b.innerHTML.includes(d.innerHTML)); }
            if (s.t === 'g') want = s.e.match(/\[([^\]]+)\]/)[1];
            if (s.t === 'l') want = s.e.match(/\[([^\]]+)\]/g).map(x => x.slice(1, -1)).join('_');
            if (s.t === 'a') want = s.ok;
            if (s.t === 't') return s.ok ? 0 : 1;
            if (s.t === 'm') { const w = wordOf(s.e); want = w ? w.a.replace(/[\u064B-\u0652\u0670]/g, '') : null; }
            if (s.t === 'c') { const q = chantGap(s.c, s.n); want = q ? q.ans : null; }
            return want == null ? -1 : bs.findIndex(b => txt(b) === want);
          });
          if (right < 0) { errors.push(`${label}: the right answer is not among the choices of ${await page.evaluate(() => JSON.stringify(P.scenes[P.i]) + ' ' + [...document.querySelectorAll('.opt')].map(b => b.textContent.trim()).join(' / '))}`); await page.evaluate(() => step(1)); continue; }
          const opts = await page.$$('.opt');
          await opts[bad ? (right + 1) % opts.length : right].click();
        }
        await page.waitForTimeout(80);
        const took = await page.evaluate(() => ({ ok: P.ans[P.i], q: JSON.stringify(P.scenes[P.i]), opts: [...document.querySelectorAll('.opt')].map(b => b.className + ':' + b.textContent.trim()).join(' / ') }));
        if (took.ok !== !bad) errors.push(`${label}: answered ${bad ? 'wrong' : 'right'}, taken as ${took.ok}: ${took.q} ${took.opts}`);
        await page.evaluate(() => step(1));
      } else if (st.k === 'you' || st.k === 'cha') {
        // the pretend microphone hears a right answer made from the card's pattern (or the whole chant), or a wrong one
        const bad = mode === 'wrong' || (mode === 'first-wrong' && !st.re);
        if (st.k === 'cha') {
          for (let k = 0; k < 80 && !(await page.evaluate(() => { const c = document.getElementById('cend'); return !!c && !c.hidden; })); k++) await page.waitForTimeout(40);
        }
        const said = await page.evaluate(bad => {
          const s = P.scenes[P.i];
          if (s.k === 'cha') { const ls = CHANTS[s.c].lines.map(l => l[0]); return (bad ? ls.slice(0, Math.ceil(ls.length / 2)) : ls).join(' '); }
          // the first pattern of the card, its ____ filled with words of several kinds until the checker takes them («I'm nine years old», not «I'm football years old»)
          const ps = answerPieces(answerAlts(s)[0]);
          const fill = x => ps.map(p => ({ t: p.k === 'slot' ? x : p.k === 'star' ? '' : p.k === 'opt' ? p.core : p.core.split('/')[0], must: p.k !== 'slot' && p.k !== 'star' && p.k !== 'opt' })).filter(w => w.t);
          const FILL = ['football', 'play football', 'nine', 'happy', 'six thirty', 'Omar', 'Riyadh', 'doctor', 'big house', 'a big house', 'water', 'third', 'grade three'];
          const x = ps.some(p => p.k === 'slot') ? FILL.find(x => checkAnswer(s, fill(x).map(w => w.t).join(' ')).ok) || 'football' : '', ws = fill(x);
          const without = (list, n) => { let k = n; return list.filter(w => !(w.must && k > 0 && k--)); };
          if (!bad) return ws.map(w => w.t).join(' ');
          // a wrong answer leaves out the last words that must be there, or the first ones: as few as the card still corrects
          for (const n of [1, 2, 3]) for (const c of [without(ws.slice().reverse(), n).reverse(), without(ws, n)]) { const t = c.map(w => w.t).join(' '); if (t && !checkAnswer(s, t).ok) return t; }
          return 'banana';
        }, bad);
        await page.evaluate(t => { EAR.fake = () => t; }, said);
        if (!(await page.$('#mic:not([hidden])'))) { errors.push(`${label}: no microphone on the ${st.k} card`); await page.evaluate(() => step(1)); continue; }
        await page.$eval('#mic', b => b.click());   // it pulses, so it is never still enough for a normal click
        let res = null;
        for (let k = 0; k < 60 && !res; k++) { await page.waitForTimeout(30); res = await page.evaluate(() => { const f = document.querySelector('.fixbox'); return f && !f.hidden ? { cls: f.className, txt: f.textContent, rd: document.querySelectorAll('.kw.rd').length } : null; }); }
        if (st.k === 'cha') reads++; else mics++;
        await shot(st.k + (bad ? '-fix' : '-ok'));
        if (!res) errors.push(`${label}: the ${st.k} card showed no result for «${said}»`);
        else if (res.cls.includes(bad ? 'no' : 'ok') === false) errors.push(`${label}: «${said}» was taken as ${res.cls} (${res.txt})`);
        else if (st.k === 'cha' && !res.rd) errors.push(`${label}: no chant word marked as read`);
        await page.waitForTimeout(120);
        const still = await page.evaluate(i => SC.name === 'player' && P.i === i, st.i);
        if (still) await page.evaluate(() => step(1));
      } else {
        await page.evaluate(() => step(1));
      }
    }
    errors.push(`${label}: still in the player after 500 steps`);
    return 'player';
  }

  async function openGift(label) {
    if ((await page.evaluate(() => SC.name)) !== 'reward') { errors.push(`${label}: no gift after the station`); return; }
    await page.evaluate(() => { const g = document.getElementById('gift'); if (g && !g.hidden) g.click(); });   // it opens by itself after a while
    await page.waitForTimeout(150);
    await shot('reward');
    const ok = await page.evaluate(() => !document.getElementById('stk').hidden && !document.getElementById('rbtns').hidden);
    if (!ok) errors.push(`${label}: the gift did not open`);
  }

  // a lesson: each part in turn (scenes, gift), or the unit challenge
  async function playLesson(id, mode) {
    const L = await page.evaluate(id => ({ parts: LESSON[id].parts ? LESSON[id].parts.length : 0, kind: LESSON[id].kind }), id);
    if (!L.parts) {
      await page.evaluate(id => go('player', LESSON[id]), id);
      const end = await playOn(id, mode);
      if (end !== 'end') errors.push(`${id}: did not reach the end (at ${end})`);
      return;
    }
    await page.evaluate(id => go('map', LESSON[id]), id);
    await page.waitForTimeout(120);
    await shot('map');
    for (let si = 0; si < L.parts; si++) {
      parts++;
      await page.evaluate(([id, si]) => go('player', { L: LESSON[id], si }), [id, si]);
      const at = await playOn(`${id} part ${si + 1}`, mode);
      if (at !== 'reward') errors.push(`${id} part ${si + 1}: after the scenes came ${at}`);
      await openGift(`${id} part ${si + 1}`);
    }
    const last = await page.evaluate(() => { const b = document.getElementById('rend'); if (b) b.click(); return !!b; });
    await page.waitForTimeout(120);
    const end = await page.evaluate(() => SC.name);
    if (!last || end !== 'end') errors.push(`${id}: no lesson end after its last part (at ${end})`);
    await shot('end');
    const done = await page.evaluate(id => lsOf(id).d && partsGot(LESSON[id]) === LESSON[id].parts.length, id);
    if (!done) errors.push(`${id}: not marked done`);
  }

  // the second part's own screens
  async function windows() {
    await page.evaluate(() => { ST.hw = undefined; for (const k in KNOWN) delete KNOWN[k]; ST.lit = {}; ST.ls = {}; ST.ls.u1l1 = { s: 3, d: true, p: LESSON.u1l1.parts.map(() => ({ ok: 1, qs: 1, got: 1, gold: 1 })) }; save(); go('home', null, false); });
    await page.waitForTimeout(400);
    const home = await page.evaluate(() => ({ wins: document.querySelectorAll('.win').length, lit: document.querySelectorAll('.win.lit').length, want: UNITS.reduce((a, u) => a + u.lessons.length, 0) }));
    if (home.wins !== home.want || home.lit !== 1) errors.push(`building: ${JSON.stringify(home)}`);
    const mine = await page.evaluate(only => LESSONS.filter(L => !only.length || only.includes(L.u.n)).map(L => L.id), only);
    let words = 0, cards = 0, noNote = 0;
    for (const id of mine) {
      await page.evaluate(id => { nav.length = 0; go('home', null, false); document.querySelector(`[data-l="${id}"]`).click(); }, id);
      await page.waitForTimeout(80);
      const w = await page.evaluate(() => ({ at: SC.name, tiles: [...document.querySelectorAll('.wtile')].map(b => b.id), wide: document.documentElement.scrollWidth }));
      if (w.at !== 'window' || !w.tiles.includes('w-words') || !w.tiles.includes('w-text') || !w.tiles.includes('w-quiz')) errors.push(`${id}: its window did not open: ${JSON.stringify(w)}`);
      if (w.wide > 390) errors.push(`${id}: the window screen is ${w.wide} wide`);
      await shot('window');
      // every word has a card with a meaning (a number has its figure) and goes on to the next one
      await page.click('#w-words'); await page.waitForTimeout(60);
      const r = await page.evaluate(async id => {
        const L = LESSON[id], ws = lessonWords(L), bad = [], tiles = [...document.querySelectorAll('.wd')];
        if (tiles.length !== ws.length) bad.push(`${tiles.length} tiles for ${ws.length} words`);
        tiles.forEach(b => { if (!b.querySelector('.wa').textContent.trim()) bad.push('no meaning on ' + b.textContent); });
        document.querySelector('.wd[data-i="0"]').click();
        let n = 0, plain = 0;
        for (let i = 0; i < ws.length; i++) {
          const c = document.querySelector('.shc'); if (!c) { bad.push('no card at ' + ws[i].e); break; }
          if (c.getAttribute('aria-label') !== ws[i].e) bad.push(`card ${c.getAttribute('aria-label')} for ${ws[i].e}`);
          if (!c.querySelector('.mean').textContent.trim()) bad.push('no meaning: ' + ws[i].e);
          if (/undefined|null|NaN/.test(c.innerHTML)) bad.push('undefined on the card of ' + ws[i].e);
          if (c.querySelector('.shw').textContent.replace(/·/g, '') !== ws[i].e) bad.push(`letters: ${c.querySelector('.shw').textContent} for ${ws[i].e}`);
          if (!c.querySelector('.shnotes')) plain++;
          n++; c.querySelector('#snext').click(); await new Promise(f => f());
        }
        if (document.getElementById('sheet')) bad.push('the last card did not close');
        return { bad, n, plain, words: ws.length };
      }, id);
      r.bad.forEach(b => errors.push(`${id}: ${b}`)); words += r.words; cards += r.n; noNote += r.plain;
      await shot('lwords');
      // the text: each line said, each word opens its card
      await page.evaluate(() => { back(); }); await page.waitForTimeout(40); await page.click('#w-text'); await page.waitForTimeout(60);
      const t = await page.evaluate(() => { const bad = [], ks = [...document.querySelectorAll('.lt1 .kw')], seen = new Set();
        for (const k of ks) { const w = k.dataset.w; if (!w || seen.has(w.toLowerCase())) continue; seen.add(w.toLowerCase()); k.click(); const c = document.querySelector('.shc'); if (!c) bad.push('no card for the word ' + w); closeSheet(); }
        return { bad, lines: document.querySelectorAll('.lt1').length, words: seen.size }; });
      t.bad.forEach(b => errors.push(`${id} text: ${b}`)); if (!t.lines) errors.push(`${id}: no text`);
      await shot('ltext');
      // the other tiles: rules, sounds, poems, map
      for (const x of w.tiles.filter(x => /rules|snds|chants|map/.test(x))) {
        await page.evaluate(id => { nav.length = 0; go('home', null, false); go('window', LESSON[id]); }, id); await page.waitForTimeout(40);
        await page.click('#' + x); await page.waitForTimeout(60);
        const at = await page.evaluate(() => ({ n: SC.name, k: SC.name === 'player' ? P.scenes.map(s => s.k) : [] }));
        if (x === 'w-rules' && (at.n !== 'player' || !at.k.includes('tab'))) errors.push(`${id}: rules opened ${JSON.stringify(at)}`);
        if (x === 'w-snds' && (at.n !== 'player' || at.k.some(k => k !== 'snd'))) errors.push(`${id}: sounds opened ${JSON.stringify(at)}`);
        if (x === 'w-chants' && !/reader|chants/.test(at.n)) errors.push(`${id}: poems opened ${JSON.stringify(at)}`);
        if (x === 'w-map' && at.n !== 'map') errors.push(`${id}: the map did not open`);
      }
      // the challenge
      await page.evaluate(id => { nav.length = 0; go('home', null, false); go('window', LESSON[id]); }, id); await page.waitForTimeout(40);
      await page.click('#w-quiz'); await page.waitForTimeout(60);
      const n = await page.evaluate(() => P.scenes.length); if (n < 6) errors.push(`${id}: the challenge has ${n} questions`);
      const end = await playOn(`${id} challenge`, 'right'); if (end !== 'end') errors.push(`${id}: the challenge ended at ${end}`);
      await shot('challenge-end');
      const best = await page.evaluate(id => lsOf(id).c, id); if (!best || best[0] !== best[1]) errors.push(`${id}: the challenge's result is ${JSON.stringify(best)}: ${await page.evaluate(() => JSON.stringify(P.scenes.map((s, i) => [i, s.t, s.e, s.re, P.ans[i]])))}`);
    }
    // the word card's microphone and its slow, spelled and example buttons
    await page.evaluate(() => { nav.length = 0; go('home', null, false); go('window', LESSONS[0]); go('lwords', LESSONS[0]); }); await page.waitForTimeout(80);
    await page.click('.wd'); await page.waitForTimeout(150);
    for (const [said, cls] of [['right', '.okc'], ['wrong', '.noc']]) {
      await page.evaluate(x => { const w = document.querySelector('.shc').getAttribute('aria-label'); EAR.fake = () => x === 'right' ? w : 'banana'; }, said);
      await page.click('#s4'); await page.waitForTimeout(200);
      if (!(await page.$('#sh1 ' + cls))) errors.push(`word card: a ${said} answer into the microphone showed ${await page.$eval('#sh1', e => e.textContent)}`);
    }
    for (const x of ['#s1', '#s2', '#s3', '#sex']) if (await page.$(x)) { await page.click(x); await page.waitForTimeout(60); }
    await shot('sheet');
    // words to keep in mind: a station's words come back the next day, and later after each right answer
    const kept = await page.evaluate(() => { closeSheet(); for (const k in BOX) delete BOX[k]; learnPart(LESSONS[0], 0); const n = Object.keys(BOX).length, now = dueWords().length; for (const k in BOX) BOX[k][1] = dayNo(); save(); nav.length = 0; go('home', null, false); return { n, now }; });
    if (!kept.n || kept.now) errors.push(`words to keep: ${JSON.stringify(kept)}`);
    await page.click('#keep'); await page.waitForTimeout(80);
    const kEnd = await playOn('words to keep', 'right');
    const later = await page.evaluate(() => ({ at: SC.name, lv: Object.values(BOX).filter(b => b[0] === 1 && b[1] === dayNo() + 1).length, n: Object.keys(BOX).length }));
    if (kEnd !== 'end' || later.lv !== Math.min(10, later.n)) errors.push(`words to keep, after a round: ${kEnd} ${JSON.stringify(later)}`);
    await shot('keep-end');
    await page.evaluate(() => { nav.length = 0; go('home', null, false); go('abc'); }); await page.fill('#fq', 'week'); await page.waitForTimeout(60);
    if (!(await page.$$('.wd')).length) errors.push('find a word: nothing for «week»');
    await shot('find');
    console.log(`${mine.length} windows, ${words} words on their pages, ${cards} cards (${noNote} with no letter note)`);
  }

  for (const u of units) {
    if (only.length && !only.includes(u.n)) continue;
    for (const L of u.lessons) await playLesson(L.id, wrong ? 'wrong' : 'right');
  }
  // the map of a finished lesson and the album
  const firstL = units.find(u => !only.length || only.includes(u.n)).lessons[0].id;
  await page.evaluate(id => go('map', LESSON[id]), firstL); await page.waitForTimeout(300);
  const mapOk = await page.evaluate(() => ({ rows: document.querySelectorAll('.mrow').length, path: (document.querySelector('#mpath path') || { getAttribute: () => '' }).getAttribute('d').length }));
  if (!mapOk.rows || !mapOk.path) errors.push(`map: ${JSON.stringify(mapOk)}`);
  if (shots) await page.screenshot({ path: path.join(shots, 'map-done.png'), fullPage: true });
  await page.evaluate(() => go('album')); await page.waitForTimeout(250);
  const alb = await page.evaluate(() => ({ got: document.querySelectorAll('.astk:not(.off)').length, all: document.querySelectorAll('.astk').length }));
  if (!only.length && alb.got !== alb.all) errors.push(`album: ${alb.got} of ${alb.all} stickers after every lesson`);
  if (!alb.got) errors.push('album: no stickers');
  const golds = await page.evaluate(() => document.querySelectorAll('.astk.gold').length);
  if (!wrong && !golds) errors.push('album: no gold sticker after a run with every answer right');
  await page.click('.astk:not(.off)'); await page.waitForTimeout(150);
  if (shots) await page.screenshot({ path: path.join(shots, 'album.png'), fullPage: true });
  // the library pages; no games, games room or memory game any more
  for (const [name, arg] of [['home'], ['words', 1], ['chants'], ['rules'], ['sounds']]) {
    await page.evaluate(([n, a]) => go(n, a), [name, arg]);
    await page.waitForTimeout(250);
    if (shots) await page.screenshot({ path: path.join(shots, `lib-${name}.png`) });
  }
  const left = await page.evaluate(() => { go('home', null, false); const h = document.getElementById('app').innerHTML; go('unit', UNITS[1], false); return h + document.getElementById('app').innerHTML; });
  if (/ساحة الألعاب|لعبة الذاكرة|data-go="games"/.test(left)) errors.push('a games button is still on the home or unit screen');
  // a your-turn card where no microphone works: a note with the GitHub link (on the play link) and a button to go on
  await page.evaluate(() => { EAR.fake = null; const L = LESSON.u1l1, i = L.scenes.findIndex(x => x.k === 'you'), si = L.parts.findIndex(p => p.a <= i && i < p.b); go('player', { L, si }); P.i = i - L.parts[si].a; show(); });
  await page.waitForTimeout(150);
  await page.$eval('#mic', b => b.click()); await page.waitForTimeout(150);   // it pulses, so it is never still enough for a normal click
  const nomic = await page.evaluate(() => ({ note: !!document.querySelector('.nomic'), btn: !!document.getElementById('mskip'), i: P.i }));
  if (!nomic.note || !nomic.btn) errors.push(`no microphone: ${JSON.stringify(nomic)}`);
  await shot('you-nomic');
  if (nomic.btn) { await page.click('#mskip'); await page.waitForTimeout(100); if ((await page.evaluate(() => P.i)) === nomic.i) errors.push('no microphone: «التالي» did not go on'); }
  // a microphone that never ends (some iPads give no answer and never say that listening has ended, WebKit bug 321436):
  // the page must end it by itself, with the words it heard or with «لم أسمعك», and the next try must listen again
  const ends = await page.evaluate(async () => {
    EAR.fake = null; EAR.blocked = false;
    const go = t => { window.HEARS = t; return Promise.race([EAR.listen(() => {}), new Promise(r => setTimeout(() => r({ err: 'hung' }), 400000))]); };
    return [await go(null), await go('I like milk'), await go(null), !!EAR.cur];
  });
  if (JSON.stringify(ends) !== JSON.stringify([{ err: 'no_speech' }, { text: 'I like milk', alts: ['I like milk'] }, { err: 'no_speech' }, false])) errors.push(`a microphone that never ends: ${JSON.stringify(ends)}`);
  const selfCheck = await page.evaluate(() => [...document.querySelectorAll('button')].filter(b => /قلتها|قرأتها/.test(b.textContent)).length);
  if (selfCheck) errors.push('a «قلتها» or «قرأتها» button is still there');
  // open one chant, one rule and one sound
  await page.evaluate(() => go('reader', CHANTS[0])); await page.waitForTimeout(200);
  await page.click('#rall'); await page.waitForTimeout(400);
  if (shots) await page.screenshot({ path: path.join(shots, 'lib-reader.png') });
  await page.evaluate(() => go('rules')); await page.waitForTimeout(150); await page.click('[data-r="0"]'); await page.waitForTimeout(400);
  await page.evaluate(() => go('sounds')); await page.waitForTimeout(150); await page.click('[data-r="0"]'); await page.waitForTimeout(400);

  // mistakes come back: a lesson answered wrong first, then right when each question returns
  const lid = only.length ? `u${only[0] || 1}l2` : 'u2l2';
  await page.evaluate(() => { ST.miss = {}; ST.learned = 0; ST.won = []; save(); });
  await playLesson(lid + '', 'first-wrong');
  const missed = await page.evaluate(() => Object.keys(ST.miss).length);
  const firstQs = await page.evaluate(id => LESSON[id].scenes.filter(s => s.k === 'q').length, lid);
  if (missed !== firstQs) errors.push(`mistakes list has ${missed} questions, expected ${firstQs}`);
  await page.evaluate(() => go('home', null, false)); await page.waitForTimeout(200);
  if (!(await page.$('#rev'))) errors.push('no mistakes card on the home screen');
  await shot('home-review');
  // round 1: every question right, so each comes back the next day
  await page.click('#rev'); await page.waitForTimeout(150);
  const round = await page.evaluate(() => SC.name === 'player' && P.review ? P.scenes.length : -1);   // questions only: no start card
  if (round !== Math.min(10, missed)) errors.push(`review round has ${round} questions, expected ${Math.min(10, missed)}`);
  await playOn('review 1', 'right');
  await shot('review-end');
  const waiting = await page.evaluate(() => ({ due: dueMiss().length, all: Object.keys(ST.miss).length, r1: Object.values(ST.miss).filter(m => m.r === 1).length }));
  if (waiting.r1 !== round) errors.push(`after round 1: ${waiting.r1} questions answered once, expected ${round}`);
  // the next day: the same questions are ready again; right once more and they are learned
  await page.evaluate(() => { Object.values(ST.miss).forEach(m => { if (m.due) m.due = Date.now() - 1000; }); save(); go('home', null, false); });
  await page.waitForTimeout(150);
  await page.click('#rev'); await page.waitForTimeout(150);
  await playOn('review 2', 'right');
  const after = await page.evaluate(() => ({ learned: ST.learned, left: Object.keys(ST.miss).length, won: ST.won.length }));
  if (after.learned !== round) errors.push(`after round 2: ${after.learned} learned, expected ${round}`);
  // the parents' report and its copy button
  await page.evaluate(() => { go('home', null, false); });
  await page.waitForTimeout(150);
  if (shots) await page.screenshot({ path: path.join(shots, 'home.png'), fullPage: true });
  await page.click('[data-go="report"]'); await page.waitForTimeout(250);
  const rep = await page.evaluate(() => ({ boxes: document.querySelectorAll('.rep .box').length, text: reportText() }));
  if (rep.boxes < 4) errors.push(`report has ${rep.boxes} boxes`);
  if (!/الدروس المنتهية/.test(rep.text) || !/المحطات/.test(rep.text)) errors.push('report text is missing its lines');
  await page.click('#rcopy'); await page.waitForTimeout(300);
  if (shots) { await page.screenshot({ path: path.join(shots, 'report.png'), fullPage: true }); fs.writeFileSync(path.join(shots, 'report.txt'), rep.text); }
  // progress from before the stations: a finished lesson keeps its stickers
  await page.evaluate(() => { ST.ls = { u1l1: { s: 2, d: true, at: 0, t: Date.now() }, u1l2: { s: 0, d: false, at: 30 } }; migrate(); });
  const mig = await page.evaluate(() => ({ a: partsGot(LESSON.u1l1), an: LESSON.u1l1.parts.length, b: partsGot(LESSON.u1l2), bn: LESSON.u1l2.parts.filter(p => p.b < 30).length }));
  if (mig.a !== mig.an || mig.b !== mig.bn) errors.push(`old progress: ${JSON.stringify(mig)}`);
  // the book key (unit 0) was taken out on 19 Dec 2026: it is not in the page, and an old mistake from it leaves the list
  await page.evaluate(() => { ST.miss = { 'p|Listen': { q: { k: 'q', t: 'p', e: 'Listen', no: ['Read', 'Write'] }, un: 0, from: 'u0l1', n: 1, r: 0, due: 0, t: Date.now() } }; migrate(); });
  const key = await page.evaluate(() => ({ u0: UNITS.some(u => u.n === 0), left: Object.keys(ST.miss).length, txt: document.body.innerHTML.includes('مفتاح الكتاب') }));
  if (key.u0 || key.left) errors.push(`book key: ${JSON.stringify(key)}`);
  if (two) await windows();
  const said = await page.evaluate(() => { const shown = new Set(Object.values(CORE).flatMap(t => pieces(t).filter(x => x.k === 'r').map(x => x.t)));
    return { n: SAID.length, bad: [...new Set(SAID.filter(t => shown.has(t) || /الْمَحَطَّةُ|اِضْغَطْ/.test(t)))] }; });
  if (!said.n) errors.push('Robo said nothing at all');
  if (said.bad.length) errors.push('Robo said an instruction: ' + said.bad.join(' | '));
  await browser.close();
  console.log(`${parts} stations, ${scenes} scenes, ${questions} questions, ${mics} answers and ${reads} chants by microphone; review: ${missed} mistakes, ${round} a round, ${after.learned} learned, ${after.left} left`);
  if (errors.length) { console.log('ERRORS:\n' + [...new Set(errors)].map(e => '  ' + e).join('\n')); process.exit(1); }
  console.log('OK: no errors');
})();
