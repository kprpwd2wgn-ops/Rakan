// «اقرأ مع سارا ورايان»: his stars follow him to the new address (src/read/js/move.js, and "a new address" in app.js).
// Both real addresses are opened in one browser, each with its own storage as in life, but every file comes from this
// folder: nothing is asked of the internet. Checked: the strip on the old address and on the new one, one tap each way,
// progress in both places joined with nothing lost, the same link twice, a link pasted, copied, broken or written by a
// stranger, two open tabs, the home-screen icon, the parents' card, old browsers, and the look of the new parts.
// usage: python3 src/build.py read && node tools/read-move-check.js [folder for pictures]     (about 20 seconds)
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright'), LOOK = require('./read-look.js');
const ROOT = path.resolve(__dirname, '..'), SHOTS = process.argv[2] || '';
const HOME = 'https://read.almuhimma.workers.dev/', OLD = 'https://kprpwd2wgn-ops.github.io/Rakan/read-with-sara-brian.html';
const T = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.mp3': 'audio/mpeg', '.png': 'image/png' };
const lines = {}, errs = []; let bad = 0;
const day = n => '2027-01-' + String(n).padStart(2, '0');
// a boy who read on the old address for a week: his fifth day today, two steps done
const RUN = (d, s, w) => ({ d: day(d), s, w, c: w - 2, a: 97, e: 2 });
const BOY = {
  v: 1, stars: 57, days: [1, 2, 3, 4, 5].map(day), sec: { short: 1, sh: 1, ch: 1, th: 1 },
  st: { ball: { runs: [RUN(3, 60, 50), RUN(4, 45, 68)], listen: 1, echo: 1, turns: 1, solo: 1, q: 3, pb: 1 }, lunch: { runs: [], listen: 1 } },
  bld: { 'ball-0': 1, 'ball-1': 1 }, tips: { is: 1 }, drills: { h1: { n: 2, best: 31 } }, words: { kick: { box: 2, seen: 3 }, "don't": { box: 1, seen: 1, add: 1 } },
  my: { text: 'Tom is my friend.', runs: [], by: { abc12: { runs: [RUN(2, 30, 40)], listen: 1 } } }, texts: [{ t: 'Tom is my friend.', x: 'Tom is my friend.' }],
  go: { sid: 'lunch', sd: 2, d: day(5), done: { secret: 1, words: 1 }, n: 4, hist: [1, 2, 3, 4].map(d => ({ d: day(d), s: 'ball', sd: d, k: 5, st: 12 })), sec: 'th', secRv: false, tip: 'is', drill: 'h1', words: ['lunch', 'share'], s0: 50, tries: 0, bt: [], tk: null, show: 0, fin: day(4), jm: 4 },
  gen: [], dict: { brave: { w: 'brave', d: 'not afraid', x: 'She is brave.', p: '🦁', ar: 'شجاع' } }, seen: { sh: { ship: 1, fish: 1 } },
  certs: [{ id: 'ball@' + day(4), sid: 'ball', t: 'A New Ball', lv: 1, col: '#FF7A59', d: day(4), show: 3, wpm: 66 }], bg: { 'First star': 1, '3 days in a row': 1 }
};
const SPY = () => {
  window.__said = []; window.__copied = [];
  window.__spy = () => { RS.sp.can = () => true; RS.sp.play = ls => { __said.push(...ls.map(l => l.who + ':' + l.text)); }; };
};

