/* Read with Sara & Ryan — screens and interaction. */
(function () {
'use strict';
const U = RS.u, P = RS.P, S = RS.S, SP = RS.sp, PH = RS.ph, AI = RS.ai, VO = RS.vo, EAR = RS.ear;
const esc = U.esc;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const ico = id => '<svg class="i"><use href="#i-' + id + '"/></svg>';
const ava = who => '<svg class="av" aria-hidden="true"><use href="#av-' + (who === 'me' ? 'ryan' : who) + '"/></svg>';
const NAME = { sara: 'Sara', ryan: 'Ryan' };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const secById = id => RS.secrets.find(s => s.id === id);
const storiesAll = () => RS.stories.concat(P.gen || []);
const storyById = id => storiesAll().find(s => s.id === id);
const stp = id => P.st[id] || (P.st[id] = { runs: [] });
const bestOf = runs => (runs || []).reduce((m, r) => Math.max(m, r.c || r.w || 0), 0);

/* ---------- toast, sound, stars ---------- */
let toastT;
RS.toast = msg => { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 3400); };
const canSpeak = () => SP.can();
RS.pulseSound = () => { const s = $('#soundSlot'); s.classList.remove('pulse'); void s.offsetWidth; s.classList.add('pulse'); setTimeout(() => s.classList.remove('pulse'), 4200); };
function speak(lines, cb, opts) {
  if (S.mute) { RS.toast('Sound is off. Tap the speaker at the top to turn it on.'); if (cb && cb.onDone) cb.onDone('muted'); return; }
  SP.play(lines, cb || {}, opts || {});
}
function say(text, who, opts) {
  opts = opts || {};
  speak([{ text, who: who || 'sara', lang: opts.lang === undefined ? 'en' : opts.lang }], opts.cb || {}, opts);
}
function updateStars() { $('#hStars b').textContent = P.stars; const s = $('#stStars'); if (s) s.textContent = P.stars; }
function addStars(n) { if (!n) return; P.stars += n; RS.markDay(); RS.save(); updateStars(); }
/* the celebration's button says "Yay!"; in today's practice, once a step is done, it says "Next: …" and opens it */
let celeAfter = null;
function celeClose(run) { $('#cele').hidden = true; const f = celeAfter; celeAfter = null; $('#ceOk').textContent = 'Yay!'; if (run && f) f(); }
function celebrate(title, sub, n, who) {
  celeAfter = null; $('#ceOk').textContent = 'Yay!';
  $('#ceT').textContent = title; $('#ceP').textContent = sub || '';
  $('#ceN').hidden = !n; $('#ceN b').textContent = '+' + n;
  $('#cele').hidden = false; $('#ceOk').focus();
  if (n) addStars(n); else { RS.markDay(); RS.save(); }
  if (canSpeak() && !S.mute) setTimeout(() => say(title, who || (Math.random() < 0.5 ? 'sara' : 'ryan')), 120);
}
$('#ceOk').addEventListener('click', () => celeClose(true));

/* ---------- router ---------- */
const VIEWS = ['home', 'secrets', 'read', 'sentences', 'my-text', 'parents'];
const R_ = {}; let cur = '', after = null, active = null;
function stopAll() { SP.stop(); if (active) active.destroy(); stopDrill(); hideCtl(); }
function show(v) {
  if (!VIEWS.includes(v)) v = 'home';
  const changed = v !== cur;
  if (changed) { certClose(false); stopAll(); if (cur === 'read') closeStory(true); }
  cur = v;
  VIEWS.forEach(x => $('#v-' + x).classList.toggle('on', x === v));
  $$('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === v || (v === 'parents' && a.dataset.tab === 'home')));
  if (R_[v]) R_[v]();
  if (changed) window.scrollTo(0, 0);
  if (after) { const f = after; after = null; f(); }
}
function goTo(v, fn) { if (cur === v) { if (fn) fn(); return; } after = fn || null; location.hash = '#' + v; }
window.addEventListener('hashchange', () => show((location.hash || '').slice(1)));
$$('.tabs a').forEach(a => a.addEventListener('click', e => {
  if (a.dataset.tab !== cur) return;
  e.preventDefault(); stopAll();
  if (cur === 'secrets') closeSecret(); else if (cur === 'read') { closeStory(); stopDrill(); readTab(rdTab); } else if (R_[cur]) R_[cur]();
  window.scrollTo(0, 0);
}));
$('#brandBtn').addEventListener('click', () => goTo('home'));
function hideCtl() { $('#ctl').hidden = true; document.body.classList.remove('ctl-on'); }

/* ---------- sound button & settings ---------- */
function soundUI() {
  const m = SP.mode();
  $('#muteBtn').hidden = !VO.idx && (SP.owned || m === 'off' || m === 'none');
  $('#muteBtn').innerHTML = ico(S.mute ? 'mute' : 'sound');
  $('#muteBtn').setAttribute('aria-label', S.mute ? 'Turn sound on' : 'Turn sound off');
  $('#sndHint').hidden = !(SP.owned && !SP.soundOn && m === 'claude' && !VO.done());
  if (cur === 'home') homeSetup();
}
$('#muteBtn').addEventListener('click', () => { S.mute = !S.mute; RS.saveS(); if (S.mute) SP.stop(); soundUI(); RS.toast(S.mute ? 'Sound off.' : 'Sound on.'); });

const SAMPLE = RS.ui.sample, T_ = RS.ui.t;
function voicePicker(el, onPick) {
  if (VO.idx) {
    el.innerHTML = '<div class="vrow">' + ava('sara') + '<div><b>Sara</b><div class="vchips"><button data-az="sara">' + ico('play') + 'Listen</button></div></div></div>' +
      '<div class="vrow">' + ava('ryan') + '<div><b>Ryan</b><div class="vchips"><button data-az="ryan">' + ico('play') + 'Listen</button></div></div></div>' +
      '<p class="mute" style="font-size:15px">' + (VO.done() ? 'Sara and Ryan are recorded voices. Texts you type are read word by word in Sara\'s voice.' : 'Some lines are not recorded yet. They use the voice below.') + '</p><div id="vFall"></div>';
    el.onclick = e => { const b = e.target.closest('[data-az]'); if (b) say(SAMPLE[b.dataset.az], b.dataset.az); };
    if (!VO.done()) fallPicker($('#vFall', el), onPick);
    return;
  }
  fallPicker(el, onPick);
}
function fallPicker(el, onPick) {
  const m = SP.mode();
  if (m === 'off') { el.innerHTML = '<p class="mute">Reading aloud is turned off for this page. You can turn it on again from the page\'s Permissions menu.</p>'; return; }
  if (m === 'none') { el.innerHTML = '<p class="mute">This browser cannot read aloud.</p>'; return; }
  let h = '';
  if (SP.t && SP.hasWeb) h += '<div class="vchips" style="margin-bottom:6px"><button data-eng="claude" class="' + (m === 'claude' ? 'on' : '') + '">Claude voices</button><button data-eng="web" class="' + (m === 'web' ? 'on' : '') + '">Phone voices</button></div>';
  ['sara', 'ryan'].forEach(who => {
    h += '<div class="vrow">' + ava(who) + '<div><b>' + NAME[who] + '</b><div class="vchips">';
    if (m === 'claude') h += SP.cvoices.map(v => '<button data-cv="' + who + '|' + esc(v) + '" class="' + (SP.cvoice(who) === v ? 'on' : '') + '">' + esc(cap(v)) + '</button>').join('');
    else {
      const c = SP.wvoice(who);
      h += SP.web.length ? '<select data-wv="' + who + '" aria-label="' + NAME[who] + '\'s voice">' + SP.web.map(v => '<option value="' + esc(v.name) + '"' + (c && c.name === v.name ? ' selected' : '') + '>' + esc(v.name) + ' (' + esc(v.lang) + ')</option>').join('') + '</select>' : '<span class="mute">Default voice</span>';
      h += '<button data-test="' + who + '">' + ico('play') + 'Test</button>';
    }
    h += '</div></div></div>';
  });
  if (m === 'web') h += '<p class="ar mute" lang="ar" style="font-size:15px">لأصوات أوضح على الآيفون: الإعدادات ← تسهيلات الاستخدام ← المحتوى المنطوق ← الأصوات ← الإنجليزية، ونزّل صوتًا محسّنًا.</p>';
  el.innerHTML = h;
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.az) return;
    e.stopPropagation();
    if (b.dataset.eng) { S.engine = b.dataset.eng; RS.saveS(); SP.stop(); fallPicker(el, onPick); return; }
    if (b.dataset.cv) { const [who, v] = b.dataset.cv.split('|'); S.cv[who] = v; RS.saveS(); fallPicker(el, onPick); say(SAMPLE[who], who); if (onPick) onPick(); return; }
    if (b.dataset.test) say(SAMPLE[b.dataset.test], b.dataset.test);
  };
  el.onchange = e => { const s = e.target.closest('select[data-wv]'); if (!s) return; S.wv[s.dataset.wv] = s.value; RS.saveS(); say(SAMPLE[s.dataset.wv], s.dataset.wv); if (onPick) onPick(); };
}
function openModal(html, bind) { $('#mIn').innerHTML = html; $('#modal').hidden = false; if (bind) bind($('#mIn')); const f = $('#mIn button'); if (f) f.focus(); }
function closeModal() { $('#modal').hidden = true; }
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal' || e.target.closest('[data-mx]')) closeModal(); });
function openSettings() {
  const speeds = [['Slow', 0.75], ['Normal', 0.9], ['Faster', 1.05]];
  openModal('<button class="ibtn sh-x" data-mx aria-label="Close">' + ico('x') + '</button><h2 id="mTitle">Settings</h2>' +
    '<div class="setrow"><h3>Voices</h3><div id="vPick"></div></div>' +
    '<div class="setrow"><h3>Reading speed</h3><div class="vchips" id="sRate">' + speeds.map(([t, r]) => '<button data-rate="' + r + '" class="' + (Math.abs(S.rate - r) < 0.01 ? 'on' : '') + '">' + t + '</button>').join('') + '</div></div>' +
    '<div class="setrow"><h3>Text size</h3><div class="vchips" id="sSize">' + [1, 2, 3, 4].map(n => '<button data-size="' + n + '" class="' + (S.size === n ? 'on' : '') + '" style="font-size:' + (13 + n * 3) + 'px">Aa</button>').join('') + '</div></div>' +
    '<div class="setrow"><h3>Arabic hints</h3><p class="mute">Tap any word to see it in Arabic. On: the word cards show the Arabic at once, and each secret has an Arabic note.</p><div class="vchips" id="sAr"><button data-ar="0" class="' + (!S.ar ? 'on' : '') + '">Off</button><button data-ar="1" class="' + (S.ar ? 'on' : '') + '">On</button></div></div>' +
    '<div class="setrow"><h3>Progress</h3><button class="btn ghost" id="rst">Start again from zero</button><div id="rstC" style="margin-top:8px"></div></div>',
  m => {
    voicePicker($('#vPick', m));
    $('#sRate', m).onclick = e => { const b = e.target.closest('[data-rate]'); if (!b) return; SP.setRate(+b.dataset.rate); $$('#sRate button', m).forEach(x => x.classList.toggle('on', x === b)); say(RS.ui.speed, 'sara'); };
    $('#sSize', m).onclick = e => { const b = e.target.closest('[data-size]'); if (!b) return; S.size = +b.dataset.size; RS.saveS(); $$('#sSize button', m).forEach(x => x.classList.toggle('on', x === b)); if (active) active.redraw(); };
    $('#sAr', m).onclick = e => { const b = e.target.closest('[data-ar]'); if (!b) return; S.ar = b.dataset.ar === '1'; RS.saveS(); $$('#sAr button', m).forEach(x => x.classList.toggle('on', x === b)); };
    $('#rst', m).onclick = () => {
      $('#rstC', m).innerHTML = '<p>All stars, scores and saved texts will be deleted. Are you sure?</p><div class="row"><button class="btn" id="rstNo">Keep my progress</button><button class="btn pri" id="rstYes" style="background:var(--bad)">Delete everything</button></div>';
      $('#rstNo', m).onclick = () => { $('#rstC', m).innerHTML = ''; };
      $('#rstYes', m).onclick = () => { Object.keys(P).forEach(k => delete P[k]); Object.assign(P, { v: 1, stars: 0, days: [], sec: {}, st: {}, bld: {}, tips: {}, drills: {}, words: {}, my: { text: '', runs: [] }, texts: [], go: null, gen: [], dict: {}, seen: {}, certs: [] }); RS.save(); closeModal(); updateStars(); goLeave(); show(cur); RS.toast('Progress deleted.'); };
    };
  });
}
$('#setBtn').addEventListener('click', openSettings);

/* ---------- word sheet ---------- */
function wordInfo(lw) {
  for (const st of storiesAll()) for (const w of (st.words || [])) { if (w.w.toLowerCase() === lw || (w.f || []).includes(lw)) return w; }
  return P.dict[lw] || null;
}
/* a word's Arabic, shown only when he taps the word: the story's own, then one Claude explained, then the word list */
function arOf(raw) {
  const lw = U.clean(raw); if (!lw) return '';
  const w = wordInfo(lw); if (w && w.ar) return w.ar;
  const A = RS.arw || {}, base = lw.replace(/'s$/, '');
  return A[lw] || A[base] || (base.length > 3 && base.endsWith('s') ? A[base.slice(0, -1)] || (base.endsWith('es') ? A[base.slice(0, -2)] : '') : '') || '';
}
let sheetCtx = null;
function openWord(raw, ctx) {
  ctx = ctx || {};
  const lw = U.clean(raw), info = (ctx.words && ctx.words[lw]) || wordInfo(lw);
  const cur = info && info.ch && info.ch.join('') === lw ? info.ch : null;
  const ch = cur || PH.chunks(raw);
  sheetCtx = { raw, lw, info, ctx, ch, cur };
  $('#shWord').innerHTML = PH.wordHTML(raw, { colors: true, chunks: true, curChunks: cur });
  $('#shPic').textContent = (info && info.p) || '';
  $('#shAdd').innerHTML = ico(P.words[lw] && P.words[lw].add ? 'check' : 'plus') + (P.words[lw] && P.words[lw].add ? 'In my words' : 'My words');
  let chH = '';
  if (ch && ch.length > 1) {
    chH = '<div class="chunkrow" style="justify-content:flex-start">' + ch.map((c, i) => cur ? '<button class="chk" data-shc="' + i + '">' + esc(c) + '</button>' : '<span class="chk" style="display:inline-flex;align-items:center">' + esc(c) + '</span>').join('') + '</div>' +
      '<p class="mute" style="margin:4px 0 0">' + (cur ? 'Tap each chunk, then blend them together.' : 'Clap the chunks, then blend them together.') + '</p>';
  }
  $('#shChunks').innerHTML = chH;
  renderMeaning(info);
  const an = PH.analyze(raw);
  $('#shNotes').innerHTML = an.notes.map(n => '<div class="c-' + n.cat + '"><i></i><span style="flex:1">' + esc(n.t) + '</span>' + (n.sec && secById(n.sec) ? '<a href="#secrets" data-learn="' + n.sec + '">Learn</a>' : '') + '</div>').join('');
  $('#shMicR').textContent = ''; $('#shMicR').className = 'sh-mic';
  $('#shMic').classList.remove('on'); $('#shMic').innerHTML = ico('mic') + 'Say it';
  $('#sheet').hidden = false;
  $('#shHear').focus({ preventScroll: true });
  say(raw, ctx.who || 'sara', { lang: ctx.lang });
}
function renderMeaning(info) {
  const box = $('#shMean'), c = sheetCtx, a = c ? (info && info.ar) || arOf(c.raw) : '';
  $('#shAr').textContent = a; $('#shAr').hidden = !a;
  if (info && info.d) {
    box.innerHTML = '<div class="sh-mean"><button class="ibtn" data-shd aria-label="Hear the meaning" style="float:right;margin-left:8px">' + ico('sound') + '</button><b>' + esc(info.w) + '</b>: ' + esc(info.d) + (info.x ? '<div class="ex"><button class="ibtn" data-shx aria-label="Hear the example" style="background:var(--panel2);border-radius:50%">' + ico('sound') + '</button><span>' + esc(info.x) + '</span></div>' : '') +
      '</div>';
  } else if (AI.ok()) {
    box.innerHTML = '<button class="btn" id="shAsk" style="margin-top:10px">' + ico('spark') + 'What does it mean?</button>';
  } else box.innerHTML = '';
}
function closeSheet() { if (EAR.on) EAR.stop(); $('#sheet').hidden = true; sheetCtx = null; }
$('#shX').addEventListener('click', closeSheet);
$('#sheet').addEventListener('click', async e => {
  if (e.target.id === 'sheet') { closeSheet(); return; }
  const c = sheetCtx; if (!c) return;
  const b = e.target.closest('button,a'); if (!b) return;
  if (b.id === 'shHear') say(c.raw, c.ctx.who || 'sara', { lang: c.ctx.lang });
  else if (b.id === 'shSlow') say(c.raw, c.ctx.who || 'sara', { lang: c.ctx.lang, rate: 0.7 });
  else if (b.id === 'shAdd') { const w = P.words[c.lw] || (P.words[c.lw] = { box: 0, seen: 0 }); w.add = w.add ? 0 : 1; RS.save(); b.innerHTML = ico(w.add ? 'check' : 'plus') + (w.add ? 'In my words' : 'My words'); }
  else if (b.dataset.shc != null) { const i = +b.dataset.shc; const s = (c.info.s && c.info.s[i]) || c.cur[i]; say(s, c.ctx.who || 'sara'); }
  else if (b.dataset.shx != null) say(c.info.x, c.ctx.who || 'sara');
  else if (b.dataset.shd != null) say(c.info.d, 'sara');
  else if (b.id === 'shMic') {
    if (EAR.on) { EAR.stop(); return; }
    const out = $('#shMicR');
    const p = micListen(c.raw, { word: true, onLive: t => { out.className = 'sh-mic'; out.textContent = t ? '“' + t + '”' : ''; } });
    if (!EAR.on) return;
    b.classList.add('on'); b.innerHTML = ico('stop') + 'Done'; out.className = 'sh-mic'; out.textContent = 'Listening… say the word.';
    p.then(r => {
      if (sheetCtx !== c) return;
      b.classList.remove('on'); b.innerHTML = ico('mic') + 'Say it';
      if (!r) { out.textContent = ''; return; }
      const ok = r.right === r.total;
      out.className = 'sh-mic ' + (ok ? 'ok' : 'bad');
      out.textContent = ok ? 'Yes! You read “' + c.raw + '” right.' : 'I heard “' + (r.heard || '…') + '”. Listen, then try again.';
      if (!ok) say(c.raw, 'sara');
    });
  }
  else if (b.dataset.learn) { e.preventDefault(); const id = b.dataset.learn; closeSheet(); goTo('secrets', () => openSecret(id)); }
  else if (b.id === 'shAsk') askMeaning(c);
});
async function askMeaning(c) {
  const box = $('#shMean');
  box.innerHTML = '<p class="mute" style="margin-top:10px">Thinking…</p>';
  const sent = c.ctx.sentence ? ' as it is used in this sentence: "' + c.ctx.sentence.slice(0, 300) + '"' : '';
  const prompt = 'You help a 9-year-old boy who is learning English (his first language is Arabic).\nExplain the English word "' + c.lw + '"' + sent + '.\nUse very simple English that a beginner can read: at most 12 words for the meaning.\n' +
    'Reply with only JSON: {"d": "the simple meaning", "x": "a new, short example sentence", "p": "one emoji that shows the meaning, or an empty string", "ar": "the Arabic meaning in 1 to 3 words"}';
  try {
    const r = await AI.json(prompt, { modelTier: 'quick' });
    if (!r || typeof r.d !== 'string' || !r.d.trim()) throw { code: 'invalid_json' };
    const info = { w: c.lw, d: r.d.trim().slice(0, 160), x: String(r.x || '').trim().slice(0, 160), p: String(r.p || '').slice(0, 8), ar: String(r.ar || '').slice(0, 40) };
    P.dict[c.lw] = info; RS.save();
    if (sheetCtx === c) { c.info = info; renderMeaning(info); $('#shPic').textContent = info.p || ''; }
  } catch (e) { if (sheetCtx === c) box.innerHTML = '<p class="mute" style="margin-top:10px">' + esc(AI.msg(e) || '') + '</p>'; }
}
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!$('#sheet').hidden) { e.preventDefault(); closeSheet(); }
  else if (!$('#modal').hidden) { e.preventDefault(); closeModal(); }
  else if (!$('#cert').hidden) { e.preventDefault(); certClose(false); }
  else if (!$('#cele').hidden) { e.preventDefault(); celeClose(false); }
});

