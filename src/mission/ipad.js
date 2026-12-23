/* ===== الآيباد: ينتظر النداء، ويرنّ، ويقول المهمة، ثم يخبر الجوال متى بدأ الطفل ومتى أنهى ===== */
let CFG = null, NET = null, NOW = null, WHERE = '', PANEL = null, LAMP = null, said = 0, saidSnd = false;
const PREF = { lamp: 1, skip: 0, dark: 0 };                // lamp: الرنين العالي يحتاج شاشة مضاءة (والمقفل يصله التنبيه العادي). dark: شُرح القفل التلقائي
const savePref = () => kv('pref', { ...PREF }).catch(() => {});
const show = (cls, html) => { WHERE = cls.split(' ')[0]; app.innerHTML = `<section class="${cls}"><div class="stars"></div>${html}</section>`; };
const setup = html => show('setup', `<div class="in">${html}</div>`);

/* ---------- التجهيز (مرة واحدة) ---------- */
function installView() {
  setup(`${ROCKET('awake big', 1)}<h2>ضعي البرنامج في شاشة الآيباد</h2><p>${WAKE ? 'بهذا يصل النداء بصوت حتى والبرنامج مغلق.' : 'بهذا يملأ الشاشة، ويبقى مربوطًا بجوالك.'}</p>${installSteps}
${CFG ? `<div class="note">إذا طلب البرنامج رمزًا بعد فتحه، فهو:${codeHTML(CFG.code)}</div>` : ''}<button class="link" data-a="skipinstall">أكمل هنا بدون إضافة</button>`);
}
ACT.skipinstall = () => { PREF.skip = 1; savePref(); if (!CFG) return codeView(); online(); hello(0); return enableView(); };
function codeView(msg) {
  setup(`<h2>اكتبي رمز الربط</h2><p>${msg || 'الرمز في جوالك تحت المربع: اثنا عشر رقمًا.'}</p>${codeHTML('', 0)}${keysHTML}`); PAD.open(link);
}
async function link(code) {
  if (NET) { NET.stop(); NET = null; } CFG = await makeCfg('ipad', code); await kv('cfg', CFG); await forgetSince(); for (const k of ['subOn', 'outbox']) await DB.del('kv', k);
  // في سفاري قبل الإضافة: نخبر الجوال أن الرابط فُتح، ولا نعدّه مربوطًا حتى يُفتح البرنامج من الشاشة الرئيسية
  if (IOS && !INSTALLED && !PREF.skip) { send(CFG, 'q', { t: 'step' }).catch(() => {}); return installView(); }
  online(); hello(0); return enableView();
}
function enableView() {
  const s = pushState();
  if (s === 'none' || s === 'off') return tryView();
  if (s === 'granted') return turnOn();
  setup(s === 'denied' ? `${ROCKET('big', 1)}<h2>التنبيهات ممنوعة</h2><p>افتحي في الآيباد: الإعدادات، ثم الإشعارات، ثم «نداء المهمة»، وفعّلي «السماح بالإشعارات» و«الأصوات».</p><button class="btn go" data-a="enable">فعّلتُها</button><button class="link" data-a="tryview">أكمل بدونها</button>`
    : `${ROCKET('awake big', 1)}<h2>فعّلي النداء</h2><p>اضغطي الزر، ثم اختاري «سماح» في الرسالة التي تظهر.</p><button class="btn go" data-a="enable">${ICON.bell} فعّلي النداء</button>`);
}
ACT.tryview = () => tryView();
ACT.enable = async () => { if (pushState() === 'ask') await Notification.requestPermission(); return pushState() === 'granted' ? turnOn() : enableView(); };
async function turnOn() {
  setup(`${ROCKET('awake big fire')}<h2>لحظة</h2><p>أوصل الآيباد بالخدمة</p>`);
  try { await pushOn(CFG, 'a'); hello(0); return tryView(true); }
  catch (e) { console.warn('push', e); setup(`${ROCKET('big', 1)}<h2>لم تتفعّل التنبيهات</h2><p>${netWord(e)}</p><button class="btn go" data-a="enable">جرّبي مرة أخرى</button><button class="link" data-a="tryview">أكمل بدونها</button>`); }
}
function tryView(ok) {
  setup(`${ROCKET('awake big', 1)}<h2>${ok || !WAKE ? 'الآيباد جاهز' : 'يعمل والبرنامج مفتوح'}</h2><p>${ok ? 'ارفعي صوت الآيباد، ثم اسمعي النداء.' : !WAKE ? 'يرنّ ما دام البرنامج مفتوحًا، فاتركيه على الشاشة، ومعه الشاحن. ارفعي الصوت، ثم اسمعي النداء.' : 'التنبيهات غير متاحة هنا، فاتركي البرنامج مفتوحًا حتى يرنّ. ارفعي الصوت، ثم اسمعي النداء.'}</p>
<button class="btn go" data-a="tryring">${ICON.sound} اسمعي النداء</button>${ok ? `<button class="btn soft" data-a="tryclosed">جرّبي والبرنامج مغلق</button>` : ''}<button class="btn ok" data-a="ready">${ICON.check} تم، سلّميه لطفلك</button><button class="link" data-a="mute">لا أسمع شيئًا</button>`);
}
// الصوت لا يُسمع: النظام قد يُسكت البرامج المضافة إلى الشاشة الرئيسية بعد إغلاقها وفتحها، ولا تعرف الصفحة ذلك
function muteView() {
  closePanel(); setup(`<h2>لا يصدر صوت؟</h2><p>جرّبي هذه الخطوات بالترتيب، واضغطي «اسمعي النداء» بعد كل خطوة.</p><ol class="steps mute">
<li><span>${ICON.sound}</span><span>ارفعي الصوت من الزر الذي في طرف الآيباد، وافصلي السماعة.</span></li>
<li><span>${ICON.x}</span><span>أغلقي البرنامج تمامًا، ثم افتحيه والمسي الشاشة مرة.</span></li>
<li><span>${ICON.gear}</span><span>حدّثي الآيباد: <b>الإعدادات</b>، ثم <b>عام</b>، ثم <b>تحديث البرامج</b>.</span></li>
${INSTALLED ? `<li><span>${ICON.share}</span><span>شغّليه في سفاري بدل الأيقونة: صوّري المربع من جوالك مرة أخرى، ثم اختاري <b>أكمل هنا بدون إضافة</b>.</span></li>` : ''}</ol>
<button class="btn go" data-a="tryring">${ICON.sound} اسمعي النداء</button><button class="btn ok" data-a="ready">${ICON.check} أسمعه الآن</button>`);
}
ACT.mute = () => muteView();
// آيباد لا يسمح للبرنامج بإبقاء الشاشة مضاءة: نشرح الحل مرة واحدة
function darkView() {
  setup(`${ROCKET('big', 1)}<h2>شاشة هذا الآيباد تنطفئ وحدها</h2><p>إذا انطفأت لم يرنّ النداء. افتحي <b>الإعدادات</b>، ثم <b>شاشة العرض والإضاءة</b>، ثم <b>القفل التلقائي</b>، واختاري ألا ينقفل أبدًا.</p><button class="btn ok" data-a="dark">${ICON.check} فعلتُ ذلك</button>`);
}
ACT.dark = () => { PREF.dark = 1; savePref(); return idle(); };
ACT.tryring = async () => { SND.hush(); await until(() => SND.ready, 1500); const s = SND.alarm('rattle'); await wait(s * 1000 + 150); await SND.say('test'); };
ACT.tryclosed = async (v, b) => {
  b.disabled = true;
  try { await send(CFG, 'a', { t: 'go', id: newId(), x: '', e: '🔔', snd: 'rattle', test: 1 }, { delay: '15s', p: '5' }, [WAKE]); b.textContent = 'اخرجي من البرنامج الآن. يصل التنبيه بعد ١٥ ثانية.'; await wait(20000); if (b.isConnected) { b.disabled = false; b.textContent = 'جرّبي والبرنامج مغلق'; } }
  catch (e) { b.disabled = false; toast(netWord(e)); }
};
ACT.ready = async () => { closePanel(); if (PREF.lamp && !LAMP && !await lamp(true) && !WAKE && !PREF.dark) return darkView(); return idle(); };

