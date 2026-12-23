// «اقرأ مع سارا ورايان»: one check for each mistake that was found and fixed on 22 Dec 2026, so that none comes back:
// the reading keeps its place (a tapped word, Stop, a story heard in parts), the marks stay when the text changes size,
// the microphone stops when he leaves, a page left open overnight, the secrets' Arabic notes, "Start again from zero",
// a sentence with two right orders, the drills' last screen, the letter rules, the chunks, the Arabic of every word, and
// the look: no screen wider than the phone, no tiny letters, no pale letters, in the light and the dark theme.
// Speech is a stand-in that waits to be moved on line by line; the microphone is a pretend SpeechRecognition.
// usage: python3 src/build.py read && node tools/read-fixes-check.js
const fs = require('fs'), http = require('http'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
let bad = 0;
const lines = {};
const errs = [];

// the voices: a reading stays on its line until __line(n) moves it on; __auto ends every reading at once
const STUB = () => {
  window.__said = []; window.__auto = false; let cur = null;
  const end = (c, why) => { if (!c || c.dead) return; c.dead = true; if (cur === c) cur = null; if (c.cb.onDone) c.cb.onDone(why); };
  RS.sp.can = () => true;
  RS.sp.play = (ls, cb) => {
    window.__said.push(ls.map(l => l.who + ':' + l.text));
    end(cur, 'replaced');
    const me = cur = { cb: cb || {}, ls, i: 0, dead: false };
    if (me.cb.onLine) me.cb.onLine(0);
    if (window.__auto) setTimeout(() => { for (let i = 1; i < ls.length && !me.dead; i++) if (me.cb.onLine) me.cb.onLine(i); end(me, 'completed'); }, 5);
  };
  RS.sp.stop = () => end(cur, 'stopped');
  window.__line = n => { for (let k = 0; k < (n || 1); k++) { const c = cur; if (!c) return; c.i++; if (c.i >= c.ls.length) end(c, 'completed'); else if (c.cb.onLine) c.cb.onLine(c.i); } };
  window.__now = () => cur ? cur.ls[cur.i].text : '';
  const real = performance.now.bind(performance); let off = 0;
  performance.now = () => real() + off; window.__skip = ms => { off += ms; };
};
// the browser's speech recognition: __mic.say([...pieces]) is what it hears, __mic.on tells whether it listens
const MIC = () => {
  window.__mic = { on: 0, starts: 0, cur: null, say(ps) { const c = this.cur; if (c && c.onresult) c.onresult({ resultIndex: 0, results: ps.map(p => Object.assign([{ transcript: p }], { isFinal: true })) }); } };
  window.SpeechRecognition = window.webkitSpeechRecognition = class {
    start() { __mic.on = 1; __mic.starts++; __mic.cur = this; }
    stop() { if (!__mic.on) return; __mic.on = 0; setTimeout(() => this.onend && this.onend(), 10); }
    abort() { if (!__mic.on) return; __mic.on = 0; setTimeout(() => this.onend && this.onend(), 10); }
  };
};
const day = () => { const d = new Date(2027, 0, 5); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const GO = over => Object.assign({ sid: 'ball', sd: 1, d: day(), done: {}, n: 0, hist: [], sec: 'sh', tip: 'is', drill: 'h1', words: ['kick', 'stick'], s0: 0 }, over);

(async () => {
  const T = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.mp3': 'audio/mpeg' };
  const srv = http.createServer((q, r) => fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(e ? '' : b); }));
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const URL0 = 'http://127.0.0.1:' + srv.address().port + '/read-with-sara-brian.html';
  const browser = await chromium.launch();

  async function open(o) {
    o = o || {};
    const ctx = await browser.newContext({ viewport: o.view || { width: 390, height: 844 }, colorScheme: o.dark ? 'dark' : 'light', reducedMotion: 'reduce' });
    await ctx.route(/^https:/, r => r.abort());
    await ctx.addInitScript(MIC);
    if (o.seed) await ctx.addInitScript(s => { if (!localStorage.getItem('rs-p')) localStorage.setItem('rs-p', JSON.stringify(s)); }, o.seed);
    const pg = await ctx.newPage(); pg.setDefaultTimeout(3500);
    pg.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
    pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|fonts\.g|net::ERR/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
    await pg.clock.setFixedTime(new Date(2027, 0, 5, 20, 0, 0));
    await pg.goto(URL0 + (o.hash || '#home')); await pg.waitForFunction(() => window.RS && RS.sp && document.querySelector('#planList .pl')).catch(() => { });
    await pg.waitForTimeout(150); await pg.evaluate(STUB);
    return pg;
  }
  const part = (name, fn) => async () => {
    lines[name] = [];
    const ok = (c, m) => { lines[name].push((c ? 'PASS ' : 'FAIL ') + name + ': ' + m); if (!c) bad++; };
    try { await fn(ok); } catch (e) { ok(false, 'stopped: ' + String(e.message).replace(/\s+/g, ' ').slice(0, 260)); }
  };
  const tap = async (pg, s) => { await pg.click(s); const m = /data-tab=([a-z-]+)/.exec(s); if (m) await pg.waitForSelector('#v-' + m[1] + '.on'); };
  const bar = pg => pg.$eval('#ctl .cbs', e => e.innerText.replace(/\s+/g, ' ').trim());
  const closeCele = async pg => { await pg.waitForFunction(() => !document.querySelector('#cele').hidden, null, { timeout: 4000 }); await tap(pg, '#ceOk'); await pg.waitForFunction(() => document.querySelector('#cele').hidden); };
  const toStory = async pg => { await tap(pg, '.tabs a[data-tab=read]'); await tap(pg, '[data-story=ball]'); await pg.waitForSelector('.rlines .rl'); };

  const parts = [
    part('reading', async ok => {
      const pg = await open(); await toStory(pg);
      const text = await pg.evaluate(() => RS.stories.find(s => s.id === 'ball').lines.filter(l => l[0] !== 'scene').map(l => RS.u.lineText(l[1])));
      await tap(pg, '#ctl [data-c=play]'); await pg.evaluate(() => __line(3));
      ok(await pg.evaluate(() => __now()) === text[3], 'Listen is on line 4');
      await pg.click('.rl[data-i="3"] .w >> nth=0'); await pg.waitForSelector('#sheet:not([hidden])'); await tap(pg, '#shX');
      ok(/Start again.*Go on/.test(await bar(pg)), 'a word tapped while listening: the bar offers ' + await bar(pg));
      await pg.evaluate(() => { __said = []; }); await tap(pg, '#ctl [data-c=goon]');
      ok(await pg.evaluate(() => __now()) === text[3] && await pg.evaluate(() => __said[0].length) === text.length - 3, 'Go on reads from line 4 to the end');
      await pg.evaluate(() => __line(5)); await tap(pg, '#ctl [data-c=stop]');
      ok(await pg.evaluate(() => !(RS.P.st.ball || {}).listen), 'half a story is not "listened"');
      await tap(pg, '#ctl [data-c=goon]'); ok(await pg.evaluate(() => __now()) === text[8], 'after Stop, Go on reads from line 9');
      await pg.evaluate(() => __line(99)); await closeCele(pg);
      ok(await pg.evaluate(() => RS.P.st.ball.listen === 1), 'heard in three parts: the story counts as listened');
      // Echo
      ok(await pg.$eval('.modes [data-m=echo]', b => b.classList.contains('on')), 'then Echo opens');
      await tap(pg, '#ctl [data-c=start]'); await pg.waitForTimeout(200); ok(await pg.evaluate(() => __now()) === text[0], 'the praise does not cut the line he starts at once'); await pg.evaluate(() => __line(1)); await tap(pg, '#ctl [data-c=next]'); await pg.evaluate(() => __line(1));
      ok(await pg.$eval('.rl.you', e => e.dataset.i) === '1', 'Echo: his turn on line 2');
      await tap(pg, '[data-tgs]'); await tap(pg, '[data-tg=plus]');
      ok(await pg.$eval('.rl.you', e => e.dataset.i) === '1' && await pg.$eval('.rlines', e => e.classList.contains('s3')), 'bigger letters in the middle of a line: his line stays lit');
      await tap(pg, '#ctl [data-c=stop]'); ok(/Start again.*Go on/.test(await bar(pg)), 'Echo stopped: the bar offers ' + await bar(pg));
      await tap(pg, '#ctl [data-c=goon]'); ok(await pg.evaluate(() => __now()) === text[1], 'Go on reads line 2, not the first one');
      await tap(pg, '#ctl [data-c=stop]'); await tap(pg, '#ctl [data-c=start]'); ok(await pg.evaluate(() => __now()) === text[0], 'Start again reads the first line');
      // a face tapped in his turn
      await tap(pg, '.modes [data-m=turns]'); await tap(pg, '#ctl [data-c=start]'); await pg.click('.rl[data-i="3"] .ava'); await pg.evaluate(() => __line(1));
      ok(await pg.$eval('.rl.you', e => e.dataset.i) === '0' && await pg.isVisible('#ctl [data-c=mic]'), 'Turns: another face tapped, then his own line is lit again');
      // the timer: the words marked as missed stay marked
      await tap(pg, '.modes [data-m=timer]'); await tap(pg, '#ctl [data-c=tstart]'); await pg.evaluate(() => __skip(60000)); await tap(pg, '#ctl [data-c=tstop]'); await closeCele(pg);
      await pg.click('.rl[data-i="0"] .w >> nth=0'); await pg.click('.rl[data-i="1"] .w >> nth=1');
      await tap(pg, '[data-tg=colors]'); await tap(pg, '[data-tg=minus]');
      ok(await pg.$$eval('.w.err', w => w.length) === 2 && /2 words to practice/.test(await pg.textContent('.res .msg')), 'two missed words stay marked after the letters change');
      const run = await pg.evaluate(() => RS.P.st.ball.runs[0]); ok(run.e === 2 && run.c < run.w, 'and they are counted: ' + run.w + ' words a minute, ' + run.c + ' right');
      await tap(pg, '#ctl [data-c=tstart]'); ok(await pg.$$eval('.w.err', w => w.length) === 0, 'a new timed reading starts without the old marks');
    }),
    part('speed', async ok => {
      const pg = await open(); await pg.evaluate(() => { RS.sp.setRate(1.05); RS.S.r0 = 1.05; }); await toStory(pg);
      await tap(pg, '#ctl [data-c=speed]'); const a = await pg.evaluate(() => RS.S.rate); await tap(pg, '#ctl [data-c=speed]'); const b = await pg.evaluate(() => RS.S.rate);
      ok(a === 0.75 && b === 1.05, 'Slow, then back to his own speed: ' + a + ', ' + b);
      await tap(pg, '.tabs a[data-tab=my-text]'); await pg.fill('#myIn', 'The cat is big. The dog is small. They are friends.'); await tap(pg, '#myGo'); await pg.waitForSelector('#myOut .rl');
      await tap(pg, '#myOut [data-m=turns]');
      const nm = await pg.$$eval('#myOut .rl .nm', e => e.map(x => x.textContent)); ok(nm[1] === 'You' && !nm.some(x => /You \(/.test(x)), 'My text, taking turns: ' + nm.join(', '));
    }),
    part('microphone', async ok => {
      const pg = await open(); await toStory(pg); const mic = () => pg.evaluate(() => ({ on: __mic.on, starts: __mic.starts, ear: RS.ear.on }));
      await tap(pg, '.modes [data-m=turns]'); await tap(pg, '#ctl [data-c=start]'); await tap(pg, '#ctl [data-c=mic]');
      ok((await mic()).on === 1, 'it listens to his line');
      await pg.evaluate(() => { __said = []; }); await tap(pg, '.tabs a[data-tab=secrets]'); await pg.waitForTimeout(120);
      let m = await mic(); ok(!m.on && !m.ear && await pg.evaluate(() => __said.length) === 0, 'leaving the story stops it, and nothing is said');
      await tap(pg, '[data-sec=sh]'); await tap(pg, '[data-mm]'); await pg.click('.wbtn[data-w=ship]'); m = await mic(); const was = m.on; await tap(pg, '[data-back]'); await pg.waitForTimeout(120); m = await mic();
      ok(was === 1 && !m.on && !m.ear, 'leaving a secret stops it');
      await tap(pg, '.tabs a[data-tab=read]'); await tap(pg, '[data-rt=words]'); await tap(pg, '#fcMic'); const w1 = (await mic()).on; await tap(pg, '#fcFlip'); await pg.waitForTimeout(120); m = await mic();
      ok(w1 === 1 && !m.on && !m.ear, 'showing a card\'s meaning stops it');
      await pg.click('#fcBox [data-fcw]'); await tap(pg, '[data-rt=stories]'); await tap(pg, '[data-story=ball]'); await pg.click('.rl[data-i="0"] .w >> nth=0'); await tap(pg, '#shMic'); const w2 = (await mic()).on; await tap(pg, '#shX'); await pg.waitForTimeout(120); m = await mic();
      ok(w2 === 1 && !m.on && !m.ear, 'closing the word window stops it');
      // Android sends every longer guess as a new piece
      await tap(pg, '.modes [data-m=solo]'); await tap(pg, '#ctl [data-c=start]'); await tap(pg, '#ctl [data-c=mic]');
      await pg.evaluate(() => __mic.say(['hi', 'hi sara', 'hi sara look', 'hi sara look at this'])); await tap(pg, '#ctl [data-c=mic]');
      await pg.waitForSelector('.rl[data-i="0"] .heard'); ok(/I heard: hi sara look at this$/.test(await pg.textContent('.rl[data-i="0"] .heard')), 'pieces that repeat are heard once: ' + await pg.textContent('.rl[data-i="0"] .heard'));
      ok(/All 5 words right|Perfect|every word/i.test(await pg.textContent('#ctl .mres')) || await pg.$$eval('.rl[data-i="0"] .mk-ok', w => w.length) === 5, 'and all five words are right');
      const like = await pg.evaluate(() => [['Their dog is here.', 'there dog is hear'], ['I\'m at the zoo.', 'i am at the zoo'], ['We\'re ready.', 'were ready'], ['I have 3 cats.', 'i have three cats']].map(([a, b]) => { const r = RS.check(a, b); return r.right === r.total; }));
      ok(like.every(Boolean), 'words that sound the same count as right');
      const wrong = await pg.evaluate(() => { const r = RS.check('The ship is big.', 'the sheep is big'); return r.total - r.right; }); ok(wrong === 1, 'ship read as sheep is still wrong');
    }),
    part('overnight', async ok => {
      const next = async (pg, n) => { await pg.clock.setFixedTime(new Date(2027, 0, n, 7, 0, 0)); await pg.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await pg.waitForTimeout(80); };
      let pg = await open({ seed: { stars: 5, go: GO({ done: { secret: 1, words: 1, story: 1 } }) } });
      ok(/Day 1 of 5/.test(await pg.textContent('#goHead')) && /Go on/.test(await pg.textContent('#startToday')), 'evening of day 1');
      await next(pg, 6); ok(/Day 2 of 5/.test(await pg.textContent('#goHead')) && /Start today/.test(await pg.textContent('#startToday')), 'opened again in the morning: ' + (await pg.textContent('#goHead .td-tag')) + ', a new plan');
      await tap(pg, '#startToday'); await pg.waitForSelector('#gobar:not([hidden])'); await next(pg, 7);
      ok(await pg.isHidden('#gobar') && await pg.isVisible('#v-home') && /A new day/.test(await pg.textContent('#toast')), 'left in the middle of a step: the next morning starts at home');
      pg = await open({ seed: { stars: 5, go: GO({ done: { story: 1 } }) } });
      await pg.clock.setFixedTime(new Date(2027, 0, 6, 0, 5, 0)); await tap(pg, '#startToday'); await pg.waitForTimeout(80);
      ok(await pg.isHidden('#gobar') && /Day 2 of 5/.test(await pg.textContent('#goHead')), 'a tap just after midnight shows the new day first');
    }),
    part('quiz', async ok => {
      const pg = await open({ hash: '#secrets' }); await pg.evaluate(() => { __auto = true; });
      await tap(pg, '.tabs a[data-tab=secrets]'); await tap(pg, '[data-sec=sh]'); await tap(pg, '[data-qs]'); const t = await pg.evaluate(() => __said[__said.length - 1][0].split(':')[1]);
      await pg.click('.qopt[data-o="' + t + '"]'); await tap(pg, '[data-back]'); await tap(pg, '[data-sec=ch]'); await pg.evaluate(() => { __said = []; }); await pg.waitForTimeout(1800);
      ok(await pg.evaluate(() => __said.length) === 0 && /Question 1 of 4/.test(await pg.textContent('#quizBox')), 'an answer given just before leaving does not touch the next secret');
      ok(await pg.$eval('.shead h1', e => e.textContent) !== 'ch' && await pg.$('#secBody .arn, .note.arn') !== null, 'a secret has a real title and an Arabic note');
      const vis = () => pg.$eval('.note.arn', e => getComputedStyle(e).display !== 'none'); const a = await vis();
      await tap(pg, '#setBtn'); await pg.click('#sAr [data-ar="1"], [data-ar="1"]'); const b = await vis(); await pg.click('#sAr [data-ar="0"], [data-ar="0"]'); const c = await vis();
      ok(!a && b && !c, 'the Arabic switch shows and hides the note at once');
      ok(await pg.evaluate(() => RS.secrets.every(s => s.ar && /[\u0600-\u06ff]/.test(s.ar))), 'every secret has its Arabic note');
    }),
    part('fresh start', async ok => {
      const pg = await open({ seed: { stars: 57, sec: { sh: 1 }, st: { ball: { runs: [{ d: '2027-01-01', s: 40, w: 60, c: 60, a: 100, e: 0 }], listen: 1 } }, go: GO({ done: { secret: 1 } }) } });
      await toStory(pg); await tap(pg, '#ctl .cb.main'); await tap(pg, '#setBtn'); await tap(pg, '#rst'); await tap(pg, '#rstYes'); await pg.waitForTimeout(150);
      const p = await pg.evaluate(() => JSON.parse(localStorage.getItem('rs-p')));
      ok(await pg.isVisible('#v-home') && p.stars === 0 && !p.st.ball && !Object.keys(p.sec).length, 'with a story open: home, no stars, nothing left');
      ok(/Day 1 of 5/.test(await pg.textContent('#goHead')), 'and the plan is at day 1'); await tap(pg, '.tabs a[data-tab=read]');
      ok(await pg.isVisible('.stlist'), 'Read shows the list of stories');
      await pg.evaluate(() => { RS.P.bg['5 secrets'] = 1; RS.save(); }); await tap(pg, '.tabs a[data-tab=home]');
      ok(await pg.$$eval('.bdg.on', e => e.some(x => /5 secrets/.test(x.textContent))), 'a badge he earned stays his');
    }),
    part('sentences', async ok => {
      const pg = await open({ seed: { stars: 1, bld: { 'ball-0': 1, 'ball-1': 1 } }, hash: '#home' }); await pg.evaluate(() => { __auto = true; });
      await tap(pg, '.tabs a[data-tab=sentences]'); ok(/Sentence 3 of/.test(await pg.textContent('#bld h2')), 'free play opens at the first sentence not built yet: ' + await pg.textContent('#bld h2'));
      const it = await pg.evaluate(() => { const s = RS.stories.find(s => s.build.some(b => b.alt)), i = s.build.findIndex(b => b.alt); return { sid: s.id, i, p: s.build[i].p.map(x => x[0]), alt: s.build[i].alt, said: RS.tx.built(s.build[i], true) }; });
      await pg.selectOption('#bStory', it.sid); for (let k = 0; k < 12 && !(await pg.textContent('#bld h2')).startsWith('Sentence ' + (it.i + 1) + ' '); k++) await tap(pg, '#bNext');
      const put = async order => { for (const t of order) await pg.evaluate(t => { [...document.querySelectorAll('#bPoolEl [data-in]:not(.used)')].find(b => b.textContent === t).click(); }, t); };
      await put(it.alt.map(k => it.p[k])); await pg.evaluate(() => { __said = []; }); await tap(pg, '#bCheck'); await pg.waitForTimeout(60);
      ok(await pg.$eval('#bSlots', e => e.classList.contains('ok')) && await pg.evaluate(t => __said.some(l => l[0].endsWith(':' + t)), it.said), 'the second right order is right too, and it is what is said: ' + it.said);
      await tap(pg, '#bReset'); const w = it.p.slice().reverse(); await put(w); await tap(pg, '#bCheck'); await pg.waitForTimeout(60);
      ok(!(await pg.$eval('#bSlots', e => e.classList.contains('ok'))), 'a wrong order is still wrong');
    }),
    part('drill', async ok => {
      const pg = await open(); await pg.evaluate(() => { __auto = true; }); await tap(pg, '.tabs a[data-tab=read]'); await tap(pg, '[data-rt=speed]'); await tap(pg, '[data-drill=h1]');
      const run = async () => { await tap(pg, '#drStart'); const seen = []; for (let k = 0; k < 40 && await pg.$('#drStop'); k++) { seen.push(await pg.textContent('#drCard')); await pg.evaluate(() => __skip(900)); await tap(pg, '#drCard'); } return seen.join(' '); };
      const a = await run(); await closeCele(pg);
      ok(await pg.$$eval('#drStart', b => b.length) === 1 && /Again/.test(await pg.textContent('#drStart')) && /Your time/.test(await pg.textContent('#drCard')), 'the end: the time on the card and one button, Again');
      const b = await run(); ok(a !== b && a.split(' ').sort().join() === b.split(' ').sort().join(), 'Again mixes the same cards');
    }),
    part('letters', async ok => {
      const pg = await open();
      const got = await pg.evaluate(() => {
        const PH = RS.ph, mk = w => PH.analyze(w).spans.map(s => w.slice(s.s, s.e) + ':' + s.cat).join(' '), out = {};
        'lion create science snow cow soup shoulder bread steak knee lamb castle city giant cage chef school jumped wanted hundred table picture here said earth'.split(' ').forEach(w => { out[w] = mk(w); });
        return out;
      });
      const want = { lion: '', create: '', science: 'sc:soft c:soft', snow: 'ow:team', cow: 'ow:team', soup: 'ou:team', shoulder: 'sh:two ou:team er:bossy', bread: 'ea:team', steak: 'ea:team', knee: 'k:silent ee:team', lamb: 'b:silent', castle: 't:silent le:end',
        city: 'c:soft y:team', giant: 'g:soft', cage: 'a:magic g:soft e:magic', chef: 'ch:two', school: 'school:heart', jumped: 'ed:end', wanted: 'want:heart ed:end', hundred: '', table: 'ble:end', picture: 'ture:end', here: '', said: '', earth: 'earth:heart' };
      const off = Object.keys(want).filter(w => got[w] !== want[w]); ok(!off.length, 'the marks of ' + Object.keys(want).length + ' tricky words' + off.map(w => ' ' + w + '=' + got[w]).join(''));
      const tip = await pg.evaluate(() => ['snow', 'cow', 'soup', 'bread', 'steak'].map(w => RS.ph.analyze(w).notes[0].t).join('|')); ok(/name of O.*ow says ow.*oo here.*short e.*name of A/.test(tip), 'the same letters are explained by their sound in each word');
      const ch = await pg.evaluate(() => {
        const all = new Set(); RS.stories.forEach(s => s.lines.forEach(l => RS.u.tokens(RS.u.lineText(l[1])).forEach(t => all.add(RS.u.clean(t.w))))); RS.secrets.forEach(s => (s.words || []).forEach(w => all.add(RS.u.clean(RS.u.plain(w.w || w)))));
        const bad = [], list = [...all].filter(w => w.length > 3 && !w.includes("'")); let n = 0;
        list.forEach(w => { const c = RS.ph.chunks(w, 4); if (!c) return; n++; if (c.join('') !== w || c.some(x => !/^(y|ery|peo)$/.test(x) && RS.ph.vowelSounds(x) !== 1)) bad.push(c.join('·')); });
        return { n, bad, some: ['sandwich', 'grandmother', 'butterflies', 'elephant', 'science', 'wanted', 'jumped', 'people'].map(w => (RS.ph.chunks(w, 4) || [w]).join('·')).join(' ') };
      });
      ok(ch.n > 60 && !ch.bad.length, ch.n + ' words of the stories and secrets: one vowel sound in every chunk ' + ch.bad.slice(0, 6).join(' '));
      ok(ch.some === 'sand·wich grand·moth·er but·ter·flies el·e·phant sci·ence want·ed jumped peo·ple', 'chunks: ' + ch.some);
      const ar = await pg.evaluate(() => {
        const own = new Set(RS.stories.flatMap(s => s.words.filter(w => w.ar).flatMap(w => [w.w.toLowerCase(), ...(w.f || [])])));
        const has = w => { const b = w.replace(/'s$|'$/, ''); return own.has(w) || RS.arw[w] || RS.arw[b] || RS.bases(b).some(x => RS.arw[x]); }, all = new Set(), names = new Set(['sara', 'ryan', 'tom']);
        RS.stories.forEach(s => { s.lines.forEach(l => RS.u.tokens(RS.u.lineText(l[1])).forEach(t => all.add(RS.u.clean(t.w)))); s.build.forEach(b => b.p.forEach(p => RS.u.tokens(p[0]).forEach(t => all.add(RS.u.clean(t.w))))); s.qs.forEach(q => [q.q, q.a, ...q.o].forEach(x => RS.u.tokens(x).forEach(t => all.add(RS.u.clean(t.w))))); });
        RS.phraseSets.forEach(d => d.items.forEach(x => RS.u.tokens(x).forEach(t => all.add(RS.u.clean(t.w))))); RS.u.tokens(RS.EXAMPLE).forEach(t => all.add(RS.u.clean(t.w)));
        const miss = [...all].filter(w => (w.length > 1 || w === 'a' || w === 'i') && !names.has(w.replace(/'s$/, '')) && !has(w)); return { n: all.size, miss };
      });
      ok(ar.n > 300 && !ar.miss.length, 'Arabic for every word of the stories, drills and the example text (' + ar.n + ') ' + ar.miss.slice(0, 12).join(' '));
    })
  ];

  /* the look: every main screen at two widths, light and dark */
  const LOOK = () => {
    const out = { wide: document.documentElement.scrollWidth > innerWidth ? document.documentElement.scrollWidth : 0, tiny: [], pale: [], small: [] };
    const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true });
    const rgb = c => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
    const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
    const over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
    const back = el => { const st = []; for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (/url|gradient/.test(s.backgroundImage) && !e.classList.contains('w')) return null; const c = rgb(s.backgroundColor); if (c[3] > 0) { st.push(c); if (c[3] === 1) break; } } let r = rgb(getComputedStyle(document.body).backgroundColor); for (let i = st.length - 1; i >= 0; i--) r = over(st[i], r); return r; };
    const seen = new Set(), walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const t = walk.currentNode, el = t.parentElement, tx = t.textContent.trim(); if (!tx || !el || /^(SCRIPT|STYLE|OPTION|TITLE)$/.test(el.tagName) || !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
      const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
      const s = getComputedStyle(el), px = parseFloat(s.fontSize), k = el.className + '|' + s.color + '|' + px; if (seen.has(k)) continue; seen.add(k);
      if (px < 13) out.tiny.push(tx.slice(0, 20) + ' ' + px + 'px');
      if (el.closest('button:disabled,[aria-hidden=true],svg,.jst.k-soon')) continue;
      const bg = back(el); if (!bg) continue; const fg = over(rgb(s.color), bg), a = lum(fg), b = lum(bg), c = (Math.max(a, b) + .05) / (Math.min(a, b) + .05), big = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700);
      if (c < (big ? 3 : 4.5)) out.pale.push(tx.slice(0, 24) + ' ' + c.toFixed(1));
    }
    document.querySelectorAll('button,a[href],select,input,textarea').forEach(b => { if (!b.checkVisibility({ checkVisibilityCSS: true })) return; const r = b.getBoundingClientRect(); if (r.width && (r.height < 43.5 || r.width < 36)) out.small.push((b.textContent.trim() || b.getAttribute('aria-label') || b.id).slice(0, 20) + ' ' + Math.round(r.width) + '×' + Math.round(r.height)); });
    return out;
  };
  const seed = { stars: 57, sec: { short: 1, sh: 1, ch: 1, th: 1 }, st: { ball: { runs: [{ d: '2027-01-01', s: 40, w: 61, c: 61, a: 100, e: 0 }], listen: 1, echo: 1, turns: 1, solo: 1, q: 3 } }, bld: { 'ball-0': 1 }, certs: [{ id: 'ball@2027-01-02', sid: 'ball', t: 'A New Ball', lv: 1, d: '2027-01-02', show: 3, wpm: 72 }], go: GO({ sid: 'lunch', sd: 3, done: { secret: 1, words: 1 }, n: 7, jm: 7 }) };
  for (const [w, h, dark] of [[360, 740, false], [390, 844, true], [820, 1180, false], [1180, 820, true]]) parts.push(part('look ' + w + (dark ? ' dark' : ' light'), async ok => {
    const pg = await open({ view: { width: w, height: h }, dark, seed }), see = {}, look = async n => { see[n] = await pg.evaluate(LOOK); };
    const tab = t => tap(pg, '.tabs a[data-tab=' + t + ']');
    await look('home'); await pg.evaluate(() => document.querySelector('#jmap .jst.k-done').click()); await pg.waitForSelector('#cert:not([hidden])'); await look('certificate'); await tap(pg, '#ctOk');
    await tab('secrets'); await look('secrets');
    for (const s of ['sh', 'magic', 'chunks', 'compound', 'prefix', 'suffix', 'plan', 'h1', 'softg']) { await tap(pg, '[data-sec=' + s + ']'); await look('secret ' + s); if (s === 'sh') { await tap(pg, '[data-qs]'); await pg.click('.qopt >> nth=0'); await look('quiz'); } await tap(pg, '[data-back]'); }
    await tab('read'); await look('stories'); await tap(pg, '[data-story=lunch]'); await tap(pg, '[data-tgs]'); await look('listen'); await tap(pg, '#ctl [data-c=play]'); await look('listening'); await tap(pg, '#ctl [data-c=stop]');
    await tap(pg, '.modes [data-m=turns]'); await look('turns: who'); await tap(pg, '#ctl [data-c=start]'); await pg.evaluate(() => __line(1)); await look('his turn'); await tap(pg, '#ctl [data-c=mic]'); await look('microphone on');
    await pg.evaluate(() => __mic.say(['me two what is'])); await tap(pg, '#ctl [data-c=mic]'); await pg.waitForSelector('.heard'); await look('microphone result');
    await pg.click('.rl[data-i="0"] .w >> nth=2'); await pg.waitForTimeout(80); await look('word window'); await tap(pg, '#shX');
    await tap(pg, '.modes [data-m=timer]'); await tap(pg, '#ctl [data-c=tstart]'); await look('timer runs'); await pg.evaluate(() => __skip(50000)); await tap(pg, '#ctl [data-c=tstop]'); await pg.waitForSelector('#cele:not([hidden])'); await look('celebration'); await tap(pg, '#ceOk'); await pg.click('.rl[data-i="0"] .w >> nth=0'); await look('timer result');
    await tab('read'); await tap(pg, '[data-rt=speed]'); await look('drills'); await tap(pg, '[data-drill=h1]'); await look('drill'); await tap(pg, '[data-dm=flash]'); await look('drill flash'); await tab('read'); await tap(pg, '[data-rt=words]'); await look('card'); await tap(pg, '#fcFlip'); await look('card back');
    await tab('sentences'); await look('sentences'); await tap(pg, '#bPoolEl [data-in]'); await look('sentence begun'); await tab('my-text'); await tap(pg, '#myEx'); await pg.waitForSelector('#myOut .rl'); await look('my text'); await tap(pg, '#setBtn'); await look('settings'); await pg.keyboard.press('Escape');
    await pg.evaluate(() => { location.hash = '#parents'; }); await pg.waitForTimeout(80); await look('parents'); await pg.evaluate(() => { location.hash = '#home'; }); await pg.waitForTimeout(60); await tap(pg, '#startToday'); await pg.waitForTimeout(80); await look('practice'); await tap(pg, '#goNext'); await look('skip asks');
    const n = Object.keys(see).length, all = k => Object.entries(see).flatMap(([s, v]) => [].concat(v[k] || []).map(x => s + ': ' + x));
    ok(!all('wide').length, n + ' screens, none wider than the page ' + all('wide').join('; ')); ok(!all('tiny').length, 'no letters under 13px ' + [...new Set(all('tiny'))].slice(0, 8).join('; '));
    ok(!all('pale').length, 'no pale letters ' + [...new Set(all('pale'))].slice(0, 14).join('; ')); ok(!all('small').length, 'no button too small for a finger ' + [...new Set(all('small'))].slice(0, 10).join('; '));
  }));

  // three at a time, so the computer is not overloaded
  const queue = parts.slice(); await Promise.all([0, 1, 2].map(async () => { while (queue.length) await queue.shift()(); }));
  Object.values(lines).forEach(l => console.log(l.join('\n')));
  const n = Object.values(lines).reduce((k, l) => k + l.length, 0);
  console.log(errs.length ? 'ERRORS\n' + [...new Set(errs)].join('\n') : 'no page errors'); console.log(n - bad + ' of ' + n + ' checks passed');
  await browser.close(); srv.close(); process.exitCode = bad || errs.length ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