/* ---------- microphone (shared): he reads, the page writes what it heard and checks it ---------- */
function micHelp() {
  const h = RS.micHelp();
  openModal('<button class="ibtn sh-x" data-mx aria-label="Close">' + ico('x') + '</button><h2 id="mTitle">The microphone</h2><p>' + esc(h.en) + '</p>' +
    '<p class="ar" lang="ar" dir="rtl" style="font-size:17px">' + esc(h.ar) + '</p>' +
    (h.link ? '<p class="helpbox" dir="ltr"><a href="' + RS.GH + '" target="_blank" rel="noopener">' + esc(RS.GH) + '</a></p>' : '') +
    '<div class="row c"><button class="btn pri" data-mx>OK</button></div>');
}
/* Listen once, then check what he said against target. o.word: a single word; o.onLive(text) as he speaks.
   Resolves the check ({words, right, total, heard}) or null. */
function micListen(target, o) {
  o = o || {};
  if (!EAR.can()) { micHelp(); return Promise.resolve(null); }
  return EAR.listen(t => { if (o.onLive) o.onLive(t); }, { word: o.word }).then(r => {
    if (r.err) {
      if (r.err === 'not_granted' || r.err === 'unavailable') micHelp();
      else if (r.err === 'no_speech') RS.toast('I did not hear you. Tap the microphone, then read a little louder.');
      return null;
    }
    return RS.check(target, r.text, r.alts);
  });
}
/* say the words he read wrong (at most four), in Sara's voice; onWord(i) as each one starts */
function sayFixes(res, onWord) {
  const bad = res.words.map((w, i) => ({ w, i })).filter(x => x.w.st !== 'ok').slice(0, 4);
  if (!bad.length) return;
  speak(bad.map(x => ({ text: x.w.w, who: 'sara', lang: 'en' })), { onLine: j => { if (onWord) onWord(bad[j].i); }, onDone: () => { if (onWord) onWord(-1); } }, { gap: 650 });
}
function micSummary(res) {
  const bad = res.total - res.right;
  if (!res.total) return { t: '', good: true };
  if (!bad) return { t: 'Perfect! Every word was right.', good: true };
  if (res.right / res.total >= 0.8) return { t: res.right + ' of ' + res.total + ' words right! Listen to the red word' + (bad > 1 ? 's' : '') + '.', good: true };
  return { t: res.right + ' of ' + res.total + ' words. Listen, then read it again.', good: false };
}
function resBox(res) {
  const sm = micSummary(res);
  return '<div class="mres-box"><b style="color:var(' + (sm.good ? '--good' : '--bad') + ')">' + esc(sm.t) + '</b><div class="chips">' +
    res.words.map(w => '<span class="' + (w.st === 'ok' ? '' : w.st) + '"' + (w.st !== 'ok' ? ' data-fix="' + esc(w.w) + '"' : '') + '>' + esc(w.w) + '</span>').join('') + '</div>' +
    '<p class="heard">I heard: <b>' + esc(res.heard || '…') + '</b></p></div>';
}

/* ---------- quiz (shared) ---------- */
function runQuiz(box, items, kind, onEnd) {
  const st = { i: 0, res: [], miss: false, auto: false };
  const n = items.length;
  function draw() {
    const it = items[st.i];
    box.innerHTML = '<div class="qtop"><b>Question ' + (st.i + 1) + ' of ' + n + '</b><div class="dots">' + items.map((_, k) => '<i class="' + (k < st.i ? (st.res[k] ? 'ok' : 'no') : k === st.i ? 'now' : '') + '"></i>').join('') + '</div></div>' +
      (it.show ? '<div class="qword">' + esc(it.show) + '</div>' : '') + (it.q ? '<p style="text-align:center;font-weight:600;font-size:19px">' + esc(it.q) + '</p>' : '') +
      (it.say ? '<div class="row c"><button class="btn pri big" data-qs>' + ico('sound') + (kind === 'listen' ? 'Listen' : 'Hear it') + '</button></div>' : '') +
      '<div class="qopts" style="margin-top:12px">' + it.opts.map(o => '<button class="qopt" data-o="' + esc(o) + '">' + esc(o) + '</button>').join('') + '</div><div class="qmsg" aria-live="polite"></div>';
    st.miss = false;
    if (it.say && st.auto) setTimeout(() => say(it.say, 'sara'), 250);
  }
  box.onclick = e => {
    const it = items[st.i]; if (!it) return;
    if (e.target.closest('[data-qs]')) { st.auto = true; say(it.say, 'sara'); return; }
    const b = e.target.closest('.qopt'); if (!b || b.classList.contains('ok')) return;
    st.auto = true;
    const msg = $('.qmsg', box);
    if (b.dataset.o === it.a) {
      b.classList.add('ok'); msg.textContent = U.pick(RS.cheer); msg.style.color = 'var(--good)';
      st.res[st.i] = !st.miss;
      $$('.qopt', box).forEach(x => { x.disabled = true; });
      setTimeout(() => { st.i++; if (st.i < n) draw(); else finish(); }, 900);
    } else {
      b.classList.add('no'); b.disabled = true; st.miss = true; msg.style.color = 'var(--ink)';
      if (kind === 'listen') {
        // she asked for this on 18 Dec 2026: hear the word he chose, then the word he heard, and tell them apart
        msg.innerHTML = 'You chose <b>' + esc(b.dataset.o) + '</b>. Listen to it, then to the word again.';
        setTimeout(() => speak([{ text: b.dataset.o, who: 'sara', lang: 'en' }, { text: it.say, who: 'sara', lang: 'en' }], {}, { gap: 900 }), 300);
      } else {
        msg.textContent = U.pick(RS.retry);
        if (it.say) setTimeout(() => say(it.say, 'sara'), 500);
      }
    }
  };
  function finish() { const score = st.res.filter(Boolean).length; onEnd(score, n, () => { st.i = 0; st.res = []; draw(); }); }
  draw();
}

/* ---------- HOME ---------- */
function bestWpm() { return Object.values(P.st).reduce((m, s) => Math.max(m, bestOf(s.runs)), 0); }
function currentStory() { for (const st of RS.stories) { const p = P.st[st.id] || {}; if (!(p.q != null && (p.runs || []).length >= 2)) return st; } return RS.stories[RS.stories.length - 1]; }
const MODES = [{ id: 'listen', t: 'Listen' }, { id: 'echo', t: 'Echo' }, { id: 'turns', t: 'Turns' }, { id: 'solo', t: 'You read' }, { id: 'timer', t: 'Timer' }];
function suggestMode(st) { const p = P.st[st.id] || {}; return !p.listen ? 'listen' : !p.echo ? 'echo' : !p.turns ? 'turns' : !p.solo ? 'solo' : 'timer'; }
function planDrill() {
  const sets = drillSets(); const heart = sets.filter(d => /^h\d/.test(d.id));
  const notDone = heart.find(d => !(P.drills[d.id] && P.drills[d.id].best));
  if (notDone) return notDone;
  return sets.slice().sort((a, b) => ((P.drills[a.id] || {}).n || 0) - ((P.drills[b.id] || {}).n || 0))[0];
}
function homeSetup() {
  const box = $('#voiceSetup');
  if (S.setup || VO.done() || !canSpeak()) { box.hidden = true; return; }
  box.hidden = false; voicePicker($('#setupPick'));
}
$('#setupDone').addEventListener('click', () => { S.setup = true; RS.saveS(); $('#voiceSetup').hidden = true; say(RS.ui.ready, 'sara'); });

/* ---------- TODAY'S PRACTICE: one plan a day, step by step, then it ends ----------
   She asked on 19 Dec 2026: «اذا دخل يمشي على خطه معينه ثم ينتهي / وفي اليوم التالي يدخل يمشي على خطه ثم ينتهي».
   Five steps a day (about 20 minutes): a reading secret, word cards, the story, sentences, a speed challenge.
   A story is read on five days, each day in a new way (reading the same text again and again is what builds speed and
   confidence), and the plan moves to the next story day only on a later date and only if that day's story step was done.
   After the six stories, Claude writes a new one on a topic he picks (on the play link); elsewhere the six come round again.
   Saved in P.go: sid the story, sd its day (1-5), d the date of today's plan, done the steps done today (1, or 's' skipped),
   fin the date today's practice was finished, sec/tip/drill/words what today's steps hold, tk the story tasks done today,
   n the days finished, hist one entry per finished day, past once the six stories were read, ri the next old story
   to read again, rv the next secret to review once all are learned, lv the level of the last story Claude wrote. */
