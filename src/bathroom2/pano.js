// ---- الصورة الدائرية: مُظلِّل صغير يحسب اتجاه النظر لكل نقطة ----
const cv = $('pano'), box = $('view'), eye = [55, 232, 150], still = matchMedia('(prefers-reduced-motion: reduce)');      // eye: مكان الكاميرا في scene.py
const at = (x, y, z) => [Math.atan2(x - eye[0], eye[1] - y), Math.max(-.95, Math.atan2(z - eye[2], Math.hypot(x - eye[0], y - eye[1])))];
let [yaw, pit] = at(96, 60, 122), zoom = 1, gl, U, img, queued = 0, anim = 0;
function setup() {        // أول مرة (أو بعد ضياع السياق) يُبنى المظلِّل، ثم تُوضع صورة اللون المختار
  gl = gl || cv.getContext('webgl'); if (!gl) return false;
  if (!U) {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 r,a;
      void main(){vec3 d=normalize(vec3(v*a,-1.));float c=cos(r.y),s=sin(r.y);d=vec3(d.x,c*d.y-s*d.z,s*d.y+c*d.z);c=cos(r.x);s=sin(r.x);
      d=vec3(c*d.x-s*d.z,d.y,s*d.x+c*d.z);gl_FragColor=texture2D(t,vec2(.5+atan(d.x,-d.z)/6.2831853,.5-asin(clamp(d.y,-1.,1.))/3.1415927));}`));
    gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    U = { r: gl.getUniformLocation(pr, 'r'), a: gl.getUniformLocation(pr, 'a') };
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  let src = img; const m = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  if ((img.naturalWidth || img.width) > m) { src = document.createElement('canvas'); src.width = m; src.height = m / 2; src.getContext('2d').drawImage(img, 0, 0, m, m / 2); }
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
  return true;
}
function paint() {
  queued = 0; if (!gl || gl.isContextLost()) return;
  const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  gl.viewport(0, 0, w, h); const t = Math.tan(.80 / zoom), m = Math.max(w, h);
  gl.uniform2f(U.r, yaw, pit); gl.uniform2f(U.a, t * w / m, t * h / m); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
const again = () => { queued = queued || requestAnimationFrame(paint); };
const turn = (dx, dy) => { cancelAnimationFrame(anim); yaw += dx; pit = Math.max(-1.35, Math.min(1.1, pit + dy)); again(); };
function goTo([y, p]) {
  cancelAnimationFrame(anim); const y0 = yaw, p0 = pit, t0 = performance.now(), dy = Math.atan2(Math.sin(y - y0), Math.cos(y - y0));
  if (still.matches) { yaw = y; pit = p; return again(); }
  const step = t => { const s = Math.min(1, Math.max(0, (t - t0) / 700)), e = s * s * (3 - 2 * s); yaw = y0 + dy * e; pit = p0 + (p - p0) * e; paint(); if (s < 1) anim = requestAnimationFrame(step); };
  anim = requestAnimationFrame(step);
}
const pts = new Map(); let gap = 0;
box.addEventListener('pointerdown', e => { if (e.target !== cv) return; pts.set(e.pointerId, [e.clientX, e.clientY]); try { cv.setPointerCapture(e.pointerId); } catch {} gap = 0; });
box.addEventListener('pointermove', e => {
  const o = pts.get(e.pointerId); if (!o) return;
  const k = 1.6 / zoom / Math.max(cv.clientWidth, cv.clientHeight);
  if (pts.size === 1) turn((o[0] - e.clientX) * k, (e.clientY - o[1]) * k);
  pts.set(e.pointerId, [e.clientX, e.clientY]);
  if (pts.size === 2) { const [a, b] = [...pts.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) { zoom = Math.max(.8, Math.min(2.5, zoom * g / gap)); again(); } gap = g; }
});
for (const n of ['pointerup', 'pointercancel']) box.addEventListener(n, e => { pts.delete(e.pointerId); gap = 0; });
cv.addEventListener('keydown', e => { const d = { ArrowRight: [.12, 0], ArrowLeft: [-.12, 0], ArrowUp: [0, .12], ArrowDown: [0, -.12] }[e.key]; if (d) { e.preventDefault(); turn(...d); } });
const full = on => { box.classList.toggle('full', on); $('big').textContent = on ? 'إغلاق' : 'تكبير'; document.body.style.overflow = on ? 'hidden' : ''; paint(); };
$('big').onclick = () => full(!box.classList.contains('full'));
addEventListener('keydown', e => { if (e.key === 'Escape') full(false); });
$('spots').replaceChildren(...[['المروش', 104, 20, 112], ['المغسلة', 142, G.basin.c, 108], ['الكرسي', 122, G.wc.c, 48], ['الباب', G.door.x + 40, G.L, 108], ['الشباك', G.W, G.windows[1].c, G.windows[1].z + 24]].map(([s, ...p]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = s; b.onclick = () => goTo(at(...p)); return b; }));
const pics = {}; let near = false;
// تُحضر الصورة ملفًا ثم تُفك، فتعمل داخل رابط التشغيل أيضًا
const load = async u => { try { return await createImageBitmap(await (await fetch(u)).blob()); } catch { const i = new Image(); i.src = u; await i.decode(); return i; } };
function look() {        // يفتح الصورة الدائرية للون المختار
  if (!near) return;
  const c = color, say = t => { $('wait').textContent = t || ''; $('wait').hidden = !t; };
  if (!img) say('تُفتح الصورة…');
  (pics[c] = pics[c] || load(`bathroom-2/pano-${c}.jpg`)).then(i => { if (c !== color) return; img = i; if (!setup()) throw 0; say(''); $('big').hidden = $('spots').hidden = false; paint(); })
    .catch(() => { delete pics[c]; if (c !== color) return; say('لم تُفتح الصورة الدائرية هنا. الصورة التي معها تبيّن الحمام من الداخل.'); $('big').hidden = $('spots').hidden = true; });
}
// لا تُطلب الصورة إلا حين يقترب القارئ من مكانها
new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { near = true; o.disconnect(); look(); } }, { rootMargin: '900px' }).observe(box);
new ResizeObserver(again).observe(cv);
cv.addEventListener('webglcontextlost', e => e.preventDefault());
cv.addEventListener('webglcontextrestored', () => { U = null; if (img) { setup(); paint(); } });
