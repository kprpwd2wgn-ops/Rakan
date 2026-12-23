// المشترك في فحص صفحات تصميم الحمامات (bathroom-check.js وsmall-bathroom-check.js): خادم صغير للملفات، وفحص كل ما يظهر على الشاشة
const fs = require('fs'), http = require('http'), path = require('path');
const root = path.join(__dirname, '..'), T = { html: 'text/html; charset=utf-8', jpg: 'image/jpeg', webp: 'image/webp', js: 'text/javascript' };
// ‎/frame: الصفحة في إطار معزول مثل رابط التشغيل
const serve = page => http.createServer((q, r) => {
  if (q.url === '/frame') { r.writeHead(200, { 'content-type': T.html }); return r.end(`<body style="margin:0"><iframe sandbox="allow-scripts" src="/${page}" style="border:0;width:390px;height:840px"></iframe>`); }
  const f = path.join(root, decodeURIComponent(q.url.split(/[?#]/)[0])); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream', 'access-control-allow-origin': '*' }); fs.createReadStream(f).pipe(r);
});

const inspect = () => {
  const err = [], W = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > W) err.push('تمرير أفقي ' + document.documentElement.scrollWidth);
  for (const i of document.images) if (i.offsetParent && !i.naturalWidth) err.push('صورة لم تُحمّل ' + i.getAttribute('src'));
  for (const b of document.querySelectorAll('button,.go')) { const r = b.getBoundingClientRect(); if (r.width && (r.height < 43.5 || r.width < 43.5)) err.push('زر صغير ' + b.textContent.trim()); }
  for (const e of document.querySelectorAll('body *')) if (!e.closest('svg') && e.getClientRects().length && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < 13) err.push('كتابة صغيرة ' + e.textContent.trim().slice(0, 20));
  if (/undefined|NaN|\{\{/.test(document.body.innerText)) err.push('قيمة ناقصة في النص');
  // زوايا كل كتابة في الرسوم كما تظهر على الشاشة (حتى المائلة)، ثم هل تتقاطع اثنتان
  const quad = t => { const b = t.getBBox(), m = t.getScreenCTM(), p = 1.5; return [[b.x + p, b.y + p * 2], [b.x + b.width - p, b.y + p * 2], [b.x + b.width - p, b.y + b.height - p * 2], [b.x + p, b.y + b.height - p * 2]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]); };
  const cross = (a, b) => { for (const q of [a, b]) for (let i = 0; i < 2; i++) { const n = [q[i + 1][1] - q[i][1], q[i][0] - q[i + 1][0]], s = z => z.map(v => v[0] * n[0] + v[1] * n[1]), A = s(a), B = s(b); if (Math.max(...A) <= Math.min(...B) || Math.max(...B) <= Math.min(...A)) return false; } return true; };
  for (const g of document.querySelectorAll('svg')) {
    const r = g.getBoundingClientRect(); if (!r.width) continue; const over = g.classList.contains('over'), q = [...g.querySelectorAll('text')].map(t => [t.textContent, quad(t)]);
    if (!q.length) err.push('رسم فارغ ' + g.id);
    if (/undefined|NaN/.test(g.innerHTML)) err.push('قيمة ناقصة في ' + g.id);
    q.forEach(([s, a], i) => {
      if (a.some(([x, y]) => x < (over ? 0 : r.left) - 1 || x > (over ? W : r.right) + 1 || y < r.top - 2 || y > r.bottom + 2)) err.push(`خارج الرسم ${g.id}: ${s}`);
      for (const [s2, b] of q.slice(i + 1)) if (cross(a, b)) err.push(`كتابة فوق كتابة ${g.id}: ${s} / ${s2}`);
    });
  }
  return err;
};

module.exports = { serve, inspect };
