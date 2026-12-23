// Run inside a page (pg.evaluate(LOOK)): is the screen wider than the phone, are there letters under 13px, letters too pale
// for their background (4.5 to 1, 3 to 1 for big ones), or buttons too small for a finger? Used by read-fixes-check.js and
// read-move-check.js.
module.exports = () => {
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