const DAYS = [
  { t: 'Listen and echo', tag: 'Listen', tasks: [{ m: 'listen', t: 'Listen' }, { m: 'echo', t: 'Echo' }] },
  { t: 'Take turns', tag: 'Turns', tasks: [{ m: 'turns', role: 'ryan', t: 'You are Ryan', info: 'You are Ryan. Sara reads her lines, and you read yours. Tap Start.' }, { m: 'turns', role: 'sara', t: 'You are Sara', info: 'Now you are Sara. Ryan reads his lines, and you read yours. Tap Start.' }] },
  { t: 'Read alone', tag: 'Alone', tasks: [{ m: 'solo', t: 'You read' }, { m: 'timer', t: 'Timer' }] },
  { t: 'Beat the clock', tag: 'Clock', plain: true, tasks: [{ m: 'timer', t: 'Timer', info: 'No colors today: read it like a real book. Read every word out loud, then tap I finished.' }, { m: 'timer', t: 'Beat it', info: 'Read it again. Can you beat your time?' }, { m: 'q', t: 'Questions', info: 'Answer the questions below the story.' }] },
  { t: 'Show day', tag: 'Show', plain: true, tasks: [{ m: 'turns', show: true, t: 'Show time', info: 'Show time! Read the story to Mom or Dad, like an actor. Choose who you are, then tap Start.' }] }
];
const GO = { on: false, k: null };
const goIs = k => GO.on && GO.k === k;
const goStory = () => (P.go && P.go.sid && storyById(P.go.sid)) || null;
const bigIco = id => '<svg class="i" style="width:30px;height:30px"><use href="#i-' + id + '"/></svg>';
function goPickSecret(g) {
  const s = RS.secrets.find(x => !P.sec[x.id]);
  g.secRv = !s;
  return (s || RS.secrets[(g.rv || 0) % RS.secrets.length]).id;
}
function goPickTip(g) { return (RS.tips.find(x => !P.tips[x.id]) || RS.tips[(g.n || 0) % RS.tips.length]).id; }
/* day 1: the story's own words, before he meets them in the story; later days: the ones he does not know yet */
function goPickWords(st, sd) {
  const key = w => w.w.toLowerCase(), known = w => ((P.words[key(w)] || {}).box || 0) >= 2;
  const sw = (st && st.words) || [];
  if (sd === 1 && sw.length) return sw.filter(w => !known(w)).concat(sw.filter(known)).slice(0, 8).map(key);
  const met = new Set(sw.map(key));
  storiesAll().forEach(s => { const p = P.st[s.id]; if (p && (p.listen || p.echo || p.turns || p.solo || (p.runs || []).length)) (s.words || []).forEach(w => met.add(key(w))); });
  const all = deck(), out = [], add = w => { const k = key(w); if (!out.includes(k)) out.push(k); };
  sw.filter(w => !known(w)).forEach(add);
  all.filter(w => (P.words[key(w)] || {}).add && !known(w)).forEach(add);
  U.shuffle(all.filter(w => met.has(key(w)) && !known(w))).forEach(add);
  if (out.length < 6) U.shuffle(sw).concat(U.shuffle(all.filter(w => met.has(key(w))))).forEach(add);
  return out.slice(0, 6);
}
/* the story's five sentences to build: two on day 1, two on day 3, one on day 5 (tips on the other days) */
function goBuildIds(st, sd) {
  const b = (st && !st.gen && st.build) || [];
  if (!b.length || sd % 2 === 0) return null;
  const per = Math.ceil(b.length / 3), k = (sd - 1) / 2;
  const ids = b.map((_, i) => st.id + '-' + i).slice(k * per, k * per + per);
  return ids.length ? ids : null;
}
function goOldStory(g) { g.sid = RS.stories[(g.ri || 0) % RS.stories.length].id; g.ri = (g.ri || 0) + 1; g.tk = null; }
/* a story to make: on a page where Claude cannot write, read one of the six again */
function goResolve(g) {
  if (g.sid && !storyById(g.sid)) { g.sid = ''; g.sd = 1; }
  if (!g.sid && !(window.claude && typeof window.claude.use === 'function' && !AI.off)) goOldStory(g);
}
function goNextStory(g) {
  const i = RS.stories.findIndex(s => s.id === g.sid);
  if (i === RS.stories.length - 1) g.past = 1;
  g.sd = 1; g.sid = !g.past && i >= 0 && i < RS.stories.length - 1 ? RS.stories[i + 1].id : '';
}
function goNextText(g) {
  const i = RS.stories.findIndex(s => s.id === g.sid);
  return !g.past && i >= 0 && i < RS.stories.length - 1 ? 'a new story, “' + RS.stories[i + 1].t + '”' : 'a new story';
}
/* today's plan: made once a day; the story day moves on only after a day whose story step was done */
function goDay() {
  let g = P.go;
  if (!g || !g.sid && g.sid !== '') g = P.go = { sid: currentStory().id, sd: 1, d: '', done: {}, n: 0, hist: [] };
  const t = U.today();
  if (g.d !== t) {
    if (g.d && g.done && g.done.story === 1) { if (g.sd >= 5) goNextStory(g); else g.sd++; }
    g.d = t; g.done = {}; g.s0 = P.stars; g.tries = 0; g.bt = []; g.tk = null; g.show = 0;
    goResolve(g);
    g.sec = goPickSecret(g); g.tip = goPickTip(g); g.drill = (planDrill() || {}).id; g.words = goPickWords(goStory(), g.sd);
    RS.save();
  } else goResolve(g);
  return g;
}
function goSteps() {
  const g = P.go, st = goStory(), D = DAYS[g.sd - 1], sec = secById(g.sec) || RS.secrets[0];
  const ids = goBuildIds(st, g.sd), tip = RS.tips.find(x => x.id === g.tip) || RS.tips[0];
  const dr = drillSets().find(d => d.id === g.drill) || planDrill();
  return [
    { k: 'secret', short: 'Reading secret', t: (g.secRv ? 'Practice a secret: ' : 'Reading secret: ') + sec.t, d: sec.sound, bg: 'var(--c-' + sec.cat + ')',
      ic: '<span style="font-size:' + (sec.big.length > 4 ? 15 : 20) + 'px">' + esc(sec.big.split(' ')[0].replace('|', '·')) + '</span>', open: () => goTo('secrets', () => openSecret(sec.id)) },
    { k: 'words', short: 'Word cards', t: 'Word cards', d: g.sd === 1 && st && st.words && st.words.length ? 'New words from the story' : (g.words || []).length + ' words: what do they mean?', bg: 'var(--c-magic)', ic: bigIco('spark'), open: () => readStep(goWords) },
    { k: 'story', short: 'Story', t: st ? 'Story: ' + st.t : 'A new story', d: 'Day ' + g.sd + ' of 5: ' + D.t, bg: st ? st.c : '#6b4fd8', ic: '<svg style="width:40px;height:40px"><use href="#av-' + (g.sd % 2 ? 'sara' : 'ryan') + '"/></svg>', open: () => readStep(goStoryOpen) },
    ids ? { k: 'sent', short: 'Sentences', t: 'Build ' + ids.length + ' sentence' + (ids.length > 1 ? 's' : ''), d: 'Sentences from the story', bg: 'var(--r-who)', ic: bigIco('train'), open: () => goTo('sentences', () => window.scrollTo(0, 0)) }
      : { k: 'sent', short: 'Sentence secret', t: 'Sentence secret', d: tip.t, bg: 'var(--r-when)', ic: bigIco('train'), open: () => goTo('sentences', () => window.scrollTo(0, 0)) },
    { k: 'speed', short: 'Speed challenge', t: 'Speed challenge', d: dr ? dr.t : '', bg: 'var(--blue)', ic: bigIco('timer'), open: () => readStep(() => openDrill(dr.id)) }
  ];
}
function readStep(fn) { goTo('read', () => { closeStory(true); fn(); window.scrollTo(0, 0); }); }
function goNextStep() {
  const g = P.go, steps = goSteps(), i = steps.findIndex(s => s.k === GO.k);
  for (let j = 1; j <= steps.length; j++) { const s = steps[(i + j + steps.length) % steps.length]; if (!g.done[s.k]) return s; }
  return null;
}
function goBar() {
  if (!GO.on) return;
  const g = P.go, steps = goSteps(), i = steps.findIndex(s => s.k === GO.k), nx = goNextStep(), done = !!g.done[GO.k];
  $('#gobar').hidden = false;
  $('#goDots').innerHTML = steps.map((x, k) => '<i class="' + (g.done[x.k] === 1 ? 'ok' : g.done[x.k] ? 'sk' : k === i ? 'now' : '') + '"></i>').join('');
  $('#goName').textContent = 'Step ' + (i + 1) + ' of 5: ' + steps[i].short;
  const b = $('#goNext');
  b.className = 'btn gb-next ' + (done ? 'go' : 'skip');
  b.innerHTML = done ? (nx ? 'Next' + ico('next') : ico('check') + 'Finish') : 'Skip';
}
function goOpen(k) {
  SP.stop(); if (EAR.on) EAR.stop();
  GO.on = true; GO.k = k; document.body.classList.add('go-on'); goBar();
  goSteps().find(x => x.k === k).open();
}
function goStart(k) {
  const g = goDay(), steps = goSteps();
  goOpen(k || (steps.find(x => !g.done[x.k]) || steps[0]).k);
}
function goLeave() {
  if (!GO.on) return;
  GO.on = false; GO.k = null; document.body.classList.remove('go-on'); $('#gobar').hidden = true;
  if (celeAfter) { celeAfter = null; $('#ceOk').textContent = 'Yay!'; }
}
function goNext() { const nx = goNextStep(); if (nx) goOpen(nx.k); else goFinish(); }
/* a step is done: the celebration (one is shown if none is up) leads on to the next step */
function goStepDone(k, o) {
  const g = P.go; if (!g) return;
  o = o || {};
  const first = g.done[k] !== 1;
  if (first) { g.done[k] = 1; if (k === 'secret' && g.secRv) g.rv = (g.rv || 0) + 1; RS.save(); }
  // the fifth day of a story: its certificate
  const cert = k === 'story' && g.sd >= 5 ? certAdd(g) : null;
  if (!goIs(k)) return;
  goBar();
  const i = goSteps().findIndex(s => s.k === k);
  if ($('#cele').hidden) celebrate(o.title || U.pick(RS.cheer), o.sub || 'Step ' + (i + 1) + ' of 5 is done!', first ? 1 : 0);
  else if (o.sub) $('#ceP').textContent += ' ' + o.sub;
  if (cert && cert.fresh) { $('#ceOk').innerHTML = ico('star') + 'See my certificate'; celeAfter = () => certOpen(cert.c, true); return; }
  const nx = goNextStep();
  $('#ceOk').innerHTML = nx ? 'Next: ' + esc(nx.short) + ico('next') : ico('check') + 'Finish';
  celeAfter = goNext;
}
function goSkipAsk() {
  openModal('<button class="ibtn sh-x" data-mx aria-label="Close">' + ico('x') + '</button><h2 id="mTitle">Skip this step?</h2><p>Ask a grown-up first.</p>' +
    '<p class="ar" lang="ar" dir="rtl" style="font-size:16px">التخطّي للضرورة فقط، مثل عدم وجود صوت. إذا تُخطّيت خطوة القصة يُعاد نفس يوم القصة غدًا.</p>' +
    '<div class="row c"><button class="btn pri" data-mx>Keep going</button><button class="btn ghost" id="goSkip">Skip</button></div>',
  m => { $('#goSkip', m).onclick = () => { closeModal(); const g = P.go; if (!g.done[GO.k]) { g.done[GO.k] = 's'; RS.save(); } goNext(); }; });
}
$('#goX').addEventListener('click', () => { goLeave(); goTo('home'); });
$('#goNext').addEventListener('click', () => { if (P.go.done[GO.k]) goNext(); else goSkipAsk(); });
function goTomorrow(g) {
  if (g.done.story !== 1) return 'Tomorrow: day ' + g.sd + ' of 5 again, ' + DAYS[g.sd - 1].t + '.';
  if (g.sd >= 5) return 'Tomorrow: ' + goNextText(g) + '.';
  return 'Tomorrow: day ' + (g.sd + 1) + ' of 5, ' + DAYS[g.sd].t + '.';
}
function goFinish() {
  const g = P.go, steps = goSteps(), k = steps.filter(s => g.done[s.k] === 1).length, first = g.fin !== g.d, st = goStory();
  goLeave(); goTo('home');
  let sub = 'You did ' + (k === steps.length ? 'all ' + k + ' steps' : k + ' of ' + steps.length + ' steps') + ' today.';
  if (g.done.story === 1 && g.sd >= 5 && st) sub += ' You finished “' + st.t + '”! Its certificate is on your journey map.';
  celebrate(T_.day, sub + ' ' + goTomorrow(g), first ? 3 : 0);
  if (first) {
    g.fin = g.d; g.n = (g.n || 0) + 1;
    (g.hist || (g.hist = [])).push({ d: g.d, s: g.sid, sd: g.sd, k, st: P.stars - (g.s0 || 0) });
    if (g.hist.length > 120) g.hist.shift();
    RS.save();
  }
}
/* the story step: its tasks for the day, in the reader */
function goStoryOpen() {
  const g = P.go;
  goResolve(g);
  if (!g.sid) { if (AI.ok()) { goMaker(); return; } goOldStory(g); RS.save(); }
  const st = goStory(), D = DAYS[g.sd - 1];
  if (!g.tk || g.tk.sid !== g.sid || g.tk.sd !== g.sd) { g.tk = { sid: g.sid, sd: g.sd, done: [] }; RS.save(); }
  openStory(st.id, null, { day: g.sd, dayT: D.t, plain: !!D.plain, tasks: D.tasks.filter(t => t.m !== 'q' || (st.qs && st.qs.length)), tdone: g.tk.done, onEnd: r => { if (r && r.show) g.show = r.show; goStepDone('story'); } });
}
function goWords() {
  const map = new Map(deck().map(w => [w.w.toLowerCase(), w]));
  const list = (P.go.words || []).map(k => map.get(k)).filter(Boolean);
  if (!list.length) { readTab('words'); goStepDone('words'); return; }
  readTab('words', list);
}
/* ---------- certificates: one for every story he reads in its five days ---------- */
const fmtDate = s => { const [y, m, d] = String(s || '').split('-').map(Number), t = new Date(y, (m || 1) - 1, d || 1); return isNaN(t) ? '' : t.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); };
/* made once, when the fifth day's story step is done: { c, fresh } */
function certAdd(g) {
  const st = goStory(); if (!st) return null;
  const L = P.certs || (P.certs = []), id = st.id + '@' + g.d, had = L.find(c => c.id === id);
  if (had) return { c: had, fresh: false };
  const c = { id, sid: st.id, t: st.t, lv: st.lv || 1, col: st.c || '#6b4fd8', d: g.d, show: g.show || 0, wpm: bestOf(stp(st.id).runs) };
  L.push(c); RS.save();
  return { c, fresh: true };
}
const MEDAL = '<svg class="ct-medal" viewBox="0 0 80 96" aria-hidden="true"><path d="M24 52L13 90l15-7 8 13 7-38z" fill="#e8473a"/><path d="M56 52l11 38-15-7-8 13-7-38z" fill="#2350f5"/>' +
  '<circle cx="40" cy="38" r="31" fill="#f6c443" stroke="#d99a13" stroke-width="4"/><circle cx="40" cy="38" r="23" fill="none" stroke="#fff6d5" stroke-width="2.5" stroke-dasharray="3 4"/>' +
  '<svg x="24" y="22" width="32" height="32" viewBox="0 0 24 24"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z" fill="#fff"/></svg></svg>';