/* ---------- الانتظار ---------- */
async function idle() {
  NOW = null; SND.hush(); const all = await DB.all('calls'); if (NOW) return;   // وصل نداء أثناء القراءة، فلا نمسحه
  const open = all.sort((a, b) => b.at - a.at).find(isLive); if (open) return arrive(open.id, true);   // نداء لم يُردّ عليه بعد
  const list = all.filter(c => !c.test && !c.stop && dayOf(c.at) === dayOf(Date.now())).sort((a, b) => a.at - b.at).slice(-6);
  const on = SND.sure, face = c => c.th ? `<img src="${c.th}" alt="">` : esc(c.e || (c.aud ? '🎙️' : '🔔'));
  show('idle', `<div class="ground"></div><header class="chips"><span class="chip" id="net"><i></i><span></span></span><div><button class="chip" data-a="lamp" aria-pressed="${!!LAMP}" aria-label="الشاشة مضاءة">${ICON.sun}<span class="lbl">الشاشة مضاءة</span></button><button class="round" data-a="settings" aria-label="الإعدادات">${ICON.gear}</button></div></header>
<div class="clock"><time></time><span></span></div><div class="nap">${ROCKET(on ? '' : 'awake', 1)}${on ? '<div class="zz" aria-hidden="true"><b>ز</b><b>ز</b><b>ز</b></div>' : ''}</div>
${on ? `<div class="today">${list.length ? list.map(c => `<button class="${c.done ? 'ok' : c.start ? 'run' : 'new'}" data-a="open" data-v="${c.id}"><em>${face(c)}<s>${c.done ? ICON.check : c.start ? ICON.play : ICON.bell}</s></em><span>${esc(c.x || 'رسالة')}</span></button>`).join('') : '<p>أنا نائم. سأستيقظ حين تأتي مهمة!</p>'}</div>` : `<div class="wake"><button class="btn go" data-a="awake">المس هنا لأستعد</button></div>`}`);
  tickClock(); paintNet(); beat(1);
}
function tickClock() {
  const t = $('.clock time'); if (!t) return; const d = new Date(), h = d.getHours();
  t.innerHTML = `<small>${h < 12 ? 'ص' : 'م'}</small>${D(h % 12 || 12)}<i>:</i>${D(String(d.getMinutes()).padStart(2, '0'))}`; t.nextElementSibling.textContent = `${DAYS[d.getDay()]} ${D(d.getDate())} ${MONTHS[d.getMonth()]}`;
}
function paintNet() {
  const n = $('#net'); if (!n) return; const on = NET && NET.state === 'on', p = pushState() === 'granted';
  n.className = 'chip ' + (on ? 'ok' : 'bad'); n.lastChild.textContent = !on ? (navigator.onLine ? 'أتصل بالقيادة' : 'لا يوجد إنترنت') : !SND.sure ? 'ينتظر لمسة' : p ? 'جاهز للنداء' : 'جاهز وهو مفتوح';
}
ACT.awake = async () => { if (PREF.lamp && !LAMP) lamp(true); if (await until(() => SND.sure, 1500)) hello(0); return reidle(); };
// يعيد رسم الانتظار حين يتغيّر حال الصوت، ويُسمع إقلاع الصاروخ حين يستعد (فيُعرف أن الصوت يعمل)
let _re = false;
async function reidle() { if (_re) return; _re = true; try { const was = !!$('.wake'); await idle(); if (was && SND.sure && WHERE === 'idle') SND.whoosh(); } finally { _re = false; } }
ACT.open = id => openCall(id);