(async () => {
  const browser = await chromium.launch();
  /* one device: both addresses, each with its own storage. o.old / o.new: the progress saved there before */
  async function device(o) {
    o = o || {};
    const ctx = await browser.newContext({ viewport: o.view || { width: 390, height: 844 }, colorScheme: o.dark ? 'dark' : 'light', reducedMotion: 'reduce', deviceScaleFactor: SHOTS ? 2 : 1 });
    await ctx.route(/^https?:/, r => {
      const u = new URL(r.request().url()); let f = '';
      if (u.origin + '/' === HOME) f = u.pathname === '/' ? 'read-with-sara-brian.html' : u.pathname.slice(1); else if (u.href.startsWith('https://kprpwd2wgn-ops.github.io/Rakan/')) f = u.pathname.slice('/Rakan/'.length);
      asked.push(u.href); const p = path.join(ROOT, f || 'none');
      if (!f || !fs.existsSync(p)) return r.abort();
      r.fulfill({ status: 200, contentType: T[path.extname(p)] || 'application/octet-stream', body: fs.readFileSync(p) });
    });
    const asked = [];
    await ctx.addInitScript(SPY);
    await ctx.addInitScript(([home, oldP, newP, icon, plain, noclip]) => {
      const me = location.origin + '/' === home ? newP : oldP;
      if (me && !localStorage.getItem('seeded')) { localStorage.setItem('seeded', '1'); localStorage.setItem('rs-p', JSON.stringify(me)); }
      if (icon) Object.defineProperty(navigator, 'standalone', { value: true });
      if (plain) { delete window.CompressionStream; }
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: t => noclip ? Promise.reject(new Error('no')) : (window.__copied.push(t), Promise.resolve()) } });
    }, [HOME, o.old || null, o.new || null, !!o.icon, !!o.plain, !!o.noclip]);
    const tab = async (url, wait) => {
      const pg = await ctx.newPage(); pg.setDefaultTimeout(5000);
      pg.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
      pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|fonts\.g|net::ERR/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
      await pg.clock.setFixedTime(new Date(2027, 0, o.day || 5, 18, 0, 0));
      if (url) { await pg.goto(url); if (wait !== false) await ready(pg); }
      return pg;
    };
    return { tab, asked, close: () => ctx.close() };
  }
  const ready = async pg => { await pg.waitForFunction(() => window.RS && RS.move && document.querySelector('.view.on')); await pg.evaluate(() => __spy()); };
  /* tap something that leaves this page, and wait until a new one stands at the address `base` */
  const hop = async (pg, sel, base) => { await pg.evaluate(() => { window.__left = 1; }); await pg.click(sel); await pg.waitForFunction(b => !window.__left && location.href.split('#')[0].split('?')[0] === b && window.RS && RS.move && !!document.querySelector('.view.on'), base); await pg.evaluate(() => __spy()); };
  const fresh = async (pg, url) => { await pg.goto('about:blank'); await pg.goto(url); await ready(pg); };
  const P = pg => pg.evaluate(() => JSON.parse(JSON.stringify(RS.P)));
  const saved = pg => pg.evaluate(() => JSON.parse(localStorage.getItem('rs-p')));
  const cele = async pg => { await pg.waitForSelector('#cele:not([hidden])'); return (await pg.textContent('#ceT')) + ' | ' + (await pg.textContent('#ceP')) + ' | ' + (await pg.textContent('#ceOk')); };
  const linkOf = pg => pg.evaluate(() => RS.move.link());
  const flat = x => JSON.stringify(x, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().reduce((o, i) => { o[i] = v[i]; return o; }, {}) : v);
  const minus = (o, ...ks) => { o = JSON.parse(JSON.stringify(o)); ks.forEach(k => { let x = o; const a = k.split('.'), z = a.pop(); a.forEach(i => { x = x[i]; }); delete x[z]; }); return o; };
  const shot = async (pg, n) => { if (SHOTS) await pg.screenshot({ path: path.join(SHOTS, 'move-' + n + '.png') }); };
  const parts = [], part = (name, fn) => parts.push(async () => {
    lines[name] = []; const ok = (c, m, x) => { lines[name].push((c ? 'PASS ' : 'FAIL ') + name + ': ' + m + (c || x === undefined ? '' : ' → ' + JSON.stringify(x).slice(0, 300))); if (!c) bad++; };
    try { await fn(ok); } catch (e) { ok(false, 'stopped: ' + String(e.message).replace(/\s+/g, ' ').slice(0, 260)); }
  });

  part('from the old address', async ok => {
    const D = await device({ old: BOY }), pg = await D.tab(OLD);
    ok(/We have a new home!.*Your stars and stories come with you/.test((await pg.innerText('#mvBox')).replace(/\s+/g, ' ')) && (await pg.innerText('#mvYes')).trim() === 'Take my stars there', 'the strip offers the new address with his stars');
    await shot(pg, 'old-strip'); const had = await P(pg); ok(had.stars === 57 && had.go.done.words === 1, 'he has 57 stars there and did two of today\'s steps'); await hop(pg, '#mvYes', HOME);
    const c = await cele(pg); ok(/^Your stars are here! \| 57 stars, 4 secrets and 1 certificate\. \| Let's read!$/.test(c), 'the new address says what came', c); await shot(pg, 'arrived');
    ok(pg.url() === HOME, 'the address is clean again', pg.url());
    const p = await P(pg); ok(flat(p) === flat(had), 'everything he had is there, today\'s two steps too', Object.keys(p).filter(k => flat(p[k]) !== flat(had[k]))); ok(flat(await saved(pg)) === flat(p), 'and it is saved');
    ok(!D.asked.some(u => /take|move/.test(u.replace(/#.*/, ''))), 'no server was sent his progress');
    await pg.click('#ceOk'); ok((await pg.evaluate(() => __said.join())) === 'sara:Great! Let\'s read!' && await pg.isHidden('#cele') && await pg.isHidden('#mvBox'), 'the button closes it, Sara says a recorded line, and the strip is gone');
    ok(/Go on: Story/.test(await pg.innerText('#startToday')) && (await pg.innerText('#hStars b')) === '57', 'today goes on where he stopped');
    await pg.reload(); await ready(pg); ok((await P(pg)).stars === 57 && await pg.isHidden('#mvBox'), 'still there after opening it again');
    // he reads on at the new address; then someone taps the old strip once more
    await pg.evaluate(() => { RS.P.stars = 70; RS.P.go.done.story = 1; RS.P.sec.wh = 1; RS.save(); });
    const o = await D.tab(OLD); await hop(o, '#mvYes', HOME); await o.waitForFunction(() => /here already/.test(document.querySelector('#toast').textContent));
    const q = await P(o); ok(q.stars === 70 && q.sec.wh === 1 && q.go.done.story === 1 && q.certs.length === 1, 'the old strip tapped again takes nothing away', [q.stars, q.go.done]); await D.close();
  });

  part('from the new address', async ok => {
    const D = await device({ old: BOY }), pg = await D.tab(HOME);
    ok(/Did you read with us before\?/.test(await pg.innerText('#mvBox')) && (await pg.innerText('#mvYes')).trim() === 'Bring my stars', 'a new address asks whether he read before'); await shot(pg, 'new-strip');
    await hop(pg, '#mvYes', HOME); const c = await cele(pg), p = await P(pg); ok(/57 stars/.test(c) && pg.url() === HOME && flat(minus(p, 'go.jm', 'bg')) === flat(minus(BOY, 'go.jm', 'bg')) && p.bg['3 days in a row'] === 1, 'one tap brings them from the old address', c);
    ok((await pg.evaluate(() => history.length)) <= 2, 'no empty page is left behind the back button'); await D.close();
    const E = await device({}), q = await E.tab(HOME); await q.click('#mvNo'); ok(await q.isHidden('#mvBox'), '"I am new" puts the strip away'); await q.reload(); await ready(q); ok(await q.isHidden('#mvBox'), 'and it stays away');
    const w = await E.tab(OLD); ok((await w.innerText('#mvYes')).trim() === 'Go to our new home', 'the old address with no stars only shows the way'); await hop(w, '#mvYes', HOME); ok(w.url() === HOME && await w.isHidden('#cele') && await w.isHidden('#modal'), 'and leads there quietly'); await E.close();
  });

  part('nothing found, then pasted', async ok => {
    const D = await device({}), pg = await D.tab(HOME); await hop(pg, '#mvYes', HOME); await pg.waitForSelector('#mvPst');
    ok(/I did not find your stars there/.test(await pg.innerText('#mIn')) && pg.url() === HOME, 'an old address with nothing in it: it says so and asks for a link'); await shot(pg, 'paste');
    await pg.click('#mvPstGo'); ok(/Paste the link first/.test(await pg.innerText('#mvMsg')), 'an empty box: paste the link first');
    const E = await device({ old: BOY }), o = await E.tab(OLD), link = await linkOf(o); await E.close();
    await pg.fill('#mvPst', link.slice(0, -30)); await pg.click('#mvPstGo'); await pg.waitForFunction(() => /not whole/.test(document.querySelector('#mIn').innerText)); ok((await P(pg)).stars === 0, 'half a link: copy it again, and nothing changes');
    await pg.fill('#mvPst', 'نجوم ابني: ' + link + ' شكرًا'); await pg.click('#mvPstGo'); ok(/57 stars/.test(await cele(pg)), 'a link inside a message is found and opened'); await pg.click('#ceOk');
    // the same link opened in the page that is already open, from another screen
    await pg.evaluate(() => { location.hash = '#read'; }); await pg.waitForSelector('#v-read.on'); await pg.evaluate(u => { location.href = u; }, link); await pg.waitForFunction(() => /here already/.test(document.querySelector('#toast').textContent));
    ok(await pg.isVisible('#v-home') && pg.url() === HOME && (await P(pg)).stars === 57, 'the same link again: "here already", and nothing is counted twice'); await D.close();
  });

  part('stars in both places', async ok => {
    const here = { v: 1, stars: 9, days: [day(6)], sec: { sh: 1, oa: 1 }, st: { ball: { runs: [RUN(6, 40, 80)], listen: 1 }, map: { runs: [], listen: 1 } }, words: { kick: { box: 1, seen: 9 }, snow: { box: 2, seen: 2 } }, drills: { h1: { n: 1, best: 25 } }, bg: { 'First star': 1 },
      go: { sid: 'ball', sd: 1, d: day(6), done: { secret: 1, story: 1 }, n: 1, hist: [{ d: day(6), s: 'ball', sd: 1, k: 5, st: 9 }], fin: day(6) } };
    const D = await device({ old: BOY, new: here, day: 7 }), pg = await D.tab(OLD); await hop(pg, '#mvYes', HOME); await cele(pg); const p = await P(pg);
    ok(p.stars === 66 && p.days.length === 6, 'two different weeks: the stars and the days are added', [p.stars, p.days]);
    ok('short sh ch th oa'.split(' ').every(k => p.sec[k]) && p.st.ball.runs.length === 3 && p.st.ball.q === 3 && p.st.map.listen === 1 && p.certs.length === 1, 'every secret, reading and certificate of both');
    ok(p.words.kick.box === 2 && p.words.kick.seen === 9 && p.words.snow.box === 2 && p.words["don't"].add === 1 && p.drills.h1.best === 25, 'the best of each word and of each speed game');
    ok(p.go.sid === 'lunch' && p.go.hist.length === 5 && p.go.n === 5, 'the longer journey goes on, with every finished day', [p.go.sid, p.go.n]);
    ok((await pg.evaluate(() => JSON.parse(localStorage.getItem('rs-p-old')).stars)) === 9, 'a copy of what was there is kept'); await D.close();
  });

  part('a stranger\'s link', async ok => {
    const D = await device({ new: BOY }), pg = await D.tab(HOME), X = '"><img src=x onerror="window.__xss=1"><script>window.__xss=1</script>';
    const evil = { v: 1, p: { stars: X, days: [X, '2027-01-05', 5, null], sec: { [X]: 1, sh: X, __proto__: 1 }, st: { ball: { runs: [{ d: day(1), s: X, w: X, c: X, a: X, e: X }, X, null], q: X, pb: X, listen: X }, [X]: { runs: [] } }, words: { [X]: { box: 9, add: 1 }, kick: { box: X, seen: X, add: X } },
      drills: { h1: { n: X, best: X } }, my: { text: X, runs: X, by: X }, texts: [{ t: X, x: X }], go: { sid: X, sd: X, d: X, done: { story: X }, n: X, hist: [{ d: day(1), s: X, sd: X, k: X, st: X }], sec: X, tip: X, drill: X, words: [X], tk: X, jm: X },
      gen: [{ id: 'gevil', t: X, lv: X, c: X, blurb: X, lines: [['sara', X], ['ryan', X], ['sara', X], ['ryan', X], [X, X]], words: [{ w: X, d: X, x: X, p: X }], qs: [{ q: X, a: X, o: [X, X] }] }], dict: { ship: { w: X, d: X, x: X, p: X, ar: X } }, seen: { sh: { [X]: 1 } },
      certs: [{ id: X, sid: 'gevil', t: X, lv: X, col: X, d: day(5), show: X, wpm: X }], bg: { [X]: 1 } }, s: { size: X, rate: X, ar: X, mute: 'yes' } };
    const code = (o, c) => HOME + '#take=' + (c || 'p') + Buffer.from(JSON.stringify(o)).toString('base64url');
    await fresh(pg, code(evil)); await cele(pg); await pg.click('#ceOk');
    for (const h of ['secrets', 'read', 'sentences', 'my-text', 'parents', 'home']) { await pg.evaluate(h => { location.hash = '#' + h; }, h); await pg.waitForSelector('#v-' + h + '.on'); }
    await pg.evaluate(() => { location.hash = '#read'; }); await pg.click('[data-story=gevil]'); await pg.waitForSelector('.rlines .rl'); await pg.evaluate(() => { location.hash = '#home'; }); await pg.waitForSelector('#v-home.on'); await pg.click('#jmap .jst.k-done >> nth=1'); await pg.waitForSelector('#cert:not([hidden])'); await shot(pg, 'stranger'); await pg.click('#ctOk');
    const p = await P(pg); ok(!(await pg.evaluate(() => window.__xss)), 'nothing in it can run'); ok(p.stars === 57 && p.sec.sh === 1 && p.st.ball.runs.length === 3 && p.words.kick.box === 2 && Object.keys(p.sec).length === 4, 'only what a progress may hold is taken, and his own stays', [p.stars, Object.keys(p.sec)]);
    for (const c of ['zzz', 'z' + 'A'.repeat(60), 'p' + 'A'.repeat(60), 'pbnVsbA', 'x' + 'A'.repeat(50)]) { await fresh(pg, HOME + '#take=' + c); await pg.waitForSelector('#mvPst'); }
    ok((await P(pg)).stars === 57 && pg.url() === HOME, 'nonsense codes: "not whole", and nothing changes'); await D.close();
  });

  part('two tabs', async ok => {
    const D = await device({ old: BOY }), a = await D.tab(HOME), o = await D.tab(OLD); ok((await P(a)).stars === 0, 'a tab of the new address is open, still empty');
    await hop(o, '#mvYes', HOME); await cele(o); ok((await saved(o)).stars === 57, 'his stars arrive in another tab');
    // the first tab comes back to the screen: it must not save its empty copy
    await Promise.all([a.waitForNavigation(), a.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))]); await ready(a);
    ok((await P(a)).stars === 57 && (await saved(a)).stars === 57, 'the first tab starts again with them, and writes nothing over them');
    await a.evaluate(() => { window.__here = 1; localStorage.removeItem('rs-p'); document.dispatchEvent(new Event('visibilitychange')); }); await a.waitForTimeout(150);
    ok(await a.evaluate(() => { RS.save(); return window.__here === 1 && JSON.parse(localStorage.getItem('rs-p')).stars; }) === 57, 'a browser that threw the saved copy away while the page was open: the page keeps his stars and saves them again'); await D.close();
  });

  part('an icon on the home screen', async ok => {
    const D = await device({ old: BOY, icon: true }), o = await D.tab(OLD); ok((await o.innerText('#mvYes')).trim() === 'Copy my link' && /Safari/.test(await o.innerText('#mvBox')), 'from an icon of the old address: copy the link, then Safari'); await shot(o, 'icon');
    await o.waitForTimeout(100); await o.click('#mvYes'); const u = (await o.evaluate(() => __copied))[0]; ok(/^https:\/\/read\.almuhimma\.workers\.dev\/#take=z/.test(u) && /Copied/.test(await o.innerText('#toast')), 'the copied link carries his stars', u);
    const n = await D.tab(HOME); await n.click('#mvYes'); await n.fill('#mvPst', u); await n.click('#mvPstGo'); ok(/57 stars/.test(await cele(n)), 'in an icon of the new address the link is pasted');
    const h = await n.evaluate(() => RS.micHelp()); ok(h.link && /Safari itself/.test(h.en) && /Safari نفسه/.test(h.ar), 'the microphone\'s message says to open Safari itself'); await D.close();
  });

  part('the parents\' card', async ok => {
    const D = await device({ new: BOY, old: { v: 1, stars: 3, days: [day(2)] } }), pg = await D.tab(HOME + '#parents'); ok((await pg.innerText('#mvGo')) === 'إحضار نجومه من الرابط القديم' && /read\.almuhimma\.workers\.dev/.test(await pg.innerText('#v-parents')), 'it names the address and offers to fetch from the old one');
    await pg.waitForTimeout(100); await pg.click('#mvCopy'); const u = (await pg.evaluate(() => __copied))[0], E = await device({}), q = await E.tab(u); ok(/57 stars/.test(await cele(q)) && flat(minus(await P(q), 'go.jm', 'bg')) === flat(minus(BOY, 'go.jm', 'bg')), 'the copied link opened on another device brings everything'); await E.close();
    await pg.click('#mvPaste'); await pg.waitForSelector('#mvPst'); await pg.keyboard.press('Escape'); await hop(pg, '#mvGo', HOME); await pg.waitForFunction(() => /here already/.test(document.querySelector('#toast').textContent)); ok((await P(pg)).stars === 57, 'fetching from the old address when he has more here changes nothing'); await D.close();
    const F = await device({ old: BOY, noclip: true, plain: true }), o = await F.tab(OLD + '#parents'); ok((await o.innerText('#mvGo')) === 'الانتقال إلى الرابط الجديد', 'on the old address it leads to the new one'); await o.waitForTimeout(100); await o.click('#mvCopy'); await o.waitForSelector('#mvOut');
    const v = await o.inputValue('#mvOut'); ok(/#take=p/.test(v), 'no copying allowed: the link is shown to copy by hand; an old browser sends it unpacked'); await o.keyboard.press('Escape'); await hop(o, '#mvGo', HOME); ok(/57 stars/.test(await cele(o)), 'and it arrives'); await F.close();
  });

  part('the longest link', async ok => {
    const D = await device({ old: BOY }), pg = await D.tab(OLD), r = await pg.evaluate(async () => {
      const W = 'the of and to in is it you that he was for on are with as his they be at one have this from or had by hot but some what there we can out other were all your when up use word how said an each she which do their time if will way about many then them would write like so these her long make thing see him two has look more day could go come did my sound no most number who over know water than call first people may down side been now find'.split(' ');
      let k = 7; const rnd = n => (k = (k * 48271) % 2147483647) % n, text = n => { let s = ''; while (s.length < n) s += W[rnd(W.length)] + (rnd(9) ? ' ' : '. '); return s.slice(0, n); }, days = Array.from({ length: 365 }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10)), run = () => ({ d: days[rnd(365)], s: rnd(200), w: rnd(150), c: rnd(150), a: 90 + rnd(10), e: rnd(9) });
      const p = RS.fresh(); p.stars = 9999; p.days = days; RS.secrets.forEach(s => { p.sec[s.id] = 1; p.seen[s.id] = {}; (s.words || []).forEach(w => { p.seen[s.id][RS.u.plain(w)] = 1; }); }); RS.tips.forEach(t => { p.tips[t.id] = 1; });
      p.gen = Array.from({ length: 20 }, (_, i) => ({ id: 'g' + (i + 1e8).toString(36), t: text(30), lv: 1 + i % 4, c: '#6b4fd8', blurb: text(50), lines: Array.from({ length: 14 }, (_, j) => [j % 2 ? 'ryan' : 'sara', text(70)]), words: Array.from({ length: 8 }, () => ({ w: W[rnd(W.length)], d: text(50), x: text(50), p: '🐟' })), qs: Array.from({ length: 3 }, () => ({ q: text(50), a: text(30), o: [text(30), text(30)] })), build: [], gen: 1 }));
      RS.stories.concat(p.gen).forEach(s => { p.st[s.id] = { runs: Array.from({ length: 30 }, run), listen: 1, echo: 1, turns: 1, solo: 1, q: 3, pb: 9 }; }); RS.stories.forEach(s => { (s.build || []).forEach((_, i) => { p.bld[s.id + '-' + i] = 1; }); s.words.forEach(w => { p.words[w.w.toLowerCase()] = { box: 3, seen: 9 }; }); });
      p.texts = Array.from({ length: 6 }, () => ({ t: text(28), x: text(3000) })); p.my = { text: p.texts[0].x, runs: [], by: {} }; for (let i = 0; i < 12; i++) p.my.by['k' + i] = { runs: Array.from({ length: 10 }, run) };
      W.slice(0, 90).forEach(w => { p.dict[w] = { w, d: text(60), x: text(60), p: '🐟', ar: 'كلمة' }; }); p.certs = p.gen.map((s, i) => ({ id: s.id + '@' + days[i], sid: s.id, t: s.t, lv: s.lv, col: '#6b4fd8', d: days[i], show: 3, wpm: 90 })); p.go = Object.assign({}, RS.P.go, { hist: days.slice(-120).map(d => ({ d, s: 'ball', sd: 1, k: 5, st: 12 })), n: 365 });
      const keep = Object.assign({}, RS.P); Object.assign(RS.P, p); const u = await RS.move.link(), back = await RS.move.open(RS.move.code(u)), whole = RS.move.same(back.p, p), lost = Object.keys(p).filter(k => !RS.move.same(back.p[k], p[k])); Object.assign(RS.P, keep); return { n: u.length, whole, lost };
    });
    ok(r.whole, 'a year of reading, 20 stories by Claude and 6 long texts come back whole', r.lost); ok(r.n < 80000, 'its link has ' + r.n + ' letters (Safari opens up to 80,000)');
    const s = await pg.evaluate(async () => (await RS.move.link()).length); ok(s < 4000, 'a week of reading: ' + s + ' letters'); await D.close();
  });

  for (const [w, h, dark] of [[360, 740, false], [390, 844, true], [820, 1180, false], [1180, 820, true]]) part('look ' + w + (dark ? ' dark' : ' light'), async ok => {
    const see = {}, view = { width: w, height: h }, D = await device({ old: BOY, view, dark }), o = await D.tab(OLD), look = async (pg, n) => { see[n] = await pg.evaluate(LOOK); await shot(pg, w + '-' + n); };
    await look(o, 'old'); const n = await D.tab(HOME); await look(n, 'new'); await n.evaluate(() => { location.hash = '#parents'; }); await n.waitForSelector('#v-parents.on'); await n.locator('#mvCopy').scrollIntoViewIfNeeded(); await look(n, 'guide'); await n.click('#mvPaste'); await look(n, 'paste'); await n.keyboard.press('Escape');
    await hop(o, '#mvYes', HOME); await cele(o); await look(o, 'came'); await D.close(); const E = await device({ old: BOY, view, dark, icon: true }), i = await E.tab(OLD); await look(i, 'icon'); await E.close();
    const all = k => Object.entries(see).flatMap(([s, v]) => [].concat(v[k] || []).map(x => s + ': ' + x));
    ok(!all('wide').length && !all('tiny').length, 'nothing wider than the screen, no tiny letters', all('wide').concat(all('tiny'))); ok(!all('pale').length, 'no pale letters', all('pale')); ok(!all('small').length, 'no button too small for a finger', all('small'));
  });

  const t0 = Date.now(), queue = parts.slice(); await Promise.all([0, 1, 2].map(async () => { while (queue.length) await queue.shift()(); }));
  Object.values(lines).forEach(l => console.log(l.join('\n')));
  const n = Object.values(lines).reduce((k, l) => k + l.length, 0);
  console.log(errs.length ? 'ERRORS\n' + [...new Set(errs)].join('\n') : 'no page errors'); console.log(n - bad + ' of ' + n + ' checks passed (' + Math.round((Date.now() - t0) / 1000) + ' s)');
  await browser.close(); process.exitCode = bad || errs.length ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
