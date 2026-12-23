/* ===== روبو يشرح في كلاودفلير =====
   خدمة صغيرة على https://robo.almuhimma.workers.dev (Cloudflare Workers المجانية، في حساب الأم) تعرض برامج روبو الثلاثة: We Can! 3 بجزأيه والعلوم.
   كل ملف (الصفحات والأصوات والأيقونات) محفوظ في مخزن كلاودفلير (SITE) ويُفتح منه، فلا يتوقف البرنامج إذا توقف GitHub.

   كيف يصل التحديث: لا يُرفع شيء إلى هنا باليد. يكتب البناء (python3 src/build.py robo، ويجري وحده بعد بناء كل برنامج من الثلاثة) الفهرس robo/site.json،
   وفيه بصمة كل ملف، ويُدفع كل شيء إلى GitHub كالمعتاد. وتنظر الخدمة كل خمس دقائق في فهرس نسخة GitHub Pages: إذا تغيّر أخذ «الحارس» (Keeper) الملفات
   الجديدة وحدها، وتأكد من بصمة كل ملف، ثم بدّل الإصدار كله مرة واحدة. فلا يظهر إصدار ناقص، ولا ملف قديم مع ملف جديد.

   ومن هذا الملف نفسه خدمتان أخريان، لكل واحدة مخزنها وحارسها: read لبرنامج «اقرأ مع سارا ورايان» (https://read.almuhimma.workers.dev)،
   وtypo لبرنامج «صائدو الأخطاء» (https://typo.almuhimma.workers.dev). والفرق المتغير LIST فقط (src/read/wrangler.jsonc وsrc/typo/wrangler.jsonc)،
   وهو اسم الفهرس الذي تنظر فيه الخدمة. بلا هذا المتغير تعمل كما كانت لبرامج روبو. فإذا تغيّر هذا الملف رُفع إلى الخدمات الثلاث.

     /            صفحة البداية (robo/index.html)       /1  /2  /science    البرامج الثلاثة (الأسماء القصيرة من «go» في الفهرس)
     /status      أي إصدار يُعرض، وهل يُنسخ إصدار جديد  /update             انظر الآن هل صدر جديد (node tools/robo-cloud.js) */
import { DurableObject } from 'cloudflare:workers';

const SRC = 'https://kprpwd2wgn-ops.github.io/Rakan/', LIST = 'robo/site.json';
const BATCH = 40, SIDE = 5;                       // ملفات المرة الواحدة (الحساب المجاني: ٥٠ تنزيلًا في المرة)، وكم ملفًا معًا
const AGAIN = 60000, TRIES = 30, HOUR = 3600000;  // خوادم GitHub Pages تعطي الملف القديم حتى عشر دقائق بعد النشر، فنعيد المحاولة كل دقيقة نصف ساعة، ثم كل ساعة
const TYPES = { html: 'text/html; charset=utf-8', json: 'application/json', png: 'image/png', mp3: 'audio/mpeg' };
const HEAD = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex', 'Content-Security-Policy': "frame-ancestors 'none'; base-uri 'none'; object-src 'none'" };
const own = (o, k) => (o && Object.hasOwn(o, k) ? o[k] : undefined);
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...HEAD, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const git = async (env, f) => { const r = await fetch((env.SRC || SRC) + f + '?' + Date.now(), { cache: 'no-store', signal: AbortSignal.timeout(60000) }); if (!r.ok) { await r.body?.cancel(); throw new Error('source ' + r.status + ' ' + f); } return r; };
const keeper = env => env.KEEPER.get(env.KEEPER.idFromName('robo'));

// فهرس نسخة GitHub، ولا يُقبل إلا إذا كان كاملًا صحيح الشكل
async function list(env) {
  const s = await (await git(env, env.LIST || LIST)).json(), all = Object.entries(s.files || {}), go = Object.values(s.go || {});
  if (!/^[0-9a-f]{12}$/.test(s.id) || !all.length || all.length > 400 || !go.length || !own(s.go, '') || !go.every(f => own(s.files, f)) ||
    !all.every(([f, h]) => /^[\w-]+(\/[\w-]+)*\.(html|json|png|mp3)$/.test(f) && /^[0-9a-f]{64}$/.test(h))) throw new Error('bad ' + (env.LIST || LIST));
  return s;
}

