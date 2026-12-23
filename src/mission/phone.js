/* ===== الجوال: صفحة الأم. تكتب المهمة وترسلها، وترى متى وصلت ومتى بدأها طفلها وأنهاها ===== */
let CFG = null, NET = null, PEER = null, WHERE = '', INSTALL = null, SHEET = null;
const PREF = { snd: 'rattle', rep: 1, push: 0, uses: {} };
const savePref = () => kv('pref', { ...PREF }).catch(() => {});
const LINK = { wait: false, open: 0, n: '', net: 'off', last: 0, asks: 0 };
const blank = () => ({ x: '', e: '', rv: '', snd: PREF.snd, rep: PREF.rep, img: null, th: '', aud: null });
let draft = blank(), allReady = false, allLog = false, editSaved = false, CALLS = [], SAVED = [];

/* ---------- الترحيب والربط ---------- */
const full = html => { WHERE = 'full'; closeSheet(true); app.innerHTML = `<section class="full"><div class="stars"></div>${html}</section>`; scrollTo(0, 0); };
function welcome() {
  full(`<div class="scene">${TABLET('ring')}${ROCKET('awake fire')}</div><h1>نداء المهمة</h1>
<p>أرسلي المهمة من جوالك، فيرنّ آيباد طفلك ويقول: بدأت المهمة الآن!</p>
<button class="btn go" data-a="mine">هذا جوالي، أبدأ</button><button class="btn soft" data-a="toipad">هذا آيباد طفلي</button>
<button class="link" data-a="havecode">عندي رمز من جوال آخر</button>`); WHERE = 'welcome';
}
ACT.toipad = () => { location.href = 'ipad.html'; };
ACT.mine = () => IOS && !INSTALLED ? installView() : create();
function installView() {
  full(`<h2>ضعي البرنامج في شاشة جوالك</h2>${installSteps}<button class="link" data-a="create">أكمل هنا بدون إضافة</button>`);
}
async function create() {
  if (create.busy) return; create.busy = 1; setTimeout(() => { create.busy = 0; }, 3000);
  CFG = await makeCfg('phone', newCode()); await kv('cfg', CFG); PEER = null; await DB.del('kv', 'peer'); online(); pair();
}
ACT.create = create;
ACT.havecode = () => { full(`<button class="round close" data-a="welcome" aria-label="رجوع">${ICON.x}</button><h2>اكتبي رمز الربط</h2><p>الأرقام الاثنا عشر في الجوال الآخر: الإعدادات ثم «رمز الربط».</p>${codeHTML('', 0)}${keysHTML}`); PAD.open(join); };
ACT.welcome = () => welcome();
async function join(code) { CFG = await makeCfg('phone', code); await kv('cfg', CFG); online(); home(); toast('تم. هذا الجوال يرسل إلى الآيباد نفسه.'); }

const ipadLink = () => BASE + 'ipad.html#' + CFG.code;
function pair() {
  full(`<button class="round close" data-a="home" aria-label="إغلاق">${ICON.x}</button><h2>اربطي الآيباد</h2>
<div class="qr">${qrSVG(ipadLink())}</div><p>وجّهي كاميرا الآيباد إلى هذا المربع، واضغطي الرابط الذي يظهر.</p>
${codeHTML(CFG.code)}<button class="btn soft" data-a="share">${ICON.share} أرسلي الرابط إلى الآيباد</button>
<div class="wait"><span class="spin"></span> أنتظر الآيباد</div>`); WHERE = 'pair';
}
ACT.pair = () => pair();
ACT.share = async () => {
  const url = ipadLink();
  if (navigator.share) { try { await navigator.share({ title: 'نداء المهمة', text: 'افتح هذا الرابط على الآيباد واتبع الخطوات:', url }); } catch (e) {} return; }
  try { await navigator.clipboard.writeText(url); toast('نُسخ الرابط. ألصقيه في رسالة إلى الآيباد.'); } catch (e) { toast('افتحي الكاميرا في الآيباد بدلًا من الرابط.'); }
};
function linked() {
  full(`<div class="scene">${TABLET('ok')}${ROCKET('awake')}</div><h2>ارتبط الآيباد بجوالك</h2><p id="lk"></p>
<button class="btn go" data-a="test">أرسلي نداء تجربة</button><button class="link" data-a="home">إلى المهمات</button>`); WHERE = 'linked'; paintLinked();
}
function paintLinked() { const p = $('#lk'); if (p) p.textContent = !WAKE ? 'اتركي البرنامج مفتوحًا على شاشة الآيباد حتى يرنّ.' : PEER && PEER.push === 'granted' ? 'التنبيهات مفعّلة: يصله النداء حتى والبرنامج مغلق.' : 'أكملي الخطوات على الآيباد حتى تتفعّل التنبيهات.'; }