/* ---------- الشاشة مضاءة ---------- */
// سفاري لا يسمح به أول مرة إلا داخل لمسة، فنطلبه عند كل لمسة ما دام مطلوبًا ولم يُضأ
let _lit = null;
const lampBtn = () => { const b = $('[data-a=lamp]'); if (b) b.setAttribute('aria-pressed', !!LAMP); };
async function light() {
  try { const l = LAMP = await navigator.wakeLock.request('screen'); l.addEventListener('release', () => { if (LAMP === l) LAMP = null; lampBtn(); }); } catch (e) { LAMP = null; }
  lampBtn(); return !!LAMP;
}
async function lamp(on) {
  if (on) return !!LAMP || _lit || (_lit = light().finally(() => { _lit = null; }));
  if (_lit) await _lit; if (LAMP) await LAMP.release().catch(() => {}); return true;
}
document.addEventListener('click', () => { if (CFG && PREF.lamp && !LAMP && WHERE !== 'setup') lamp(true); });
ACT.lamp = async (v, b) => { PREF.lamp = LAMP ? 0 : 1; savePref(); const ok = await lamp(PREF.lamp); lampBtn(); toast(!ok ? 'هذا الآيباد لا يسمح بذلك. اجعلي «القفل التلقائي» أطول من الإعدادات.' : PREF.lamp ? 'الشاشة ستبقى مضاءة. أبقِ الشاحن موصولًا.' : 'ستنطفئ الشاشة وحدها.'); };