// الإصدار المعروض: من المخزن، ويبقى في الذاكرة نصف دقيقة. وقبل أن تكتمل أول نسخة يُعرض البرنامج من GitHub مباشرة
let LIVE = null, READ = 0;
async function site(env) {
  if (LIVE && Date.now() - READ < 30000 / (+env.FAST || 1)) return LIVE;
  const s = await env.SITE.get('site', { type: 'json', cacheTtl: 30 }).catch(() => null);
  if (s) LIVE = s; else if (!LIVE || LIVE.git) LIVE = { ...await list(env), git: true };
  READ = Date.now(); return LIVE;
}

async function page(req, env, u) {
  if (/.\/$/.test(u.pathname)) return Response.redirect(u.origin + u.pathname.replace(/\/+$/, ''), 302);      // «/2/» تصير «/2»: الصفحة تطلب أصواتها من جوار عنوانها
  const s = await site(env).catch(() => null); if (!s) return new Response('حاول مرة أخرى بعد دقيقة', { status: 503, headers: { ...HEAD, 'Content-Type': 'text/plain; charset=utf-8', 'Retry-After': '60', 'Cache-Control': 'no-store' } });
  const p = u.pathname.replace(/^\/+/, ''), f = own(s.go, p.toLowerCase()) || (own(s.files, p) ? p : own(s.files, p + '.html') ? p + '.html' : '');
  if (!f) return req.headers.get('Sec-Fetch-Mode') === 'navigate' ? Response.redirect(u.origin + '/', 302) : json({ error: 'not found' }, 404);
  // حزمة الأصوات تُطلب ببصمتها (?v=): هي هي دائمًا، فيحفظها الجهاز ولا يسأل عنها. وصفحة بقيت مفتوحة على الإصدار السابق تأخذ حزمها هي (past)
  const v = u.searchParams.get('v'), old = v && own(s.past, f + '?v=' + v), h = old || s.files[f], fixed = v && (old || own(s.v, f) === v);
  // البصمة الضعيفة (W/) للصفحات والفهارس: تضغطها كلاودفلير في الطريق فتحذف القوية. تبقى مع الفهارس، أما صفحات HTML فتحذف كلاودفلير بصمتها في كل حال، فتُنزَّل الصفحة مضغوطة (نحو ١٠٠ إلى ٢٠٠ كيلوبايت) في كل فتح
  const tag = (/\.(html|json)$/.test(f) ? 'W/' : '') + `"${h.slice(0, 32)}"`, head = { ...HEAD, 'Content-Type': TYPES[f.split('.').pop()] || 'application/octet-stream', 'Cache-Control': fixed ? 'public, max-age=31536000, immutable' : 'no-cache' };
  if ((req.headers.get('If-None-Match') || '').includes(h.slice(0, 32))) return new Response(null, { status: 304, headers: { ...head, ETag: tag } });
  const b = s.git ? null : await env.SITE.get('f:' + h, { type: 'stream', cacheTtl: 86400 }).catch(() => null);
  if (b) { if (req.method === 'HEAD') await b.cancel(); return new Response(req.method === 'HEAD' ? null : b, { headers: { ...head, ETag: tag } }); }
  // المخزن لا يردّ: من نسخة GitHub مباشرة، بلا بصمة ولا حفظ لأنها قد تكون إصدارًا آخر
  const r = await git(env, f).catch(() => null); if (!r) return json({ error: 'try again' }, 503);
  if (req.method === 'HEAD') await r.body.cancel(); return new Response(req.method === 'HEAD' ? null : r.body, { headers: { ...head, 'Cache-Control': 'no-cache' } });
}

// هل صدر جديد؟ الحارس لا يُوقظ إلا إذا تغيّر الفهرس (وقته المجاني مشترك مع «نداء المهمة»)
async function look(env, must) {
  const [next, now] = await Promise.all([list(env), env.SITE.get('site', { type: 'json', cacheTtl: 30 }).catch(() => null)]);
  return { want: next.id, ...(now && now.id === next.id ? { id: now.id } : await keeper(env).start(next.id, must)) };
}

export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url);
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response(null, { status: 405, headers: { ...HEAD, Allow: 'GET, HEAD' } });
    if (u.pathname === '/update') return look(env, true).then(json, e => json({ error: String(e && e.message).slice(0, 160) }, 503));
    if (u.pathname === '/status') return keeper(env).state().then(json, e => json({ error: String(e && e.message).slice(0, 160) }, 503));
    return page(req, env, u);
  },
  async scheduled(ev, env, ctx) { await look(env).catch(e => console.log(JSON.stringify({ look: String(e && e.message).slice(0, 160) }))); },
};