/* ---------- الشاشة الرئيسية ---------- */
function home() {
  WHERE = 'home';
  app.innerHTML = `<header class="sky"><div class="stars"></div>${PLANET('#6a70dd', '#5257c9', '#ffc53d')}<div class="bar"><h1>نداء المهمة</h1><button class="round" data-a="settings" aria-label="الإعدادات">${ICON.gear}</button></div><div id="dock"></div></header>
<main><section class="pad" id="pad"></section><div id="now"></div><div id="mine"></div><h2>مهمات جاهزة</h2><div id="ready"></div><h2>آخر النداءات</h2><div id="log"></div></main>`;
  scrollTo(0, 0); paintDock(); paintPad(); paintReady(); paintSaved(); refresh();
}
ACT.home = () => home();
function dockState() {
  if (!navigator.onLine || LINK.err === 0) return ['', 'لا يوجد إنترنت في جوالك', 'اضغطي للمحاولة مرة أخرى'];
  if (!PEER) return ['', 'لم يُربط الآيباد بعد', '<span class="cta">اربطي الآيباد</span>'];
  if (LINK.open && Date.now() - LINK.open < 180000) return PEER.snd ? ['ok', 'البرنامج مفتوح في الآيباد', 'سيرنّ فورًا بأعلى صوت'] : ['ok', 'البرنامج مفتوح في الآيباد', 'لكن صوته ينتظر لمسة على الشاشة'];
  if (LINK.wait) return ['', 'أبحث عن الآيباد', 'لحظة واحدة'];
  const shut = LINK.last > LINK.open;                      // سألناه ولم يردّ
  if (PEER.push === 'granted') return ['ok', 'الآيباد جاهز للنداء', (shut ? 'البرنامج مغلق فيه: سيصله تنبيه. ' : 'يصله النداء ولو كان مغلقًا. ') + 'آخر اتصال ' + ago(PEER.at)];
  return ['', shut ? 'البرنامج مغلق في الآيباد' : 'لا أرى الآيباد الآن', WAKE ? 'التنبيهات غير مفعّلة فيه، فلن يرنّ حتى يُفتح' : 'افتحيه حتى يرنّ. آخر اتصال ' + ago(PEER.at)];
}
function paintDock() { const d = $('#dock'); if (!d) return; const [c, a, b] = dockState(); d.innerHTML = `<button class="dock" data-a="dock">${TABLET(c)}<span><b>${a}</b>${b}</span></button>`; }
ACT.dock = () => { if (!PEER) return pair(); LINK.err = undefined; if (NET && NET.state === 'on') return ping(true); online(); };

const alarmOf = id => ALARMS.find(a => a[0] === id) || ALARMS[0];
const discIn = (o, big) => o.th ? `<img src="${o.th}" alt="">` : o.e ? esc(o.e) : big ? ICON.image : '🔔';
function paintPad() {
  const p = $('#pad'); if (!p) return; const al = alarmOf(draft.snd), r = draft.rv && readyOf(draft.rv);
  p.innerHTML = `<div class="top"><button class="disc" data-a="pic" aria-label="صورة المهمة">${discIn(draft, true)}</button><textarea id="tx" rows="2" maxlength="200" placeholder="اكتبي المهمة هنا" aria-label="نص المهمة">${esc(draft.x)}</textarea></div>
<div class="tools"><button class="tool ${draft.th || draft.e ? 'on' : ''}" data-a="pic">${ICON.image}<span>صورة</span></button>
<button class="tool ${draft.aud || r ? 'on' : ''}" data-a="voice">${draft.aud ? ICON.check : ICON.mic}<span>${draft.aud ? 'صوتي ' + secs(draft.aud.d) : r ? 'صوت جاهز' : 'صوتي'}</span></button>
<button class="tool" data-a="alarm">${ICON.bell}<span>${al[2]}</span></button></div>
<button class="btn go send" data-a="send">${ROCKET()}<span>أرسلي النداء</span></button>
<div class="sub">${hasAny() ? `<button data-a="save">${ICON.star} احفظيها</button><button data-a="clear">${ICON.trash} امسحي</button>` : ''}</div>`;
  const t = $('#tx'); grow(t); paintSend();
  t.oninput = () => { const had = hasAny(); draft.x = t.value; if (draft.rv && !draft.x.includes(readyOf(draft.rv)[2])) { draft.rv = ''; const s = $('.tool[data-a=voice]'); s.classList.toggle('on', !!draft.aud); if (!draft.aud) s.lastChild.textContent = 'صوتي'; } grow(t); paintSend(); if (had !== hasAny()) { $('.sub').innerHTML = hasAny() ? `<button data-a="save">${ICON.star} احفظيها</button><button data-a="clear">${ICON.trash} امسحي</button>` : ''; } markTiles(); };
}
const secs = d => D(Math.max(1, Math.round(d))) + ' ث';
const grow = t => { t.style.height = 'auto'; t.style.height = Math.min(210, Math.max(84, t.scrollHeight)) + 'px'; };
const hasAny = () => !!(draft.x.trim() || draft.img || draft.aud || draft.e);
const canSend = () => !!(draft.x.trim() || draft.img || draft.aud);
function paintSend() { const b = $('.send'); if (!b) return; b.disabled = !canSend(); b.lastChild.textContent = canSend() ? 'أرسلي النداء' : 'اكتبي مهمة أو اختاريها'; }
ACT.clear = () => { draft = blank(); paintPad(); markTiles(); };

function paintReady() {
  const el = $('#ready'); if (!el) return;
  const list = READY.map((r, i) => [r, (PREF.uses[r[0]] || 0) * 100 - i]).sort((a, b) => b[1] - a[1]).map(a => a[0]);
  el.innerHTML = `<div class="grid">${(allReady ? list : list.slice(0, 9)).map(r => `<button class="tile" data-a="ready" data-v="${r[0]}"><em>${r[1]}</em><span>${r[2]}</span></button>`).join('')}</div><button class="link more" data-a="allready">${allReady ? 'أقل' : 'كل المهمات (' + D(READY.length) + ')'}</button>`; markTiles();
}
const markTiles = () => document.querySelectorAll('.tile').forEach(t => t.classList.toggle('on', t.dataset.a === 'ready' ? t.dataset.v === draft.rv : !!draft.from && t.dataset.v === draft.from));
ACT.allready = () => { allReady = !allReady; paintReady(); };
ACT.ready = id => { const r = readyOf(id); draft = { ...blank(), x: r[2], e: r[1], rv: id }; SND.pop(); paintPad(); markTiles(); scrollTo({ top: 0, behavior: 'smooth' }); };

