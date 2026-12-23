/* Typo Hunters: the start, the home street, the daily mission, the city map, the park, the word book, the grown-ups' page. */
(function () {
'use strict';
const APP = window.APP = {}, { $, $$, el } = UI, I = ART.i, esc = TH.esc, A = UI.act, shuffle = SV.shuffle;
APP.VER = '1.2';
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
APP.nice = d => { const [y, m, q] = d.split('-').map(Number), t = new Date(y, m - 1, q); return `${DAYS[t.getDay()]}, ${q} ${MON[m - 1]}`; };
/* where "back" leads */
let stack = []; APP.push = v => { stack.push(v); }; APP.back = () => { const v = stack.pop(); (VIEW[v] || APP.home)(); };
const VIEW = APP.view = { home: () => APP.home(), city: () => APP.city(), write: () => WR.menu(), games: () => GM.menu(), me: () => APP.me(), words: () => APP.words(), park: () => APP.park(), badges: () => APP.badges(), school: () => APP.school(), parents: () => APP.parents(), set: () => APP.set() };
A.go = v => { stack = []; VIEW[v](); }; A.back = () => APP.back(); A.open = v => { const [to, from] = v.split('|'); APP.push(from || 'me'); VIEW[to](); };
const coins = () => `<span class="pill">${ART.coin}<b>${SV.d.co}</b></span>`, flame = () => { const s = SV.streak(); return s ? `<span class="pill" title="Days in a row">${ART.flame}<b>${s}</b></span>` : ''; };
APP.head = (t, back) => `<header class="top">${back ? `<button class="rb" data-a="back" aria-label="Back">${I('back')}</button>` : ''}<h1>${t}</h1><div class="top-r">${coins()}</div></header>`;
APP.nav = cur => `<nav class="nav">${[['home', 'Home', 'home'], ['city', 'City', 'city'], ['write', 'Write', 'pen'], ['games', 'Games', 'game'], ['me', 'Me', 'me']].map(([k, t, i]) => `<button data-a="go" data-v="${k}" class="${k === cur ? 'on' : ''}">${I(i)}<span>${t}</span></button>`).join('')}</nav>`;
const face = () => { const n = EX.NAMES.find(x => x[0] === SV.d.me.name); return n ? n[1] : '🕵️'; };

/* ---------- the start: the first tap also wakes the sound ---------- */
APP.start = async () => {
  const L = UI.show(`<main class="startp"><div class="st-sky">${Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 61.8 + (i % 5) * 13) % 98}%;top:${(i * i * 7.3 + i * 11) % 58}%;animation-delay:${(i % 7) * 0.4}s"></i>`).join('')}</div><h1 class="logo"><span>Typo</span><span>Hunters</span></h1><p class="tagl">Catch the spelling mistakes. Light up the city.</p>
    <div class="st-cast"><div class="st-a">${ART.agent('s', 'point')}</div><div class="st-t">${ART.typo('copycat', 0, 'shock', 'bob')}</div><div class="st-a flip">${ART.agent('r', 'cheer')}</div></div><div class="st-line skyr">${ART.skyline.repeat(3)}</div><div class="st-go"><button class="btn big start" id="start">${I('play')} Start</button>${SV.d.me.name ? '' : '<button class="lnk before" data-a="before">I played before</button>'}</div></main>`, 'startv');
  // no star stands on a letter: a dot over the h would be a spelling mistake
  const sky = () => { const T = $$('.logo span,.tagl').map(e => e.getBoundingClientRect()); $$('.st-sky i').forEach(i => { const r = i.getBoundingClientRect(); i.style.visibility = T.some(t => r.right > t.left - 6 && r.left < t.right + 6 && r.bottom > t.top - 6 && r.top < t.bottom + 6) ? 'hidden' : ''; }); }; sky(); if (document.fonts) document.fonts.ready.then(sky); window.addEventListener('resize', sky);
  UI.leave = null; await L.tap('#start'); window.removeEventListener('resize', sky); SFX.ok(); VO.fetch(['core']); AI.init();
  if (!SV.d.me.name) { await EX.intro(); await EX.name(); }
  APP.home(); newHome();
};

/* ---------- his game moves with him ----------
   Since 23 Dec 2026 the program has an address of its own (HOME). A browser keeps what he has done for one address only, so at the old one
   (GitHub Pages) a card offers to take his game along. It travels behind the # of the link: a browser sends that part to nobody. The new
   page can fetch the game too: it opens the old page with #move, which comes straight back with the game (#TYPO0: there is none).
   A page that was opened from its icon on the Home Screen has a memory of its own, apart from Safari's: there the game goes as a code. */
const HOME = 'https://typo.almuhimma.workers.dev/', WAS = 'https://kprpwd2wgn-ops.github.io/Rakan/typo-hunters.html', OLD = WAS.startsWith(location.origin + '/'), NEW = HOME.startsWith(location.origin + '/'), ICON = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const duo = () => `<div class="duo">${ART.agent('s', 'point')}${ART.agent('r', 'cheer')}</div>`, gone = () => { SV.d.ui.gone = SV.date(); SV.save(true); };
const newHome = must => {
  const u = SV.d.ui.gone; if (!OLD || (!must && !u && SV.d.ui.later === SV.day())) return;
  if (u) UI.pop(`${duo()}<h2>Your game has moved</h2><p>You moved it to the new address on ${APP.nice(u)}.</p><div class="row wrap"><button class="btn ghost" data-a="close">Play here</button><button class="btn" data-a="gonew">Open it ${I('next')}</button></div>`);
  else if (ICON) UI.pop(`<h2>We have a new home!</h2><p>Your signs, coins and words come with you:</p><ol class="todo"><li>Press Copy my code.</li><li>Open Safari and go to <b>${HOME.slice(8, -1)}</b></li><li>Press <b>I played before</b> and paste the code.</li></ol><div class="row wrap"><button class="btn ghost" data-a="later">Later</button><button class="btn" data-a="copycode">${I('copy')} Copy my code</button></div>`);
  else UI.pop(`${duo()}<h2>We have a new home!</h2><p>Typo Hunters has moved to a new address. Your signs, coins, words and writings come with you.</p><div class="row wrap"><button class="btn ghost" data-a="later">Later</button><button class="btn" data-a="move">Move my game ${I('next')}</button></div>`);
};
A.newhome = () => newHome(true); A.later = () => { SV.d.ui.later = SV.day(); SV.save(true); UI.close(); }; A.gonew = () => { location.href = HOME; }; A.move = () => { const code = SV.pack(); gone(); location.href = HOME + '#' + code; };
/* the new address asks for the game */
const bring = none => UI.pop(`<h2>Bring your game</h2>${none ? '<p>There is no game at the old address in this browser.</p>' : NEW && !ICON ? `<p>Did you play in this browser before? One tap brings your game here.</p><button class="btn" data-a="fetch">Look for it ${I('next')}</button><p class="mini">Or bring it from another iPad, phone or app:</p>` : ''}<p>In your old game, press Me, Settings, <b>Copy my code</b>. Then paste the code here.</p><textarea class="cpy" rows="3" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" placeholder="TYPO1:..." aria-label="The code"></textarea><div class="row"><button class="btn ghost" data-a="close">Cancel</button><button class="btn ${NEW && !ICON && !none ? 'ghost' : ''}" data-a="usecode">Use it</button></div>`);
A.before = A.paste = () => { bring(); }; A.fetch = () => { location.href = WAS + '#move'; };
A.usecode = () => { const t = $('.cpy').value.trim(); if (/^TYPO1:/.test(t)) arrive(t); else UI.toast('This is not the right code.'); };
/* a game has come. It is taken at once when there is none here; of two games he keeps the one he likes */
const nums = g => `<span class="nums"><i><b>${g.signs}</b> signs</i><i><b>${g.coins}</b> coins</i><i><b>${g.words}</b> words</i></span>`;
const which = (a, b) => new Promise(r => { const p = UI.pop(`<h2>Two games!</h2><p>Which one do you want to keep?</p>${[[a, 'The game here'], [b, 'The other game']].map(([g, t], i) => `<button class="two" data-i="${i}"><small>${t}</small><b>${g.name ? 'Agent ' + esc(g.name) : 'New agent'}</b>${nums(g)}</button>`).join('')}<p class="mini">Only one game can live on this device.</p>`, 'stay'); p.addEventListener('click', e => { const t = e.target.closest('[data-i]'); if (t) { UI.close(); r(t.dataset.i === '1'); } }); });
const arrive = async code => {
  if (code === 'TYPO0') { bring(true); return; } const d = SV.read(code); if (!d) { UI.pop(`<h2>Sorry!</h2><p>This code does not work. Please copy it once more.</p><button class="btn" data-a="close">OK</button>`); return; }
  const a = SV.tell(SV.d), b = SV.tell(d); if (a.any && !await which(a, b)) return;
  SV.take(d); apply(); if ($('.startp')) { if (d.me.name && $('.before')) $('.before').remove(); UI.close(); } else APP.home();
  if (b.any) { UI.pop(`${duo()}<h2>Welcome back${b.name ? `, Agent ${esc(b.name)}` : ''}!</h2><p>Your game is here.</p>${nums(b)}<button class="btn" data-a="close">Great</button>`); UI.burst(40); }
};

/* ---------- home ---------- */
const STEP = x => { switch (x.k) {
  case 'test': return ['Agent test', 'eye', 'Show us what you can write']; case 'warm': return ['Warm-up', 'flame', 'Words that come back today'];
  case 'secret': { const s = SV.S[x.s]; return [s ? s.name : 'A new secret', 'book', s ? (x.back ? `${s.typo} is back!` : `Hunt ${s.typo}`) : 'The first street']; } case 'boss': return [SV.book.news[x.z].boss, 'medal', 'The boss of ' + SV.Z[x.z].name]; case 'master': return ['Master round', 'star', 'Your hardest words'];
  case 'write': { const w = WR.LIST.find(y => y[0] === x.a); return [w[1], w[3], w[2]]; } case 'game': { const g = GM.of(x.g); return [g[1], 'game', 'Play time']; } } };
const icon = n => n === 'flame' ? ART.flame : I(n);
APP.home = () => {
  APP.day0 = SV.date(); stack = []; const st = SV.mission(), s = SV.next(), boss = SV.bossDue(), done = st.every(x => x.ok), any = st.some(x => x.ok), cur = st.find(x => !x.ok), n = SV.fixedSigns(), sh = s || SV.LIST[SV.day() % 48], z = boss ? SV.Z[boss] : sh.z, R = SV.RANKS, rk = SV.rank(), D = SV.today();
  const all = z.secrets, i0 = Math.max(0, Math.min(all.length - 3, all.indexOf(sh) - 1)), row = boss || !s ? all.slice(0, 3) : all.slice(i0, i0 + 3);
  UI.show(`<header class="top hm"><button class="me-chip" data-a="go" data-v="me"><span class="av">${face()}</span><span><b>Agent ${esc(SV.d.me.name)}</b><small>${R[rk][1]}</small></span></button><div class="top-r">${flame()}${coins()}</div></header>
  <main class="home"><section class="street" style="--s1:${ART.sky(z.id)[0]};--s2:${ART.sky(z.id)[1]}">${ART.back(z.id)}<p class="st-name">${esc(z.name)}</p><div class="st-row">${row.map(x => `<button class="st-s" data-a="shop" data-v="${x.id}">${ART.shop({ zone: z.id, n: x.i, text: SV.caught(x.id) ? x.right : x.wrong, item: ART.GOODS[x.id], fixed: SV.caught(x.id) })}${x === s && !boss ? `<span class="peek2">${EX.typoOf(x, 'sly', 'bob')}</span>` : ''}</button>`).join('')}</div>${boss ? `<div class="st-boss">${ART.boss(boss, 'sly', 'bob')}</div>` : ''}<div class="side"></div></section>
  <section class="mis"><div class="mis-h"><h2>${done ? 'Mission complete!' : "Today's mission"}</h2><span class="cnt2">${st.filter(x => x.ok).length} / ${st.length}</span></div><ol class="steps">${st.map(x => { const [t, i, d] = STEP(x); return `<li class="${x.ok ? 'ok' : x === cur ? 'cur' : ''}"><span class="si">${x.ok ? I('check') : icon(i)}</span><span><b>${esc(t)}</b><small>${esc(d)}</small></span></li>`; }).join('')}</ol>
  ${done ? `<p class="qs">${D.n} words today, ${D.n ? Math.round(D.r / D.n * 100) : 0}% right. Come back tomorrow for a new mission!</p>` : `<button class="btn big go" data-a="mission">${any ? 'Continue' : 'Start'} ${I('next')}</button>`}</section>
  <button class="winbtn" data-a="winhome">${I('key')}<span><b>Writing window</b><small>Open the keyboard and write anything. I check it.</small></span>${I('next', 'go-i')}</button>
  <button class="lights" data-a="go" data-v="city"><span>City lights</span><span class="lb"><i style="width:${n / 48 * 100}%"></i></span><b>${n} / 48</b></button></main>${APP.nav('home')}`, 'hubs homev');
  VO.fetch(['core', ...(s ? [s.id, 'w-' + s.z.id] : [])]);
};
A.winhome = () => { APP.push('home'); WR.window(); };
A.mission = () => { APP.run(); };

/* ---------- the mission: its steps one after another, then the day is over ---------- */
APP.run = async () => {
  UI.leave = null;
  for (; ;) {
    const x = SV.step(); if (!x) return APP.over(); const from = [SV.fixedSigns()]; let r = {};
    if (x.k === 'test') { await EX.test(); SV.stepDone('test'); SV.fill(); }
    else {
      if (x.k === 'secret' && !x.s) SV.fill();
      if (x.k === 'warm') r = await EX.warm(); else if (x.k === 'secret') r = await EX.secret({ s: x.s }); else if (x.k === 'boss') r = await EX.boss({ z: x.z }); else if (x.k === 'write') r = await WR[x.a]({}); else if (x.k === 'game') r = await GM.play(x.g); else r = await EX.master();
      SV.stepDone(x.k);
    }
    if (!SV.step()) return APP.over(from[0]); await between(x, r, from[0]);
  }
};
const note = signs => {   // a new rank or badges
  const out = SV.newBadges().map(b => `<div class="nb2">${ART.badge(`<text x="60" y="74" font-size="42" text-anchor="middle">${b[3]}</text>`)}<p><b>${b[1]}</b><small>${b[2]}</small></p></div>`), a = SV.rank(signs === undefined ? undefined : signs), b = SV.rank();
  if (signs !== undefined && b > a) out.unshift(`<div class="nb2 rk"><span class="rk-i">${I('medal')}</span><p><small>New rank</small><b>${SV.RANKS[b][1]}</b></p></div>`); return [out.join(''), b > a];
};
const between = async (x, r, signs) => {
  const st = SV.mission(), nx = SV.step(), k = st.indexOf(nx), [t, i, d] = STEP(nx), [nw, up] = note(signs), z = (SV.next() || SV.LIST[47]).z.id;
  const L = UI.show(`<main class="stage" style="--s1:${ART.sky(z)[0]};--s2:${ART.sky(z)[1]}"><div class="scene">${ART.back(z)}</div><div class="st-in" id="st"><div class="betw"><div class="dots">${st.map(q => `<i class="${q.ok ? 'y' : q === nx ? 'c' : ''}">${q.ok ? I('check') : ''}</i>`).join('')}</div>${r && r.n ? `<p class="qs">${r.ok !== undefined ? `<b>${r.ok} of ${r.n}</b> right at the first try` : ''}</p>` : ''}${nw}<div class="nx"><small>Next: step ${k + 1} of ${st.length}</small><h1>${esc(t)}</h1><p>${esc(d)}</p><span class="nx-i">${icon(i)}</span></div><button class="btn big next" data-next>Go ${I('next')}</button><button class="lnk" data-home>Take a break</button></div></div></main>`, 'ex');
  if (nw) { UI.burst(30); SFX.cheer(); if (up) L.ui('rank'); } const b = await L.tap('[data-next],[data-home]'); if (b.dataset.home !== undefined) { APP.home(); return new Promise(() => { }); }
};
APP.over = async signs => {
  const D = SV.today(), [nw, up] = note(signs), s = SV.next(), b = SV.bossDue(), min = Math.max(1, Math.round(D.m)), z = (s || SV.LIST[47]).z.id;
  const L = UI.show(`<main class="stage" style="--s1:${ART.sky(z)[0]};--s2:${ART.sky(z)[1]}"><div class="scene">${ART.back(z)}</div><div class="st-in" id="st"><div class="betw"><div class="duo">${ART.agent('s', 'cheer')}${ART.agent('r', 'cheer')}</div><h1>Mission complete!</h1><div class="sums"><p><b>${D.n}</b><small>words</small></p><p><b>${D.n ? Math.round(D.r / D.n * 100) : 0}%</b><small>right</small></p><p><b>${min}</b><small>min</small></p><p><b>+${D.co || 0}</b><small>coins</small></p></div>${nw}<p class="qs">${b ? `Tomorrow: ${esc(SV.book.news[b].boss)} is waiting for you!` : s ? `Tomorrow: ${esc(s.typo)} in ${esc(s.z.name)}.` : 'The whole city is full of light!'}</p><button class="btn big next" data-next>Done ${I('check')}</button></div></div></main>`, 'ex');
  UI.burst(60); SFX.cheer(); L.ui(up ? 'rank' : SV.missionDays() % 2 ? 'end' : 'end-r'); await L.tap('[data-next]'); APP.home();
};
/* after a free exercise: what he won, then back to the list it came from */
APP.result = async (r, back, k) => {
  const [nw] = note(); if (r && r.ok !== undefined && r.n) { const p = r.ok / r.n, L = UI.show(`<main class="stage"><div class="st-in" id="st"><div class="gend"><div class="ge-a">${ART.agent(p > 0.6 ? 's' : 'r', p > 0.6 ? 'cheer' : 'point')}</div><h1>${p === 1 ? 'Perfect!' : p > 0.6 ? 'Well done!' : 'Good work!'}</h1>${UI.stars(p === 1 ? 3 : p > 0.6 ? 2 : 1)}<p class="big">${r.ok} <small>of ${r.n} at the first try</small></p>${nw}<div class="row">${k && k !== 'x' ? '<button class="btn ghost" data-more>One more</button>' : ''}<button class="btn next" data-next>Done ${I('check')}</button></div></div></div></main>`, 'ex'); SFX.cheer(); if (p > 0.6) UI.burst(30); const b = await L.tap('[data-next],[data-more]'); if (b.dataset.more !== undefined) { const q = await WR[k]({ free: true }); return APP.result(q, back, k); } }
  stack.pop(); back(); if (nw && !(r && r.n)) APP.badgePop(nw);
};
APP.after = back => { const [nw] = note(); stack.pop(); back(); if (nw) APP.badgePop(nw); };
APP.badgePop = h => { UI.pop(`<h2>New!</h2>${h}<button class="btn" data-a="close">Great</button>`); UI.burst(30); SFX.cheer(); };

/* ---------- the city ---------- */
const locked = s => !SV.d.ui.all && !SV.caught(s.id) && SV.next() !== s;
APP.city = () => {
  here = 'city'; const nx = SV.next(); UI.show(`${APP.head('Word City')}<main class="hub city">${SV.book.zones.map(z => {
    const on = z.secrets.filter(s => SV.caught(s.id)).length, b = SV.d.b[z.id], open = SV.d.ui.all || on > 0 || (nx && nx.z === z); return `<section class="zone ${open ? '' : 'zshut'}" style="--s1:${ART.sky(z.id)[0]};--s2:${ART.sky(z.id)[1]}">${ART.back(z.id)}<div class="z-h"><h2>${esc(z.name)}</h2><small>${esc(z.tag)}</small><span class="pill">${on} / ${z.secrets.length}</span></div><div class="z-r">${z.secrets.map(s => `<button class="zs ${SV.caught(s.id) ? 'ok' : s === nx ? 'now' : 'dark'}" data-a="shop" data-v="${s.id}" aria-label="${esc(s.name)}">${ART.shop({ zone: z.id, n: s.i, text: SV.caught(s.id) ? s.right : locked(s) ? '?' : s.wrong, item: ART.GOODS[s.id], fixed: SV.caught(s.id) })}${s === nx ? `<span class="peek2">${EX.typoOf(s, 'sly', 'bob')}</span>` : ''}${SV.caught(s.id) ? UI.stars(SV.stars(s.id)) : ''}</button>`).join('')}<button class="zs bs ${b ? 'ok' : SV.zoneDone(z.id) ? 'now' : 'dark'}" data-a="bossp" data-v="${z.id}" aria-label="${esc(SV.book.news[z.id].boss)}">${b ? EX.zoneBadge(z.id, true) : ART.boss(z.id, 'sly')}${b ? UI.stars(b.st) : ''}</button></div></section>`; }).join('')}</main>${APP.nav('city')}`, 'hubs');
  const now = $('.zs.now'); if (now) now.closest('.zone').scrollIntoView({ block: 'center' });
};
A.shop = id => {
  const s = SV.S[id], c = SV.caught(id), lk = locked(s); if (lk) { SFX.no(); UI.toast(`${I('lock')} First catch ${esc(SV.next().typo)}.`); return; } if (!c) UI.typoSay('t-go-' + (1 + s.n % 4), s.n);
  UI.pop(`<div class="shp">${ART.shop({ zone: s.z.id, n: s.i, text: c ? s.right : s.wrong, item: ART.GOODS[s.id], fixed: c })}<span class="shp-t">${EX.typoOf(s, c ? 'happy' : 'sly', 'bob')}</span></div><h2>${esc(s.name)}</h2><p class="qs">${c ? `${esc(s.typo)} is in your park.` : `${esc(s.typo)} spoils this sign.`}</p>${c ? UI.stars(SV.stars(id)) : ''}<div class="lw">${s.words.map(w => { const b = SV.box(w.w); return `<button class="wchip b${b < 0 ? 'n' : b >= 5 ? 5 : b >= 3 ? 3 : 1}" data-a="word" data-v="${esc(w.w)}">${UI.mark(w)}</button>`; }).join('')}</div><div class="row wrap"><button class="btn next" data-a="hunt" data-v="${id}">${c ? 'Hunt again' : 'Learn and hunt'} ${I('next')}</button>${c ? `<button class="btn ghost" data-a="hunt" data-v="${id}|know">Quick hunt</button>` : `<button class="btn ghost" data-a="hunt" data-v="${id}|know">I know this one</button>`}</div>`, 'shop-p');
};
A.hunt = async v => { const [id, k] = v.split('|'); UI.close(); APP.push('city'); const x = SV.step(), mine = x && x.k === 'secret' && x.s === id && !x.back; const r = await EX.secret({ s: id, know: !!k, free: true }); if (mine && r.won) SV.stepDone('secret'); else if (r.won) { const y = SV.mission().find(q => q.k === 'secret' && q.s === id && !q.ok); if (y) { const n = SV.next(); if (n) y.s = n.id; else y.k = 'master'; SV.save(); } } APP.after(() => APP.city()); };
A.bossp = z => { const n = SV.book.news[z], b = SV.d.b[z], ready = SV.zoneDone(z) || SV.d.ui.all; UI.pop(`<div class="shp">${b ? EX.zoneBadge(z, true) : ART.boss(z, 'sly', 'bob')}</div><h2>${esc(n.boss)}</h2><p class="qs">${ready ? `Fix ${esc(n.boss)}'s newspaper to win the badge of ${esc(SV.Z[z].name)}.` : `Fix all the signs of ${esc(SV.Z[z].name)} first.`}</p>${b ? UI.stars(b.st) : ''}<div class="row">${ready ? `<button class="btn next" data-a="fight" data-v="${z}">${b ? 'Fight again' : 'Fight'} ${I('next')}</button>` : '<button class="btn" data-a="close">OK</button>'}</div>`); };
A.fight = async z => { UI.close(); APP.push('city'); const x = SV.step(), mine = x && x.k === 'boss' && x.z === z; await EX.boss({ z, free: true }); if (mine) SV.stepDone('boss'); APP.after(() => APP.city()); };

/* ---------- a word ---------- */
A.word = v => {
  const w = SV.W[v]; if (!w) return; const r = SV.d.w[v], who = (w.sec && w.sec.vw) || 's'; const p = UI.pop(`<div class="wordp">${UI.pic(w, 'xl')}<p class="aw ok xl">${UI.teams(w)}</p>${w.c.length > 1 ? `<div class="claps">${w.c.map(c => `<span>${esc(c)}</span>`).join('')}</div>` : ''}<div class="row tight">${VO.has(w.w) ? `<button class="rb" data-h="1" aria-label="Hear the word">${I('sound')}</button><button class="rb" data-h="2" aria-label="Hear it slowly">${I('slow')}</button>` : ''}<button class="rb" data-h="3" aria-label="Hear the letters">ABC</button></div>${w.clue ? `<p class="qs">${esc(w.clue)}</p>` : ''}${w.s ? `<button class="sentb" data-h="4">${I('sound')} ${esc(w.s)}</button>` : ''}${w.tip ? `<p class="why tip">${I('bulb')} ${esc(w.tip)}</p>` : ''}<p class="mini">${r && r[2] ? `Written ${r[2]} ${r[2] === 1 ? 'time' : 'times'}${r[3] ? `, ${r[3]} ${r[3] === 1 ? 'mistake' : 'mistakes'}` : ''}` : 'Not written yet'}</p><div class="row">${w.own ? `<button class="btn ghost sm" data-a="dropown" data-v="${esc(v)}">${I('trash')} Take out</button>` : ''}<button class="btn" data-a="one" data-v="${esc(v)}">${I('pen')} Write it</button></div></div>`); UI.sayWord(w, p);
  p.addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (!b) return; const h = b.dataset.h, T = $$('.tm', p); if (h === '1') UI.sayWord(w, p, { force: true }); else if (h === '2') UI.sayWord(w, p, { slow: true, force: true }); else if (h === '4') VO.say(w.sec ? w.sec.vs : who, w.s); else { const at = []; TH.cut(w.g || TH.sounds(w.w)).forEach((t, i) => [...t.l].forEach(() => at.push(i))); VO.spell(who, w.w, i => T.forEach((x, k) => x.classList.toggle('on', i >= 0 && at[i] === k))); } });
};
let here = 'home'; const show0 = UI.show; UI.show = (h, c) => { UI.close(); return show0(h, c); };
A.one = async v => { const w = SV.W[v]; UI.close(); APP.push(here); const r = await WR.words({ words: [w], free: true }); const [nw] = note(); APP.back(); if (nw) APP.badgePop(nw); else if (r.ok) UI.toast(`${I('check')} ${esc(w.w)}`); };
A.dropown = v => { SV.dropOwn(v); UI.close(); APP.school(); };
let tab = 'need';
APP.words = () => {
  here = 'words'; const g = { need: [], grow: [], strong: [] }; for (const k in SV.d.w) { const r = SV.d.w[k], w = SV.W[k]; if (!w || !r[2]) continue; (r[0] >= 5 ? g.strong : r[0] >= 3 || !r[3] ? g.grow : g.need).push(w); } for (const k in g) g[k].sort((a, b) => a.w.toLowerCase() < b.w.toLowerCase() ? -1 : 1);
  const T = { need: 'Work on', grow: 'Growing', strong: 'Strong' }, l = g[tab]; UI.show(`${APP.head('My words', true)}<main class="hub"><div class="tabs">${Object.keys(T).map(k => `<button class="${k === tab ? 'on' : ''}" data-a="wtab" data-v="${k}">${T[k]} <b>${g[k].length}</b></button>`).join('')}</div>${l.length ? `<div class="lw big">${l.map(w => `<button class="wchip b${tab === 'strong' ? 5 : tab === 'grow' ? 3 : 1}" data-a="word" data-v="${esc(w.w)}">${w.p !== '📝' ? `<i>${w.p}</i>` : ''}${UI.mark(w)}</button>`).join('')}</div>${tab === 'need' && l.length > 1 ? `<button class="btn big" data-a="prac">${I('pen')} Practice these words</button>` : ''}` : `<div class="empty">${ART.agent('r', 'think')}<p>${{ need: 'No hard words now. Well done!', grow: 'Words that you write right come here.', strong: 'Words that you know very well come here.' }[tab]}</p></div>`}</main>`, 'hubs');
};
A.wtab = t => { tab = t; APP.words(); };
A.prac = async () => { APP.push('words'); const l = SV.hard(10).map(w => SV.W[w]); const r = await WR.words({ words: l.length ? l : SV.words(8), free: true }); APP.result(r, () => APP.words(), 'x'); };

/* ---------- the park of the caught Typos ---------- */
const SPOT = { slide: [4, 52], pond: [66, 60], tree: [80, 22], lamp: [48, 30] };
APP.park = () => {
  here = 'park'; const got = SV.LIST.filter(s => SV.caught(s.id) && SV.d.s[s.id].by !== 'test'), have = Object.keys(SV.d.pk), t = shuffle(got).slice(0, 12), K = Object.keys(ART.ITEMS);
  UI.show(`${APP.head('Typo Park', true)}<main class="hub parkv"><div class="parks">${ART.parkBack}${K.filter(k => have.includes(k)).map(k => { const i = K.indexOf(k), row = Math.floor(i / 4), x = [3, 28, 53, 77][i % 4] + row * 2 - 2, y = 26 + row * 21; return `<button class="pk-i" style="left:${x}%;top:${y}%;z-index:${y}" data-a="pki" data-v="${k}" aria-label="${ART.ITEMS[k].name}">${ART.item(k)}</button>`; }).join('')}${t.map((s, i) => `<button class="pk-t" style="left:${4 + Math.round((i * 0.7549 + 0.12) % 1 * 76)}%;top:${31 + Math.round((i * 0.5698 + 0.4) % 1 * 52)}%;z-index:${33 + Math.round((i * 0.5698 + 0.4) % 1 * 52)};animation-delay:${(-i * 0.7).toFixed(1)}s" data-a="pkt" data-v="${s.id}|${i}" data-q aria-label="${esc(s.typo)}">${EX.typoOf(s, 'happy', 'bob')}</button>`).join('')}${got.length ? '' : '<p class="pk-0">Catch your first Typo. It will live here!</p>'}</div>
  <h2 class="hh">Things for the park</h2><div class="pshop">${K.map(k => { const it = ART.ITEMS[k], own = have.includes(k); return `<button class="pit ${own ? 'own' : SV.d.co < it.cost ? 'poor' : ''}" data-a="buy" data-v="${k}">${ART.item(k)}<b>${it.name}</b><small>${own ? I('check') : `${ART.coin} ${it.cost}`}</small></button>`; }).join('')}</div></main>`, 'hubs');
};
A.pkt = (v, t) => { const [id, i] = v.split('|'), s = SV.S[id]; t.classList.remove('jmp'); void t.offsetWidth; t.classList.add('jmp'); SFX.pop(); UI.typoSay('t-park-' + (1 + s.n % 4), s.n); UI.toast(`<b>${esc(s.typo)}</b>`, 1500); };
A.pki = (k, t) => { t.classList.remove('jmp'); void t.offsetWidth; t.classList.add('jmp'); SFX.pop(); };
A.buy = k => { const it = ART.ITEMS[k]; if (SV.d.pk[k]) { UI.toast('It is in your park.'); return; } if (SV.d.co < it.cost) { SFX.no(); UI.toast(`You need ${it.cost - SV.d.co} more coins.`); return; } SV.coins(-it.cost); SV.d.pk[k] = SV.day(); SV.save(true); SFX.coin(); const [nw] = note(); APP.park(); UI.burst(24); if (nw) APP.badgePop(nw); };

/* ---------- me ---------- */
APP.me = () => {
  stack = []; here = 'me'; const n = SV.fixedSigns(), r = SV.rank(), nx = SV.RANKS[r + 1], got = Object.keys(SV.d.bg).length;
  UI.show(`${APP.head('Me')}<main class="hub"><section class="idcard"><span class="av xl">${face()}</span><div><small>Agent</small><h2>${esc(SV.d.me.name)}</h2><p>${SV.RANKS[r][1]}</p>${nx ? `<div class="lb"><i style="width:${(n - SV.RANKS[r][0]) / (nx[0] - SV.RANKS[r][0]) * 100}%"></i></div><small>${nx[0] - n} more ${nx[0] - n === 1 ? 'sign' : 'signs'} to ${nx[1]}</small>` : ''}</div></section>
  <div class="sums"><p><b>${SV.missionDays()}</b><small>missions</small></p><p><b>${SV.count()}</b><small>Typos</small></p><p><b>${SV.learned()}</b><small>words</small></p><p><b>${SV.d.nb.length}</b><small>writings</small></p></div>
  <div class="cards">${[['park', 'Typo Park', 'Your Typos live here', 'park', '#2bb673'], ['words', 'My words', 'All the words you wrote', 'book', '#2f6bff'], ['school', 'School words', 'Practice your school list', 'list', '#ff9d3b'], ['badges', 'Badges', `${got} of ${SV.BADGES.length}`, 'medal', '#e0568f'], ['parents', 'Grown-ups', 'Reports and help', 'family', '#6a7cff'], ['set', 'Settings', 'Voice, keyboard, time', 'gear', '#5b639c']].map(([k, t, d, i, c]) => `<button class="mcard" style="--c:${c}" data-a="open" data-v="${k}"><span class="mi">${I(i)}</span><b>${t}</b><small>${d}</small></button>`).join('')}</div></main>${APP.nav('me')}`, 'hubs');
};
APP.badges = () => { UI.show(`${APP.head('Badges', true)}<main class="hub"><div class="bgs">${SV.BADGES.map(b => `<div class="bg ${SV.d.bg[b[0]] !== undefined ? '' : 'no'}">${ART.badge(`<text x="60" y="74" font-size="42" text-anchor="middle">${b[3]}</text>`, '#ffcf33', SV.d.bg[b[0]] !== undefined)}<b>${b[1]}</b><small>${b[2]}</small></div>`).join('')}${SV.book.zones.map(z => `<div class="bg ${SV.d.b[z.id] ? '' : 'no'}">${EX.zoneBadge(z.id, !!SV.d.b[z.id])}<b>${esc(z.name)}</b><small>Beat ${esc(SV.book.news[z.id].boss)}</small></div>`).join('')}</div></main>`, 'hubs'); };
/* the words of his school list */
APP.school = () => {
  here = 'school'; const l = SV.d.my.map(w => SV.W[w]).filter(Boolean); UI.show(`${APP.head('School words', true)}<main class="hub"><section class="card"><p>Has your teacher given you words to learn? Write them here, one after another.</p><textarea id="sw" rows="3" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" placeholder="bridge, island, weather"></textarea><button class="btn" data-a="addsw">${I('plus')} Add</button></section>${l.length ? `<div class="lw big">${l.map(w => `<button class="wchip b${SV.box(w.w) >= 5 ? 5 : SV.box(w.w) >= 3 ? 3 : 1}" data-a="word" data-v="${esc(w.w)}">${esc(w.w)}</button>`).join('')}</div><button class="btn big" data-a="pracsw">${I('pen')} Practice</button><p class="mini">You see the word, it is covered, and you write it.</p>` : `<div class="empty">${ART.agent('r', 'point')}<p>Your list is empty.</p></div>`}</main>`, 'hubs');
};
A.addsw = () => { const t = ($('#sw').value.match(/[A-Za-z][A-Za-z'’]+/g) || []).map(x => x.replace(/’/g, "'")); let n = 0, odd = []; for (const x of t.slice(0, 40)) { const w = /^[A-Z]/.test(x) && !SV.W[x] ? x : x.toLowerCase(); if (!TH.known(w.toLowerCase()) && !SV.W[w]) odd.push(w); if (!SV.d.my.includes(w)) { SV.d.my.push(w); if (!SV.W[w]) SV.addOwn(w); else SV.touch(w); n++; } } SV.save(true); APP.school(); if (odd.length) UI.pop(`<h2>Please check</h2><p>I do not know ${odd.length === 1 ? 'this word' : 'these words'}: <b>${odd.slice(0, 6).map(esc).join(', ')}</b></p>${odd.slice(0, 3).map(w => { const f = TH.suggest(w, 1)[0]; return f ? `<p>${esc(w)} ${I('next')} <button class="btn sm" data-a="swfix" data-v="${esc(w)}|${esc(f)}">${esc(f)}</button></p>` : ''; }).join('')}<button class="btn ghost" data-a="close">They are right</button>`); else if (n) UI.toast(`${I('check')} ${n} ${n === 1 ? 'word' : 'words'} added`); };
A.swfix = v => { const [a, b] = v.split('|'); SV.dropOwn(a); if (!SV.d.my.includes(b)) SV.d.my.push(b); if (!SV.W[b]) SV.addOwn(b); else SV.touch(b); SV.save(true); APP.school(); };
A.pracsw = async () => { APP.push('school'); const l = SV.d.my.map(w => SV.W[w]).filter(Boolean).sort((a, b) => SV.box(a.w) - SV.box(b.w)).slice(0, 12); const r = await WR.words({ words: l, free: true }); APP.result(r, () => APP.school(), 'x'); };

/* ---------- grown-ups ---------- */
const HELP = { copycat: 'He writes the sound, but with other letters (bote for boat). Ask: which letters make this sound in this word?', nibbler: 'He leaves letters out. Ask him to clap the word and write every part.', twinzy: 'He mixes up single and double letters. After a short vowel the letter is often double: rabbit, dinner.', swapper: 'He knows the letters, but their order changes. Let him say the letters while he writes.', hush: 'He forgets quiet letters. Say the word in a funny way: k-nee, com-b.', snatch: 'He forgets the quiet e at the end. The e makes the vowel say its name: cap, cape.', wobbler: 'He mixes up vowels. Say the word slowly and look at the shape of the mouth.', flipper: 'He mixes up sounds that are near each other, such as p and b, or f and v. Feel the throat: b and v shake it.', tailer: 'The ends of words are hard: -ed, -ing, -s, -tion. Find the base word first.', sticky: 'He adds letters that are not there. Let him read his word aloud and touch each letter.', shrinky: "Capital letters and little marks: names, the start of a sentence, don't." };
APP.parents = () => {
  here = 'parents';
  const days = SV.days(), wk = days.filter(d => SV.day(d.d) > SV.day() - 7), sum = (l, k) => l.reduce((a, d) => a + (d[k] || 0), 0), n = sum(wk, 'n'), r = sum(wk, 'r'), weak = SV.weak(), mx = weak.length ? weak[0][1] : 1, hard = SV.hard(12), er = [...SV.d.er].reverse().slice(0, 12);
  UI.show(`${APP.head('Grown-ups', true)}<main class="hub par"><section class="card"><h2>The last 7 days</h2><div class="sums"><p><b>${wk.filter(d => d.end).length}</b><small>missions</small></p><p><b>${Math.round(sum(wk, 'm'))}</b><small>minutes</small></p><p><b>${n}</b><small>words</small></p><p><b>${n ? Math.round(r / n * 100) : 0}%</b><small>right first</small></p></div><p class="mini">He has fixed ${SV.fixedSigns()} of 48 signs. One sign is one spelling rule with 10 words or more. A mission takes about 15 to 20 minutes and ends by itself.</p></section>
  <section class="card"><h2>His mistakes (3 weeks)</h2>${weak.length ? weak.slice(0, 5).map(([k, c]) => `<div class="mkr"><span>${ART.typo(k, 0, 'sly')}</span><div><b>${UI.sp(k)}</b> <small>${UI.SPT[k] || ''}</small><div class="lb"><i style="width:${c / mx * 100}%;background:${ART.color[k]}"></i></div><p class="mini">${HELP[k] || ''}</p></div><b>${c}</b></div>`).join('') : '<p class="qs">No mistakes yet. They are shown here after the first missions.</p>'}</section>
  ${er.length ? `<section class="card"><h2>What he wrote</h2><div class="ers">${er.map(e => `<p><s>${esc(e[2])}</s> ${I('next')} <b>${esc(e[1])}</b></p>`).join('')}</div></section>` : ''}${hard.length ? `<section class="card"><h2>Words to work on</h2><div class="lw">${hard.map(w => `<button class="wchip b1" data-a="word" data-v="${esc(w)}">${esc(w)}</button>`).join('')}</div><p class="mini">These words come back in his missions by themselves.</p></section>` : ''}
  <section class="card"><h2>His days</h2><div class="dys">${days.slice(-14).reverse().map(d => `<p><span>${APP.nice(d.d)}</span><span>${d.end ? I('check') : ''} ${Math.round(d.m)} min</span><span>${d.n} words</span><span>${d.n ? Math.round(d.r / d.n * 100) + '%' : ''}</span></p>`).join('') || '<p>No days yet.</p>'}</div><button class="btn ghost" data-a="copyrep">${I('copy')} Copy the report</button></section>
  <section class="card"><h2>Good to know</h2><ul><li>The app never finishes or corrects a word for him while he writes.</li><li>If he uses the keyboard of the iPad (My keyboard), please switch off Predictive and Auto-Correction: Settings, General, Keyboard.</li><li>With a pencil or a finger, leave a little space between the letters. If a letter is read wrongly, tap it and pick the right one.</li><li>Put his school spelling list in Me, School words.</li><li>When he makes a mistake, let him look for it first. That helps his memory more than the answer.</li></ul></section></main>`, 'hubs');
};
APP.report = () => { const days = SV.days(), wk = days.filter(d => SV.day(d.d) > SV.day() - 7), sum = k => wk.reduce((a, d) => a + (d[k] || 0), 0), n = sum('n'); return [`Typo Hunters report, ${APP.nice(SV.date())}`, `Last 7 days: ${wk.filter(d => d.end).length} missions, ${Math.round(sum('m'))} minutes, ${n} words written, ${n ? Math.round(sum('r') / n * 100) : 0}% right at the first try.`, `Signs fixed: ${SV.fixedSigns()} of 48. Words known well: ${SV.learned()}. Saved writings: ${SV.d.nb.length}.`, `Mistakes: ${SV.weak().slice(0, 4).map(([k, c]) => `${UI.sp(k)} (${UI.SPT[k]}) ${c}`).join('; ') || 'none'}.`, `Words to work on: ${SV.hard(12).join(', ') || 'none'}.`].join('\n'); };
const copy = async t => { try { await navigator.clipboard.writeText(t); UI.toast(`${I('check')} Copied`); } catch (e) { UI.pop(`<h2>Copy this text</h2><textarea class="cpy" rows="7" readonly>${esc(t)}</textarea><button class="btn" data-a="close">Close</button>`); const a = $('.cpy'); a.focus(); a.select(); } };
A.copyrep = () => copy(APP.report());

/* ---------- settings ---------- */
const sw = (k, t, d) => `<button class="setr" data-a="tog" data-v="${k}" role="switch" aria-checked="${!!SV.d.set[k]}"><span><b>${t}</b><small>${d}</small></span><i class="sw ${SV.d.set[k] ? 'on' : ''}"></i></button>`, seg = (k, t, l, d) => `<div class="setr"><span><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span><span class="seg">${l.map(([v, n]) => `<button class="${SV.d.set[k] === v ? 'on' : ''}" data-a="seg" data-v="${k}|${v}">${n}</button>`).join('')}</span></div>`;
APP.set = () => { UI.show(`${APP.head('Settings', true)}<main class="hub par"><section class="card">${seg('voice', 'Voices', [[1, 'All'], [2, 'Words'], [0, 'Off']], 'Words: Sara and Ryan say only what he writes.')}${sw('sfx', 'Sounds', 'Small noises, no music')}${seg('len', 'Mission', [[0, 'Short'], [1, 'Normal'], [2, 'Long']])}${seg('abc', 'Keyboard', [[0, 'QWERTY'], [1, 'ABC']])}${seg('pad', 'I write with', [['keys', 'Keys'], ['pen', 'Pencil'], ['dev', 'My keyboard']])}<button class="setr" data-a="all" role="switch" aria-checked="${!!SV.d.ui.all}"><span><b>Open all signs</b><small>He can choose any sign in the city</small></span><i class="sw ${SV.d.ui.all ? 'on' : ''}"></i></button><button class="setr" data-a="rename"><span><b>Agent name</b><small>${esc(SV.d.me.name)}</small></span>${I('next')}</button><button class="setr" data-a="story"><span><b>Watch the story again</b></span>${I('play')}</button></section>
  <section class="card"><h2>Another iPad or phone</h2><p class="mini">Everything is kept only in this browser. To go on somewhere else, copy the code here and paste it there.</p><div class="row wrap">${OLD ? `<button class="btn" data-a="newhome">Our new home ${I('next')}</button>` : ''}<button class="btn ghost" data-a="copycode">${I('copy')} Copy my code</button><button class="btn ghost" data-a="paste">${I('enter')} I have a code</button></div></section><section class="card"><button class="btn red" data-a="wipe">${I('trash')} Start all over</button><p class="mini">Typo Hunters ${APP.VER}</p></section></main>`, 'hubs'); };
/* with the voices off nothing is said by itself, but a sound button and a dictated sentence still speak */
const apply = () => { SFX.on = !!SV.d.set.sfx; };
A.tog = k => { SV.d.set[k] = SV.d.set[k] ? 0 : 1; SV.save(true); apply(); APP.set(); }; A.seg = v => { const [k, x] = v.split('|'); SV.d.set[k] = /^\d$/.test(x) ? +x : x; SV.save(true); APP.set(); }; A.all = () => { SV.d.ui.all = SV.d.ui.all ? 0 : 1; SV.save(true); APP.set(); };
A.rename = async () => { await EX.name(); APP.set(); }; A.story = async () => { await EX.intro(); APP.set(); }; A.copycode = () => copy(SV.pack());
A.wipe = async () => { if (await UI.ask('Start all over?', 'All signs, coins, words and writings are deleted. They cannot come back.', 'Delete all')) if (await UI.ask('Are you sure?', 'This is the last question.', 'Yes, delete')) { SV.wipe(); apply(); APP.start(); } };

/* the page fits above the device's keyboard when that is open */
const fit = () => { const v = window.visualViewport, h = v ? Math.round(v.height * v.scale) : window.innerHeight; document.documentElement.style.setProperty('--vh', h + 'px'); document.body.classList.toggle('short', h < 560); document.body.classList.toggle('side', h >= 560 && h < 790 && window.innerWidth >= 900); if (v && v.offsetTop && v.scale < 1.02) window.scrollTo(0, 0); UI.seek(); };
/* a page left open overnight shows the new day's mission in the morning */
const morning = () => { if ($('#app.homev') && APP.day0 !== SV.date()) APP.home(); };
let asleep = false; SV.onstale = () => { if (!asleep && !document.hidden) location.reload(); };
APP.boot = book => {
  SV.load(book); const code = location.hash.slice(1), came = /^TYPO(0$|1:)/.test(code);
  if (OLD && code === 'move') { const c = SV.tell(SV.d).any ? SV.pack() : 'TYPO0'; if (c !== 'TYPO0') gone(); location.replace(HOME + '#' + c); return; }
  if (came) try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { }
  apply(); fit(); if (window.visualViewport) window.visualViewport.addEventListener('resize', fit); window.addEventListener('resize', fit); window.addEventListener('pagehide', () => { asleep = true; SV.save(true); }); window.addEventListener('pageshow', () => { asleep = false; if (SV.stale()) location.reload(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) SV.save(true); else if (SV.stale()) location.reload(); else morning(); }); setInterval(morning, 60000);
  document.addEventListener('dblclick', e => e.preventDefault()); APP.start(); if (came) arrive(code);
};
})();