/* ---------- الحارس: يأخذ الإصدار الجديد من نسخة GitHub ----------
   كل ملف في المخزن باسم بصمته (f:<بصمة>)، و«site» يقول أي بصمة لكل اسم. يُكتب «site» في الآخر، فيتبدّل الإصدار كله معًا أو لا يتبدّل.
   ملفات الإصدار السابق تبقى حتى الذي بعده، لأن صفحة مفتوحة قد تطلبها. وينسخ في «منبّهات» متتابعة، كل واحد أربعون ملفًا على الأكثر */
export class Keeper extends DurableObject {
  async state() {
    const m = await this.ctx.storage.get(['site', 'part', 'job']), s = m.get('site'), j = m.get('job'), next = await this.ctx.storage.getAlarm();
    return { id: s && s.id, at: s && new Date(s.at).toISOString(), files: s && Object.keys(s.files).length, copying: !!this.busy || next !== null, copied: (m.get('part') || []).length, tries: j && j.tries, error: j && j.error };
  }
  // إصدار لم نعرفه من قبل، أو طُلب الآن (/update): يبدأ حالًا. وإصدار تعبنا منه (ثلاثون محاولة): كل ساعة مرة
  async start(id, must) {
    const st = this.ctx.storage, fast = +this.env.FAST || 1, j = await st.get('job') || {}, ago = (Date.now() - (j.last || 0)) * fast, first = j.id !== id || (must && ago > 10000);
    if (!this.busy && (first || (ago > HOUR && await st.getAlarm() === null))) { await st.put('job', { id, tries: first ? 0 : j.tries, last: Date.now() }); await st.setAlarm(Date.now()); }
    return this.state();
  }
  async alarm() {
    const st = this.ctx.storage; let next = 0; this.busy = true;
    try { next = await this.take(); }
    catch (e) {
      const j = await st.get('job') || {}, tries = (j.tries || 0) + 1, error = String(e && e.message).slice(0, 160);
      await st.put('job', { ...j, tries, error, last: Date.now() }); console.log(JSON.stringify({ tries, error })); next = tries < TRIES ? AGAIN / (+this.env.FAST || 1) : 0;
    } finally { this.busy = false; }
    if (next) await st.setAlarm(Date.now() + next);
  }
  // يعيد ١ إذا بقيت ملفات للمرة التالية، و٠ إذا اكتمل
  async take() {
    const st = this.ctx.storage, next = await list(this.env), was = await st.get('site'); if (was && was.id === next.id) { await st.delete(['part', 'job']); return 0; }
    const part = new Set(await st.get('part')), kept = was ? [...Object.values(was.files), ...was.old] : [], have = new Set([...kept, ...part]);
    const need = [...new Map(Object.entries(next.files).filter(([, h]) => !have.has(h)).map(([f, h]) => [h, f]))];
    let bad, took = 0;                                                                                        // ملف لم يصل بعد لا يوقف غيره: تعيد المرة التالية طلبه وحده
    for (let i = 0; i < Math.min(need.length, BATCH); i += SIDE) {
      const got = await Promise.allSettled(need.slice(i, i + SIDE).map(async ([h, f]) => {
        const b = await (await git(this.env, f)).arrayBuffer(), x = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', b)), v => v.toString(16).padStart(2, '0')).join('');
        if (x !== h) throw new Error('not ready ' + f);
        await this.env.SITE.put('f:' + h, b); return h;
      }));
      for (const r of got) if (r.value) { part.add(r.value); took++; } else bad = bad || r.reason;
      await st.put('part', [...part]);
    }
    if (need.length > BATCH && took) return 1;
    if (bad) throw bad;
    const use = new Set(Object.values(next.files)), old = was ? [...new Set(Object.values(was.files))].filter(h => !use.has(h)) : [];
    const past = Object.fromEntries(Object.entries(was ? was.v : {}).filter(([f, v]) => own(next.v, f) !== v).map(([f, v]) => [f + '?v=' + v, was.files[f]]));
    const s = { id: next.id, at: Date.now(), go: next.go, files: next.files, v: next.v || {}, past, old };
    await this.env.SITE.put('site', JSON.stringify(s)); await st.put('site', s); await st.delete(['part', 'job']); console.log(JSON.stringify({ site: s.id, files: use.size, copied: need.length }));
    for (const h of have) if (!use.has(h) && !old.includes(h)) await this.env.SITE.delete('f:' + h);
    return 0;
  }
}