/* ---------- مهماتي المحفوظة ---------- */
async function paintSaved() {
  SAVED = (await DB.all('saved')).sort((a, b) => b.at - a.at); const el = $('#mine'); if (!el) return;
  if (!SAVED.length) { el.innerHTML = ''; editSaved = false; return; }
  el.innerHTML = `<h2>مهماتي</h2><div class="grid">${SAVED.map(s => `<button class="tile" data-a="${editSaved ? 'unsave' : 'saved'}" data-v="${s.id}"${editSaved ? ' aria-label="احذفي ' + esc(s.x || 'المهمة') + '"' : ''}>${editSaved ? `<em style="color:var(--bad)">${ICON.trash}</em>` : s.th ? `<img src="${s.th}" alt="">` : `<em>${esc(s.e || (s.aud ? '🎙️' : '🔔'))}</em>`}<span>${esc(s.x || (s.aud ? 'رسالة صوتية' : 'صورة'))}</span></button>`).join('')}</div><button class="link more" data-a="editsaved">${editSaved ? 'تم' : 'حذف من مهماتي'}</button>`; markTiles();
}
ACT.save = async () => { const id = newId(), { from, ...d } = draft; await DB.put('saved', id, { ...d, id, at: Date.now() }); draft.from = id; toast('حُفظت في «مهماتي» بصورتها وصوتها.'); await paintSaved(); };
ACT.saved = async id => { const s = await DB.get('saved', id); if (!s) return; const { at, ...d } = s; draft = { ...blank(), ...d, from: id }; delete draft.id; SND.pop(); paintPad(); markTiles(); scrollTo({ top: 0, behavior: 'smooth' }); };
ACT.editsaved = () => { editSaved = !editSaved; return paintSaved(); };
ACT.unsave = async id => { await DB.del('saved', id); await paintSaved(); };

/* ---------- آخر النداءات ---------- */
const stateOf = c => c.redo ? ['', 'أُعيد'] : c.stop ? ['', 'أُلغي'] : c.done ? ['done', 'أنهاها'] : c.start ? ['start', 'بدأها'] : c.got ? ['got', 'وصل'] : c.err ? ['err', 'لم يُرسل'] : c.sent ? ['', 'أُرسل'] : ['', 'يُرسل'];
const nameOf = c => c.test ? 'نداء تجربة' : c.x || (c.aud ? 'رسالة صوتية' : 'صورة');
const rowHTML = c => { const [k, w] = stateOf(c); return `<button class="row" data-a="track" data-v="${c.id}"><span class="disc">${discIn(c)}</span><div><b>${esc(nameOf(c))}</b><small>${ago(c.at)}</small></div><span class="tag ${k}">${w}</span></button>`; };
async function refresh() {
  CALLS = (await DB.all('calls')).sort((a, b) => b.at - a.at); const el = $('#log'), now = $('#now'); if (!el) return;
  const c = CALLS[0], hot = c && !c.done && !c.stop && Date.now() - c.at < 3 * 36e5;
  now.innerHTML = hot ? `<h2>النداء الحالي</h2>${rowHTML(c)}` : '';
  const rest = hot ? CALLS.slice(1) : CALLS;
  el.innerHTML = rest.length ? `<div class="log">${(allLog ? rest : rest.slice(0, 5)).map(rowHTML).join('')}</div>${rest.length > 5 ? `<button class="link more" data-a="alllog">${allLog ? 'أقل' : 'كل النداءات'}</button>` : ''}` : `<p class="empty">${hot ? 'لا توجد نداءات قبله.' : 'النداءات التي ترسلينها تظهر هنا، ومعها متى بدأ طفلك ومتى أنهى.'}</p>`;
}
ACT.alllog = () => { allLog = !allLog; return refresh(); };