function certHTML(c) {
  const n = P.certs.indexOf(c) + 1, st = [];
  if (c.show) st.push('<div><b class="ct-stars">' + [1, 2, 3].map(k => '<svg class="' + (k <= c.show ? 'on' : '') + '"><use href="#i-star"/></svg>').join('') + '</b><small>the show</small></div>');
  if (c.wpm) st.push('<div><b>' + c.wpm + '</b><small>words a minute</small></div>');
  st.push('<div><b>' + c.lv + '</b><small>level</small></div>');
  return '<div class="ct-rib"><span>Certificate</span></div>' + MEDAL +
    '<p class="ct-to">Well done, reading star!</p><p class="ct-what">You read the story</p><h2 class="ct-title" id="ctT">“' + esc(c.t) + '”</h2><p class="ct-what">for five days, like a real reader.</p>' +
    '<div class="ct-days">' + DAYS.map(D => '<span><i>' + ico('check') + '</i>' + D.tag + '</span>').join('') + '</div>' +
    '<div class="ct-stats">' + st.join('') + '</div>' +
    '<div class="ct-sign"><div>' + ava('sara') + '<em>Sara</em></div><div class="ct-date"><b>' + esc(fmtDate(c.d)) + '</b><small>Certificate ' + n + '</small></div><div>' + ava('ryan') + '<em>Ryan</em></div></div>';
}
/* flow: just earned in today's practice, so its button opens the next step */
let certAfter = null;
function certOpen(c, flow) {
  if (!c) return;
  $('#ctPaper').innerHTML = certHTML(c);
  const nx = flow ? goNextStep() : null, b = $('#ctOk');
  b.className = 'btn big ' + (flow ? 'yel' : 'pri');
  b.innerHTML = !flow ? ico('check') + 'Close' : nx ? 'Next: ' + esc(nx.short) + ico('next') : ico('check') + 'Finish';
  certAfter = flow ? goNext : null;
  $('#cert').hidden = false; $('#cert').scrollTop = 0; b.focus({ preventScroll: true });
  if (flow) { confetti(); if (canSpeak() && !S.mute) setTimeout(() => say(T_.cert, 'sara'), 250); }
}
function certClose(run) {
  if ($('#cert').hidden) return;
  $('#cert').hidden = true; $('#ctConf').innerHTML = '';
  const f = certAfter; certAfter = null; if (run && f) f();
}
$('#ctOk').addEventListener('click', () => certClose(true));
$('#cert').addEventListener('click', e => { if (e.target.id === 'cert') certClose(false); });
function confetti() {
  const box = $('#ctConf'), cols = ['#ffe14d', '#ff6f59', '#2350f5', '#10a085', '#8b5cf6', '#ff8a2b'];
  box.innerHTML = Array.from({ length: 36 }, (_, i) => '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + cols[i % cols.length] + ';animation-delay:' + (Math.random() * 0.7).toFixed(2) + 's;animation-duration:' + (1.8 + Math.random() * 1.2).toFixed(2) + 's"></i>').join('');
  setTimeout(() => { if ($('#cert').hidden) box.innerHTML = ''; }, 3600);
}

/* ---------- the reading journey: one stone a day, and each story a station with its certificate ----------
   Points: Start, then per story four stones (days 1-4) and its station (day 5, the show). He stands on the
   point of the days done; the next one glows when today's story step is still to do. */
const PIN = '<svg viewBox="0 0 44 52" aria-hidden="true"><path d="M22 50S5 31.5 5 19.5a17 17 0 0 1 34 0C39 31.5 22 50 22 50z" fill="#ffe14d" stroke="#1b1b1b" stroke-width="2.5" stroke-linejoin="round"/><circle cx="22" cy="19.5" r="10.5" fill="#fff"/>' +
  '<svg x="12.5" y="10" width="19" height="19" viewBox="0 0 24 24"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z" fill="#e8473a"/></svg></svg>';
const FLAG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 21V4" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M7.6 4.4h11l-2.6 3.6 2.6 3.6h-11z" fill="#e8473a"/></svg>';
function journey() {
  const g = P.go, st = goStory();
  let fin = g.sd >= 5 && g.done.story === 1;
  if (fin && !certAdd(g)) fin = false;
  const L = P.certs, did = Math.min(5, g.sd - 1 + (g.done.story === 1 ? 1 : 0));
  const trips = L.map((c, i) => ({ k: 'done', c, t: c.t, lv: c.lv, col: c.col, again: L.slice(0, i).some(x => x.sid === c.sid), did: 5 }));
  if (!fin) trips.push(g.sid ? { k: 'now', t: st ? st.t : 'A new story', lv: st ? st.lv : 1, col: st ? st.c : '#6b4fd8', again: !!st && L.some(x => x.sid === st.id), did } : { k: 'make', t: 'A new story', did });
  const cur = trips.length - 1, here = cur * 5 + (fin ? 5 : did);
  if (g.sid) {
    const i = RS.stories.findIndex(s => s.id === g.sid);
    if (!g.past && i >= 0) RS.stories.slice(i + 1).forEach(s => trips.push({ k: 'soon', t: s.t, lv: s.lv, col: s.c, did: 0 }));
    trips.push({ k: 'more', t: 'More stories', did: 0 });
  }
  return { trips, here, today: !fin && g.done.story !== 1 ? here + 1 : -1 };
}
function drawJourney() {
  const box = $('#jmap'); if (!box) return;
  const g = P.go, J = journey(), pts = [], Y = 104, A = 30, r1 = v => Math.round(v * 10) / 10;
  let x = 46;
  pts.push({ k: 'start', x, y: Y });
  J.trips.forEach((tr, j) => {
    for (let d = 1; d <= 4; d++) { x += d === 1 ? 66 : 46; pts.push({ k: 'stone', j, d, x, y: Y + A * Math.sin(Math.PI * d / 5) * (j % 2 ? -1 : 1), ok: d <= tr.did }); }
    x += 66; pts.push({ k: 'st', j, tr, x, y: Y });
  });
  const W = x + 86, H = 214;
  // the road: a smooth line through every point, and how far along it each point is
  let d = 'M' + pts[0].x + ' ' + pts[0].y, tot = 0; const at = [0];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const ax = p1.x + (p2.x - p0.x) / 6, ay = p1.y + (p2.y - p0.y) / 6, bx = p2.x - (p3.x - p1.x) / 6, by = p2.y - (p3.y - p1.y) / 6;
    d += ' C' + [ax, ay, bx, by, p2.x, p2.y].map(r1).join(' ');
    let px = p1.x, py = p1.y;
    for (let k = 1; k <= 16; k++) {
      const t = k / 16, u = 1 - t, qx = u * u * u * p1.x + 3 * u * u * t * ax + 3 * u * t * t * bx + t * t * t * p2.x, qy = u * u * u * p1.y + 3 * u * u * t * ay + 3 * u * t * t * by + t * t * t * p2.y;
      tot += Math.hypot(qx - px, qy - py); px = qx; py = qy;
    }
    at.push(tot);
  }
  const here = Math.min(J.here, pts.length - 1), from = typeof g.jm === 'number' && g.jm >= 0 && g.jm < here ? g.jm : here;
  const pinAt = i => 'translate(' + r1(pts[i].x - 22) + 'px,' + r1(pts[i].y - (pts[i].k === 'st' ? 40 : 17) - 50) + 'px)';
  let h = '<div class="jm-in" style="width:' + W + 'px;height:' + H + 'px"><svg width="' + W + '" height="' + H + '" aria-hidden="true"><path class="jr-base" d="' + d + '"/>' +
    '<path class="jr-gone" id="jrGone" d="' + d + '" pathLength="' + r1(tot) + '" style="stroke-dasharray:' + r1(tot) + ' ' + r1(tot) + ';stroke-dashoffset:' + r1(tot - at[from]) + '"/><path class="jr-dots" d="' + d + '"/></svg>';
  pts.forEach((p, i) => {
    const pos = 'left:' + r1(p.x) + 'px;top:' + r1(p.y) + 'px', tod = i === J.today ? ' today' : '';
    if (p.k === 'start') h += '<span class="jstone jstart" style="' + pos + '">' + FLAG + '</span><span class="jsl" style="' + pos + '">Start</span>';
    else if (p.k === 'stone') h += '<button class="jstone' + (p.ok ? ' ok' : '') + tod + '" style="' + pos + '" data-j="s' + i + '" aria-label="Day ' + p.d + ' of 5: ' + esc(DAYS[p.d - 1].t) + (p.ok ? ', done' : '') + '">' + (p.ok ? ico('check') : p.d) + '</button>';
    else {
      const tr = p.tr, inner = tr.k === 'more' ? '<span class="jq">?</span>' : tr.k === 'make' ? ico('spark') : '<svg class="av"><use href="#av-' + (p.j % 2 ? 'ryan' : 'sara') + '"/></svg>';
      const sub = tr.k === 'done' ? (tr.again ? 'Again · ' : '') + 'Certificate' : tr.k === 'now' ? 'Level ' + tr.lv + (tr.again ? ' · again' : '') : tr.k === 'soon' ? 'Level ' + tr.lv : tr.k === 'make' ? 'Claude writes it' : 'Keep going!';
      h += '<button class="jst k-' + tr.k + tod + '" style="' + pos + ';--c:' + esc(tr.col || '#6b4fd8') + '" data-j="t' + p.j + '" aria-label="' + esc(tr.t + ': ' + sub) + '"><span class="jc">' + inner +
        (tr.k === 'done' ? '<span class="jmd">' + ico('star') + '</span>' : '') + '</span><b>' + esc(tr.t) + '</b><small>' + esc(sub) + '</small></button>';
    }
  });
  box.innerHTML = h + '<div class="jme" id="jme" style="transform:' + pinAt(from) + '">' + PIN + '</div></div>';
  box.onclick = e => {
    const b = e.target.closest('[data-j]'); if (!b) return;
    const v = b.dataset.j, n = +v.slice(1);
    if (v[0] === 's') { const p = pts[n]; RS.toast('Day ' + p.d + ' of 5: ' + DAYS[p.d - 1].t + (p.ok ? '. Done!' : '.')); return; }
    const tr = J.trips[n];
    if (tr.k === 'done') certOpen(tr.c, false);
    else if (tr.k === 'now') RS.toast('Read “' + tr.t + '” for five days to get its certificate!');
    else if (tr.k === 'soon') RS.toast('Coming soon: “' + tr.t + '”.');
    else if (tr.k === 'make') RS.toast('Claude will write a new story for you!');
    else RS.toast('More stories are waiting for you!');
  };
  // show where he stands; if he went forward since he last looked, walk the pin there once nothing covers the map
  const mid = i => Math.max(0, pts[i].x - box.clientWidth / 2), me = $('#jme', box), gone = $('#jrGone', box), t0 = Date.now();
  box.scrollLeft = mid(from);
  const walk = () => {
    if (!me.isConnected) return;
    if ((!$('#cele').hidden || !$('#cert').hidden) && Date.now() - t0 < 600000) { setTimeout(walk, 250); return; }
    me.style.transform = pinAt(here); gone.style.strokeDashoffset = r1(tot - at[here]);
    box.scrollTo({ left: mid(here), behavior: 'smooth' });
  };
  if (from !== here) setTimeout(walk, 500);
  if (g.jm !== here) { g.jm = here; RS.save(); }
}
R_.home = function () {
  goLeave();
  updateStars();
  $('#stDays').textContent = RS.streak();
  const b = bestWpm(); $('#stBest').textContent = b || '–';
  homeSetup();
  const g = goDay(), st = goStory(), steps = goSteps(), fin = g.fin === g.d, nx = steps.find(x => !g.done[x.k]);
  const started = steps.some(x => g.done[x.k]) || !!(g.tk && g.tk.done.some(Boolean));
  const go = $('#startToday');
  go.className = 'btn big ' + (fin ? 'good' : 'yel');
  go.innerHTML = fin ? ico('check') + 'All done for today!' : started && nx ? ico('play') + 'Go on: ' + esc(nx.short) : ico('play') + 'Start today\'s practice';
  go.onclick = () => { if (fin) RS.toast('All done for today! Come back tomorrow.'); else goStart(); };
  $('#goHead').innerHTML = '<div class="goday" style="--sc:' + esc(st ? st.c : '#6b4fd8') + '"><div class="gd-top"><span class="gd-cv">' + ava(g.sd % 2 ? 'sara' : 'ryan') + '</span><div><small>' + (st ? 'Level ' + st.lv + ' story' : 'Claude writes it for you') + '</small><b>' + esc(st ? st.t : 'A new story') + '</b></div><span class="gd-n">Day ' + g.sd + ' of 5</span></div>' +
    '<div class="gd-days">' + DAYS.map((D, i) => { const d = i + 1, c = d < g.sd || (d === g.sd && g.done.story === 1) ? 'ok' : d === g.sd ? 'now' : ''; return '<span class="' + c + '"><i>' + (c === 'ok' ? ico('check') : d) + '</i>' + D.tag + '</span>'; }).join('') + '</div>' +
    '<p class="gd-d">Today: ' + esc(DAYS[g.sd - 1].t) + '</p></div>';
  $('#planList').innerHTML = steps.map((x, i) => { const d = g.done[x.k]; return '<button class="pl' + (d === 1 ? ' done' : d ? ' skip' : '') + '" data-pl="' + i + '"><span class="ic" style="background:' + x.bg + '">' + x.ic + '</span><span><b>' + (i + 1) + '. ' + esc(x.t) + '</b><small>' + esc(x.d) + '</small></span><span class="st">' + (d === 1 ? ico('check') + 'Done' : d ? 'Skipped' : (nx === x ? 'Start' : '') + ico('next')) + '</span></button>'; }).join('');
  $('#planList').onclick = e => { const p = e.target.closest('[data-pl]'); if (p) goStart(steps[+p.dataset.pl].k); };
  $('#goEnd').innerHTML = fin ? '<div class="card godone"><b>' + ico('check') + 'All done for today!</b><p>' + esc(goTomorrow(g)) + '</p><p class="mute">You can still read and play: use the buttons at the bottom.</p></div>' : '';
  drawJourney();
  const learned = Object.keys(P.sec).length, runsAll = Object.values(P.st).flatMap(s => s.runs || []);
  const pbs = Object.values(P.st).reduce((m, s) => m + (s.pb || 0), 0);
  const known = Object.values(P.words).filter(w => w.box >= 2).length;
  const bd = [
    ['First star', P.stars >= 1, 'star'], ['5 secrets', learned >= 5, 'key'], ['Code breaker', learned >= RS.secrets.length, 'key'],
    ['Story reader', RS.stories.some(s => (P.st[s.id] || {}).q != null), 'book'], ['Story star', RS.stories.every(s => (P.st[s.id] || {}).q != null), 'book'],
    ['First timer', runsAll.length >= 1, 'timer'], ['Getting faster', pbs >= 3, 'timer'], ['Sentence builder', Object.keys(P.bld).length >= 15, 'train'],
    ['Word detective', known >= 20, 'spark'], ['3 days in a row', RS.streak() >= 3, 'heart'], ['7 days in a row', RS.streak() >= 7, 'heart']
  ];
  $('#badges').innerHTML = bd.map(([t, on, i]) => '<div class="bdg' + (on ? ' on' : '') + '"><div class="md">' + ico(i) + '</div>' + esc(t) + '</div>').join('');
};
/* the parents' page: where he is, and the days he finished */
R_.parents = function () {
  const g = goDay(), st = goStory(), el = $('#goLog'); if (!el) return;
  const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const fd = s => { const [y, m, d] = s.split('-').map(Number); try { return new Date(y, m - 1, d).toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { return s; } };
  const stars = n => n === 1 ? 'نجمة واحدة' : n === 2 ? 'نجمتان' : ar(n) + (n >= 3 && n <= 10 ? ' نجوم' : ' نجمة');
  const hs = (g.hist || []).slice(-14).reverse();
  el.innerHTML = '<p>الآن: ' + (st ? 'قصة <bdi dir="ltr">' + esc(st.t) + '</bdi>' : 'قصة جديدة يكتبها Claude') + '، اليوم ' + ar(g.sd) + ' من ٥. الأيام المكتملة: ' + ar(g.n || 0) + '. الشهادات: ' + ar((P.certs || []).length) + '.</p>' +
    (hs.length ? '<ul>' + hs.map(x => { const s = storyById(x.s); return '<li>' + esc(fd(x.d)) + ': <bdi dir="ltr">' + esc(s ? s.t : '…') + '</bdi>، يوم ' + ar(x.sd) + ' من ٥، ' + ar(x.k) + ' من ٥ خطوات، ' + stars(x.st) + '</li>'; }).join('') + '</ul>' : '<p class="mute">لم يُكمل يومًا بعد.</p>');
};

/* ---------- SECRETS ---------- */
let openSec = null;
R_.secrets = function () { secList(); if (openSec) renderSecret(secById(openSec)); };
function secList() {
  const n = RS.secrets.length, learned = RS.secrets.filter(s => P.sec[s.id]).length;
  $('#secBar').style.width = (learned / n * 100) + '%';
  $('#secCount').textContent = learned + ' of ' + n + ' learned';
  $('#secGroups').innerHTML = RS.groups.map(g => '<div class="sgrp"><h2>' + esc(g.t) + '</h2><p>' + esc(g.d) + '</p><div class="sgrid">' +
    RS.secrets.filter(s => s.g === g.id).map(s => '<button class="scard c-' + s.cat + '" data-sec="' + s.id + '"><span class="sb">' + esc(s.big.replace(/\|/g, '·')) + '</span><span class="sk">' + (s.type && s.type !== 'heart' ? esc(s.t) : U.mark(s.key, '')) + '</span>' + (P.sec[s.id] ? '<span class="tick">' + ico('check') + '</span>' : '') + '</button>').join('') +
    '</div></div>').join('');
}
$('#secGroups').addEventListener('click', e => { const b = e.target.closest('[data-sec]'); if (b) openSecret(b.dataset.sec); });
function openSecret(id) {
  const s = secById(id); if (!s) return;
  openSec = id; $('#secHead').hidden = true; $('#secList').hidden = true; $('#secDetail').hidden = false;
  renderSecret(s); window.scrollTo(0, 0);
}
function closeSecret() { openSec = null; SP.stop(); if (EAR.on) EAR.stop(); $('#secHead').hidden = false; $('#secList').hidden = false; $('#secDetail').hidden = true; secList(); }
let secMic = false;
const TAGF = { y: v => v === 'y' ? 'says y' : 'says ' + v, oo: v => v + ' oo', ed: v => 'says ' + v };
function magicMark(w) { return U.mark(w.replace(/([aeiou])([^aeiou])e$/, '{$1}$2{e}'), 'c-magic'); }
function renderSecret(s) {
  const idx = RS.secrets.indexOf(s), who = RS.tx.teller(idx), next = RS.secrets[idx + 1];
  VO.prefetch(['sec-' + s.g]);
  let h = '<button class="backb" data-back>' + ico('back') + 'All secrets</button>' +
    '<div class="shead c-' + s.cat + '"><div class="sb" style="font-size:' + (s.big.length > 8 ? 26 : s.big.length > 4 ? 32 : 40) + 'px">' + esc(s.big.replace(/\|/g, '·')) + '</div><div><h1>' + esc(s.t) + '</h1><p>' + esc(s.sound) + '</p>' + (P.sec[s.id] ? '<p style="color:var(--good);font-weight:700">' + ico('check') + ' Learned</p>' : '') + '</div></div>' +
    '<div class="says">' + ava(who) + '<div class="bub">' + esc(s.rule) + '<div><button class="btn pri sm" data-say>' + ico('sound') + 'Listen to ' + NAME[who] + '</button></div></div></div>' +
    (s.tip ? '<div class="note tip"><b>Tip:</b>' + esc(s.tip) + '</div>' : '') +
    (s.watch ? '<div class="note watch"><b>Watch out:</b>' + esc(s.watch) + '</div>' : '') +
    (S.ar && s.ar ? '<div class="note ar" lang="ar" style="background:var(--panel)">' + esc(s.ar) + '</div>' : '');
  const seen = P.seen[s.id] || {};
  if (!s.type || s.type === 'heart') {
    if (s.pairs) h += '<div class="sec-h"><h3>Add the magic e</h3><small>Tap to hear both words</small></div><div class="pairs">' + s.pairs.map(([a, b]) => '<button class="wbtn" data-pair="' + a + '|' + b + '"><span>' + esc(a) + '</span><span class="arw">→</span><span>' + magicMark(b) + '</span></button>').join('') + '</div>';
    h += '<div class="sec-h"><h3>' + (s.type === 'heart' ? 'Learn them by heart' : 'Read it, then tap to check') + '</h3><small>' + (secMic ? 'Tap a word, then read it to the microphone.' : 'Say it out loud first!') + '</small></div>' +
      '<div class="micbar"><button class="tg' + (secMic ? ' on' : '') + '" data-mm aria-pressed="' + secMic + '">' + ico('mic') + (secMic ? ' Microphone on' : ' Read to the microphone') + '</button></div><div class="wgrid c-' + s.cat + '">' +
      s.words.map(w => { const p = U.plain(w), t = s.tags && s.tags[p.toLowerCase()]; return '<button class="wbtn' + (seen[p] ? ' read' : '') + '" data-w="' + esc(p) + '"><span>' + U.mark(w, '') + '</span>' + (t ? '<small>' + esc((TAGF[s.id] || (v => v))(t)) + '</small>' : '') + '</button>'; }).join('') + '</div>';
    if (s.type === 'heart') h += '<div class="row" style="margin-top:12px"><button class="btn" data-drill="' + s.id + '">' + ico('timer') + 'Speed drill with these words</button></div>';
    if (s.sent) h += '<div class="sec-h"><h3>Read the sentences</h3><small>Read it, then tap the microphone or listen</small></div>' + s.sent.map((x, i) => '<div class="sline c-' + s.cat + '"><span style="flex:1">' + U.mark(x, '') + '</span><button class="ibtn mic" data-msent="' + i + '" aria-label="Read it to the microphone">' + ico('mic') + '</button><button class="ibtn" data-sent="' + i + '" aria-label="Hear the sentence">' + ico('sound') + '</button></div><div data-mres="' + i + '"></div>').join('');
  } else if (s.type === 'chunks' || s.type === 'plan') {
    if (s.steps) h += '<ol class="steps">' + s.steps.map(x => '<li>' + esc(x) + '</li>').join('') + '</ol>';
    h += '<div class="sec-h"><h3>Chunk it, then blend it</h3><small>Tap each chunk</small></div>' + s.items.map((it, i) => '<div class="citem"><div><div class="chunkrow" style="justify-content:flex-start">' + it.c.map((c, j) => '<button class="chk" data-ch="' + i + '|' + j + '">' + esc(c) + '</button>').join('') + '</div><div class="whole" data-whole="' + i + '" style="opacity:.25">' + esc(it.w) + '</div></div><button class="btn pri sm" data-clap="' + i + '">' + ico('play') + 'Blend</button></div>').join('');
  } else if (s.type === 'compound') {
    h += '<div class="sec-h"><h3>Join the words</h3><small>Tap Join</small></div>' + s.pairs.map(([a, b], i) => '<div class="citem"><div class="whole">' + esc(a) + ' + ' + esc(b) + ' = <b class="mk c-big" data-jw="' + i + '">?</b></div><button class="btn sm" data-join="' + i + '">Join</button></div>').join('');
  } else if (s.type === 'prefix') {
    h += '<div class="sec-h"><h3>Start chunk + word</h3></div>' + s.items.map(it => '<div class="citem"><div><div class="whole"><b class="mk c-end">' + esc(it.p) + '</b>' + esc(it.b) + '</div><div class="mute">' + esc(it.m) + '</div></div><button class="ibtn" data-pw="' + esc(it.p + it.b) + '" aria-label="Hear it">' + ico('sound') + '</button></div>').join('');
  } else if (s.type === 'suffix') {
    h += '<div class="sec-h"><h3>Word + end chunk</h3></div>' + s.items.map(it => '<div class="citem"><div><div class="whole">' + esc(it.b) + '<b class="mk c-end">' + esc(it.w.slice(it.b.length)) + '</b></div><div class="mute">' + esc(it.m) + '</div></div><button class="ibtn" data-pw="' + esc(it.w) + '" aria-label="Hear it">' + ico('sound') + '</button></div>').join('');
  }
  const qk = s.quiz ? 'listen' : s.count ? 'count' : 'mq';
  h += '<div class="sec-h"><h3>' + (qk === 'listen' ? 'Listen and choose' : qk === 'count' ? 'How many chunks?' : 'What does it mean?') + '</h3><small>' + (qk === 'listen' ? 'Tap the word you hear' : qk === 'count' ? 'Clap the word, then choose' : 'Choose the meaning') + '</small></div><div class="quiz" id="quizBox"></div>';
  h += '<div class="nextrow"><button class="btn" data-back>All secrets</button>' + (next ? '<button class="btn pri" data-next="' + next.id + '">Next secret: ' + esc(next.t) + ico('next') + '</button>' : '') + '</div>';
  const body = $('#secBody'); body.innerHTML = h;
  let items;
  if (qk === 'listen') items = U.shuffle(s.quiz).slice(0, 4).map(q => ({ say: q[0], a: q[0], opts: U.shuffle(q) }));
  else if (qk === 'count') items = U.shuffle(s.count).slice(0, 4).map(([w, n]) => ({ show: w, say: w, a: String(n), opts: ['1', '2', '3', '4'] }));
  else items = U.shuffle(s.mq).slice(0, 4).map(q => ({ show: s.type === 'compound' ? q.q : '', q: s.type === 'compound' ? 'Which two words make it?' : q.q, a: q.a, opts: U.shuffle([q.a].concat(q.o)) }));
  runQuiz($('#quizBox', body), items, qk, (score, n, again) => {
    const ok = score >= n - 1, box = $('#quizBox', body);
    if (ok && !P.sec[s.id]) { P.sec[s.id] = 1; RS.save(); celebrate(T_.secret, s.t + ': ' + score + ' of ' + n + ' right the first time.', 3, who); }
    else if (ok) celebrate(T_.practice, score + ' of ' + n + ' right the first time.', 0, who);
    // today's practice: the step is done when he passes, or after a second try; a secret he has not learned comes back tomorrow
    let later = false;
    if (goIs('secret') && P.go.sec === s.id) {
      P.go.tries = (P.go.tries || 0) + 1; RS.save();
      if (ok || P.go.tries >= 2 || P.go.secRv) { later = !ok && !P.go.secRv; goStepDone('secret', later ? { title: T_.practice, sub: 'We will practice this secret again tomorrow.' } : null); }
    }
    box.innerHTML = '<p class="qmsg" style="font-size:19px">' + (ok ? 'You know this secret! ' + score + ' of ' + n + '.' : later ? 'Good practice! You got ' + score + ' of ' + n + '. We will practice this secret again tomorrow.' : 'Good practice! You got ' + score + ' of ' + n + '. Try again to learn this secret.') + '</p><div class="row c"><button class="btn" data-again>' + ico('redo') + 'Try again</button>' + (next ? '<button class="btn pri" data-next="' + next.id + '">Next secret' + ico('next') + '</button>' : '') + '</div>';
    $('[data-again]', box).onclick = ev => { ev.stopPropagation(); renderSecret(s); $('#quizBox').scrollIntoView({ block: 'center' }); };
  });
  const seenW = w => { (P.seen[s.id] || (P.seen[s.id] = {}))[w] = 1; RS.save(); };
  const arTag = (el, ws) => { if (!el || el.querySelector('.wa')) return; const a = ws.map(arOf).filter(Boolean).join(' · '); if (a) el.insertAdjacentHTML('beforeend', '<span class="wa" lang="ar">' + esc(a) + '</span>'); };
  body.onclick = e => {
    const fx = e.target.closest('[data-fix]'); if (fx) { say(fx.dataset.fix, 'sara'); return; }
    const b = e.target.closest('button'); if (!b || b.closest('#quizBox') && !b.dataset.next) return;
    const d = b.dataset;
    if (d.back != null) closeSecret();
    else if (d.next) openSecret(d.next);
    else if (d.say != null) say(s.say, who);
    else if (d.mm != null) { if (EAR.on) EAR.stop(); secMic = !secMic; if (secMic && !EAR.can()) { secMic = false; micHelp(); } renderSecret(s); }
    else if (d.w && secMic) {
      if (EAR.on) { EAR.stop(); return; }
      $$('.wbtn .mh', body).forEach(x => { if (x.closest('.wbtn') === b) x.remove(); });
      b.classList.remove('m-ok', 'm-bad');
      const pr = micListen(d.w, { word: true });
      if (!EAR.on) return;
      b.classList.add('m-on');
      pr.then(r => {
        b.classList.remove('m-on'); if (!r) return;
        const ok = r.right === r.total;
        b.classList.add(ok ? 'm-ok' : 'm-bad');
        if (ok) { b.classList.add('read'); seenW(d.w); }
        else { b.insertAdjacentHTML('beforeend', '<small class="mh">I heard: ' + esc(r.heard || '…') + '</small>'); say(d.w, 'sara'); }
      });
    }
    else if (d.w) { say(d.w, who); b.classList.add('read'); seenW(d.w); arTag(b, [d.w]); }
    else if (d.msent != null) {
      if (EAR.on) { EAR.stop(); return; }
      const i = +d.msent, txt = U.plain(s.sent[i]), out = $('[data-mres="' + i + '"]', body);
      const pr = micListen(txt, { onLive: t => { out.innerHTML = '<p class="heard live">' + (t ? '<b>' + esc(t) + '</b>' : 'Listening… read the sentence.') + '</p>'; } });
      if (!EAR.on) return;
      b.classList.add('on'); out.innerHTML = '<p class="heard live">Listening… read the sentence.</p>';
      pr.then(r => { b.classList.remove('on'); if (!r) { out.innerHTML = ''; return; } out.innerHTML = resBox(r); sayFixes(r); });
    }
    else if (d.pair) { const [a, c] = d.pair.split('|'); say(RS.tx.pair(a, c), who); arTag(b, [a, c]); }
    else if (d.sent != null) say(U.plain(s.sent[+d.sent]), who);
    else if (d.ch) { const [i, j] = d.ch.split('|').map(Number), it = s.items[i]; say((it.s || it.c)[j], who); }
    else if (d.clap != null) { const it = s.items[+d.clap]; say(RS.tx.clap(it), who); const w = $('[data-whole="' + d.clap + '"]', body); if (w) { w.style.opacity = 1; arTag(w, [it.w]); } }
    else if (d.join != null) { const [a, c] = s.pairs[+d.join]; $('[data-jw="' + d.join + '"]', body).textContent = a + c; say(RS.tx.join(a, c), who); arTag($('.whole', b.closest('.citem')), [a + c]); }
    else if (d.pw) { say(d.pw, who); arTag($('.whole', b.closest('.citem')), [d.pw]); }
    else if (d.drill) goTo('read', () => { readTab('speed'); openDrill(d.drill); });
  };
}

/* ---------- READER (stories and my text) ----------
   cfg.tasks (today's practice): the story day's tasks in order, each {m: mode or 'q' for the questions, t, info, role,
   show}; cfg.tdone marks the ones done today (saved), cfg.onEnd() runs when all are done, cfg.onQ() shows the questions,
   cfg.plain starts with the secret colors off. Without tasks, the five mode tabs are free to choose. */
function Reader(host, cfg) {
  const T = cfg.tasks || null, TD = cfg.tdone || [];
  const R = { mode: cfg.mode || 'listen', role: 'ryan', active: false, playing: false, paused: false, phase: '', i: 0, t0: 0, tick: null, run: null, mres: null, live: '', listening: false, mline: {}, colors: cfg.plain ? false : S.colors, ti: 0 };
  const L = cfg.lines.map(x => {
    if (x[0] === 'scene') return { scene: true, text: x[1] };
    const raw = x[1], text = U.lineText(raw);
    return { who: x[0], raw, text, words: U.tokens(text), lang: cfg.lang };
  });
  const SPK = L.map((l, i) => l.scene ? -1 : i).filter(i => i >= 0);
  const total = SPK.reduce((n, i) => n + L[i].words.length, 0);
  const mine = li => cfg.kind === 'story' ? L[li].who === R.role : SPK.indexOf(li) % 2 === 1;
  /* today's tasks: the first one not done yet, the one after it, and moving to one */
  const openTask = skip => T.findIndex((_, k) => k !== skip && !TD[k]);
  function useTask(k) {
    const t = T[k]; R.ti = k;
    R.mode = t.m; if (t.role) R.role = t.role;
    R.phase = ''; R.active = false; R.playing = false; R.listening = false; R.mres = null; R.mline = {};
    if (t.m === 'q' && cfg.onQ) cfg.onQ();
  }
  function taskDone() { TD[R.ti] = 1; RS.save(); }
  if (T) { const k = openTask(-1); useTask(k < 0 ? 0 : k); }
  function lineHTML(l, li) {
    let k = 0, h = '';
    l.raw.split('|').map(x => x.trim()).filter(Boolean).forEach((ph, pi) => {
      if (pi) h += ' <span class="pb">/</span> ';
      let p = 0;
      U.tokens(ph).forEach(t => {
        h += esc(ph.slice(p, t.s));
        const lw = U.clean(t.w), hard = cfg.words[lw];
        const cc = hard && hard.ch && hard.ch.join('') === lw ? hard.ch : null;
        h += '<span class="w' + (hard ? ' hard' : '') + '" data-l="' + li + '" data-k="' + k + '">' + PH.wordHTML(t.w, { colors: R.colors, chunks: S.chunks, curChunks: cc }) + '</span>';
        p = t.e; k++;
      });
      h += esc(ph.slice(p));
    });
    return h;
  }
  function linesHTML() {
    return L.map((l, i) => {
      if (l.scene) return '<div class="scene">— ' + esc(l.text) + ' —</div>';
      const me = R.mode === 'turns' && mine(i);
      return '<div class="rl who-' + (me ? 'me' : l.who) + '" data-i="' + i + '"><button class="ava" data-av="' + i + '" aria-label="Hear ' + NAME[l.who] + '">' + ava(l.who) + '</button><div><div class="nm">' + (me ? 'You (' + NAME[l.who] + ')' : NAME[l.who]) + '</div><p class="tx">' + lineHTML(l, i) + '</p></div></div>';
    }).join('');
  }
  const INFO = {
    listen: 'Listen and follow the words with your finger. Tap a face to start from that line.',
    echo: 'Sara or Ryan reads one line. Then you read the same line, the same way.',
    turns: cfg.kind === 'story' ? 'Choose who you are. Sara or Ryan reads the other lines. You read yours!' : 'Sara reads one line. You read the next line. Take turns!',
    solo: 'Read each line by yourself. Tap Check if you need help.',
    timer: 'Read everything out loud. Try to beat your best time! Then a grown-up can tap any word you missed.'
  };
  function draw() {
    const done = cfg.prog || {}, first = T ? openTask(-1) : -1;
    const bar = T ? '<div class="modes gotasks" style="--n:' + T.length + '" aria-label="Today\'s reading">' + T.map((t, k) => '<button data-gt="' + k + '" class="' + (k === R.ti ? 'on' : '') + '"' + (!TD[k] && k !== first && k !== R.ti ? ' disabled' : '') + '>' + (k + 1) + '. ' + esc(t.t) + (TD[k] ? '<i class="ok"></i>' : '') + '</button>').join('') + '</div>'
      : '<div class="modes" role="tablist" aria-label="Reading modes">' + MODES.map(m => '<button role="tab" data-m="' + m.id + '" class="' + (R.mode === m.id ? 'on' : '') + '">' + m.t + (done[m.id] || (m.id === 'timer' && (cfg.store.runs || []).length) ? '<i class="ok"></i>' : '') + '</button>').join('') + '</div>';
    host.innerHTML = bar + '<p class="minfo">' + esc((T && T[R.ti].info) || INFO[R.mode] || '') + '</p>' +
      '<div class="tools"><button class="tg' + (R.colors ? ' on' : '') + '" data-tg="colors">Secret colors</button><button class="tg' + (S.chunks ? ' on' : '') + '" data-tg="chunks">Chunks</button>' + (cfg.kind === 'story' ? '<button class="tg' + (S.phr ? ' on' : '') + '" data-tg="phr">Phrases</button>' : '') + '<button class="tg" data-tg="minus" aria-label="Smaller text">A−</button><button class="tg" data-tg="plus" aria-label="Bigger text">A+</button></div>' +
      '<div class="rlines s' + S.size + (S.phr ? ' phr' : '') + '">' + linesHTML() + '</div><div class="rres"></div>';
    if (R.mode === 'timer' && R.phase === 'review') result();
    ctl();
  }
  const lineEl = i => $('.rl[data-i="' + i + '"]', host);
  function clearW() { $$('.w.hw', host).forEach(e => e.classList.remove('hw')); }
  function clearAll() { $$('.rl.cur,.rl.you', host).forEach(e => e.classList.remove('cur', 'you')); clearW(); R.prompt = ''; }
  function focusLine(i, cls) { $$('.rl', host).forEach(e => { e.classList.remove('cur', 'you'); }); const el = lineEl(i); if (el) { el.classList.add(cls); const r = el.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - 170) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } clearW(); }
  function hw(i, k) { clearW(); const el = $('.rl[data-i="' + i + '"] .w[data-k="' + k + '"]', host); if (el) el.classList.add('hw'); }
  function you(i, text) { R.prompt = text || 'Your turn! Read it out loud.'; R.mres = null; R.live = ''; focusLine(i, 'you'); }
  /* the microphone's marks on a line: green underline for a right word, red for a wrong or missed one */
  function clearMarks(i) {
    $$('.rl[data-i="' + i + '"] .w', host).forEach(e => e.classList.remove('mk-ok', 'mk-bad', 'mk-miss'));
    const hd = $('.rl[data-i="' + i + '"] .heard', host); if (hd) hd.remove();
  }
  function showMarks(i, res) {
    clearMarks(i);
    const ws = $$('.rl[data-i="' + i + '"] .w', host);
    res.words.forEach((w, k) => { if (ws[k]) ws[k].classList.add('mk-' + w.st); });
    const tx = $('.rl[data-i="' + i + '"] .tx', host);
    if (tx) tx.insertAdjacentHTML('afterend', '<p class="heard">I heard: <b>' + esc(res.heard || '…') + '</b></p>');
  }
  function micLine() {
    const li = SPK[R.i]; if (li == null || !R.active) return;
    clearMarks(li); R.mres = null; R.live = '';
    const pr = micListen(L[li].text, { onLive: t => { R.live = t; const el = $('#ctl .live'); if (el) el.textContent = t ? '“' + t + '”' : 'Listening… read the line.'; } });
    if (!EAR.on) return;
    R.listening = true; ctl();
    pr.then(res => {
      R.listening = false;
      if (!R.active || SPK[R.i] !== li) { ctl(); return; }
      if (!res) { ctl(); return; }
      showMarks(li, res);
      R.mline[li] = { right: res.right, total: res.total };
      R.mres = micSummary(res); ctl();
      if (res.right === res.total) setTimeout(() => { if (R.active && SPK[R.i] === li && R.mres && !EAR.on) { R.i++; step(); } }, 1400);
      else sayFixes(res, k => { if (k < 0) clearW(); else hw(li, k); });
    });
  }
  const okEnd = r => ['completed', 'none', 'muted', 'error', 'unavailable', 'upstream_error', 'rate_limited'].includes(r);
  function playFrom(start) {
    const idx = SPK.filter(i => i >= start); if (!idx.length) return;
    R.playing = true; R.paused = false; ctl();
    speak(idx.map(i => L[i]), {
      onLine: j => focusLine(idx[j], 'cur'),
      onWord: (j, k) => hw(idx[j], k),
      onDone: r => { R.playing = false; R.paused = false; clearAll(); ctl(); if (r === 'completed' && start === SPK[0]) complete('listen'); }
    }, { lang: cfg.lang });
  }
  function step() {
    if (!R.active) return;
    if (R.i >= SPK.length) { const m = R.mode; R.active = false; clearAll(); ctl(); complete(m); return; }
    const li = SPK[R.i];
    if (R.mode === 'solo') { R.phase = 'you'; you(li, 'Read this line. Tap Check if you need help.'); ctl(); return; }
    if (R.mode === 'turns' && mine(li)) { R.phase = 'you'; you(li, 'Your line! Read it out loud.'); ctl(); return; }
    R.phase = 'listen'; R.prompt = ''; R.mres = null; focusLine(li, 'cur'); ctl();
    speak([L[li]], {
      onWord: (j, k) => hw(li, k),
      onDone: r => {
        if (!R.active || SPK[R.i] !== li) return;
        if (!okEnd(r)) { R.active = false; clearAll(); ctl(); return; }
        if (R.mode === 'echo') { R.phase = 'you'; you(li, 'Your turn! Read the same line.'); ctl(); }
        else { R.i++; step(); }
      }
    }, { lang: cfg.lang });
  }
  function startTimer() {
    SP.stop(); clearAll(); $$('.w.err', host).forEach(e => e.classList.remove('err'));
    R.phase = 'run'; R.t0 = performance.now(); $('.rres', host).innerHTML = '';
    ctl(); clearInterval(R.tick);
    R.tick = setInterval(() => { const el = $('#tmv'); if (el) el.textContent = U.fmtTime((performance.now() - R.t0) / 1000); }, 250);
    const first = lineEl(SPK[0]); if (first) first.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  function stopTimer() {
    clearInterval(R.tick); const secs = (performance.now() - R.t0) / 1000;
    if (secs < total * 0.25) { R.phase = ''; ctl(); RS.toast('That was too fast! Read every word out loud, then tap I finished.'); return; }
    const runs = cfg.store.runs || (cfg.store.runs = []);
    const prev = bestOf(runs), wpm = Math.round(total / (secs / 60));
    R.run = { d: U.today(), s: Math.round(secs), w: wpm, c: wpm, a: 100, e: 0 };
    runs.push(R.run); if (runs.length > 30) runs.shift();
    R.prev = prev; R.phase = 'review'; ctl(); result();
    let n = 1, t = T_.great, sub = 'You read ' + total + ' words in ' + U.fmtTime(secs) + '.';
    if (prev && wpm > prev) { n = 3; t = T_.best; sub = (wpm - prev) + ' more words a minute than before. You are getting faster!'; cfg.store.pb = (cfg.store.pb || 0) + 1; }
    else if (prev) sub = 'Your best is ' + prev + ' words a minute. Read it again and you will get faster!';
    RS.save();
    celebrate(t, sub, n);
    if (cfg.onSave) cfg.onSave();
    if (T && T[R.ti].m === 'timer') {
      // today's practice: a second timer task starts from here (Read it again); the questions wait for "Next" below
      taskDone(); const nx = openTask(-1);
      if (nx < 0) { draw(); if (cfg.onEnd) cfg.onEnd(); }
      else { if (T[nx].m === 'timer') R.ti = nx; draw(); }
    }
  }
  function result() {
    const r = R.run; if (!r) return;
    const runs = (cfg.store.runs || []).slice(-6), mx = Math.max(1, ...runs.map(x => x.c || x.w)), best = bestOf(cfg.store.runs);
    $('.rres', host).innerHTML = '<div class="res"><div class="big3"><div><b>' + U.fmtTime(r.s) + '</b><span>time</span></div><div><b>' + (r.c || r.w) + '</b><span>words a minute</span></div><div><b>' + r.a + '%</b><span>correct</span></div></div>' +
      '<p class="msg">' + (r.e ? r.e + ' word' + (r.e > 1 ? 's' : '') + ' to practice. Tap them below to hear them.' : 'Grown-up: tap any word he missed, to count it.') + '</p>' +
      '<div class="runs">' + runs.map(x => '<div class="run' + ((x.c || x.w) === best ? ' best' : '') + '"><span>' + esc(x.d.slice(5)) + '</span><div class="rb"><i style="width:' + Math.round((x.c || x.w) / mx * 100) + '%"></i></div><b>' + (x.c || x.w) + '</b></div>').join('') + '</div>' +
      (r.e ? '<div class="warm">' + $$('.w.err', host).map(e => '<button class="wchip" data-ew="' + esc(e.textContent.replace(/·/g, '')) + '">' + esc(e.textContent.replace(/·/g, '')) + '</button>').join('') + '</div>' : '') + '</div>';
  }
  function markErr(el) {
    el.classList.toggle('err'); const e = $$('.w.err', host).length, r = R.run;
    r.e = e; r.a = Math.max(0, Math.round((total - e) / total * 100)); r.c = Math.round((total - e) / (r.s / 60));
    RS.save(); result(); ctl();
  }
  function complete(m) {
    const prog = cfg.prog; if (!prog) return;
    const first = !prog[m]; prog[m] = 1; RS.save();
    const pts = { listen: 1, echo: 2, turns: 2, solo: 2 }[m] || 1;
    let msg = { listen: 'You listened to the whole story.', echo: 'You read every line after ' + (cfg.kind === 'story' ? 'Sara and Ryan' : 'Sara') + '.', turns: 'You read your part. Like a real actor!', solo: 'You read it all by yourself!' }[m];
    const ml = Object.values(R.mline); R.mline = {};
    if (ml.length) { const a = ml.reduce((n, x) => n + x.right, 0), b = ml.reduce((n, x) => n + x.total, 0); msg += ' The microphone heard ' + a + ' of ' + b + ' words right.'; }
    if (T) {
      // show day: the grown-up claps first; otherwise on to the next of today's tasks
      if (T[R.ti].show) { R.phase = 'clap'; ctl(); return; }
      const nx = openTask(R.ti);
      celebrate(U.pick(RS.cheer), msg + (nx >= 0 ? ' Next: ' + T[nx].t + '.' : ''), first ? pts : 0);
      taskDone();
      if (nx >= 0) { useTask(nx); draw(); } else { draw(); if (cfg.onEnd) cfg.onEnd(); }
      return;
    }
    const nx = { listen: 'echo', echo: 'turns', turns: 'solo', solo: 'timer' }[m];
    celebrate(U.pick(RS.cheer), msg + (nx ? ' Next: ' + MODES.find(x => x.id === nx).t + '.' : ''), first ? pts : 0);
    if (nx) { R.mode = nx; R.phase = ''; draw(); }
  }
  function ctl() {
    if (active !== api) return;
    const c = $('#ctl'); let h = '';
    const m = R.mode, chooser = cfg.kind === 'story' && (!T || T[R.ti].show);
    if (R.phase === 'clap') {
      h = '<p class="say">Grown-up: how was the show?</p>' + [1, 2, 3].map(n => '<button class="btn' + (n === 3 ? ' yel' : '') + '" data-c="clap' + n + '">' + '<svg class="i" style="color:#e0b800"><use href="#i-star"/></svg>'.repeat(n) + ['', 'Good', 'Great', 'Amazing!'][n] + '</button>').join('');
    } else if (m === 'q') {
      h = '<p class="say">' + (TD[R.ti] ? 'You answered the questions!' : 'Now answer the questions below the story.') + '</p><button class="btn pri big" data-c="toq">' + ico('next') + 'Questions</button>';
    } else if (m === 'listen') {
      h = !R.playing ? '<button class="btn pri big" data-c="play">' + ico('play') + 'Listen</button>' :
        '<button class="btn big" data-c="' + (R.paused ? 'resume' : 'pause') + '">' + ico(R.paused ? 'play' : 'pause') + (R.paused ? 'Go on' : 'Pause') + '</button><button class="btn big" data-c="stop">' + ico('stop') + 'Stop</button>';
      h += '<button class="btn' + (S.rate < 0.85 ? ' yel' : '') + '" data-c="speed" aria-pressed="' + (S.rate < 0.85) + '">' + ico('slow') + 'Slow</button>';
    } else if (m === 'echo' || m === 'turns' || m === 'solo') {
      if (!R.active) {
        if (m === 'turns' && chooser) h += '<div class="vchips"><button data-c="role-sara" class="' + (R.role === 'sara' ? 'on' : '') + '">I am Sara</button><button data-c="role-ryan" class="' + (R.role === 'ryan' ? 'on' : '') + '">I am Ryan</button></div>';
        h += '<button class="btn pri big" data-c="start">' + ico('play') + 'Start</button>';
      } else if (R.phase === 'listen') h = '<span class="mute" style="font-weight:600">Listen…</span><button class="btn big" data-c="stop">' + ico('stop') + 'Stop</button>';
      else if (R.listening) h = '<p class="live">' + esc(R.live ? '“' + R.live + '”' : 'Listening… read the line.') + '</p><button class="btn mic big on" data-c="mic">' + ico('stop') + 'I finished</button>';
      else h = (R.mres ? '<p class="mres ' + (R.mres.good ? 'good' : 'try') + '">' + esc(R.mres.t) + '</p>' : R.prompt ? '<p class="say">' + esc(R.prompt) + '</p>' : '') +
        '<button class="btn mic big" data-c="mic">' + ico('mic') + (R.mres ? 'Read again' : 'Read to me') + '</button>' +
        '<button class="btn" data-c="help">' + ico('sound') + (m === 'echo' ? 'Hear again' : m === 'solo' ? 'Check' : 'Help me') + '</button><button class="btn pri" data-c="next">' + ico('check') + (m === 'echo' ? 'I read it' : m === 'solo' ? 'Next line' : 'Done') + '</button><button class="btn" data-c="stop" aria-label="Stop">' + ico('stop') + '</button>';
    } else if (m === 'timer') {
      const nx = T ? openTask(-1) : -1, again = T && R.phase === 'review' && !TD[R.ti];
      h = R.phase === 'run' ? '<span class="tm" id="tmv">0:00</span><button class="btn pri big" data-c="tstop">' + ico('stop') + 'I finished</button>' :
        '<button class="btn pri big" data-c="tstart">' + ico('timer') + (again ? 'Beat your time!' : R.phase === 'review' ? 'Read it again' : 'Start the timer') + '</button>' + (bestOf(cfg.store.runs) ? '<span class="mute" style="font-weight:600">Best: ' + bestOf(cfg.store.runs) + ' words a minute</span>' : '');
      if (R.phase === 'review' && nx >= 0 && T[nx].m === 'q') h += '<button class="btn yel big" data-c="gonext">Next: ' + esc(T[nx].t) + ico('next') + '</button>';
    }
    c.innerHTML = h; c.hidden = false; document.body.classList.add('ctl-on');
  }
  function onCtl(a) {
    if (a === 'play') { if (!canSpeak()) { RS.toast('Sound is not available here.'); return; } playFrom(SPK[0]); }
    else if (a === 'pause') { SP.pause(); R.paused = true; ctl(); }
    else if (a === 'resume') { SP.resume(); R.paused = false; ctl(); }
    else if (a === 'stop') { if (EAR.on) EAR.stop(); R.active = false; R.playing = false; R.listening = false; SP.stop(); clearAll(); ctl(); }
    else if (a === 'mic') { if (EAR.on) { EAR.stop(); return; } micLine(); }
    else if (a === 'speed') { SP.setRate(S.rate < 0.85 ? 0.9 : 0.75); ctl(); if (R.playing) RS.toast('The new speed starts with the next line.'); }
    else if (a === 'start') { SP.stop(); R.active = true; R.i = 0; step(); }
    else if (a === 'next') { if (EAR.on) EAR.stop(); R.i++; step(); }
    else if (a === 'help') { const li = SPK[R.i]; speak([L[li]], { onWord: (j, k) => hw(li, k), onDone: () => clearW() }, { lang: cfg.lang }); }
    else if (a.startsWith('role-')) { R.role = a.slice(5); draw(); }
    else if (a === 'tstart') startTimer();
    else if (a === 'tstop') stopTimer();
    else if (a === 'gonext') { const nx = openTask(-1); if (nx >= 0) { useTask(nx); draw(); } }
    else if (a === 'toq') { if (cfg.onQ) cfg.onQ(); }
    else if (a.startsWith('clap')) {
      const n = +a.slice(4); R.phase = ''; taskDone(); ctl();
      celebrate(T_.show, ['', 'Good reading!', 'Great reading!', 'Amazing! You read like a real actor!'][n] + ' You finished “' + cfg.title + '”.', n);
      if (cfg.onEnd) cfg.onEnd({ show: n });
    }
  }
  host.onclick = e => {
    const t = e.target;
    const gt = t.closest('[data-gt]');
    if (gt) { if (gt.disabled) return; if (EAR.on) EAR.stop(); SP.stop(); clearInterval(R.tick); R.run = null; useTask(+gt.dataset.gt); clearAll(); draw(); return; }
    const mb = t.closest('[data-m]');
    if (mb) { if (EAR.on) EAR.stop(); SP.stop(); R.active = false; R.playing = false; R.listening = false; clearInterval(R.tick); R.mode = mb.dataset.m; R.phase = ''; R.run = null; R.mline = {}; clearAll(); draw(); return; }
    const tg = t.closest('[data-tg]');
    if (tg) {
      const k = tg.dataset.tg;
      if (k === 'minus') S.size = Math.max(1, S.size - 1); else if (k === 'plus') S.size = Math.min(4, S.size + 1);
      else if (k === 'colors') { R.colors = !R.colors; if (!cfg.plain) S.colors = R.colors; } else S[k] = !S[k];
      RS.saveS(); SP.stop(); R.active = false; R.playing = false; draw(); return;
    }
    const ew = t.closest('[data-ew]'); if (ew) { openWord(ew.dataset.ew, { lang: cfg.lang, words: cfg.words }); return; }
    const w = t.closest('.w');
    if (w) {
      if (R.mode === 'timer' && R.phase === 'review') { markErr(w); return; }
      if (R.mode === 'timer' && R.phase === 'run') return;
      const l = L[+w.dataset.l], tok = l.words[+w.dataset.k];
      if (R.playing) { R.playing = false; R.paused = false; ctl(); }
      openWord(tok.w, { who: l.who, sentence: l.text, words: cfg.words, lang: cfg.lang });
      return;
    }
    const av = t.closest('[data-av]');
    if (av) {
      const i = +av.dataset.av;
      if (R.mode === 'listen') playFrom(i);
      else if (!(R.mode === 'timer' && R.phase === 'run')) speak([L[i]], { onLine: () => focusLine(i, 'cur'), onWord: (j, k) => hw(i, k), onDone: () => { if (!R.active) clearAll(); else clearW(); } }, { lang: cfg.lang });
    }
  };
  const api = {
    ctl: onCtl,
    redraw: () => { SP.stop(); R.active = false; R.playing = false; draw(); },
    destroy: () => { if (EAR.on) EAR.stop(); clearInterval(R.tick); R.active = false; R.playing = false; R.listening = false; if (active === api) { active = null; hideCtl(); } },
    /* today's practice: the story's questions were all answered */
    qDone: () => {
      if (!T) return;
      const k = T.findIndex(t => t.m === 'q'); if (k < 0) return;
      TD[k] = 1; RS.save();
      const nx = openTask(-1);
      if (nx >= 0) { useTask(nx); draw(); } else { ctl(); if (cfg.onEnd) cfg.onEnd(); }
    }
  };
  if (active && active !== api) active.destroy();
  active = api; draw();
  return api;
}
$('#ctl').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b && active) active.ctl(b.dataset.c); });