/* ---------- النداء ---------- */
const size = x => { const n = Array.from(x).length; return n < 26 ? '' : n < 80 ? 'm' : 'l'; };
function cardHTML(c, m) {
  const pic = c.img ? m && m.img ? `<button class="photo" data-a="zoom" aria-label="كبّر الصورة"><img src="${picURL(c.id, m.img)}" alt="صورة المهمة"></button>` : m === null ? '<span class="gone">لم تصل الصورة</span>' : '<span class="load"><span class="spin"></span></span>' : c.e || !c.x ? `<em>${esc(c.e || (c.aud ? '🎙️' : '🔔'))}</em>` : '';
  const x = c.test ? 'النداء يعمل. هذه تجربة فقط.' : c.x; return `<div class="card ${pic && x ? 'two' : ''}">${pic}${x ? `<p class="${size(x)}">${esc(x)}</p>` : ''}${m === null && c.aud ? '<span class="late">لم تصل الرسالة الصوتية</span>' : ''}</div>`;
}
const URLS = {};
const picURL = (id, img) => URLS[id] || (URLS[id] = URL.createObjectURL(new Blob([img.b], { type: img.t })));
async function openCall(id) {
  const c = await DB.get('calls', id); if (!c || c.stop) return; closePanel();
  if (c.start && !c.done) return running(c); if (c.done) return callView(c, false);
  return callView(c, isLive(c));
}
// الشاشة التي ترنّ. live: وصلت الآن ولم يردّ عليها
async function callView(c, live) {
  if (NOW && NOW.id === c.id && NOW.live && live) return; const me = NOW = { id: c.id, c, live, m: undefined, run: 0 }; SND.hush();
  me.media = c.img || c.aud ? getMedia(CFG, c.id).catch(e => { console.warn('media', e); return null; }) : Promise.resolve({});
  const quick = c.img || c.aud ? await Promise.race([me.media, wait(120)]) : {}; me.m = quick; if (NOW !== me) return;
  paintCall(); me.media.then(async m => {
    if (m === undefined) m = null; me.m = m; if (NOW === me && (c.img || m === null) && !quick) { const k = $('.call .card'); if (k) k.outerHTML = cardHTML(c, m); }
    if (m && m.img && !c.th) { const th = await thumb(m.img).catch(() => ''); if (th) { c.th = th; DB.change('calls', c.id, k => k && { ...k, th }); } }
  });
  if (live) {
    lamp(true); if (SND.ctx) SND.unlock(); const on = await until(() => SND.ready, 250); if (NOW !== me || me.calm) return;
    // صوت غير أكيد (عاد إلى البرنامج ولم يلمس بعد): يرنّ، ويطلب لمسة أيضًا
    if (!SND.sure) { me.wait = true; paintCall(); } if (on) ring(me);
  }
}
function paintCall() {
  const { c, live, wait: w, m, done } = NOW, on = live && !NOW.calm, old = !live && !c.done && !NOW.seen;
  show('call' + (on ? ' ring' : ''), `<div class="rays"></div><h1>${c.test ? 'نداء تجربة' : c.done ? 'مهمة أنهيتها' : old ? 'مهمة وصلت ' + ago(c.at) : 'بدأت المهمة الآن!'}</h1>${cardHTML(c, m)}
${w ? '<p class="touch">المس الشاشة لتسمع المهمة</p>' : on ? '<p class="touch">المس الشاشة ليتوقف الرنين</p>' : ''}
<div class="acts">${c.done ? `<button class="btn" style="background:#fff;color:var(--ink)" data-a="ready">رجوع</button>` : c.test ? `<button class="btn ok" data-a="teston">تمام، سمعته</button>` : `<button class="btn ok" data-a="start">${ROCKET('awake')} بدأتُ المهمة</button>`}
${c.aud || c.rv ? `<button class="btn soft" data-a="hearcall">${ICON.sound} اسمع ${on || w ? 'المهمة' : 'مرة ثانية'}</button>` : ''}</div><div class="mate">${ROCKET('awake' + (on ? ' fire' : ''))}</div>`);
  $('.call').dataset.a = 'touch'; $('.mate .rocket').style.height = '100%';
}
async function speak(me, first) {
  const { c } = me; await SND.say(c.test ? 'test' : 'now'); if (NOW !== me || (first && me.calm !== first.calm)) return;
  if (c.aud) { const m = me.m !== undefined ? me.m : await Promise.race([me.media, wait(first ? 6000 : 15000)]); if (NOW === me && m && m.aud) return SND.play(await SND.voiceBuf(m.aud), m.aud.g || 1); }
  if (c.rv && NOW === me) return SND.say(c.rv);
}
// يرنّ ويتكلم ويعيد: حتى يلمس الشاشة (خمس دقائق على الأكثر)، أو مرتين إذا أطفأت الأم التكرار
async function ring(me) {
  const run = ++me.run, t0 = Date.now(), alive = () => NOW === me && me.run === run && !me.calm && !document.hidden; let told = false;
  for (let k = 0; alive() && Date.now() - t0 < (me.c.rep ? 300000 : 600000) && (me.c.rep || k < 2); k++) {
    const s = SND.alarm(me.c.snd); await wait(s * 1000 + 200); if (!alive()) return; await speak(me, me); if (!alive()) return;
    if (!told && me.c.rep && Date.now() - t0 > 40000 && pushState() === 'granted') { told = true; remindLater(CFG, me.c, 0).catch(() => {}); }
    await wait(k < 3 ? 1800 : 5000);
  }
  if (alive()) { me.calm = true; paintCall(); lamp(!!PREF.lamp); }
}
async function seen(me) {
  if (!me.live || me.told) return; me.told = me.calm = me.seen = true; me.wait = false; SND.hush(); lamp(!!PREF.lamp);
  me.c = await DB.change('calls', me.id, c => c && !c.seen ? { ...c, seen: Date.now() } : undefined) || me.c; stopReminders(CFG); clearNotes(me.id);
}
// أول لمسة: توقف الرنين. وإذا كان الصوت مقفلًا (فُتح البرنامج من التنبيه) فهي تشغّله وتُسمعه المهمة
ACT.touch = async () => {
  const me = NOW; if (!me || !me.live) return; if (!me.wait && (me.run || me.calm)) { if (!me.calm) { await seen(me); if (NOW === me) paintCall(); } return; }
  await seen(me); paintCall(); if (await until(() => SND.ready, 1500) && NOW === me) { SND.pop(); await wait(200); await speak(me); }
};
ACT.hearcall = async () => { const me = NOW; if (!me) return; if (me.live && !me.told) { await seen(me); if (NOW === me && WHERE === 'call') paintCall(); } SND.hush(); if (await until(() => SND.ready, 1500)) await speak(me); };
ACT.teston = async () => { const me = NOW; await seen(me); const c = await DB.change('calls', me.id, k => k && !k.start ? { ...k, start: Date.now(), done: Date.now() } : undefined); report({ t: 'start', id: c.id, x: 'نداء تجربة', e: '🔔' }); return idle(); };

