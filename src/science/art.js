/* Drawings of «روبو يشرح العلوم»: Robo the robot teacher (Brian's recorded Arabic voice; the same Robo as in روبو يشرح We Can! 3)
   and pictures for the terms and steps of the book that have no emoji. */
const ROBO = cls => `<svg class="robo ${cls || ''}" viewBox="0 0 100 112" aria-hidden="true">
<line x1="50" y1="9" x2="50" y2="22" stroke="#5b4bdb" stroke-width="4" stroke-linecap="round"/><circle class="ant" cx="50" cy="8" r="6" fill="#ff8a3d"/>
<rect x="12" y="36" width="9" height="18" rx="4" fill="#5b4bdb"/><rect x="79" y="36" width="9" height="18" rx="4" fill="#5b4bdb"/>
<rect x="17" y="20" width="66" height="52" rx="20" fill="#d7ecff" stroke="#5b4bdb" stroke-width="3"/>
<rect x="25" y="29" width="50" height="34" rx="13" fill="#23214a"/>
<g class="eyes"><ellipse cx="39" cy="43" rx="5" ry="6" fill="#7df9ff"/><ellipse cx="61" cy="43" rx="5" ry="6" fill="#7df9ff"/><circle cx="40.5" cy="41" r="1.8" fill="#fff"/><circle cx="62.5" cy="41" r="1.8" fill="#fff"/></g>
<circle cx="31" cy="54" r="3" fill="#ff7aa8" opacity=".7"/><circle cx="69" cy="54" r="3" fill="#ff7aa8" opacity=".7"/>
<rect class="mouth" x="43" y="53" width="14" height="5" rx="2.5" fill="#7df9ff"/>
<path d="M30 80 16 94" stroke="#7c6cf2" stroke-width="8" stroke-linecap="round"/><path d="M70 80 84 94" stroke="#7c6cf2" stroke-width="8" stroke-linecap="round"/>
<circle cx="14" cy="96" r="6" fill="#5b4bdb"/><circle cx="86" cy="96" r="6" fill="#5b4bdb"/>
<rect x="27" y="74" width="46" height="32" rx="13" fill="#7c6cf2" stroke="#5b4bdb" stroke-width="3"/>
<path d="M50 96l-7-7a4.5 4.5 0 0 1 7-5.5a4.5 4.5 0 0 1 7 5.5z" fill="#ffc93c"/>
</svg>`;

// an arrow for the drawings (food chains and webs): a line and its head
const ARW = (x1, y1, x2, y2, c = '#ff7043') => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 4.4, w = .55, p = s => (x2 - h * Math.cos(a + s * w)).toFixed(1) + ' ' + (y2 - h * Math.sin(a + s * w)).toFixed(1);
  return `<path d="M${x1} ${y1}L${x2} ${y2}M${p(1)}L${x2} ${y2}L${p(-1)}" stroke="${c}" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
};
// an emoji placed in a drawing
const EMO = (x, y, e, s = 12) => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" dominant-baseline="central">${e}</text>`;
const BLADE = 'M32 24c-2.4-6-1.6-16 .6-21 2.2 5 2.4 15-.6 21z';