/* ---------- اللوحات ---------- */
function sheet(title, html, o = {}) {
  closeSheet(true); const v = document.createElement('div'); v.className = 'veil';
  v.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header><h3>${title}</h3><button class="round" data-a="close" aria-label="إغلاق">${ICON.x}</button></header><div class="in">${html}</div></div>`;
  v.addEventListener('click', e => { if (e.target === v && !o.stay) closeSheet(); });
  document.body.append(v); document.body.style.overflow = 'hidden'; SHEET = { v, ...o };
  if (!(history.state && history.state.sheet)) history.pushState({ sheet: 1 }, '');
  return $('.in', v);
}
function closeSheet(quiet) {
  if (!SHEET) return; const s = SHEET; SHEET = null; s.v.remove(); document.body.style.overflow = ''; SND.hush(); if (s.onclose) s.onclose();
  if (!quiet && history.state && history.state.sheet) history.back();
}
addEventListener('popstate', () => closeSheet(true));
addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
ACT.close = () => closeSheet();

// الصورة
ACT.pic = () => {
  sheet('صورة المهمة', `<div class="stack"><button class="btn soft" data-a="pickpic">${ICON.image} صورة من جوالك أو الكاميرا</button><input type="file" id="fpic" accept="image/*" hidden>
${draft.th ? `<button class="link" data-a="nopic">احذفي الصورة</button>` : ''}<p class="or">أو رسمة جاهزة</p><div class="pics">${PICS.map(p => `<button data-a="emoji" data-v="${p}" class="${!draft.th && draft.e === p ? 'on' : ''}">${p}</button>`).join('')}</div></div>`);
  $('#fpic').onchange = async e => {
    const f = e.target.files[0]; if (!f) return; const b = $('[data-a=pickpic]'); b.disabled = true; b.innerHTML = '<span class="spin"></span> أجهّز الصورة';
    try { const m = await PIC.make(f); draft.img = m.img; draft.th = m.th; closeSheet(); paintPad(); } catch (x) { b.disabled = false; b.innerHTML = ICON.image + ' صورة من جوالك أو الكاميرا'; toast('لم أستطع فتح هذه الصورة. جرّبي صورة أخرى.'); }
  };
};
ACT.pickpic = () => $('#fpic').click();
ACT.nopic = () => { draft.img = null; draft.th = ''; closeSheet(); paintPad(); };
ACT.emoji = v => { draft.e = v; draft.img = null; draft.th = ''; closeSheet(); paintPad(); };

// صوت النداء
ACT.alarm = () => paintAlarm(sheet('صوت النداء', ''));
function paintAlarm(el) {
  el.innerHTML = `<div class="stack">${ALARMS.map(a => `<div class="opt ${draft.snd === a[0] ? 'on' : ''}"><em>${a[1]}</em><button data-a="setalarm" data-v="${a[0]}" aria-pressed="${draft.snd === a[0]}">${a[2]}</button><button class="hear" data-a="hear" data-v="${a[0]}" aria-label="اسمعي ${a[2]}">${ICON.play}</button></div>`).join('')}
<button class="switch" role="switch" aria-checked="${!!draft.rep}" data-a="rep"><span>كرّري النداء حتى يردّ<small>${WAKE ? 'إذا كان البرنامج مغلقًا يعود التنبيه بعد دقيقة، ثم ٣، ثم ٦، ثم ١١ دقيقة.' : 'يعيده حتى يلمس طفلك الشاشة، خمس دقائق على الأكثر.'}</small></span><i></i></button><button class="btn" data-a="close">تم</button></div>`;
}
ACT.setalarm = v => { draft.snd = PREF.snd = v; savePref(); paintAlarm($('.in')); const t = $('.tool[data-a=alarm]'); if (t) t.lastChild.textContent = alarmOf(v)[2]; return ACT.hear(v); };
ACT.hear = async v => { SND.hush(); if (await until(() => SND.ready, 1500)) SND.alarm(v); };
ACT.rep = () => { draft.rep = PREF.rep = draft.rep ? 0 : 1; savePref(); const s = $('.in .switch'); s.setAttribute('aria-checked', !!draft.rep); };

// الصوت
ACT.voice = () => paintVoice(sheet('صوت المهمة', '', { stay: true, onclose: () => { if (VOICE.rec) VOICE.stop(true); } }));
function paintVoice(el, note) {
  const r = draft.rv && readyOf(draft.rv);
  el.innerHTML = `<div class="stack">${draft.aud ? `<div class="wave"><button data-a="playvoice" aria-label="اسمعي التسجيل">${ICON.play}</button>${waveSVG(draft.aud.w || [])}<span>${secs(draft.aud.d)}</span></div>${note ? `<p class="hint">${note}</p>` : ''}
<button class="btn go" data-a="close">استخدمي هذا الصوت</button><button class="btn soft" data-a="again">${ICON.mic} سجّلي من جديد</button><button class="link" data-a="novoice">احذفي الصوت</button>`
    : `<div class="recbox"><button class="recbtn" data-a="rec" aria-label="ابدئي التسجيل">${ICON.mic}</button><b id="rw">اضغطي وتكلّمي</b><p class="hint" id="rh">يسمع طفلك صوتك بعد «بدأت المهمة الآن!». حتى ${D(60)} ثانية.</p></div>
<button class="btn soft" data-a="pickvoice">${ICON.file} اختاري ملف صوت</button><input type="file" id="fvoice" accept="audio/*,.m4a,.mp3,.wav,.aac,.ogg" hidden>
${note ? `<p class="warn">${note}</p>` : r ? `<div class="wave"><button data-a="playready" aria-label="اسمعي الصوت الجاهز">${ICON.play}</button><p class="hint">الصوت الجاهز: «${plain(r[3])}»</p><span></span></div>` : '<p class="hint">النص المكتوب يظهر على شاشة الآيباد ولا يُقرأ بصوت، فسجّلي صوتك إذا أردتِ أن يسمعه.</p>'}`}</div>`;
  const f = $('#fvoice'); if (f) f.onchange = async e => { const x = e.target.files[0]; if (!x) return; if (x.size > 40e6) return paintVoice(el, 'هذا الملف كبير جدًا. اختاري ملفًا أقصر.'); await useVoice(el, await x.arrayBuffer(), VOICE.FILE, true); };
}
const plain = s => s.replace(/[ً-ْٰ]/g, '');
async function useVoice(el, buf, max, file) {
  if (!SHEET || !el.isConnected) return; el.innerHTML = '<div class="recbox"><span class="spin" style="font-size:34px"></span><b>أجهّز الصوت</b></div>'; await wait(40);
  try { const a = await VOICE.pack(buf, max), cut = a.cut; delete a.cut; draft.aud = a; paintPad(); paintVoice(el, cut ? `أخذتُ أول ${D(max)} ثانية من الملف.` : ''); }
  catch (x) { draft.aud = null; paintVoice(el, x.message === 'silent' ? 'لم أسمع صوتًا في التسجيل. قرّبي الجوال وجرّبي مرة أخرى.' : file ? 'لم أستطع فتح هذا الملف. جرّبي ملف m4a أو mp3.' : 'لم ينجح التسجيل. جرّبي مرة أخرى.'); }
}
ACT.rec = async (v, b) => {
  if (VOICE.rec) return VOICE.stop();
  const el = $('.in'); if (!VOICE.can) return paintVoice(el, 'هذا المتصفح لا يسجّل الصوت. افتحي البرنامج في سفاري أو كروم.');
  b.disabled = true; $('#rw').textContent = 'لحظة';
  try {
    await VOICE.start((s, lv) => { b.style.setProperty('--lv', lv.toFixed(2)); const w = $('#rw'); if (w && VOICE.rec) { const t = D(Math.floor(s)) + ' ث'; if (w.textContent !== t) w.textContent = t; } }, buf => buf ? useVoice(el, buf, VOICE.MAX) : el.isConnected && SHEET && paintVoice(el));
    b.disabled = false; b.classList.add('on'); b.innerHTML = ICON.stop; b.setAttribute('aria-label', 'أوقفي التسجيل'); $('#rh').textContent = 'تكلّمي الآن، واضغطي المربع حين تنتهين.';
  } catch (e) { paintVoice(el, e && e.name === 'NotFoundError' ? 'لا يوجد ميكروفون في هذا الجهاز.' : 'الميكروفون غير مسموح. اسمحي به لهذا البرنامج من إعدادات الجوال، ثم جرّبي مرة أخرى.'); }
};
ACT.pickvoice = () => $('#fvoice').click();
ACT.again = () => { SND.hush(); draft.aud = null; paintPad(); paintVoice($('.in')); };
ACT.novoice = () => { draft.aud = null; closeSheet(); paintPad(); };
async function playing(b, p) { const was = b.innerHTML; b.innerHTML = ICON.stop; await p; if (b.isConnected) b.innerHTML = was; }
ACT.playvoice = async (v, b) => { if (SND.voice) return SND.hush(); await until(() => SND.ready, 1500); await playing(b, SND.play(await SND.voiceBuf({ ...draft.aud }), 1)); };
ACT.playready = async (v, b) => { if (SND.voice) return SND.hush(); await until(() => SND.ready, 1500); await playing(b, SND.say(draft.rv)); };

/* ---------- الإرسال ---------- */
ACT.send = async () => {
  if (!canSend()) return; if (!PEER) { toast('اربطي الآيباد أولًا، ثم أرسلي.'); return pair(); }
  const d = draft; draft = blank(); if (d.rv) { PREF.uses[d.rv] = (PREF.uses[d.rv] || 0) + 1; savePref(); }
  if (document.activeElement) document.activeElement.blur();
  paintPad(); markTiles(); return fire({ x: d.x.trim(), e: d.e, rv: d.aud ? '' : d.rv, snd: d.snd, rep: d.rep, th: d.th }, { img: d.img, aud: d.aud });
};
async function fire(o, media) {
  const c = { ...o, id: newId(), at: Date.now(), img: media.img ? 1 : 0, aud: media.aud ? media.aud.d : 0 };
  await DB.put('calls', c.id, c); if (media.img || media.aud) await DB.put('media', c.id, media);
  track(c.id); refresh(); return launch(c.id);
}
async function launch(id) {
  const c = await DB.get('calls', id), media = await DB.get('media', id) || {}; if (!c) return; let err = '';
  await DB.change('calls', id, k => ({ ...k, err: '', sent: 0 })); await update(id);
  try {
    const u = media.img || media.aud ? await upload(CFG, media) : '';
    await send(CFG, 'a', { t: 'go', id, x: c.x, e: c.e, rv: c.rv, snd: c.snd, rep: c.rep ? 1 : 0, u, i: c.img, a: c.aud, ...(c.test && { test: 1 }), ...(c.re && { re: c.re }) }, { p: '5' });
  } catch (e) { console.warn('send', e); err = netWord(e); }
  await DB.change('calls', id, k => k && { ...k, err, sent: err ? 0 : Date.now() }); await update(id);
}
ACT.test = () => fire({ x: '', e: '🔔', rv: '', snd: PREF.snd, rep: 0, th: '', test: 1 }, {});
ACT.retry = id => launch(id);
// نداء ثانٍ بالمهمة نفسها. إذا لم يردّ على الأول حلّ هذا مكانه، فلا يرنّ الاثنان
ACT.recall = async id => {
  const c = await DB.get('calls', id), m = await DB.get('media', id) || {}; if (!c) return; const open = !c.start && !c.done && !c.stop;
  if (open) await DB.change('calls', id, k => k && { ...k, stop: Date.now(), redo: 1 });
  return fire({ x: c.x, e: c.e, rv: c.rv, snd: c.snd, rep: c.rep, th: c.th, ...(c.test && { test: 1 }), ...(open && { re: id }) }, m);
};
ACT.cancel = async id => { try { await send(CFG, 'a', { t: 'stop', id }, { p: '3' }); await DB.change('calls', id, c => c && { ...c, stop: Date.now() }); await update(id); toast('أُلغي النداء.'); } catch (e) { toast(netWord(e)); } };
ACT.forget = async id => { await DB.del('calls', id); await DB.del('media', id); closeSheet(); await refresh(); };

/* ---------- متابعة نداء واحد ---------- */
let FLY = null;
function track(id) {
  const el = sheet('', '', { track: id, stay: true, onclose: () => { FLY = null; } });
  el.innerHTML = `<div class="flight"><div class="stars"></div><span class="me">${ICON.phone}</span>${TABLET('')}${ROCKET('')}</div><div id="tr"></div>`; FLY = { at: 0, stage: '' }; return update(id);
}
ACT.track = id => track(id);
async function update(id) {
  await refresh(); if (!SHEET || SHEET.track !== id) return; const c = await DB.get('calls', id), el = $('#tr'); if (!c || !el) return;
  const stage = c.stop ? 'stop' : c.done ? 'done' : c.start ? 'start' : c.got ? 'got' : c.err ? 'err' : c.sent ? 'sent' : 'up';
  const title = { stop: 'أُلغي النداء', done: 'أنهى المهمة', start: 'بدأ المهمة', got: 'وصل النداء', err: 'لم يُرسل النداء', sent: 'أُرسل النداء', up: 'يُرسل النداء' }[stage]; $('.sheet h3').textContent = title; $('.sheet').setAttribute('aria-label', title);
  const li = (on, now, w, t) => `<li class="${on ? 'on' : now ? 'now' : ''}"><i>${on ? ICON.check : ''}</i><span>${w}</span><small>${on && t ? clock(t) : ''}</small></li>`;
  const late = stage === 'sent' && Date.now() - c.sent > 25000, soon = stage === 'sent' && !late;
  el.innerHTML = `<div class="what"><span class="disc">${discIn(c)}</span><b>${esc(nameOf(c))}</b></div>
${c.err ? `<p class="warn">${esc(c.err)}</p>` : ''}${late ? `<p class="warn">لم يصل بعد. ${WAKE ? 'تأكدي أن الآيباد متصل بالإنترنت، وسيصله النداء وحده حين يتصل.' : 'تأكدي أن البرنامج مفتوح على الآيباد وأنه متصل بالإنترنت، وسيصله النداء وحده.'}</p>` : ''}
<ol class="trail">${li(c.sent || c.got, !c.err, 'أُرسل من جوالك', c.sent)}${li(c.got || c.start, c.sent, 'وصل إلى الآيباد', c.got || c.start)}${li(c.start || c.done, c.got, c.test ? 'سمعه' : 'بدأ المهمة', c.start || c.done)}${c.test ? '' : li(c.done, c.start, 'أنهى المهمة' + (c.done && c.dur ? ' خلال ' + minutes(Math.round(c.dur / 60000)) : ''), c.done)}</ol>
<div class="stack">${stage === 'err' ? `<button class="btn go" data-a="retry" data-v="${id}">أعيدي الإرسال</button>` : stage === 'up' ? '' : `<button class="btn" data-a="close">تم</button>`}
${stage === 'got' || late || stage === 'stop' || stage === 'done' ? `<button class="btn soft" data-a="recall" data-v="${id}">${ICON.repeat} ${stage === 'done' || stage === 'stop' ? 'أرسليها مرة ثانية' : 'نادِيه مرة أخرى'}</button>` : ''}
${(stage === 'got' || stage === 'sent') && !c.test ? `<button class="link" data-a="cancel" data-v="${id}">ألغي النداء</button>` : stage === 'up' || soon ? '' : `<button class="link" data-a="forget" data-v="${id}">احذفيه من القائمة</button>`}</div>`;
  const f = FLY; if (f && f.stage !== stage) {
    const was = f.stage; f.stage = stage; const tab = $('.flight .tablet'), roc = $('.flight .rocket');
    tab.classList.remove('ok', 'ring'); if (stage === 'got') tab.classList.add('ring'); if (stage === 'start' || stage === 'done') tab.classList.add('ok');
    if (stage === 'got') setTimeout(() => { if (tab.isConnected && f.stage === 'got') tab.classList.replace('ring', 'ok'); }, 6000);
    roc.classList.toggle('awake', stage !== 'stop' && stage !== 'err'); const to = { up: .06, err: .06, stop: .06, sent: .74 }[stage] ?? 1;
    fly(roc, f.at, to, !was && to ? 0 : to === 1 ? 1100 : 1700); f.at = to; if (was && (stage === 'sent' || stage === 'got')) SND.whoosh();
  }
  if (soon) setTimeout(() => update(id), 25500 - (Date.now() - c.sent));
}
// الصاروخ يطير من الجوال إلى الآيباد على قوس
function fly(r, a, b, ms) {
  const box = r.parentElement, W = box.clientWidth, H = box.clientHeight, P = [[W - 62, H - 98], [W * .52, -34], [104, 26]], w = 32, h = 56;
  const at = t => { const u = 1 - t, x = u * u * P[0][0] + 2 * u * t * P[1][0] + t * t * P[2][0], y = u * u * P[0][1] + 2 * u * t * P[1][1] + t * t * P[2][1], dx = 2 * u * (P[1][0] - P[0][0]) + 2 * t * (P[2][0] - P[1][0]), dy = 2 * u * (P[1][1] - P[0][1]) + 2 * t * (P[2][1] - P[1][1]); return `translate(${(x - w / 2).toFixed(1)}px,${(y - h / 2 + 20).toFixed(1)}px) rotate(${(Math.atan2(dy, dx) * 180 / Math.PI + 90).toFixed(1)}deg)`; };
  const f = []; for (let i = 0; i <= 24; i++) f.push({ transform: at(a + (b - a) * i / 24) }); r.style.transform = at(b); if (!ms || !r.animate) return;
  r.classList.add('fire'); const an = r.animate(f, { duration: matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : ms, easing: 'cubic-bezier(.45,.05,.4,1)' }); an.onfinish = an.oncancel = () => r.classList.remove('fire');
}

/* ---------- الإعدادات ---------- */
ACT.settings = () => paintSettings(sheet('الإعدادات', ''));
function paintSettings(el) {
  const st = pushState(), on = !!PREF.push && st === 'granted';
  el.innerHTML = `<div class="stack">${PEER ? `<button class="btn soft" data-a="test">${ICON.bell} أرسلي نداء تجربة</button>` : ''}<button class="btn soft" data-a="pair">${ICON.pad} رمز الربط</button>
${st === 'off' ? '' : `<button class="switch" role="switch" aria-checked="${on}" data-a="push"><span>نبّهيني حين يبدأ وحين ينتهي<small>${st === 'denied' ? 'التنبيهات ممنوعة. اسمحي بها من إعدادات الجوال.' : st === 'none' ? (IOS && !INSTALLED ? 'يعمل بعد إضافة البرنامج إلى الشاشة الرئيسية.' : 'هذا المتصفح لا يدعم التنبيهات.') : 'يصلك تنبيه حتى والبرنامج مغلق في جوالك.'}</small></span><i></i></button>`}
${INSTALL ? `<button class="btn soft" data-a="install">${ICON.plusbox} أضيفي البرنامج إلى شاشة الجوال</button>` : ''}
<button class="btn soft" data-a="help">كيف يعمل؟ ولماذا لا أسمع صوتًا؟</button><button class="link" data-a="unlink">فكّ الربط والبدء من جديد</button>
<p class="ver">الإصدار ${D(VER.n)}، ${D(VER.day)}</p></div>`;
}
ACT.push = async () => {
  const el = $('.in'); if (PREF.push && pushState() === 'granted') { PREF.push = 0; savePref(); paintSettings(el); return pushTopics(CFG, '').catch(() => {}); }
  if (pushState() === 'none') return toast(IOS && !INSTALLED ? 'أضيفي البرنامج إلى الشاشة الرئيسية أولًا.' : 'هذا المتصفح لا يدعم التنبيهات.');
  if (pushState() === 'ask') await Notification.requestPermission(); if (pushState() !== 'granted') return paintSettings(el);
  try { PREF.push = await pushOn(CFG, 'b') ? 1 : 0; savePref(); toast(PREF.push ? 'تم. سيصلك تنبيه حين يبدأ وحين ينتهي.' : 'لم تتفعّل التنبيهات. جرّبي مرة أخرى.'); } catch (e) { console.warn('push', e); toast(netWord(e)); } paintSettings(el);
};
ACT.install = async () => { const p = INSTALL; INSTALL = null; closeSheet(); if (p) await p.prompt(); };
let _sure = 0;
ACT.unlink = async (v, b) => {
  if (Date.now() - _sure > 5000) { _sure = Date.now(); b.textContent = 'اضغطي مرة ثانية للتأكيد'; b.style.color = 'var(--bad)'; return; }
  if (NET) NET.stop(); NET = null; await pushTopics(CFG, '').catch(() => {}); await forgetSince(); for (const k of ['cfg', 'peer', 'subOn']) await DB.del('kv', k); for (const c of await DB.all('calls')) { await DB.del('calls', c.id); await DB.del('media', c.id); } CFG = PEER = null; PREF.push = 0; savePref(); draft = blank(); welcome();
};
const HUSH = `ارفعي صوت الآيباد من أزراره. وإذا كُتب «المس هنا لأستعد» فالمسي الشاشة مرة: الآيباد لا يسمح بالصوت قبل لمسة، كلما خرجتم من البرنامج وعدتم إليه. وإذا بقي صامتًا فاضغطي الترس في الآيباد، ثم «لا يصدر صوت؟».`;
ACT.help = () => sheet('كيف يعمل؟', `<div class="help">
<p><b>البرنامج مفتوح في الآيباد</b>يرنّ بصوت عالٍ ولو كان الآيباد صامتًا، ويقول «بدأت المهمة الآن!»، ثم يُسمعه صوتك ويُريه الصورة، ويكرّر حتى يلمس الشاشة.</p>
${WAKE ? `<p><b>البرنامج مغلق، أو الآيباد مقفل</b>يصل تنبيه فيه نص المهمة، بصوت الآيباد العادي للتنبيهات. حين يضغطه يرى الصورة ويسمع صوتك. نظام الآيباد لا يسمح بأكثر من ذلك لبرنامج مغلق.</p>
<p><b>لا أسمع شيئًا والبرنامج مفتوح</b>${HUSH}</p>
<p><b>لا أسمع التنبيه والبرنامج مغلق</b>في الآيباد: ارفعي الصوت، وأوقفي الوضع الصامت و«عدم الإزعاج»، ثم الإعدادات، الإشعارات، «نداء المهمة»، وفعّلي الأصوات.</p>
<p><b>أريد الصوت العالي دائمًا</b>اتركي البرنامج مفتوحًا على الآيباد، وزر «الشاشة مضاءة» مضغوط، والشاحن موصول.</p>`
: `<p><b>البرنامج مغلق في الآيباد</b>لا يرنّ. تنتظره المهمة ١٢ ساعة، وترنّ إذا فُتح خلال ربع ساعة. فاتركيه مفتوحًا، وزر «الشاشة مضاءة» مضغوط، والشاحن موصول.</p>
<p><b>لا أسمع شيئًا</b>${HUSH}</p>
<p><b>شاشة الآيباد تنطفئ وحدها</b>في الآيباد: الإعدادات، ثم «شاشة العرض والإضاءة»، ثم «القفل التلقائي»، واختاري ألا ينقفل أبدًا.</p>`}
<p><b>متى لا يصل النداء؟</b>إذا انقطع الإنترنت عن أحد الجهازين. يصل وحده حين يعود الاتصال، خلال ١٢ ساعة.</p>
<p><b>لا تعتمدي عليه في الدواء أو الطوارئ</b>الإيصال يمر بخدمات مجانية على الإنترنت، وقد تتأخر أو تتوقف.</p>
<p><b>الخصوصية</b>النص والصورة والصوت مشفّرة برمز الربط، فلا تستطيع خدمة الإيصال قراءتها. لا تعطي الرمز لأحد.</p></div>`);

/* ---------- الاتصال ---------- */
function online() {
  if (NET) NET.stop();
  NET = listen(CFG, 'bq', onNet, s => { LINK.net = s; if (s === 'on') { LINK.err = undefined; ping(); } paintDock(); });
}
async function ping(force) {
  if (!CFG || !PEER || (!force && Date.now() - LINK.last < 60000)) return; const n = LINK.n = newId(); LINK.last = Date.now(); LINK.wait = true; paintDock();
  try { await send(CFG, 'q', { t: 'ping', n }, { cache: 'no' }); LINK.err = undefined; } catch (e) { LINK.err = e.code; LINK.wait = false; return paintDock(); }
  await wait(4500); if (LINK.n === n) { LINK.wait = false; if (LINK.open < LINK.last) LINK.open = 0; paintDock(); }   // سألناه ولم يردّ: لم يعد مفتوحًا، ولو رأيناه قبل دقيقة
}
async function onNet(o, ch, at) {
  if (o.t === 'step') { const w = WHERE === 'pair' && Date.now() - at < 120000 && $('.wait'); if (w) { SND.pop(); w.innerHTML = '<span class="spin"></span> فُتح الرابط. أكملي الخطوات على شاشة الآيباد'; } return; }
  if (o.t === 'hi' || o.t === 'pong') {
    const first = !PEER, newer = !PEER || at >= PEER.at; if (newer) { PEER = { at, push: o.push, snd: !!o.snd }; await kv('peer', PEER); }
    if (Date.now() - at < 60000) { LINK.open = Date.now(); LINK.wait = false; }
    if (WHERE === 'pair' && Date.now() - at < 120000) { SND.whoosh(); linked(); } else if (WHERE === 'linked') paintLinked(); else if (first && WHERE === 'home') toast('ارتبط الآيباد بجوالك.');
    return paintDock();
  }
  if (!['got', 'start', 'done'].includes(o.t)) return; let hit = false;
  const c = await DB.change('calls', o.id, k => { if (!k || k[o.t]) return undefined; hit = true; return { ...k, got: k.got || at, ...(o.t === 'done' && !k.start && { start: at - (o.dur || 0) }), [o.t]: at, ...(o.dur && { dur: o.dur }) }; });
  if (!c || !hit) return; if (o.t !== 'got' && Date.now() - at < 60000) { LINK.open = Date.now(); LINK.wait = false; paintDock(); } if (PEER && at > PEER.at) { PEER.at = at; kv('peer', PEER).catch(() => {}); paintDock(); }
  if (Date.now() - at < 60000 && !document.hidden && o.t !== 'got') { SND.pop(); if (!SHEET || SHEET.track !== o.id) toast((o.t === 'done' ? 'أنهى المهمة: ' : c.test ? 'سمع: ' : 'بدأ المهمة: ') + clip(nameOf(c), 60)); }
  return update(o.id);
}
async function onWorker(m) {
  if (m.t === 'reply') return update(m.id);
  if (m.t === 'open' && m.id && await DB.get('calls', m.id)) { if (WHERE !== 'home') home(); track(m.id); }
}

/* ---------- البداية ---------- */
addEventListener('beforeinstallprompt', e => { e.preventDefault(); INSTALL = e; });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (VOICE.rec) VOICE.stop(); } else if (CFG) { clearNotes(); paintDock(); refresh(); } });
// والصفحة مفتوحة: نسأل عن الآيباد كل دقيقتين ونصف (عشر مرات على الأكثر، فللخدمة حد يومي)، ونحدّث الأوقات
setInterval(() => { if (document.hidden || WHERE !== 'home') return; if (NET && NET.state === 'on' && Date.now() - Math.max(LINK.last, LINK.open) > 150000 && LINK.asks < 10) { LINK.asks++; ping(); } paintDock(); if (!SHEET) refresh(); }, 30000);
(async () => {
  startWorker(onWorker);
  try { CFG = await kv('cfg'); Object.assign(PREF, await kv('pref')); PEER = await kv('peer') || null; } catch (e) { console.warn('storage', e); }
  if (CFG && CFG.role === 'ipad') return location.replace('ipad.html');
  draft = blank(); if (!CFG) return welcome();
  home(); online(); tidy().catch(() => {}); clearNotes();
  const o = await kv('openId').catch(() => null); if (o) { await DB.del('kv', 'openId'); if (Date.now() - o.at < 60000 && await DB.get('calls', o.id)) track(o.id); }
  if (PREF.push) pushOn(CFG, 'b').catch(e => console.warn('push', e));
})();
