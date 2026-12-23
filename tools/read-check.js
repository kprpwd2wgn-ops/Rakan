// «اقرأ مع سارا ورايان»: the microphone checks and the listen-and-choose quiz, with a stand-in microphone (RS.ear.fake)
// and a spy on what is spoken. usage: python3 src/build.py read && node tools/read-check.js
const os = require('os'), path = require('path');
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })).newPage();
  const errs = [];
  page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|fonts\.g/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
  await page.goto('file://' + path.resolve(__dirname, '..', 'read-with-sara-brian.html'));
  await page.waitForTimeout(700);
  await page.evaluate(() => {
    window.__said = []; window.__heard = [];
    const play = RS.sp.play; RS.sp.play = (lines, cb, o) => { window.__said.push(lines.map(l => l.who + ':' + l.text)); return play(lines, cb, o); };
    RS.ear.fake = o => window.__heard.shift() || '';
  });
  const said = () => page.evaluate(() => { const s = window.__said; window.__said = []; return s; });
  const hear = t => page.evaluate(t => { window.__heard.push(t); }, t);
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const shot = n => page.screenshot({ path: path.join(os.tmpdir(), 'read-check-' + n + '.png') });

  // 1. listen-and-choose: a wrong choice says the chosen word, then the word again
  await page.click('.tabs a[data-tab=secrets]'); await page.click('[data-sec=sh]'); await page.waitForTimeout(200);
  await said();
  await page.click('[data-qs]'); await page.waitForTimeout(100);
  const target = (await said())[0][0].split(':')[1];
  const wrong = await page.$$eval('.qopt', (b, t) => b.map(x => x.dataset.o).find(o => o !== t), target);
  await page.click('.qopt[data-o="' + wrong + '"]'); await page.waitForTimeout(600);
  const s1 = await said();
  ok(s1.length === 1 && s1[0].join('|') === 'sara:' + wrong + '|sara:' + target, 'wrong choice says "' + wrong + '" then "' + target + '": ' + JSON.stringify(s1));
  ok(/You chose/.test(await page.textContent('#quizBox .qmsg')), 'message names the chosen word');
  await page.locator('#quizBox').scrollIntoViewIfNeeded(); await shot('01-quiz-wrong');

  // 2. secret words with the microphone
  await page.click('[data-mm]'); await page.waitForTimeout(150);
  await hear('shop'); await said();
  await page.click('.wbtn[data-w=ship]'); await page.waitForTimeout(600);
  ok(await page.$eval('.wbtn[data-w=ship]', b => b.classList.contains('m-bad') && /I heard: shop/.test(b.textContent)), 'ship read as shop: marked wrong with what was heard');
  ok(JSON.stringify(await said()) === '[["sara:ship"]]', 'the right word is said after a wrong reading');
  await hear('Ship'); await page.click('.wbtn[data-w=ship]'); await page.waitForTimeout(600);
  ok(await page.$eval('.wbtn[data-w=ship]', b => b.classList.contains('m-ok') && !/I heard/.test(b.textContent)), 'ship read right: marked right');
  await page.locator('.wgrid').scrollIntoViewIfNeeded(); await shot('02-words');

  // 3. a secret sentence
  await hear('she has a fish in a sell'); await said();
  await page.click('[data-msent="0"]'); await page.waitForTimeout(700);
  const box = await page.textContent('[data-mres="0"]');
  ok(/6 of 7 words right/.test(box) && /I heard: she has a fish in a sell/.test(box), 'sentence result: ' + box.replace(/\s+/g, ' ').slice(0, 90));
  ok(JSON.stringify(await said()) === '[["sara:shell"]]', 'the wrong word of the sentence is said');
  await page.locator('[data-mres="0"]').scrollIntoViewIfNeeded(); await shot('03-sentence');

  // 4. a story in Turns: his line is checked, a perfect reading moves on by itself
  await page.click('.tabs a[data-tab=read]'); await page.waitForTimeout(200);
  await page.click('[data-story=ball]'); await page.waitForTimeout(300);
  await page.click('.modes [data-m=turns]'); await page.waitForTimeout(150);
  await page.click('#ctl [data-c=start]'); await page.waitForTimeout(300);
  const line0 = await page.$eval('.rl.you .tx', e => e.textContent.replace(/\s*\/\s*/g, ' ').replace(/\s+/g, ' ').trim());
  await hear('hi sara look at these'); await said();
  await page.click('#ctl [data-c=mic]'); await page.waitForTimeout(700);
  const marks = await page.$$eval('.rl.you .w', ws => ws.map(w => w.className.match(/mk-\w+/) ? w.className.match(/mk-\w+/)[0] : '-'));
  ok(marks.join(',') === 'mk-ok,mk-ok,mk-ok,mk-ok,mk-bad', 'line "' + line0 + '" marks: ' + marks.join(','));
  ok(/4 of 5 words right/.test(await page.textContent('#ctl')), 'summary in the bar: ' + (await page.textContent('#ctl .mres')));
  ok(/I heard: hi sara look at these/i.test(await page.textContent('.rl.you')), 'what was heard is written under the line');
  await shot('04-turns-result');
  await hear(line0); await said();
  const before = await page.$eval('.rl.you', e => e.dataset.i);
  await page.click('#ctl [data-c=mic]'); await page.waitForTimeout(2400);
  const after = await page.$eval('.rl.you, .rl.cur', e => e.dataset.i).catch(() => '?');
  ok(after !== before, 'perfect reading moves on (line ' + before + ' -> ' + after + ')');

  // 5. the word sheet
  await page.click('.modes [data-m=listen]'); await page.waitForTimeout(150);
  await page.click('.wchip[data-ww=kick]'); await page.waitForTimeout(300);
  await hear('kick'); await page.click('#shMic'); await page.waitForTimeout(500);
  ok(/Yes! You read/.test(await page.textContent('#shMicR')), 'word sheet: right');
  await hear('cake'); await said(); await page.click('#shMic'); await page.waitForTimeout(500);
  ok(/I heard “cake”/.test(await page.textContent('#shMicR')) && JSON.stringify(await said()) === '[["sara:kick"]]', 'word sheet: wrong, and the word is said');
  await shot('05-sheet');
  await page.click('#shX');

  // 6. no microphone: a help box with the program's address (as in the Claude app)
  await page.evaluate(() => { RS.ear.fake = null; window.claude = { use: () => Promise.resolve(null) }; });
  await page.click('#shX').catch(() => { });
  await page.click('.wchip[data-ww=stick]'); await page.waitForTimeout(300);
  await page.click('#shMic'); await page.waitForTimeout(300);
  const help = await page.textContent('#mIn');
  ok(/Safari/.test(help) && /https:\/\/read\.almuhimma\.workers\.dev\//.test(help) && /الميكروفون/.test(help), 'help box: ' + help.replace(/\s+/g, ' ').slice(0, 80));
  await shot('06-help');

  console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'no page errors');
  await browser.close();
})();