/* ---------- READ tab ---------- */
let rdTab = 'stories', openStoryId = null;
R_.read = function () { if (openStoryId && storyById(openStoryId)) return; readTab(rdTab); };
function readTab(t, list) {
  rdTab = t; stopDrill();
  $$('#rdSeg button').forEach(b => { const on = b.dataset.rt === t; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
  $('#rdStories').hidden = t !== 'stories'; $('#rdSpeed').hidden = t !== 'speed'; $('#rdWords').hidden = t !== 'words';
  if (t === 'stories') storyList(); else if (t === 'speed') drillList(); else wordsTab(list);
}
$('#rdSeg').addEventListener('click', e => { const b = e.target.closest('[data-rt]'); if (b) readTab(b.dataset.rt); });
function storyCard(st) {
  const p = P.st[st.id] || {}, best = bestOf(p.runs);
  return '<button class="stc" data-story="' + esc(st.id) + '" style="--sc:' + esc(st.c || '#6b4fd8') + '"><div class="cv"><span class="lv">Level ' + st.lv + '</span>' + ava('sara') + ava('ryan') + '</div><div class="bd"><b>' + esc(st.t) + '</b><p>' + esc(st.blurb || '') + '</p><div class="marks">' +
    MODES.slice(0, 4).map(m => '<span class="' + (p[m.id] ? 'on' : '') + '">' + m.t + '</span>').join('') + '<span class="' + (p.q != null ? 'on' : '') + '">Questions</span>' + (best ? '<span class="on">' + best + ' wpm</span>' : '') + '</div></div></button>';
}
const LVTXT = { 1: 'very short sentences (3 to 6 words), present simple, very common words', 2: 'short sentences (4 to 8 words), present simple and present continuous, a few new words', 3: 'sentences of 5 to 10 words, past simple, and, but, so, because', 4: 'sentences of 6 to 14 words, past simple, harder words, because, when, if' };
let genCtl = null;
function storyList() {
  let h = '<div class="stlist">' + RS.stories.map(storyCard).join('') + '</div>';
  if (P.gen.length) h += '<h2 style="margin-top:26px">My new stories</h2><div class="stlist">' + P.gen.map(storyCard).join('') + '</div>';
  if (AI.ok()) {
    const opts = RS.secrets.filter(s => !s.type && s.words).map(s => '<option value="' + s.id + '">' + esc(s.t) + ' (' + esc(s.sound) + ')</option>').join('');
    h += '<div class="gen card" style="margin-top:24px"><b>' + ico('spark') + 'Make a new story</b><p class="mute" style="margin:4px 0 0">Claude writes a new Sara and Ryan story for you.</p>' +
      '<div class="field"><label for="gLv">Level</label><select id="gLv">' + [1, 2, 3, 4].map(n => '<option value="' + n + '"' + (n === 2 ? ' selected' : '') + '>Level ' + n + '</option>').join('') + '</select></div>' +
      '<div class="field"><label for="gSec">Practice this secret</label><select id="gSec">' + opts + '</select></div>' +
      '<div class="field"><label for="gTop">Topic (you can leave it empty)</label><input id="gTop" maxlength="60" placeholder="for example: football, the zoo, camping"></div>' +
      '<div class="row"><button class="btn pri" id="gGo">' + ico('spark') + 'Write the story</button><button class="btn ghost" id="gStop" hidden>Stop</button></div><p class="mute" id="gMsg" style="margin-top:8px"></p></div>';
  }
  $('#rdStoriesIn').innerHTML = h;
  const nxt = RS.secrets.find(s => !P.sec[s.id] && !s.type && s.words); if (nxt && $('#gSec')) $('#gSec').value = nxt.id;
}
$('#rdStoriesIn').addEventListener('click', e => {
  const c = e.target.closest('[data-story]'); if (c) { openStory(c.dataset.story); return; }
  if (e.target.closest('#gGo')) genStory();
  if (e.target.closest('#gStop') && genCtl) genCtl.abort();
});
function cleanStory(r) {
  if (!r || !Array.isArray(r.lines)) return null;
  const lines = r.lines.filter(l => l && (l.who === 'sara' || l.who === 'ryan') && typeof l.text === 'string' && l.text.trim()).slice(0, 20).map(l => [l.who, l.text.trim().slice(0, 300)]);
  if (lines.length < 4) return null;
  const words = (Array.isArray(r.words) ? r.words : []).filter(w => w && typeof w.w === 'string' && typeof w.d === 'string').slice(0, 10).map(w => ({ w: w.w.trim().toLowerCase().slice(0, 30), d: w.d.slice(0, 120), x: String(w.x || '').slice(0, 140), p: String(w.p || '').slice(0, 8) }));
  const qs = (Array.isArray(r.qs) ? r.qs : []).filter(q => q && typeof q.q === 'string' && typeof q.a === 'string' && Array.isArray(q.o)).slice(0, 4).map(q => ({ q: q.q.slice(0, 160), a: q.a.slice(0, 120), o: q.o.filter(x => typeof x === 'string').slice(0, 3).map(x => x.slice(0, 120)) }));
  return { t: String(r.title || 'A new story').slice(0, 60), lines, words, qs };
}
/* Claude writes a new Sara and Ryan story; it is saved in P.gen and returned */
async function writeStory(lv, sec, topic, signal) {
  const ex = sec.words.slice(0, 6).map(U.plain).join(', ');
  const prompt = 'Write a short reading dialogue for a 9-year-old boy who is learning English.\nThe two speakers are friends: Sara (a girl) and Ryan (a boy). They take turns.\nLevel ' + lv + ' of 4: ' + LVTXT[lv] + '.\nTopic: ' + (topic || 'a fun everyday topic for children') + '.\n' +
    'Use many words with this spelling pattern: ' + sec.t + ' (' + sec.sound + '). Examples: ' + ex + '.\nRules: 10 to 14 lines. Simple, correct, natural English. Kind and positive. Only these people: Sara, Ryan, Mom, Dad, the teacher. No music, singing, dancing or magic.\n' +
    'Inside longer lines, mark 1 or 2 natural phrase breaks with " | ".\nChoose 5 to 8 harder words from the story and explain each in very simple English (at most 10 words).\nWrite 3 multiple-choice questions about the story, each with one correct answer and two wrong answers.\n' +
    'Reply with only JSON in this shape:\n{"title":"...","lines":[{"who":"sara","text":"..."},{"who":"ryan","text":"..."}],"words":[{"w":"word as written in the story","d":"simple meaning","x":"short example sentence","p":"one emoji"}],"qs":[{"q":"question","a":"correct answer","o":["wrong answer","wrong answer"]}]}';
  const r = cleanStory(await AI.json(prompt, { signal, cache: false }));
  if (!r) throw { code: 'invalid_json' };
  const st = { id: 'g' + Date.now().toString(36), t: r.t, lv, c: '#6b4fd8', blurb: 'Practice: ' + sec.t + (topic ? ' · ' + topic : ''), lines: r.lines, words: r.words, qs: r.qs, build: [], gen: 1 };
  P.gen.unshift(st); P.gen = P.gen.slice(0, 20); RS.save();
  return st;
}
const nextSecretWithWords = () => RS.secrets.find(s => !P.sec[s.id] && !s.type && s.words) || U.pick(RS.secrets.filter(s => !s.type && s.words));
async function genStory() {
  const lv = +$('#gLv').value, sec = secById($('#gSec').value), topic = $('#gTop').value.trim().slice(0, 60);
  const msg = $('#gMsg'), go = $('#gGo'), stop = $('#gStop');
  go.disabled = true; stop.hidden = false; msg.textContent = 'Sara and Ryan are writing a new story… this can take up to a minute.';
  genCtl = new AbortController();
  try {
    const st = await writeStory(lv, sec, topic, genCtl.signal);
    openStory(st.id);
  } catch (e) {
    if ($('#gMsg')) { $('#gMsg').textContent = AI.msg(e); $('#gGo').disabled = false; $('#gStop').hidden = true; }
  } finally { genCtl = null; }
}
/* today's practice, after the six stories: he picks what the new story is about, and Claude writes it */
const TOPICS = ['football', 'space', 'animals', 'the sea', 'camping', 'robots', 'a museum', 'a train trip', 'a rainy day', 'a picnic'];
function goMaker() {
  const g = P.go;
  stopAll(); openStoryId = null;
  $('#rdHead').hidden = true; $('#rdStories').hidden = true; $('#rdSpeed').hidden = true; $('#rdWords').hidden = true; $('#storyView').hidden = false;
  $('#storyIn').innerHTML = '<p class="gotag">Day 1 of 5: ' + esc(DAYS[0].t) + '</p><h1>A new story!</h1><p>What do you want to read about? Claude writes a new story about Sara and Ryan, just for you.</p>' +
    '<div class="warm">' + TOPICS.map(t => '<button class="wchip" data-tp="' + esc(t) + '">' + esc(t) + '</button>').join('') + '</div>' +
    '<div class="field"><label for="mkTop">My story is about</label><input id="mkTop" maxlength="60" placeholder="for example: football"></div>' +
    '<div class="field"><label for="mkLv">Level</label><select id="mkLv">' + [1, 2, 3, 4].map(n => '<option value="' + n + '"' + (n === (g.lv || 4) ? ' selected' : '') + '>Level ' + n + '</option>').join('') + '</select></div>' +
    '<div class="row"><button class="btn pri big" id="mkGo">' + ico('spark') + 'Write my story</button></div><p class="mute" id="mkMsg" style="margin-top:8px"></p>' +
    '<div class="row" style="margin-top:18px"><button class="btn ghost" id="mkOld">Read a story again instead</button></div>';
  window.scrollTo(0, 0);
}
$('#storyIn').addEventListener('click', async e => {
  if (openStoryId) return;
  const tp = e.target.closest('[data-tp]'); if (tp) { $('#mkTop').value = tp.dataset.tp; return; }
  if (e.target.closest('#mkOld')) { goOldStory(P.go); RS.save(); goStoryOpen(); return; }
  const go = e.target.closest('#mkGo'); if (!go) return;
  const g = P.go, lv = +$('#mkLv').value, topic = $('#mkTop').value.trim().slice(0, 60), msg = $('#mkMsg');
  go.disabled = true; msg.textContent = 'Sara and Ryan are writing your story… this can take up to a minute.';
  try {
    const st = await writeStory(lv, nextSecretWithWords(), topic);
    if (!g.sid) { g.sid = st.id; g.sd = 1; g.lv = lv; g.tk = null; RS.save(); }
    if (goIs('story') && !openStoryId) goStoryOpen();
  } catch (err) { if ($('#mkMsg')) { $('#mkMsg').textContent = AI.msg(err) || 'That did not work. Try again.'; $('#mkGo').disabled = false; } }
});
function openStory(id, mode, go) {
  const st = storyById(id); if (!st) return;
  stopAll(); openStoryId = id; VO.prefetch(['st-' + id]);
  $('#rdHead').hidden = true; $('#rdStories').hidden = true; $('#rdSpeed').hidden = true; $('#rdWords').hidden = true; $('#storyView').hidden = false;
  const words = {}; (st.words || []).forEach(w => { words[w.w.toLowerCase()] = w; (w.f || []).forEach(f => { words[f] = w; }); });
  const p = stp(id);
  const qOpen = go && go.tasks.some((t, k) => t.m === 'q' && go.tdone[k]);
  $('#storyIn').innerHTML = (go ? '<p class="gotag">Day ' + go.day + ' of 5: ' + esc(go.dayT) + '</p>' : '<button class="backb" data-sback>' + ico('back') + 'Stories</button>') + '<h1>' + esc(st.t) + '</h1><p class="mute">Level ' + st.lv + ' · ' + st.lines.filter(l => l[0] !== 'scene').length + ' lines</p>' +
    (st.words && st.words.length ? '<h3>Warm up: read these words first</h3><div class="warm">' + st.words.map(w => '<button class="wchip" data-ww="' + esc(w.w) + '"><span class="pic">' + esc(w.p || '') + '</span>' + esc(w.w) + '</button>').join('') + '</div>' : '') +
    '<div id="rdr"></div>' + (st.qs && st.qs.length ? '<div id="sqw"' + (go && !qOpen ? ' hidden' : '') + '><h2 style="margin-top:30px">Questions</h2><div class="qs" id="sq"></div></div>' : '') +
    '<div class="nextrow">' + (st.build && st.build.length ? '<button class="btn" data-tobuild>' + ico('train') + 'Build sentences from this story</button>' : '') + (st.gen ? '<button class="btn ghost" data-del>Delete this story</button>' : '') + '</div><div id="delC"></div>';
  const onQ = () => { const w = $('#sqw'); if (!w) return; w.hidden = false; setTimeout(() => w.scrollIntoView({ block: 'start', behavior: 'smooth' }), 150); };
  const rd = Reader($('#rdr'), { kind: 'story', title: st.t, lines: st.lines, words, lang: 'en', mode: mode || suggestMode(st), prog: p, store: p,
    tasks: go && go.tasks, tdone: go && go.tdone, plain: go && go.plain, onQ, onEnd: go && go.onEnd });
  if (st.qs && st.qs.length) storyQs(st, p, go ? () => rd.qDone() : null);
  window.scrollTo(0, 0);
}
function closeStory(silent) {
  if (!openStoryId && $('#storyView').hidden) return;
  openStoryId = null; if (active) active.destroy(); SP.stop();
  $('#storyView').hidden = true; $('#rdHead').hidden = false;
  if (!silent) readTab(rdTab);
}
$('#storyIn').addEventListener('click', e => {
  const st = storyById(openStoryId); if (!st) return;
  if (e.target.closest('[data-sback]')) { closeStory(); window.scrollTo(0, 0); return; }
  const ww = e.target.closest('[data-ww]'); if (ww) { const words = {}; (st.words || []).forEach(w => { words[w.w.toLowerCase()] = w; }); openWord(ww.dataset.ww, { words, lang: 'en' }); return; }
  if (e.target.closest('[data-tobuild]')) { const id = st.id; goTo('sentences', () => { bFilter = id; bIdx = firstOpen(); drawBuild(); $('#bld').scrollIntoView({ block: 'start' }); }); return; }
  if (e.target.closest('[data-del]')) {
    $('#delC').innerHTML = '<p>Delete "' + esc(st.t) + '"? This cannot be undone.</p><div class="row"><button class="btn" data-delno>Keep it</button><button class="btn pri" data-delyes style="background:var(--bad)">Delete</button></div>';
    return;
  }
  if (e.target.closest('[data-delno]')) { $('#delC').innerHTML = ''; return; }
  if (e.target.closest('[data-delyes]')) { P.gen = P.gen.filter(x => x.id !== st.id); delete P.st[st.id]; RS.save(); closeStory(); }
});
function storyQs(st, p, onAll) {
  const box = $('#sq'), res = [];
  box.innerHTML = st.qs.map((q, i) => '<div class="qq" data-q="' + i + '"><p>' + esc(q.q) + '</p><div class="opts">' + U.shuffle([q.a].concat(q.o)).map(o => '<button data-o="' + esc(o) + '">' + esc(o) + '</button>').join('') + '</div></div>').join('');
  box.onclick = e => {
    const b = e.target.closest('button[data-o]'); if (!b) return;
    const qd = b.closest('.qq'), i = +qd.dataset.q, q = st.qs[i];
    if (res[i] != null && res[i] !== 'miss') return;
    if (b.dataset.o === q.a) {
      b.classList.add('ok'); $$('button', qd).forEach(x => { x.disabled = true; });
      res[i] = res[i] === 'miss' ? 0 : 1;
      if (st.qs.every((_, k) => res[k] === 0 || res[k] === 1)) {
        const score = res.filter(x => x === 1).length, first = p.q == null;
        p.q = Math.max(p.q || 0, score); RS.save();
        celebrate(score === st.qs.length ? T_.allok : T_.well, 'You answered ' + score + ' of ' + st.qs.length + ' on the first try.', first ? (score === st.qs.length ? 2 : 1) : 0);
        if (onAll) onAll();
      }
    } else { b.classList.add('no'); b.disabled = true; res[i] = 'miss'; RS.toast(U.pick(RS.retry)); }
  };
}

/* ---------- speed drills ---------- */
function drillSets() {
  const hs = RS.secrets.filter(s => s.type === 'heart').map(s => ({ id: s.id, t: s.t, items: s.words.map(U.plain) }));
  const ps = RS.phraseSets.map(p => ({ id: p.id, t: p.t, items: p.items }));
  const learned = RS.secrets.filter(s => P.sec[s.id] && !s.type && s.words).flatMap(s => s.words.map(U.plain));
  return hs.concat(ps, learned.length >= 8 ? [{ id: 'mix', t: 'My secret words', items: learned, mix: true }] : []);
}
let DR = null;
function stopDrill() { if (DR) { clearInterval(DR.tick); clearTimeout(DR.flash); DR = null; } }
function drillList() {
  stopDrill();
  const sets = drillSets();
  $('#rdSpeedIn').innerHTML = '<p class="mute">Read fast, but say every word. Beat your own best time!</p><div class="drills">' + sets.map(d => {
    const r = P.drills[d.id] || {};
    return '<button class="drc" data-drill="' + d.id + '"><b>' + esc(d.t) + '</b><small>' + (r.best ? 'Best: ' + U.fmtTime(r.best) : (d.mix ? '15' : d.items.length) + ' cards') + '</small></button>';
  }).join('') + '</div>' + (sets.some(d => d.mix) ? '' : '<p class="mute" style="margin-top:12px">Learn more secrets to unlock “My secret words”.</p>');
}
$('#rdSpeedIn').addEventListener('click', e => {
  const b = e.target.closest('[data-drill]'); if (b && !DR) { openDrill(b.dataset.drill); return; }
  if (!DR) return;
  if (e.target.closest('[data-dback]')) { drillList(); return; }
  const dm = e.target.closest('[data-dm]'); if (dm && !DR.run) { DR.mode = dm.dataset.dm; drawDrill(); return; }
  const sp = e.target.closest('[data-dsp]'); if (sp && !DR.run) { DR.speed = +sp.dataset.dsp; drawDrill(); return; }
  if (e.target.closest('#drStart')) { startDrill(); return; }
  if (e.target.closest('#drHear') && DR.i >= 0) { say(DR.items[DR.i], 'ryan'); return; }
  if (e.target.closest('#drStop')) { clearTimeout(DR.flash); clearInterval(DR.tick); DR.run = false; drawDrill(); return; }
  if (e.target.closest('#drCard') && DR.run && DR.mode === 'tap') nextCard();
});
function openDrill(id) {
  const d = drillSets().find(x => x.id === id); if (!d) return;
  stopDrill(); readTab('speed');
  DR = { d, items: d.mix ? U.shuffle(d.items).slice(0, 15) : U.shuffle(d.items), i: -1, mode: 'tap', speed: 2000, run: false };
  drawDrill();
}
function drawDrill() {
  const r = P.drills[DR.d.id] || {};
  $('#rdSpeedIn').innerHTML = '<button class="backb" data-dback>' + ico('back') + 'Speed drills</button><h2>' + esc(DR.d.t) + '</h2>' +
    '<div class="seg" style="margin:0 0 8px"><button data-dm="tap" class="' + (DR.mode === 'tap' ? 'on' : '') + '">Tap through</button><button data-dm="flash" class="' + (DR.mode === 'flash' ? 'on' : '') + '">Flash</button></div>' +
    '<p class="minfo">' + (DR.mode === 'tap' ? 'Read each card out loud, then tap it. ' + (r.best ? 'Your best: ' + U.fmtTime(r.best) + '.' : '') : 'The cards change by themselves. Read each one before it goes!') + '</p>' +
    (DR.mode === 'flash' ? '<div class="vchips" style="margin-bottom:10px">' + [['Slow', 3000], ['Medium', 2000], ['Fast', 1200]].map(([t, v]) => '<button data-dsp="' + v + '" class="' + (DR.speed === v ? 'on' : '') + '">' + t + '</button>').join('') + '</div>' : '') +
    '<button class="flash" id="drCard" aria-live="polite">' + (DR.run && DR.i >= 0 ? esc(DR.items[DR.i]) : 'Ready?') + '</button>' +
    '<div class="row c" style="margin-top:12px">' + (DR.run ? '<button class="btn" id="drHear">' + ico('sound') + 'Hear it</button><button class="btn" id="drStop">' + ico('stop') + 'Stop</button>' : '<button class="btn pri big" id="drStart">' + ico('play') + 'Start</button>') + '</div>' +
    '<div class="bigtime" id="drTime">' + (DR.run && DR.mode === 'tap' ? '0:00' : '') + '</div><p class="mute" style="text-align:center" id="drCount"></p><div id="drRes"></div>';
}
function startDrill() {
  DR.run = true; DR.i = -1; DR.t0 = performance.now(); drawDrill(); nextCard();
  if (DR.mode === 'tap') DR.tick = setInterval(() => { const t = $('#drTime'); if (t) t.textContent = U.fmtTime((performance.now() - DR.t0) / 1000); }, 250);
}
function nextCard() {
  if (!DR) return;
  DR.i++;
  if (DR.i >= DR.items.length) { endDrill(); return; }
  $('#drCard').textContent = DR.items[DR.i];
  $('#drCount').textContent = (DR.i + 1) + ' of ' + DR.items.length;
  if (DR.mode === 'flash') { clearTimeout(DR.flash); DR.flash = setTimeout(nextCard, DR.speed); }
}
function endDrill() {
  clearInterval(DR.tick); clearTimeout(DR.flash); DR.run = false;
  const raw = (performance.now() - DR.t0) / 1000;
  if (DR.mode === 'tap' && raw < DR.items.length * 0.35) { drawDrill(); RS.toast('Too fast! Say every card out loud before you tap it.'); return; }
  const secs = Math.max(1, Math.round(raw)), rec = P.drills[DR.d.id] || (P.drills[DR.d.id] = { n: 0 });
  const prev = rec.best; rec.n = (rec.n || 0) + 1;
  let t = T_.done, sub, n = rec.n === 1 ? 1 : 0;
  if (DR.mode === 'tap') {
    if (!prev || secs < prev) { if (prev) { t = T_.best; n = 2; sub = (prev - secs) + ' seconds faster than before!'; } else sub = 'Your time: ' + U.fmtTime(secs) + '. Next time, try to be faster!'; rec.best = secs; }
    else sub = 'Your time: ' + U.fmtTime(secs) + '. Your best: ' + U.fmtTime(prev) + '. Try again!';
  } else sub = DR.speed > 1200 ? 'Great! Now try a faster speed.' : 'Wow! You read at the fastest speed!';
  RS.save(); drawDrill();
  $('#drRes').innerHTML = '<div class="res"><p class="msg">' + esc(sub) + '</p><div class="row c"><button class="btn pri" id="drStart">' + ico('redo') + 'Again</button></div></div>';
  celebrate(t, sub, n, 'ryan');
  if (goIs('speed')) goStepDone('speed');
}

/* ---------- my words (flash cards) ---------- */
let WQ = null;
function deck() {
  const map = new Map();
  storiesAll().forEach(st => (st.words || []).forEach(w => { const k = w.w.toLowerCase(); if (!map.has(k)) map.set(k, w); }));
  Object.keys(P.words).forEach(k => { if (P.words[k].add && !map.has(k)) map.set(k, Object.assign({ w: k }, P.dict[k] || {})); });
  return [...map.values()];
}
/* list: today's word cards (today's practice); otherwise 20 cards, the least known first */
function wordsTab(list) {
  if (list) {
    WQ = { list, i: 0, flip: false, go: true };
    $('#rdWordsIn').innerHTML = '<h2>Word cards</h2><p class="mute">Read the word out loud. What does it mean? Then turn the card.</p><div id="fcBox"></div>';
    drawCard(); return;
  }
  const all = deck(), known = all.filter(w => (P.words[w.w.toLowerCase()] || {}).box >= 2).length;
  WQ = { list: U.shuffle(all).sort((a, b) => ((P.words[a.w.toLowerCase()] || {}).box || 0) - ((P.words[b.w.toLowerCase()] || {}).box || 0)).slice(0, 20), i: 0, flip: false };
  $('#rdWordsIn').innerHTML = '<p class="mute">' + known + ' known · ' + (all.length - known) + ' still learning. Words from the stories, and words you added.</p><div id="fcBox"></div>';
  drawCard();
}
function cardDone() { WQ.i++; WQ.flip = false; WQ.ar = false; drawCard(); if (WQ.go && WQ.i >= WQ.list.length && goIs('words')) goStepDone('words'); }
function drawCard() {
  const box = $('#fcBox'); if (!box) return;
  const w = WQ.list[WQ.i];
  if (!w) { box.innerHTML = '<div class="fc"><div class="fw">All done!</div><p class="mute">You practiced ' + WQ.list.length + ' words.</p><button class="btn pri" id="fcAgain">' + ico('redo') + 'Practice again</button></div>'; return; }
  const cc = w.ch && w.ch.join('') === w.w.toLowerCase() ? w.ch : null, ar = arOf(w.w), arOn = WQ.ar || S.ar;
  box.innerHTML = '<p class="mute" style="text-align:center">' + (WQ.i + 1) + ' of ' + WQ.list.length + '</p><div class="fc">' +
    '<div class="fw' + (ar ? ' tapw" data-fcw role="button" tabindex="0" aria-label="' + esc(w.w) + ': tap to see it in Arabic' : '') + '">' + PH.wordHTML(w.w, { colors: true, chunks: true, curChunks: cc }) + '</div>' +
    (ar ? '<div class="artr" id="fcAr" lang="ar"' + (arOn ? '' : ' hidden') + '>' + esc(ar) + '</div>' + (arOn ? '' : '<p class="taphint" id="fcArH">Tap the word to see it in Arabic.</p>') : '') + '<div class="row c"><button class="btn mic" id="fcMic">' + ico('mic') + 'Read it</button><button class="btn" id="fcHear">' + ico('sound') + 'Hear it</button></div><p class="sh-mic" id="fcMicR" aria-live="polite"></p>' +
    (WQ.flip ? '<div class="pic">' + esc(w.p || '') + '</div><div class="def">' + esc(w.d || 'Ask a grown-up what it means.') + '</div>' + (w.x ? '<div class="ex">' + esc(w.x) + '</div>' : '') +
      '<div class="row c"><button class="btn" id="fcNo">' + ico('redo') + 'Practice again</button><button class="btn pri" id="fcYes">' + ico('check') + 'I knew it</button></div>'
      : '<p class="mute">Read it. What does it mean?</p><button class="btn pri" id="fcFlip">Show the meaning</button>') + '</div>';
}
$('#rdWordsIn').addEventListener('click', e => {
  if (!WQ) return; const w = WQ.list[WQ.i];
  if (e.target.closest('#fcAgain')) { wordsTab(WQ.go ? WQ.list : null); return; }
  if (!w) return; const k = w.w.toLowerCase(), rec = P.words[k] || (P.words[k] = { box: 0, seen: 0 });
  if (e.target.closest('#fcHear')) say(w.w, 'sara');
  else if (e.target.closest('[data-fcw]')) { WQ.ar = true; const a = $('#fcAr'), hn = $('#fcArH'); if (a) a.hidden = false; if (hn) hn.remove(); }
  else if (e.target.closest('#fcMic')) {
    if (EAR.on) { EAR.stop(); return; }
    const b = $('#fcMic'), out = $('#fcMicR'), card = WQ.i;
    const pr = micListen(w.w, { word: true, onLive: t => { out.className = 'sh-mic'; out.textContent = t ? '“' + t + '”' : ''; } });
    if (!EAR.on) return;
    b.classList.add('on'); b.innerHTML = ico('stop') + 'Done'; out.textContent = 'Listening… read the word.';
    pr.then(r => {
      if (!WQ || WQ.i !== card || !$('#fcMic')) return;
      const b2 = $('#fcMic'), o2 = $('#fcMicR');
      b2.classList.remove('on'); b2.innerHTML = ico('mic') + 'Read it';
      if (!r) { o2.textContent = ''; return; }
      const ok = r.right === r.total;
      o2.className = 'sh-mic ' + (ok ? 'ok' : 'bad');
      o2.textContent = ok ? 'Yes! That is right.' : 'I heard “' + (r.heard || '…') + '”. Listen, then try again.';
      if (!ok) say(w.w, 'sara');
    });
  }
  else if (e.target.closest('#fcFlip')) { if (EAR.on) EAR.stop(); WQ.flip = true; drawCard(); if (w.x) say(w.x, 'ryan'); }
  else if (e.target.closest('#fcYes')) { const before = rec.box || 0; rec.box = Math.min(3, before + 1); rec.seen++; if (before < 2 && rec.box >= 2) addStars(1); RS.save(); cardDone(); }
  else if (e.target.closest('#fcNo')) { rec.box = 0; rec.seen++; RS.save(); cardDone(); }
});
$('#rdWordsIn').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-fcw]')) { e.preventDefault(); e.target.click(); } });

/* ---------- SENTENCES ---------- */
function sayThen(text, who, fn) {
  if (!fn) { say(text, who); return; }
  let once = false; const go = () => { if (!once) { once = true; fn(); } };
  say(text, who, { cb: { onDone: go } }); setTimeout(go, 7000);
}
const ROLE = {}; RS.roles.forEach(r => { ROLE[r.id] = r; });
const BITEMS = []; RS.stories.forEach(st => st.build.forEach((b, i) => BITEMS.push(Object.assign({ id: st.id + '-' + i, story: st.id }, b))));
let bFilter = 'all', bIdx = 0, bPlaced = [], bPool = [], bColor = true, bCur = null;
/* today's practice: the story's sentences to build today, or today's sentence secret */
function goSent() {
  if (!goIs('sent')) return null;
  const ids = goBuildIds(goStory(), P.go.sd);
  return ids ? { build: ids } : { tip: P.go.tip };
}
const bList = () => { const gs = goSent(); if (gs && gs.build) return BITEMS.filter(b => gs.build.includes(b.id)); return BITEMS.filter(b => bFilter === 'all' || b.story === bFilter); };
function firstOpen() { const L = bList(); const k = L.findIndex(b => !P.bld[b.id]); return k < 0 ? 0 : k; }
R_.sentences = function () {
  const demo = [['Ryan', 'who'], ['plays', 'does'], ['football', 'what'], ['in the park', 'where'], ['after school', 'when']];
  $('#trainDemo').innerHTML = demo.map(([t, r]) => '<div class="car r-' + r + '"><b>' + ROLE[r].t + '</b><span>' + esc(t) + '</span></div>').join('');
  const gs = goSent();
  $('#snHead').hidden = !!(gs && gs.tip); $('#bld').hidden = !!(gs && gs.tip); $('#tipsSec').hidden = !!(gs && gs.build);
  if (gs && gs.build) { const k = bList().findIndex(b => !(P.go.bt || []).includes(b.id)); bIdx = k < 0 ? 0 : k; }
  bIdx = Math.max(0, Math.min(bIdx, bList().length - 1));
  drawBuild(); drawTips(gs && gs.tip);
};
$('#trainPlay').addEventListener('click', () => say(RS.ui.train, 'ryan'));
function loadItem() {
  const it = bList()[bIdx]; if (!it) return;
  const parts = it.p.map((p, k) => ({ t: p[0], r: p[1], k }));
  let pool; do { pool = U.shuffle(parts); } while (parts.length > 1 && pool.every((p, k) => p.k === k));
  bPool = pool; bPlaced = []; bCur = it.id;
}
function drawBuild() {
  const L = bList(), it = L[bIdx]; if (!it) return;
  if (bCur !== it.id) loadItem();
  const solved = BITEMS.filter(b => P.bld[b.id]).length, gs = goSent(), today = gs && (P.go.bt || []).includes(it.id);
  const st = storyById(it.story), full = bPlaced.length === it.p.length;
  const placedK = new Set(bPlaced.map(p => p.k));
  const ghosts = bColor ? it.p.slice(bPlaced.length).map(p => '<span class="ghost r-' + p[1] + '">' + ROLE[p[1]].t + '</span>').join('') : '';
  $('#bld').className = 'bld' + (bColor ? '' : ' plain');
  $('#bld').innerHTML = '<div class="row" style="justify-content:space-between"><h3 style="margin:0">Sentence ' + (bIdx + 1) + ' of ' + L.length + '</h3><span class="mute" style="font-weight:600">' + (gs ? (P.go.bt || []).filter(id => gs.build.includes(id)).length + ' of ' + L.length + ' built today' : solved + ' of ' + BITEMS.length + ' built') + '</span></div>' +
    '<div class="row" style="margin:10px 0">' + (gs ? '' : '<select id="bStory" aria-label="Choose a story" style="min-height:44px;border-radius:12px;border:2px solid var(--line);background:var(--bg);padding:6px 10px;font-size:16px"><option value="all">All stories</option>' + RS.stories.map(s => '<option value="' + s.id + '"' + (bFilter === s.id ? ' selected' : '') + '>' + esc(s.t) + '</option>').join('') + '</select>') +
    '<button class="tg' + (bColor ? ' on' : '') + '" id="bCol">Color help</button>' + (today ? '<span style="color:var(--good);font-weight:700">' + ico('check') + ' Built today</span>' : P.bld[it.id] ? '<span style="color:var(--good);font-weight:700">' + ico('check') + ' Built before</span>' : '') + '</div>' +
    '<p class="mute" style="margin:0 0 8px">From: ' + esc(st ? st.t : '') + '. Tap the cars in the right order.</p>' +
    '<div class="slots" id="bSlots">' + bPlaced.map((p, j) => '<button class="bc r-' + p.r + '" data-out="' + j + '">' + esc(p.t) + (full && j === bPlaced.length - 1 ? esc(it.e) : '') + '</button>').join('') + ghosts + '</div>' +
    '<div class="pool" id="bPoolEl">' + bPool.map(p => '<button class="bc r-' + p.r + (placedK.has(p.k) ? ' used' : '') + '" data-in="' + p.k + '">' + esc(p.t) + '</button>').join('') + '</div>' +
    '<div class="row"><button class="btn pri" id="bCheck">' + ico('check') + 'Check</button><button class="btn" id="bReset">' + ico('redo') + 'Again</button><button class="btn" id="bHear">' + ico('sound') + 'Hear it</button><button class="btn ghost" id="bNext">Next' + ico('next') + '</button></div><p class="qmsg" id="bMsg" aria-live="polite"></p>' +
    '<div class="train" style="margin-top:4px">' + ['who', 'does', 'what', 'where', 'when', 'how', 'link'].map(r => '<div class="car r-' + r + '" style="min-width:0;padding:4px 10px"><b style="font-size:15px">' + ROLE[r].t + '</b></div>').join('') + '</div>';
}
$('#bld').addEventListener('change', e => { if (e.target.id === 'bStory') { bFilter = e.target.value; bIdx = firstOpen(); loadItem(); drawBuild(); } });
$('#bld').addEventListener('click', e => {
  const L = bList(), it = L[bIdx]; if (!it) return;
  const t = e.target;
  const inb = t.closest('[data-in]'); if (inb) { const k = +inb.dataset.in; if (!bPlaced.some(p => p.k === k)) { bPlaced.push(bPool.find(p => p.k === k)); drawBuild(); } return; }
  const out = t.closest('[data-out]'); if (out) { bPlaced.splice(+out.dataset.out, 1); drawBuild(); return; }
  if (t.closest('#bCol')) { bColor = !bColor; drawBuild(); return; }
  const sentence = it.p.map(p => p[0]).join(' ') + it.e, bWho = RS.tx.builder(BITEMS.indexOf(it));
  if (t.closest('#bHear')) { say(sentence, bWho); return; }
  if (t.closest('#bReset')) { bPlaced = []; drawBuild(); return; }
  if (t.closest('#bNext')) { bIdx = (bIdx + 1) % L.length; loadItem(); drawBuild(); return; }
  if (t.closest('#bCheck')) {
    const msg = $('#bMsg');
    if (bPlaced.length < it.p.length) { msg.textContent = 'Use all the cars!'; msg.style.color = 'var(--ink)'; return; }
    const j = bPlaced.findIndex((p, k) => p.t !== it.p[k][0]);
    if (j < 0) {
      $('#bSlots').classList.add('ok'); msg.textContent = U.pick(RS.cheer); msg.style.color = 'var(--good)';
      if (!P.bld[it.id]) { P.bld[it.id] = 1; addStars(1); RS.save(); }
      // today's practice: the step is done once each of today's sentences was built today (after the sentence is said)
      const gs = goSent(); let fin = false;
      if (gs && gs.build) { const g = P.go; g.bt = g.bt || []; if (!g.bt.includes(it.id)) { g.bt.push(it.id); RS.save(); } fin = gs.build.every(id => g.bt.includes(id)); }
      sayThen(sentence, bWho, fin ? () => { if (goIs('sent')) goStepDone('sent'); } : null);
      $('#bNext').classList.remove('ghost'); $('#bNext').classList.add('pri'); $('#bCheck').classList.remove('pri');
    } else {
      const want = ROLE[it.p[j][1]];
      msg.style.color = 'var(--ink)';
      msg.textContent = j === 0 ? 'Almost! A sentence starts with ' + want.t.replace('?', '') + ' (' + want.d + ').' : 'Almost! After "' + bPlaced[j - 1].t + '", put the ' + want.t.replace('?', '') + ' car (' + want.d + ').';
      const bad = $$('#bSlots .bc')[j]; if (bad) bad.classList.add('wrong');
    }
  }
});
function drawTips(only) {
  const list = only ? RS.tips.filter(t => t.id === only) : RS.tips;
  $('#tips').innerHTML = list.map(tp => '<div class="tipc"><h3>' + (P.tips[tp.id] ? '<span style="color:var(--good)">' + ico('check') + '</span> ' : '') + esc(tp.t) + '</h3><p class="mute" style="margin:0">' + esc(tp.d) + '</p>' +
    '<div class="ex"><div><span class="y">' + ico('check') + '</span><span>' + esc(tp.ok) + '</span><button class="ibtn" data-tsay="' + esc(tp.ok) + '" aria-label="Hear it">' + ico('sound') + '</button></div><div><span class="n" aria-label="wrong">' + ico('x') + '</span><span class="n">' + esc(tp.no) + '</span></div></div>' +
    '<b>Which is right?</b><div class="which" data-tip="' + tp.id + '"></div></div>').join('');
  list.forEach(tp => whichDraw(tp, 0));
}
function whichDraw(tp, k) {
  const box = $('.which[data-tip="' + tp.id + '"]'); if (!box) return;
  if (k >= tp.q.length) { box.innerHTML = '<p style="color:var(--good);font-weight:700;margin:6px 0">' + ico('check') + ' All done!</p>'; return; }
  box.dataset.k = k;
  box.innerHTML = U.shuffle(tp.q[k]).map(o => '<button data-wo="' + esc(o) + '">' + esc(o) + '</button>').join('');
}
$('#tips').addEventListener('click', e => {
  const ts = e.target.closest('[data-tsay]'); if (ts) { say(ts.dataset.tsay, 'sara'); return; }
  const b = e.target.closest('[data-wo]'); if (!b) return;
  const box = b.closest('.which'), tp = RS.tips.find(x => x.id === box.dataset.tip), k = +box.dataset.k;
  if (b.dataset.wo === tp.q[k][0]) {
    b.classList.add('ok');
    const last = k + 1 >= tp.q.length, learned = last && !P.tips[tp.id];
    if (learned) { P.tips[tp.id] = 1; addStars(1); RS.save(); }
    sayThen(tp.q[k][0], 'ryan', last && goIs('sent') && P.go.tip === tp.id ? () => { if (goIs('sent')) goStepDone('sent'); } : null);
    setTimeout(() => { whichDraw(tp, k + 1); if (learned && !goIs('sent')) RS.toast('Sentence secret learned! +1 star'); }, 900);
  } else { b.classList.add('no'); RS.toast(U.pick(RS.retry)); }
});

/* ---------- MY TEXT ---------- */
const EXAMPLE = RS.EXAMPLE, splitText = U.splitText;
function hash(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
function trickyWords(lines) {
  const seen = new Map();
  lines.forEach(l => U.tokens(l).forEach(t => {
    const lw = U.clean(t.w); if (seen.has(lw) || lw.length < 3) return;
    const an = PH.analyze(t.w); let sc = 0;
    if (an.heart && !PH.EASY.has(lw)) sc += 3;
    if (lw.length >= 7) sc += 2;
    if (an.spans.some(s => s.silent)) sc += 2;
    if (an.spans.length >= 2) sc += 1;
    if (sc >= 2) seen.set(lw, { w: t.w, sc });
  }));
  return [...seen.values()].sort((a, b) => b.sc - a.sc).slice(0, 10).map(x => x.w);
}
R_['my-text'] = function () {
  const ta = $('#myIn'); if (!ta.value && P.my.text) ta.value = P.my.text;
  $('#myRecent').innerHTML = (P.texts || []).length ? '<span class="mute" style="font-weight:600">Recent:</span>' + P.texts.map((x, i) => '<button class="btn sm" data-rec="' + i + '">' + esc(x.t) + '</button>').join('') : '';
  $('#myPhotoL').hidden = !(AI.ok() && AI.images);
  if (AI.lim && AI.lim.images && AI.lim.images.mediaTypes) $('#myPhoto').accept = AI.lim.images.mediaTypes.join(',');
  if (!$('#myOut').hidden && P.my.text) makeMy(true);
};
function makeMy(quiet) {
  const text = $('#myIn').value.trim(), msg = $('#myMsg');
  if (!text) { msg.textContent = 'Type or paste some English first.'; return; }
  const ar = (text.match(/[\u0600-\u06FF]/g) || []).length, en = (text.match(/[A-Za-z]/g) || []).length;
  if (en < 3 || ar > en) { msg.textContent = 'This does not look like English. Paste English text, please.'; return; }
  msg.textContent = '';
  const lines = splitText(text);
  P.my.text = text;
  const key = hash(text);
  P.my.by = P.my.by || {}; const store = P.my.by[key] || (P.my.by[key] = { runs: [] });
  const keys = Object.keys(P.my.by); if (keys.length > 12) delete P.my.by[keys[0]];
  if (!quiet) {
    const title = text.replace(/\s+/g, ' ').slice(0, 28) + (text.length > 28 ? '…' : '');
    P.texts = [{ t: title, x: text }].concat((P.texts || []).filter(x => x.x !== text)).slice(0, 6);
  }
  RS.save();
  const tw = trickyWords(lines);
  $('#myOut').hidden = false;
  $('#myOutIn').innerHTML = (tw.length ? '<h2>Warm up: tricky words</h2><p class="mute">Read these first. Tap a word to see its secret.</p><div class="warm">' + tw.map(w => '<button class="wchip" data-tw="' + esc(w) + '">' + esc(w) + '</button>').join('') + '</div>' : '') + '<div id="myRdr"></div>';
  Reader($('#myRdr'), { kind: 'my', lines: lines.map(s => ['sara', RS.tx.myLine(s)]), words: {}, lang: null, mode: 'listen', prog: store, store });
  if (text === EXAMPLE) VO.prefetch(['my']);
  R_['my-text'].shown = true;
  if (!quiet) $('#myOut').scrollIntoView({ block: 'start', behavior: 'smooth' });
  $('#myRecent').innerHTML = (P.texts || []).length ? '<span class="mute" style="font-weight:600">Recent:</span>' + P.texts.map((x, i) => '<button class="btn sm" data-rec="' + i + '">' + esc(x.t) + '</button>').join('') : '';
}
$('#myGo').addEventListener('click', () => makeMy());
$('#myEx').addEventListener('click', () => { $('#myIn').value = EXAMPLE; makeMy(); });
$('#myClear').addEventListener('click', () => { $('#myIn').value = ''; P.my.text = ''; RS.save(); $('#myOut').hidden = true; if (active) active.destroy(); $('#myMsg').textContent = ''; $('#myIn').focus(); });
$('#myRecent').addEventListener('click', e => { const b = e.target.closest('[data-rec]'); if (!b) return; $('#myIn').value = P.texts[+b.dataset.rec].x; makeMy(); });
$('#myOutIn').addEventListener('click', e => { const b = e.target.closest('[data-tw]'); if (b) openWord(b.dataset.tw, { lang: null, words: {} }); });
$('#myPhoto').addEventListener('change', async e => {
  const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
  const msg = $('#myMsg'); msg.textContent = 'Reading the page… this can take a little while.';
  try {
    const r = await AI.json('This is a photo of a page from a child\'s English school book. Copy the English text exactly as it is printed, in reading order. Keep each sentence. Put a new line between paragraphs. Leave out page numbers. Reply with only JSON: {"text": "the English text"}. If there is no English text, reply {"text": ""}.', { images: [f], cache: false });
    const t = r && typeof r.text === 'string' ? r.text.trim() : '';
    if (!t) { msg.textContent = 'I could not find English text in that photo. Try a clearer photo.'; return; }
    $('#myIn').value = t.slice(0, 3000); makeMy();
  } catch (err) { msg.textContent = AI.msg(err); }
});
$('#myIn').addEventListener('keydown', e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) makeMy(); });

/* ---------- AI availability ---------- */
function onAI() { if (cur === 'my-text') $('#myPhotoL').hidden = !(AI.ok() && AI.images); if (cur === 'read' && rdTab === 'stories' && !openStoryId) storyList(); }

/* ---------- boot ---------- */
function start() {
  SP.on(ev => { if (ev === 'engine' || ev === 'sound') soundUI(); if (ev === 'voices' && cur === 'home') homeSetup(); if (ev === 'ai') onAI(); });
  SP.init($('#soundSlot'));
  AI.init(); EAR.init();
  updateStars(); soundUI();
  show((location.hash || '').slice(1) || 'home');
}
try { if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => ({ v: cur })); } catch (e) { }
if (window.claude && window.claude.hot && window.claude.hot.ready) window.claude.hot.ready(d => { if (d && d.v && !location.hash) history.replaceState(null, '', '#' + d.v); start(); });
else start();
})();