/* ---------- بدأ، ثم أنهى ---------- */
ACT.start = async () => {
  const me = NOW; if (!me) return; await seen(me); SND.hush(); const c = await DB.change('calls', me.id, k => k && !k.start ? { ...k, start: Date.now(), seen: k.seen || Date.now() } : undefined); if (!c) return idle();
  clearNotes(c.id); stopReminders(CFG); SND.whoosh(); report({ t: 'start', id: c.id, x: clip(c.x, 120), e: c.e }); return running(c);
};
async function running(c) {
  const me = NOW = { id: c.id, c, m: undefined, start: c.start }; me.media = c.img || c.aud ? getMedia(CFG, c.id).catch(() => null) : Promise.resolve({}); me.m = await Promise.race([me.media, wait(400)]); if (NOW !== me) return;
  show('run call', `<div class="trip"><div>${ROCKET('awake fire')}</div><div><b id="tm"></b><span>المهمة جارية</span></div></div>${cardHTML(c, me.m)}<div class="acts"><button class="btn ok" data-a="done">${ICON.check} أنهيتُ المهمة</button><div style="display:flex;gap:10px">${c.aud || c.rv ? `<button class="btn soft" data-a="hearcall">${ICON.sound} اسمع</button>` : ''}<button class="btn soft" data-a="ready">لاحقًا</button></div></div>`); tickRun();
  if (me.m === undefined) me.media.then(m => { me.m = m ?? null; const k = $('.run .card'); if (NOW === me && k) k.outerHTML = cardHTML(c, me.m); });
}
function tickRun() { const t = $('#tm'); if (!t || !NOW || !NOW.start) return; const s = Math.max(1, Math.floor((Date.now() - NOW.start) / 1000)), h = Math.floor(s / 3600), p = n => String(n).padStart(2, '0'); const html = s < 60 ? D(s) + '<small>ث</small>' : D((h ? h + ':' + p(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ':' + p(s % 60)).replace(/:/g, '<i>:</i>'); if (t.innerHTML !== html) t.innerHTML = html; }
ACT.done = async () => {
  const me = NOW; if (!me) return; SND.hush(); const now = Date.now(), c = await DB.change('calls', me.id, k => k && !k.done ? { ...k, done: now, dur: now - k.start } : undefined); if (!c) return idle();
  report({ t: 'done', id: c.id, dur: c.dur, x: clip(c.x, 120), e: c.e }); NOW = { id: c.id, c, end: true }; const col = ['#ffc53d', '#ff7a3d', '#4be0a8', '#8fc0ff', '#fff'];
  show('fin call', `<div class="paper">${Array.from({ length: 46 }, (_, i) => `<i style="left:${(i * 37 % 100)}%;background:${col[i % 5]};--x:${(i * 53 % 160) - 80}px;--r:${300 + i * 47 % 700}deg;animation-duration:${(2.4 + i % 7 * .33).toFixed(2)}s;animation-delay:${(i % 11 * .13).toFixed(2)}s"></i>`).join('')}</div>${ROCKET('awake')}<h1>أحسنت يا بطل!</h1><p>أنهيت المهمة خلال ${minutes(Math.round(c.dur / 60000))}.<br>وصل الخبر إلى القيادة.</p><div class="acts"><button class="btn" style="background:#fff;color:var(--ink)" data-a="ready">رجوع إلى القاعدة</button></div>`);
  SND.alarm('claps'); const me2 = NOW; await wait(12000); if (NOW === me2) idle();
};
ACT.zoom = () => { const i = $('.photo img'); if (!i) return; const z = document.createElement('div'); z.className = 'zoom'; z.innerHTML = `<img src="${i.src}" alt="صورة المهمة" data-a="x2"><button class="round" data-a="unzoom" aria-label="إغلاق">${ICON.x}</button>`; document.body.append(z); };
ACT.x2 = (v, b) => b.parentElement.classList.toggle('x2'); ACT.unzoom = () => $('.zoom').remove();
async function thumb(img) { const im = new Image(); im.src = URL.createObjectURL(new Blob([img.b], { type: img.t })); await im.decode(); const c = document.createElement('canvas'), s = Math.min(im.naturalWidth, im.naturalHeight); c.width = c.height = 160; c.getContext('2d').drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, 0, 0, 160, 160); URL.revokeObjectURL(im.src); return c.toDataURL('image/jpeg', .7); }

/* ---------- الاتصال بالجوال ---------- */
function online() { if (NET) NET.stop(); NET = listen(CFG, 'aq', onNet, s => { paintNet(); if (s === 'on') flushOut(CFG); }); }
const mine = () => ({ push: pushState(), snd: SND.sure && !document.hidden });
// «أنا هنا» للجوال: مرة عند الفتح (بعد لحظات، أو فور عمل الصوت)
let _hi; function hello(ms) { clearTimeout(_hi); _hi = setTimeout(async () => { if (!CFG || Date.now() - said < 1500) return; said = Date.now(); saidSnd = SND.sure; await send(CFG, 'q', { t: 'hi', ...mine() }).catch(() => {}); }, ms || 60); }
const report = o => post(CFG, 'b', { ...o, at: Date.now() });
async function onNet(o, ch, at) {
  if (o.t === 'ping') return send(CFG, 'q', { t: 'pong', n: o.n, ...mine() }, { cache: 'no' });
  if (o.t === 'go' && ch === 'a') { await takeCall(CFG, o, at); return arrive(o.id); }
  if (o.t === 'stop' && ch === 'a') { await stopCall(CFG, o.id); return halt(o.id); }
}
function halt(id) { clearNotes(id); if (NOW && NOW.id === id) { lamp(!!PREF.lamp); idle(); toast('أُلغيت المهمة.'); } else if (WHERE === 'idle') idle(); }
const shown = new Set();
async function arrive(id, force) {
  const c = await DB.get('calls', id); if (!c || (shown.has(id) && !force)) return; if (document.hidden) return; if (!isLive(c)) { if (WHERE === 'idle' && !force) idle(); else if (force) return openCall(id); return; }
  shown.add(id); const z = $('.zoom'); if (z) z.remove(); closePanel(); return callView(c, true);
}
const onWorker = m => m.t === 'call' ? arrive(m.id) : m.t === 'open' && m.id ? arrive(m.id, true) : m.t === 'stop' ? halt(m.id) : 0;
// عند العودة إلى البرنامج: أحدث نداء لم يردّ عليه يظهر فورًا
async function catchUp() {
  const o = await kv('openId').catch(() => null); if (o) { await DB.del('kv', 'openId'); if (Date.now() - o.at < 120000 && await DB.get('calls', o.id)) { await arrive(o.id, true); return true; } }
  const c = (await DB.all('calls')).sort((a, b) => b.at - a.at).find(isLive); if (c) { await arrive(c.id, true); return true; } return false;
}

/* ---------- الإعدادات ---------- */
function closePanel() { if (PANEL) { PANEL.remove(); PANEL = null; } }
ACT.closepanel = closePanel;
ACT.settings = () => {
  closePanel(); const p = PANEL = document.createElement('div'); p.className = 'panel'; const s = pushState(), old = s === 'none' && INSTALLED;   // مضاف إلى الشاشة وبلا تنبيهات: نظام أقدم من 16.4
  p.innerHTML = `<div role="dialog" aria-modal="true" aria-label="إعدادات الوالدين"><header><h3>إعدادات الوالدين</h3><button class="round" data-a="closepanel" aria-label="إغلاق">${ICON.x}</button></header><p>رمز الربط</p>${codeHTML(CFG.code)}<p>${s === 'granted' ? 'التنبيهات مفعّلة: يصل النداء حتى والبرنامج مغلق.' : s === 'off' ? 'يرنّ ما دام البرنامج مفتوحًا على الشاشة.' : old ? 'يرنّ ما دام مفتوحًا. وحتى يرنّ وهو مغلق حدّثي الآيباد: الإعدادات، ثم عام، ثم تحديث البرامج (16.4 أو أحدث).' : s === 'none' ? 'التنبيهات تعمل بعد إضافة البرنامج إلى الشاشة الرئيسية.' : 'التنبيهات غير مفعّلة، فلا يرنّ إلا وهو مفتوح.'}</p>
<button class="btn go" data-a="${s === 'granted' || s === 'off' || old ? 'totry' : s === 'none' ? 'toinstall' : 'enable2'}">${s === 'granted' || s === 'off' || old ? 'جرّبي النداء' : s === 'none' ? 'كيف أضيفه؟' : 'فعّلي التنبيهات'}</button><button class="btn soft" data-a="mute">لا يصدر صوت؟</button><button class="btn soft hold" data-hold><span>اضغطي ثلاث ثوانٍ لفكّ الربط</span></button><p style="font-size:15px">الإصدار ${D(VER.n)}، ${D(VER.day)}</p></div>`; document.body.append(p);
  const h = $('[data-hold]', p); let t; const off = () => { clearTimeout(t); h.classList.remove('on'); }; h.onpointerdown = () => { h.classList.add('on'); t = setTimeout(unlink, 3000); }; h.onpointerup = h.onpointerleave = h.onpointercancel = off; h.oncontextmenu = e => e.preventDefault();
};
ACT.totry = () => { closePanel(); tryView(pushState() === 'granted'); }; ACT.toinstall = () => { closePanel(); installView(); }; ACT.enable2 = () => { closePanel(); enableView(); };
async function unlink() {
  closePanel(); if (NET) NET.stop(); NET = null; await pushTopics(CFG, '').catch(() => {}); await forgetSince(); for (const k of ['cfg', 'subOn', 'outbox']) await DB.del('kv', k); for (const c of await DB.all('calls')) { await DB.del('calls', c.id); await DB.del('media', c.id); } CFG = null; codeView();
}
// فُتح رابط الآيباد في جوال الأم نفسه
function wrongDevice(code) {
  setup(`${ROCKET('awake big', 1)}<h2>هذا الرابط للآيباد</h2><p>هذا الجهاز هو الذي ترسلين منه. افتحي الرابط على آيباد طفلك.</p><button class="btn go" data-a="tophone">ارجعي إلى المهمات</button><button class="link" data-a="switch">هذا هو آيباد طفلي</button>`);
  ACT.tophone = () => location.replace('./'); ACT.switch = async () => { await DB.del('kv', 'cfg'); CFG = null; return code ? link(code) : codeView(); };
}

/* ---------- البداية ---------- */
document.addEventListener('visibilitychange', async () => {
  if (!CFG || !CFG.role) return; if (document.hidden) { kv('live', 0).catch(() => {}); if (NOW && NOW.live && !NOW.calm) { NOW.run++; SND.hush(); } else SND.hush(); return; }
  hello(1500); if (PREF.lamp) lamp(true); await until(() => SND.ready, 700);
  if (['idle', 'call', 'run', 'fin'].includes(WHERE)) { if (NOW && NOW.live && !NOW.calm) { NOW.live = false; const id = NOW.id; NOW = null; shown.delete(id); await arrive(id, true); } else if (!await catchUp() && WHERE === 'idle') idle(); }
});
// ما دامت الصفحة ظاهرة وصوتها يعمل نكتب ذلك، فيبقى تنبيه النظام صامتًا وترنّ الصفحة وحدها
let _beat = 0; const beat = now => { if (!document.hidden && CFG && SND.sure && !['setup', ''].includes(WHERE)) { if (now || Date.now() - _beat > 12000) { _beat = Date.now(); kv('live', _beat).catch(() => {}); } } else _beat = 0; };
setInterval(() => {
  SND.check(); beat(); tickRun(); if (!CFG || document.hidden) return; if (SND.sure !== saidSnd) hello(0);
  if (WHERE === 'idle' && !!$('.wake') === SND.sure) reidle();
}, 1000);
let _flush = 0;
setInterval(() => { if (document.hidden) return; tickClock(); paintNet(); if (CFG && NET && NET.state === 'on' && Date.now() - _flush > 15000) { _flush = Date.now(); flushOut(CFG); } if (SND.ctx && SND.ctx.state === 'interrupted') SND.unlock(); }, 5000);
(async () => {
  startWorker(onWorker); let code = undigit(decodeURIComponent(location.hash.slice(1))).replace(/\D/g, ''); if (code.length !== 12) code = '';
  try { CFG = await kv('cfg'); Object.assign(PREF, await kv('pref')); } catch (e) { console.warn('storage', e); }
  if (CFG && CFG.role === 'phone') return wrongDevice(code !== CFG.code ? code : '');
  // الرمز في الرابط يُستعمل مرة واحدة: رابط قديم في أيقونة الشاشة لا يمحو ربطًا أحدث
  const used = await kv('hash').catch(() => ''); if (code && code !== used) { await kv('hash', code); if (!CFG || CFG.code !== code) return link(code); }
  if (IOS && !INSTALLED && !PREF.skip) return installView(); if (!CFG) return codeView();
  online(); hello(4000); if (PREF.lamp) lamp(true); tidy().catch(() => {}); if (pushState() === 'granted') pushOn(CFG, 'a').catch(e => console.warn('push', e));
  if (pushState() === 'ask' && (!IOS || INSTALLED)) return enableView(); if (await catchUp()) return;
  const r = (await DB.all('calls')).sort((a, b) => b.at - a.at)[0]; if (NOW) return; if (r && r.start && !r.done && Date.now() - r.start < 2 * 36e5) return running(r); return idle();
})();