// pictures for terms and steps with no emoji (64-unit boxes); no ids inside, so one may be shown many times on a page
const ART = {
  cells: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#2f3b52"/><circle cx="32" cy="32" r="26" fill="#eaf8dc"/>
<g fill="#d4f0b8" stroke="#7cb342" stroke-width="2" stroke-linejoin="round"><rect x="15" y="12" width="16" height="12" rx="3"/><rect x="33" y="12" width="16" height="12" rx="3"/>
<rect x="7" y="26" width="16" height="12" rx="3"/><rect x="24" y="26" width="16" height="12" rx="3"/><rect x="41" y="26" width="16" height="12" rx="3"/>
<rect x="15" y="40" width="16" height="12" rx="3"/><rect x="33" y="40" width="16" height="12" rx="3"/></g>
<g fill="#8e5bd6"><circle cx="23" cy="18" r="2.6"/><circle cx="41" cy="18" r="2.6"/><circle cx="15" cy="32" r="2.6"/><circle cx="32" cy="32" r="2.6"/><circle cx="49" cy="32" r="2.6"/><circle cx="23" cy="46" r="2.6"/><circle cx="41" cy="46" r="2.6"/></g></svg>`,
  plant: `<svg viewBox="0 0 64 64"><rect x="4" y="44" width="56" height="17" rx="5" fill="#a47551"/>
<path d="M32 44v12M32 49l-8 7M32 49l8 7M32 46l-11 3M32 46l11 3" stroke="#f3e2c3" stroke-width="2" stroke-linecap="round" fill="none"/>
<path d="M32 45V18" stroke="#43a047" stroke-width="4" stroke-linecap="round"/>
<path d="M32 38c-11 1-18-5-19-12 9-1 16 3 19 12z" fill="#66bb6a"/><path d="M32 30c11 1 18-5 19-12-9-1-16 3-19 12z" fill="#66bb6a"/><path d="M32 38 17 27M32 30 47 19" stroke="#2e7d32" stroke-width="1.4"/>
<g fill="#f48fb1"><circle cx="32" cy="7.5" r="4.5"/><circle cx="26.5" cy="11.5" r="4.5"/><circle cx="37.5" cy="11.5" r="4.5"/><circle cx="28.5" cy="17.5" r="4.5"/><circle cx="35.5" cy="17.5" r="4.5"/></g><circle cx="32" cy="13" r="3.6" fill="#ffd54f"/></svg>`,
  photo: `<svg viewBox="0 0 64 64"><circle cx="12" cy="12" r="7" fill="#ffc93c"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3M4.2 4.2l2 2M17.8 17.8l2 2M4.2 19.8l2-2M17.8 6.2l2-2" stroke="#ffc93c" stroke-width="2.4" stroke-linecap="round"/>
<path d="M21 21l9 9" stroke="#ffb300" stroke-width="2.8" stroke-linecap="round" stroke-dasharray="1 5"/>
<path d="M24 52C22 34 36 24 58 22c0 22-12 34-34 30z" fill="#4caf50"/><path d="M24 52 52 27M34 43l-2-8M41 37l-1-8M44 34l6 1M38 40l7 1" stroke="#2e7d32" stroke-width="1.6" stroke-linecap="round"/>
<path d="M24 52v9" stroke="#6d4c41" stroke-width="3" stroke-linecap="round"/><path d="M10 59c-3-4-4-6-4-8a4 4 0 0 1 8 0c0 2-1 4-4 8z" fill="#4fb8ff"/><path d="M15 56h6" stroke="#4fb8ff" stroke-width="2" stroke-linecap="round" stroke-dasharray="2 3"/>
<g fill="none" stroke="#4fb8ff" stroke-width="1.8"><circle cx="54" cy="12" r="3"/><circle cx="60" cy="6" r="2.2"/><circle cx="46" cy="9" r="2"/></g></svg>`,
  seed: `<svg viewBox="0 0 64 64"><ellipse cx="32" cy="34" rx="27" ry="20" fill="#b5713b"/><ellipse cx="32" cy="34" rx="23" ry="16.5" fill="#f6dca6"/><path d="M13 37c0-10 7-16 16-17" stroke="#e2bf7c" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M35 49c-8-3-11-11-5-18" stroke="#7cb342" stroke-width="4.6" fill="none" stroke-linecap="round"/><path d="M30 31c-2-8 4-13 13-13-1 7-6 12-13 13z" fill="#8bc34a"/><path d="M31 31c-8-2-11-8-8-14 7 1 10 8 8 14z" fill="#9ccc65"/></svg>`,
  flower: `<svg viewBox="0 0 64 64"><path d="M32 63V44" stroke="#43a047" stroke-width="4" stroke-linecap="round"/><path d="M32 55c-6-6-14-5-16-1 5 4 11 4 16 1z" fill="#66bb6a"/>
<path d="M32 46C14 46 6 28 12 14c9 5 16 16 20 32z" fill="#f8bbd0" stroke="#f06292" stroke-width="1.5"/><path d="M32 46C50 46 58 28 52 14c-9 5-16 16-20 32z" fill="#f8bbd0" stroke="#f06292" stroke-width="1.5"/>
<path d="M30 42 21 23M34 42 43 23" stroke="#ffb300" stroke-width="1.8"/><ellipse cx="21" cy="20" rx="3" ry="4" fill="#ff9800"/><ellipse cx="43" cy="20" rx="3" ry="4" fill="#ff9800"/>
<path d="M32 43V19" stroke="#9ccc65" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="16.5" r="4.4" fill="#7cb342"/><ellipse cx="32" cy="42" rx="7" ry="5.5" fill="#aed581"/>
<g fill="#ffd54f"><circle cx="15" cy="12" r="1.5"/><circle cx="49" cy="10" r="1.5"/><circle cx="25" cy="10" r="1.2"/><circle cx="40" cy="8" r="1.2"/></g></svg>`,
  peach: `<svg viewBox="0 0 64 64"><path d="M32 13V5" stroke="#6d4c41" stroke-width="3" stroke-linecap="round"/><path d="M33 8c6-6 15-5 17-1-5 4-12 5-17 1z" fill="#66bb6a"/>
<circle cx="32" cy="37" r="25" fill="#ff9e6b"/><path d="M12 30a22 22 0 0 0 16 28" stroke="#ff7043" stroke-width="5" fill="none" opacity=".35" stroke-linecap="round"/>
<circle cx="32" cy="37" r="20.5" fill="#ffd9a0"/><ellipse cx="32" cy="38" rx="9" ry="12.5" fill="#a0522d"/><path d="M27 31q5 2 10 0M26 37q6 2 12 0M27 43q5 2 10 0M32 27v22" stroke="#7a3b16" stroke-width="1.4" fill="none"/></svg>`,
  frogeggs: `<svg viewBox="0 0 64 64"><rect x="2" y="4" width="60" height="56" rx="16" fill="#d4efff"/>
<g fill="#ffffffd9" stroke="#9fd3ef" stroke-width="1.5"><circle cx="20" cy="18" r="6"/><circle cx="32" cy="15" r="6"/><circle cx="44" cy="19" r="6"/><circle cx="14" cy="31" r="6"/><circle cx="26" cy="29" r="6"/><circle cx="38" cy="30" r="6"/><circle cx="50" cy="32" r="6"/><circle cx="20" cy="43" r="6"/><circle cx="32" cy="42" r="6"/><circle cx="44" cy="44" r="6"/><circle cx="27" cy="53" r="5"/><circle cx="38" cy="53" r="5"/></g>
<g fill="#26323a"><circle cx="20" cy="18" r="2.3"/><circle cx="32" cy="15" r="2.3"/><circle cx="44" cy="19" r="2.3"/><circle cx="14" cy="31" r="2.3"/><circle cx="26" cy="29" r="2.3"/><circle cx="38" cy="30" r="2.3"/><circle cx="50" cy="32" r="2.3"/><circle cx="20" cy="43" r="2.3"/><circle cx="32" cy="42" r="2.3"/><circle cx="44" cy="44" r="2.3"/><circle cx="27" cy="53" r="2"/><circle cx="38" cy="53" r="2"/></g></svg>`,
  tadpole: `<svg viewBox="0 0 64 64"><rect x="2" y="6" width="60" height="52" rx="16" fill="#d4efff"/><path d="M30 28c9-5 15 7 28-1-6 10-17 3-28 12z" fill="#4e5d66"/>
<ellipse cx="22" cy="33" rx="13" ry="10.5" fill="#5b6b75"/><ellipse cx="20" cy="37" rx="7" ry="3.6" fill="#8a9aa3" opacity=".6"/><circle cx="15" cy="30" r="3.4" fill="#fff"/><circle cx="14.4" cy="30.2" r="1.8" fill="#111"/>
<path d="M11 37q3 2 6 1" stroke="#2c373d" stroke-width="1.4" fill="none" stroke-linecap="round"/><g fill="none" stroke="#9fd3ef" stroke-width="1.5"><circle cx="11" cy="17" r="2.4"/><circle cx="17" cy="13" r="1.6"/></g></svg>`,
  froglet: `<svg viewBox="0 0 64 64"><path d="M42 42c9-1 15 3 19 11-8-2-13-5-19-6z" fill="#7cb342"/>
<path d="M17 47c-7 1-10 7-7 11h10M43 47c5 2 6 7 3 10h-8" stroke="#689f38" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<ellipse cx="30" cy="40" rx="17" ry="13" fill="#8bc34a"/><ellipse cx="30" cy="45" rx="10" ry="6" fill="#c5e1a5"/><circle cx="21" cy="28" r="6.5" fill="#8bc34a"/><circle cx="39" cy="28" r="6.5" fill="#8bc34a"/>
<circle cx="21" cy="27" r="3.6" fill="#fff"/><circle cx="39" cy="27" r="3.6" fill="#fff"/><circle cx="21.6" cy="27.4" r="1.9" fill="#111"/><circle cx="39.6" cy="27.4" r="1.9" fill="#111"/>
<path d="M23 38q7 5 14 0" stroke="#33691e" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M21 52l-3 5M38 52l3 5" stroke="#689f38" stroke-width="4" stroke-linecap="round"/></svg>`,
  pupa: `<svg viewBox="0 0 64 64"><path d="M4 9h56" stroke="#8d6e63" stroke-width="5" stroke-linecap="round"/><path d="M46 9c4-7 12-7 14-4-4 4-9 6-14 4z" fill="#66bb6a"/><path d="M32 11v6" stroke="#bdbdbd" stroke-width="2"/>
<path d="M32 16c10 3 13 15 10 28-2 8-6 14-10 17-4-3-8-9-10-17-3-13 0-25 10-28z" fill="#9ccc65" stroke="#7cb342" stroke-width="1.5"/>
<path d="M23 29h18M22 35h20M23 41h18M25 47h14M28 53h8" stroke="#7cb342" stroke-width="1.5" stroke-linecap="round"/><g fill="#ffd54f"><circle cx="27" cy="23" r="1.4"/><circle cx="37" cy="23" r="1.4"/><circle cx="32" cy="21" r="1.4"/></g></svg>`,
  fisheggs: `<svg viewBox="0 0 64 64"><rect x="2" y="4" width="60" height="56" rx="16" fill="#d4efff"/><path d="M2 48c12-4 22 2 32-1s18-3 28 0v3c0 5-4 10-9 10H11c-5 0-9-5-9-10z" fill="#e8d5a3"/>
<g fill="#ffb74d" stroke="#f57c00" stroke-width="1.2"><circle cx="18" cy="40" r="5.5"/><circle cx="29" cy="38" r="5.5"/><circle cx="40" cy="41" r="5.5"/><circle cx="23" cy="28" r="5.5"/><circle cx="35" cy="27" r="5.5"/><circle cx="46" cy="30" r="5.5"/><circle cx="51" cy="42" r="5.5"/></g>
<g fill="#fff3e0"><circle cx="16" cy="38" r="1.5"/><circle cx="27" cy="36" r="1.5"/><circle cx="38" cy="39" r="1.5"/><circle cx="21" cy="26" r="1.5"/><circle cx="33" cy="25" r="1.5"/><circle cx="44" cy="28" r="1.5"/><circle cx="49" cy="40" r="1.5"/></g>
<g fill="#3e2723"><circle cx="19.5" cy="41.5" r="1.3"/><circle cx="30.5" cy="39.5" r="1.3"/><circle cx="41.5" cy="42.5" r="1.3"/><circle cx="24.5" cy="29.5" r="1.3"/><circle cx="36.5" cy="28.5" r="1.3"/><circle cx="47.5" cy="31.5" r="1.3"/><circle cx="52.5" cy="43.5" r="1.3"/></g></svg>`,
  pond: `<svg viewBox="0 0 64 64"><rect x="1" y="1" width="62" height="62" rx="16" fill="#e3f4ff"/><circle cx="14" cy="14" r="6" fill="#ffd54f"/>
<path d="M1 34h62v13c0 9-7 16-16 16H17C8 63 1 56 1 47z" fill="#9ccc65"/><ellipse cx="32" cy="46" rx="27" ry="12.5" fill="#4fc3f7"/><ellipse cx="34" cy="43" rx="18" ry="5.5" fill="#81d4fa" opacity=".7"/>
<ellipse cx="18" cy="45" rx="7" ry="3.2" fill="#43a047"/><path d="M18 45l6.5-1.6v3z" fill="#4fc3f7"/><circle cx="16" cy="43.6" r="2" fill="#f48fb1"/>
<path d="M37 52c4-3 8-3 11 0-3 3-7 3-11 0zM37 52l-4-3v6z" fill="#ff8a65"/>
<path d="M52 41V20M56 42V24M48 41V25" stroke="#558b2f" stroke-width="2.4" stroke-linecap="round"/><rect x="50.6" y="17" width="2.8" height="8" rx="1.4" fill="#795548"/><rect x="54.6" y="21" width="2.8" height="7" rx="1.4" fill="#795548"/>
<path d="M28 18q3-3 6 0M36 14q3-3 6 0" stroke="#546e7a" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`,
  chain: `<svg viewBox="0 0 64 64"><path d="M16 60c0-9 9-14 30-13-1 9-11 14-30 13z" fill="#66bb6a"/><path d="M16 60 44 48" stroke="#2e7d32" stroke-width="1.5"/>
${ARW(32, 46, 32, 39)}
<g fill="#8bc34a" stroke="#558b2f" stroke-width="1"><circle cx="19" cy="32" r="4"/><circle cx="25" cy="30.5" r="4"/><circle cx="31" cy="32" r="4"/><circle cx="37" cy="30.5" r="4"/></g><circle cx="43.5" cy="30" r="4.8" fill="#689f38"/><circle cx="45" cy="29" r="1.2" fill="#111"/><path d="M44 25.5l1-3M46.5 26l2-2.5" stroke="#33691e" stroke-width="1.2" stroke-linecap="round"/>
${ARW(32, 24, 32, 17)}
<path d="M21 9l-6-3 1.5 6.5z" fill="#1e88e5"/><ellipse cx="29" cy="9.5" rx="9" ry="6" fill="#42a5f5"/><circle cx="38" cy="6" r="4.5" fill="#42a5f5"/><circle cx="39.5" cy="5.2" r="1.1" fill="#111"/><path d="M42.2 6l4.6 1.2-4.6 1.4z" fill="#ff9800"/><path d="M23 8.5c3 5 8 6 11 3-3-1-6-3-11-3z" fill="#1e88e5"/></svg>`,
  web: `<svg viewBox="0 0 64 64">${ARW(27, 50, 15, 41)}${ARW(32, 48, 32, 41)}${ARW(37, 50, 49, 41)}${ARW(29, 28, 19, 16)}${ARW(14, 29, 42, 14)}${ARW(52, 29, 49, 16)}${ARW(48, 30, 22, 15)}
${EMO(32, 57, '🌾', 15)}${EMO(9, 35, '🐇', 14)}${EMO(32, 35, '🐛', 14)}${EMO(55, 35, '🐁', 14)}${EMO(14, 8, '🐦', 14)}${EMO(50, 8, '🦊', 14)}</svg>`,
  algae: `<svg viewBox="0 0 64 64"><rect x="1" y="6" width="62" height="56" rx="14" fill="#b3e5fc"/><path d="M3 14c10-3 19 3 29 0s20-3 29 0" stroke="#4fc3f7" stroke-width="3" fill="none" stroke-linecap="round"/>
<path d="M1 54h62c0 4-4 8-8 8H9c-4 0-8-4-8-8z" fill="#d7c39a"/>
<g fill="none" stroke-linecap="round" stroke-width="4"><path d="M18 56c-6-10 6-18 0-28s4-12 2-14" stroke="#558b2f"/><path d="M34 56c5-9-5-16 1-26s-3-12 0-14" stroke="#689f38"/><path d="M48 56c-4-8 5-14 0-22" stroke="#7cb342"/></g>
<g fill="#c5e1a5" stroke="#558b2f" stroke-width="1.2"><circle cx="20" cy="16" r="3"/><circle cx="35" cy="17" r="3"/><circle cx="17" cy="31" r="2.5"/><circle cx="37" cy="32" r="2.5"/><circle cx="49" cy="36" r="2.3"/></g></svg>`,
  heron: `<svg viewBox="0 0 64 64"><path d="M2 54c10-3 20 3 30 0s20-3 30 0v4c0 3-2 5-5 5H7c-3 0-5-2-5-5z" fill="#81d4fa"/><path d="M28 40l-3 17M33 40l2 17" stroke="#ffb74d" stroke-width="2.2" stroke-linecap="round"/>
<path d="M18 36l-8 5 9 1z" fill="#90a4ae"/><path d="M18 36c2-9 14-13 24-8 5 3 4 10-2 13-9 4-20 4-22-5z" fill="#b0bec5"/><path d="M22 34c6-4 14-5 19-1-5 4-13 5-19 1z" fill="#90a4ae"/>
<path d="M39 30c6-4 4-11-1-14 4-5 10-4 11 0" stroke="#cfd8dc" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="47" cy="16" r="4.6" fill="#eceff1"/><path d="M45 12.5l-7-2" stroke="#37474f" stroke-width="1.6" stroke-linecap="round"/><circle cx="48.5" cy="15.5" r="1.1" fill="#111"/><path d="M51 15.5l11 2-11 1.6z" fill="#ffa726"/></svg>`,
  glowfish: `<svg viewBox="0 0 64 64"><rect x="1" y="1" width="62" height="62" rx="16" fill="#0d1b3e"/><g fill="#fff" opacity=".35"><circle cx="9" cy="12" r="1"/><circle cx="50" cy="54" r="1"/><circle cx="14" cy="52" r="1"/></g>
<path d="M12 37L2 28v18z" fill="#2c4580"/><path d="M10 37c4-12 18-17 30-12 8 3 12 9 12 12s-4 9-12 12c-12 5-26 0-30-12z" fill="#3d5a99"/>
<path d="M44 38l9-2-8 6z" fill="#0d1b3e"/><path d="M46 37.6l1 2 1-2.4M49 37l1 1.8 .8-2.2" stroke="#fff" stroke-width="1" fill="none"/>
<circle cx="40" cy="31" r="3.2" fill="#fff"/><circle cx="40.8" cy="31" r="1.6" fill="#111"/>
<path d="M38 25c2-10 10-14 16-10" stroke="#5c7cc4" stroke-width="1.8" fill="none"/><circle cx="54" cy="15" r="8" fill="#fff59d" opacity=".25"/><circle cx="54" cy="15" r="4" fill="#fff59d"/>
<g fill="#7df9ff"><circle cx="22" cy="35" r="1.7"/><circle cx="28" cy="41" r="1.7"/><circle cx="31" cy="33" r="1.7"/><circle cx="20" cy="42" r="1.4"/><circle cx="36" cy="43" r="1.4"/></g></svg>`,
  houbara: `<svg viewBox="0 0 64 64"><ellipse cx="32" cy="60" rx="22" ry="3" fill="#e0c48f"/><path d="M28 44l-2 15M35 44l1 15" stroke="#c8a165" stroke-width="2.4" stroke-linecap="round"/>
<path d="M12 34l-8-2 7 6z" fill="#b98f52"/><path d="M12 34c3-10 16-15 28-10 7 3 8 11 3 16-7 7-25 7-31-6z" fill="#d9b77c"/><path d="M16 33c6-5 16-6 23-2-6 6-16 7-23 2z" fill="#b98f52"/><g fill="#7a5a2a"><circle cx="22" cy="33" r="1"/><circle cx="28" cy="31.4" r="1"/><circle cx="33" cy="33" r="1"/></g>
<path d="M39 26c3-5 3-10 4-14" stroke="#efe4cf" stroke-width="7" stroke-linecap="round"/><path d="M40.6 24c1-3 1.5-6 2-9" stroke="#3b3b3b" stroke-width="2.4" stroke-linecap="round"/>
<circle cx="44" cy="10" r="4.5" fill="#d9b77c"/><path d="M42 6c-2-3-1-5 1-5" stroke="#f5f0e6" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="45.5" cy="9.4" r="1.1" fill="#111"/><path d="M48 10l5 1-5 1.4z" fill="#8d6e63"/></svg>`,
  gazelle: `<svg viewBox="0 0 64 64"><ellipse cx="32" cy="60" rx="24" ry="3" fill="#e8d5a3"/><path d="M18 40l-1 18M23 41l1 17M40 41l-1 17M45 40l2 18" stroke="#c9a06a" stroke-width="2.6" stroke-linecap="round"/>
<path d="M14 33l-4 5" stroke="#5d4037" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="31" cy="36" rx="17" ry="8.5" fill="#e7c89a"/><path d="M18 40c8 4 19 4 27 0" stroke="#fff7ea" stroke-width="3" fill="none"/><path d="M18 37c8 2 18 2 26 0" stroke="#b07a3e" stroke-width="1.6" fill="none"/>
<path d="M44 32c3-6 5-11 6-16" stroke="#e7c89a" stroke-width="7" stroke-linecap="round"/><path d="M49 11l-5-4 2 6z" fill="#d7b07a"/>
<path d="M50 11c-1-5 0-9 3-10M52.5 11c0-5 2-8 5-9" stroke="#4e342e" stroke-width="1.8" fill="none" stroke-linecap="round"/>
<ellipse cx="53" cy="15" rx="6.5" ry="4" fill="#e7c89a" transform="rotate(20 53 15)"/><circle cx="53" cy="13.6" r="1.1" fill="#111"/><circle cx="58.5" cy="17.5" r="1" fill="#5d4037"/></svg>`,
  layers: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="#42a5f5"/><path d="M9 22c6-6 14-4 18-10 6 2 4 10-2 12-5 2-10 4-16-2zM14 44c5-3 10 0 12 5-3 4-9 4-12-5zM40 47c6-2 12 0 14-6 3 6-2 14-8 15-4 1-8-4-6-9z" fill="#66bb6a"/>
<path d="M32 32V3a29 29 0 0 1 29 29z" fill="#8d6e63"/><path d="M32 32V6.5a25.5 25.5 0 0 1 25.5 25.5z" fill="#ff8a3d"/><path d="M32 32V17a15 15 0 0 1 15 15z" fill="#f4511e"/><path d="M32 32v-8a8 8 0 0 1 8 8z" fill="#ffd54f"/>
<circle cx="32" cy="32" r="29" fill="none" stroke="#1565c0" stroke-width="1.5"/></svg>`,
  plates: `<svg viewBox="0 0 64 64"><rect x="2" y="46" width="60" height="15" rx="5" fill="#ff8a3d"/><path d="M8 53c4-2 8 2 12 0s8-2 12 0 8 2 12 0 8-2 12 0" stroke="#ffcc80" stroke-width="2" fill="none"/>
<path d="M2 28h30l-4 6 5 5-4 7H2z" fill="#a1887f"/><path d="M2 24h30v4H2z" fill="#7cb342"/>
<path d="M35 26h27v20H36l4-7-5-5 4-6z" fill="#8d6e63"/><path d="M35 21h27v5H35z" fill="#7cb342"/>
<path d="M6 13h13M15 9l4 4-4 4M58 13H45M49 9l-4 4 4 4" stroke="#e53935" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M33 22l-3-6M35 20l2-6M31 24l-5-3" stroke="#5d4037" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  quake: `<svg viewBox="0 0 64 64"><rect x="2" y="40" width="60" height="22" rx="6" fill="#a1887f"/><path d="M2 40h60" stroke="#7cb342" stroke-width="4"/>
<path d="M30 40l4 6-5 4 6 5-3 7" stroke="#3e2723" stroke-width="2.6" fill="none" stroke-linejoin="round"/>
<g transform="rotate(-8 22 38)"><rect x="10" y="22" width="22" height="17" fill="#ffcc80"/><path d="M8 23l13-11 13 11z" fill="#e57373"/><rect x="18" y="29" width="6" height="10" fill="#8d6e63"/><rect x="12" y="25" width="5" height="5" fill="#81d4fa"/><rect x="25" y="25" width="5" height="5" fill="#81d4fa"/></g>
<path d="M42 16q3 3 0 6t0 6M48 14q3 3 0 6t0 6M54 16q3 3 0 6t0 6" stroke="#ff7043" stroke-width="2" fill="none" stroke-linecap="round"/><g fill="#8d6e63"><circle cx="44" cy="34" r="2"/><circle cx="50" cy="31" r="1.6"/></g></svg>`,
  volcano: `<svg viewBox="0 0 64 64"><path d="M4 60l18-34h20l18 34z" fill="#795548"/><path d="M22 26h20l-3 6H25z" fill="#5d4037"/>
<path d="M27 27c0 8-4 12-2 21M36 27c1 7 5 12 3 23" stroke="#ff5722" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="32" cy="26" rx="10" ry="3" fill="#ff7043"/>
<path d="M32 25c-5-6-3-13 0-17 3 4 5 11 0 17z" fill="#ff9800"/><circle cx="23" cy="15" r="2.6" fill="#ff7043"/><circle cx="41" cy="13" r="2.6" fill="#ff7043"/><circle cx="36" cy="18" r="1.8" fill="#ffb74d"/>
<g fill="#9e9e9e" opacity=".85"><circle cx="30" cy="7" r="5"/><circle cx="37" cy="5" r="4"/><circle cx="24" cy="6" r="3.5"/></g></svg>`,
  jar: `<svg viewBox="0 0 64 64"><rect x="14" y="5" width="36" height="7" rx="2" fill="#90a4ae"/><path d="M16 12h32v42a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6z" fill="#e1f5fe" stroke="#90a4ae" stroke-width="2"/>
<path d="M17.5 18h29v36a4.5 4.5 0 0 1-4.5 4.5H22a4.5 4.5 0 0 1-4.5-4.5z" fill="#b3e5fc"/><rect x="17.5" y="35" width="29" height="6" fill="#bc8f6f"/><rect x="17.5" y="41" width="29" height="7" fill="#ffe082"/>
<path d="M17.5 48h29v6a4.5 4.5 0 0 1-4.5 4.5H22a4.5 4.5 0 0 1-4.5-4.5z" fill="#9e9e9e"/><g fill="#616161"><circle cx="22" cy="52" r="2"/><circle cx="28" cy="54.5" r="2.4"/><circle cx="35" cy="52" r="2"/><circle cx="41" cy="54.5" r="2.2"/></g>
<g fill="#a1887f"><circle cx="25" cy="25" r=".9"/><circle cx="36" cy="22" r=".9"/><circle cx="31" cy="29" r=".9"/><circle cx="41" cy="27" r=".9"/></g><path d="M20 20v12" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/></svg>`,
  soil: `<svg viewBox="0 0 64 64"><rect x="4" y="12" width="56" height="50" rx="6" fill="#9e9e9e"/><path d="M4 18h56v28H4z" fill="#a47551"/><path d="M4 18h56v12H4z" fill="#5d4037"/><path d="M4 12h56v6H4z" fill="#7cb342"/>
<path d="M10 12l-2-6M14 12l1-7M22 12l-1-6M30 12l2-7M38 12l-1-6M46 12l2-7M54 12l-1-6" stroke="#558b2f" stroke-width="2" stroke-linecap="round"/>
<g fill="#757575"><path d="M10 52l6-3 5 4-3 5h-6z"/><path d="M34 50l7-2 4 5-5 4-6-2z"/><path d="M50 54l5-2 3 4-4 3z"/></g><g fill="#8d6e63"><circle cx="18" cy="38" r="1.6"/><circle cx="44" cy="40" r="1.6"/><circle cx="30" cy="42" r="1.3"/></g>
<path d="M24 24c3-3 6 3 9 0s6 3 9 0" stroke="#f48fb1" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M14 18v8M14 22l-3 4M48 18v6M48 21l3 4" stroke="#d7ccc8" stroke-width="1.4" stroke-linecap="round"/></svg>`,
  soils: `<svg viewBox="0 0 64 64"><rect x="1" y="50" width="62" height="5" rx="2.5" fill="#bcaaa4"/>
<path d="M2 50c2-10 7-15 10-15s8 5 10 15z" fill="#ffe082"/><g fill="#f9a825"><circle cx="8" cy="46" r=".9"/><circle cx="12" cy="42" r=".9"/><circle cx="16" cy="46" r=".9"/><circle cx="11" cy="47.5" r=".9"/></g>
<path d="M22 50c2-12 7-17 10-17s8 5 10 17z" fill="#c1693c"/><path d="M27 42c2-3 4-4 6-4" stroke="#e08a5c" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M42 50c2-11 7-16 10-16s8 5 10 16z" fill="#4e342e"/><path d="M47 45l3-2M55 46l2 2M51 41l-1 2" stroke="#8bc34a" stroke-width="1.6" stroke-linecap="round"/>
<path d="M52 34v-7" stroke="#43a047" stroke-width="2" stroke-linecap="round"/><path d="M52 29c-3-3-6-2-6 0 2 1 4 1 6 0zM52 28c3-3 6-2 6 0-2 1-4 1-6 0z" fill="#66bb6a"/></svg>`,
  amber: `<svg viewBox="0 0 64 64"><path d="M32 4c14 0 26 12 26 28S46 60 32 60 6 46 6 30 18 4 32 4z" fill="#ffa000"/><path d="M32 9c11 0 21 10 21 23S43 55 32 55 11 44 11 31 21 9 32 9z" fill="#ffca28" opacity=".55"/>
<ellipse cx="22" cy="18" rx="6" ry="3.4" fill="#fff8e1" opacity=".75" transform="rotate(-30 22 18)"/>
<ellipse cx="25" cy="33" rx="6.5" ry="3.2" fill="#e3f2fd" opacity=".85" transform="rotate(-25 25 33)"/><ellipse cx="41" cy="33" rx="6.5" ry="3.2" fill="#e3f2fd" opacity=".85" transform="rotate(25 41 33)"/>
<path d="M29 38l-5 4M29 41l-4 5M37 38l5 4M37 41l4 5" stroke="#3e2723" stroke-width="1.3" stroke-linecap="round"/><ellipse cx="33" cy="37" rx="5" ry="7" fill="#4e342e"/><circle cx="33" cy="28" r="3.8" fill="#3e2723"/><circle cx="31.4" cy="27" r="1" fill="#e53935"/><circle cx="34.6" cy="27" r="1" fill="#e53935"/></svg>`,
  mold: `<svg viewBox="0 0 64 64"><path d="M6 20c4-10 18-14 30-12 14 2 24 10 22 24-2 16-14 26-30 24C12 54 2 34 6 20z" fill="#a1887f"/><g fill="#8d6e63"><circle cx="12" cy="26" r="1.3"/><circle cx="52" cy="22" r="1.3"/><circle cx="50" cy="44" r="1.3"/><circle cx="16" cy="46" r="1.3"/></g>
<path d="M32 17c-10 0-17 8-17 18 0 6 4 10 10 10h14c6 0 10-4 10-10 0-10-7-18-17-18z" fill="#5d4037"/><path d="M32 45 21 25M32 45 26.5 19.5M32 45V18M32 45l5.5-25.5M32 45l11-20" stroke="#4e342e" stroke-width="2"/>
<path d="M17 37c-1-10 6-19 15-20" stroke="#3e2723" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`,
  cast: `<svg viewBox="0 0 64 64"><path d="M6 20c4-10 18-14 30-12 14 2 24 10 22 24-2 16-14 26-30 24C12 54 2 34 6 20z" fill="#a1887f"/><g fill="#8d6e63"><circle cx="12" cy="26" r="1.3"/><circle cx="52" cy="22" r="1.3"/><circle cx="50" cy="44" r="1.3"/><circle cx="16" cy="46" r="1.3"/></g>
<path d="M32 15c-10 0-17 8-17 18 0 6 4 10 10 10h14c6 0 10-4 10-10 0-10-7-18-17-18z" fill="#e7dcd5" stroke="#8d6e63" stroke-width="1.5"/><path d="M32 43 21 23M32 43 26.5 17.5M32 43V16M32 43l5.5-25.5M32 43l11-20" stroke="#bcaaa4" stroke-width="2"/>
<rect x="26" y="41" width="12" height="4.5" rx="2.2" fill="#d7ccc8" stroke="#8d6e63" stroke-width="1"/><path d="M20 29c1-6 5-10 10-12" stroke="#fff" stroke-width="2" fill="none" opacity=".8" stroke-linecap="round"/></svg>`,
  pump: `<svg viewBox="0 0 64 64"><rect x="2" y="54" width="60" height="7" rx="3" fill="#a1887f"/><path d="M25 54l7-32 7 32" stroke="#455a64" stroke-width="3.4" fill="none" stroke-linejoin="round"/>
<path d="M9 24V50" stroke="#607d8b" stroke-width="2"/><rect x="5" y="48" width="8" height="6" rx="1" fill="#546e7a"/>
<circle cx="49" cy="41" r="7" fill="#546e7a"/><path d="M49 41 53 20" stroke="#455a64" stroke-width="3"/><rect x="44" y="47" width="14" height="7" rx="2" fill="#ef6c00"/>
<path d="M11 22 54 18" stroke="#37474f" stroke-width="5" stroke-linecap="round"/><path d="M6 15c0-4 2-6 6-6l3 14c-5 0-9-4-9-8z" fill="#37474f"/><circle cx="32" cy="20" r="2.6" fill="#ffca28"/>
<path d="M57 12c-2-3-3-4-3-6a3 3 0 0 1 6 0c0 2-1 3-3 6z" fill="#212121"/></svg>`,
  coal: `<svg viewBox="0 0 64 64"><path d="M2 14c0-4 4-8 8-8h44c4 0 8 4 8 8v36c0 4-4 8-8 8H10c-4 0-8-4-8-8z" fill="#8d6e63"/><path d="M2 14c0-4 4-8 8-8h44c4 0 8 4 8 8v4H2z" fill="#7cb342"/>
<path d="M2 18h60v10H2z" fill="#d7ccc8"/><path d="M2 28h60v10H2z" fill="#a1887f"/><path d="M2 38h60v9H2z" fill="#212121"/><path d="M10 41l4 1M30 43l5-1M48 41l4 2" stroke="#9e9e9e" stroke-width="1.5" stroke-linecap="round"/>
<path d="M40 23c3-2 6-2 8 0M44 21v5" stroke="#bcaaa4" stroke-width="1.4" fill="none" stroke-linecap="round"/><g fill="#1b1b1b"><path d="M14 54l4-3 4 2-1 4h-6z"/><path d="M40 53l5-2 3 3-2 3h-5z"/></g></svg>`,
  solar: `<svg viewBox="0 0 64 64"><circle cx="50" cy="12" r="7" fill="#ffc93c"/><path d="M50 1v3M50 20v3M39 12h3M58 12h3M42.2 4.2l2 2M55.8 17.8l2 2M42.2 19.8l2-2M55.8 6.2l2-2" stroke="#ffc93c" stroke-width="2.2" stroke-linecap="round"/>
<path d="M28 48v10M22 58h12" stroke="#607d8b" stroke-width="3" stroke-linecap="round"/><path d="M6 30h34l8 18H14z" fill="#1e3a8a" stroke="#90a4ae" stroke-width="2" stroke-linejoin="round"/>
<path d="M17.3 30l8 18M28.7 30l8 18M8.7 36h34M11.3 42h34" stroke="#64b5f6" stroke-width="1.2"/><path d="M9 32h6" stroke="#bbdefb" stroke-width="2" stroke-linecap="round"/></svg>`,
  wind: `<svg viewBox="0 0 64 64"><path d="M2 60c10-4 20-2 30-4s20-2 30 2v3H2z" fill="#9ccc65"/><path d="M30 26h4l2 32h-8z" fill="#eceff1" stroke="#b0bec5" stroke-width="1"/>
<g fill="#fafafa" stroke="#b0bec5" stroke-width="1"><path d="${BLADE}"/><path d="${BLADE}" transform="rotate(120 32 24)"/><path d="${BLADE}" transform="rotate(240 32 24)"/></g><circle cx="32" cy="24" r="3" fill="#90a4ae"/>
<path d="M3 13h10M1 19h8M5 25h9" stroke="#81d4fa" stroke-width="2" stroke-linecap="round"/></svg>`,
};
// a picture: an emoji (sm: or md: makes it smaller, for a young animal next to a grown one), svg:name, or a number in a badge
function pic(p) {
  if (!p) return '';
  if (p.startsWith('svg:')) return ART[p.slice(4)] || '';
  const m = /^(sm|md):(.+)$/.exec(p);
  if (m) return `<span class="emo-${m[1]}">${esc(m[2])}</span>`;
  if (/^[\dA-Za-z:.,+\- ]+$/.test(p)) return `<span class="numpic">${esc(p)}</span>`;
  return esc(p);
}
