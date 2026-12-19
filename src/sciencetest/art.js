/* Drawings used only by the science tests (اختبار العلوم and اختبار العلوم الورقي): labelled copies of drawings from
   src/science/art.js, with numbers or words pointing at their parts, like the pictures of the book's test pages.
   They are added to ART, so a question asks for them as svg:plantlab and so on. The labels are numbers, never the
   letters أ ب ج د, which are the letters of the choices. */
(() => {
  const inner = name => ART[name].replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  const INK = '#1f2433';
  const line = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${INK}" stroke-width=".9" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r="1.2" fill="${INK}"/>`;
  const badge = (x, y, t) => `<circle cx="${x}" cy="${y}" r="5.2" fill="#fff" stroke="${INK}" stroke-width="1"/><text x="${x}" y="${y + .3}" font-size="7" font-weight="700" text-anchor="middle" dominant-baseline="central" fill="${INK}">${t}</text>`;
  const word = (x, y, t, anchor = 'start') => `<text x="${x}" y="${y + .3}" font-size="6.4" font-weight="700" text-anchor="${anchor}" dominant-baseline="central" fill="${INK}">${t}</text>`;
  const svg = (box, body) => `<svg viewBox="${box}" direction="ltr">${body}</svg>`;
  Object.assign(ART, {
    // a flowering plant: ١ the flower, ٢ a leaf, ٣ the stem, ٤ the roots
    plantlab: svg('-22 0 108 64', inner('plant') +
      line(40, 10, 72, 7) + badge(78, 7, '١') +
      line(47, 22, 72, 27) + badge(78, 27, '٢') +
      line(31, 42, -8, 42) + badge(-14, 42, '٣') +
      line(25, 55, -8, 55) + badge(-14, 55, '٤')),
    // a seed cut open, with the words of the book: the embryo, the stored food, the hard coat
    seedlab: svg('0 6 122 56', inner('seed') +
      line(37, 22, 70, 14) + word(72, 14, 'جنين') +
      line(47, 34, 70, 34) + word(72, 34, 'غذاء مخزون') +
      line(53, 46, 70, 54) + word(72, 54, 'غلاف صلب')),
    // the Earth cut open: ١ the crust, ٢ the mantle, ٣ the core
    earthlab: svg('0 0 92 64', inner('layers') +
      line(52, 12, 74, 6) + badge(80, 6, '١') +
      line(49, 18, 74, 23) + badge(80, 23, '٢') +
      line(37, 28, 74, 42) + badge(80, 42, '٣')),
    // soil: ١ the top layer, ٢ the layer under it, ٣ the rock layer
    soillab: svg('0 2 84 62', inner('soil') +
      line(55, 24, 68, 24) + badge(75, 24, '١') +
      line(55, 38, 68, 38) + badge(75, 38, '٢') +
      line(55, 54, 68, 54) + badge(75, 54, '٣')),
    // a volcano with an arrow at the lava running down its side
    volclab: svg('0 0 76 64', inner('volcano') +
      `<path d="M72 38H48" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><path d="M42 38l8-4.5v9z" fill="${INK}"/>`),
  });
})();
