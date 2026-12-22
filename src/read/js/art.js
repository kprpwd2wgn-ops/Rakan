/* Read with Sara & Ryan — the drawings: a scene for each story (cards, home, the reading page, the map, the
   certificate), the night scene for "All done for today!" and the two friends cheering in a celebration.
   Every drawing is an SVG <symbol> put into the page once, then shown with RS.art.scene(id) or RS.art.dot(id).
   Scenes are 360 x 200. Sara: brown hair in a ponytail, coral top. Ryan: glasses, yellow top. */
window.RS = window.RS || {};
(function () {
'use strict';
const SKS = '#edb990', SKR = '#c68a5e', INK = '#1d1d1d';

/* faces, drawn around their middle (0,0), radius 36; the mouth is separate, so each scene picks one */
const DEFS =
  '<g id="hS"><ellipse cx="42" cy="-22" rx="13" ry="21" fill="#3b2314" transform="rotate(22 42 -22)"/><circle cy="-7" r="44" fill="#3b2314"/><circle r="36" fill="' + SKS + '"/>' +
  '<path d="M-36-5q2-37 36-37T36-5Q21-25 0-23-21-25-36-5z" fill="#3b2314"/><circle cx="-13" cy="2" r="4.4" fill="' + INK + '"/><circle cx="13" cy="2" r="4.4" fill="' + INK + '"/>' +
  '<circle cx="-11.4" cy=".4" r="1.4" fill="#fff"/><circle cx="14.6" cy=".4" r="1.4" fill="#fff"/><circle cx="-22" cy="14" r="5.4" fill="#f28c7a" opacity=".6"/><circle cx="22" cy="14" r="5.4" fill="#f28c7a" opacity=".6"/></g>' +
  '<g id="hR"><circle cx="-36" cy="4" r="6.5" fill="' + SKR + '"/><circle cx="36" cy="4" r="6.5" fill="' + SKR + '"/><circle r="36" fill="' + SKR + '"/>' +
  '<path d="M-36-3q-3-38 36-39Q39-41 36-3 31-26 11-25-17-31-36-3z" fill="#1f1a17"/><circle cx="-13" cy="3" r="3.6" fill="' + INK + '"/><circle cx="13" cy="3" r="3.6" fill="' + INK + '"/>' +
  '<g fill="none" stroke="' + INK + '" stroke-width="3"><circle cx="-13" cy="2" r="10"/><circle cx="13" cy="2" r="10"/><path d="M-3 2h6"/></g></g>' +
  '<path id="mS" d="M-11 17q11 10 22 0" fill="none" stroke="' + INK + '" stroke-width="3.2" stroke-linecap="round"/>' +
  '<path id="mO" d="M-11 15h22q-1 14-11 14T-11 15z" fill="#7a2320" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"/>' +
  '<ellipse id="mU" cy="21" rx="5.5" ry="7" fill="#7a2320" stroke="' + INK + '" stroke-width="2.4"/>' +
  '<path id="mW" d="M-10 23q5-7 10-3t10-2" fill="none" stroke="' + INK + '" stroke-width="3.2" stroke-linecap="round"/>' +
  // a pine tree and a small cloud, used by several scenes
  '<g id="pine"><path d="M-5 0h10v18H-5z" fill="#7a5230"/><path d="M0-62l24 34H12L30-4h-60l18-24h-12z"/></g>' +
  '<path id="cld" d="M-34 12a13 13 0 0 1 4-25 20 20 0 0 1 37-5 16 16 0 0 1 24 13 9 9 0 0 1 1 17z"/>' +
  '<g id="kit"><path d="M20 12q16-2 13-18" fill="none" stroke="#f0953f" stroke-width="6" stroke-linecap="round"/><ellipse cy="12" rx="21" ry="17" fill="#f6a955"/><path d="M-14-14l-3-17 13 8zM14-14l3-17-13 8z" fill="#f0953f"/>' +
  '<circle cy="-9" r="18" fill="#f6a955"/><path d="M0-27v8M-7-26l2 7M7-26l-2 7" stroke="#d97b26" stroke-width="3" stroke-linecap="round"/><circle cx="-7" cy="-9" r="3.2" fill="' + INK + '"/><circle cx="7" cy="-9" r="3.2" fill="' + INK + '"/>' +
  '<path d="M-3-3h6L0 0zM0 0q-3 5-7 3M0 0q3 5 7 3" fill="none" stroke="' + INK + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-19-4l-9-2M-19 0l-9 2M19-4l9-2M19 0l9 2" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>' +
  '<ellipse cx="-9" cy="27" rx="7" ry="5" fill="#ffd3a1"/><ellipse cx="9" cy="27" rx="7" ry="5" fill="#ffd3a1"/></g>';

const head = (who, x, y, s, m, r) => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')' + (r ? ' rotate(' + r + ')' : '') + '"><use href="#h' + who + '"/><use href="#m' + m + '"/></g>';
/* a sleeve with a hand at its end */
const arm = (c, d, hx, hy, sk) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><circle cx="' + hx + '" cy="' + hy + '" r="7.4" fill="' + sk + '"/>';
const CORAL = '#ff6f59', YEL = '#ffc93c';
/* a standing body under a head of scale .5: x is its middle, y the shoulders */
const body = (x, y, top, leg, h) => '<path d="M' + (x - 9) + ' ' + (y + 40) + 'v' + h + 'M' + (x + 9) + ' ' + (y + 40) + 'v' + h + '" stroke="' + leg + '" stroke-width="13" stroke-linecap="round"/><path d="M' + (x - 18) + ' ' + (y + 46) + 'V' + (y + 14) + 'q0-14 18-14t18 14v32z" fill="' + top + '"/>' +
  '<path d="M' + (x - 14) + ' ' + (y + 45 + h) + 'h9M' + (x + 5) + ' ' + (y + 45 + h) + 'h9" stroke="#fff" stroke-width="8" stroke-linecap="round"/>';

const SC = {
/* a sunny park: the red ball is in the big tree, Sara reaches it with a long stick */
ball: { c: '#c9452b', box: [206, 4, 122], art:
  '<rect width="360" height="200" fill="#ffd9b0"/><circle cx="62" cy="46" r="24" fill="#ff8a5c"/><use href="#cld" transform="translate(142 40)" fill="#fff"/>' +
  '<path d="M0 142q80-38 180-14t180-12v84H0z" fill="#8ccf6e"/><path d="M0 164q110-26 210-6t150-6v48H0z" fill="#5fb457"/>' +
  '<path d="M290 176q6-44-4-84h24q-6 42 4 84z" fill="#8a5a34"/><path d="M296 108l-26-24M302 100l22-22" stroke="#8a5a34" stroke-width="9" stroke-linecap="round"/>' +
  '<g fill="#2f8f4e"><circle cx="262" cy="70" r="32"/><circle cx="334" cy="66" r="34"/><circle cx="298" cy="38" r="40"/></g><g fill="#43a95f"><circle cx="284" cy="66" r="25"/><circle cx="318" cy="42" r="22"/><circle cx="270" cy="42" r="16"/></g>' +
  '<circle cx="270" cy="58" r="20" fill="#e6362b"/><path d="M257 50q5-9 14-9" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M251 63q20 9 38-3M263 77q-6-20 6-39" stroke="#b7231a" stroke-width="2.6" fill="none"/>' +
  '<g fill="#43a95f"><circle cx="250" cy="80" r="11"/><circle cx="268" cy="86" r="12"/><circle cx="289" cy="79" r="13"/></g><path d="M212 122L238 44" stroke="#9c6b3e" stroke-width="6" stroke-linecap="round"/><path d="M231 64l-9-6" stroke="#9c6b3e" stroke-width="4.500" stroke-linecap="round"/>' +
  body(192, 112, CORAL, '#3b57c4', 12) + arm('#ff836f', 'M203 126L214 118', 216, 114, SKS) + arm('#e85c46', 'M181 124L176 144', 175, 148, SKS) + head('S', 192, 90, .56, 'O', -6) +
  body(104, 116, YEL, '#2c4a8f', 10) + arm('#f0b41f', 'M94 128L76 106', 74, 101, SKR) + arm('#f0b41f', 'M115 128L132 105', 134, 100, SKR) + head('R', 104, 95, .56, 'O', 6) },

/* lunch time: the milk is spilled, Sara gives him a napkin */
lunch: { c: '#a86700', box: [150, 24, 132], art:
  '<rect width="360" height="200" fill="#ffdc7a"/><path d="M0 0h360v22H0z" fill="#ffcf4d"/><rect x="26" y="38" width="78" height="58" rx="8" fill="#fff"/><rect x="32" y="44" width="66" height="46" rx="4" fill="#a9ddff"/><path d="M65 44v46M32 67h66" stroke="#fff" stroke-width="4"/>' +
  '<path d="M32 90q14-14 30-6t36-6v12z" fill="#7cc46a"/><circle cx="312" cy="58" r="23" fill="#fff" stroke="#1a3cc2" stroke-width="6"/><path d="M312 44v14l9 6" stroke="#1d1d1d" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
  '<path d="M106 152v-20q0-24 30-24t30 24v20z" fill="' + CORAL + '"/>' + head('S', 136, 82, .66, 'S', 0) +
  '<path d="M194 152v-20q0-24 30-24t30 24v20z" fill="' + YEL + '"/><path d="M212 122q6-6 12 0 7-3 9 5 5 8-3 12-8 8-14 1-10 0-9-9 1-6 5-9z" fill="#fff"/>' + head('R', 224, 82, .66, 'U', 0) +
  '<rect y="146" width="360" height="54" fill="#c98b4e"/><path d="M0 146h360v9H0z" fill="#dea364"/>' +
  arm('#ff836f', 'M160 132L182 138', 187, 138, SKS) + '<path d="M184 124l20-4 5 19-21 5z" fill="#fff" stroke="#d9dfef" stroke-width="2"/>' +
  '<path d="M206 172q-4-9 10-9 8-7 22-2 16-3 18 6 12 6-3 11-22 6-38 1-14 1-9-7z" fill="#fff"/>' +
  '<g transform="rotate(74 268 160)"><path d="M254 146l6-13h16l6 13v34h-28z" fill="#fff" stroke="#9db4ea" stroke-width="2"/><path d="M254 152h28v14h-28z" fill="#2350f5"/></g>' +
  '<rect x="34" y="136" width="64" height="36" rx="9" fill="#2350f5"/><rect x="40" y="142" width="52" height="24" rx="5" fill="#dfe8ff"/><path d="M42 150h48v-3q0-9-24-9t-24 9z" fill="#e0a75c"/><path d="M40 150h52l-5 6-5-4-6 4-6-4-6 4-6-4-6 4-6-4-3 3z" fill="#5fb457"/><path d="M42 155h48v5H42z" fill="#ffb000"/><path d="M42 160h48v3q0 5-6 5H48q-6 0-6-5z" fill="#e0a75c"/>' +
  '<circle cx="124" cy="164" r="12" fill="#ff9f6b"/><path d="M124 153q-5 10 0 20" stroke="#ea7b43" stroke-width="2.4" fill="none"/><path d="M125 152q6-8 13-4-5 7-13 4z" fill="#4fae55"/>' },

/* after the rain: a wet kitten under the green gate, a soft towel */
kitten: { c: '#0f726c', box: [116, 58, 128], art:
  '<rect width="360" height="200" fill="#9fded6"/><g fill="#d9f3ef"><use href="#cld" transform="translate(66 40) scale(1.15)"/><use href="#cld" transform="translate(286 34) scale(.95)"/></g>' +
  '<g stroke="#5db4c9" stroke-width="3.4" stroke-linecap="round"><path d="M40 66l-4 12M66 70l-4 12M92 64l-4 12M260 58l-4 12M288 62l-4 12M316 56l-4 12"/></g>' +
  '<path d="M0 158q90-14 180-6t180-6v54H0z" fill="#63b95c"/><path d="M0 178q120-14 230-4t130-6v32H0z" fill="#4ea34d"/>' +
  '<g fill="#1f8f5f"><rect x="108" y="58" width="13" height="112" rx="5"/><rect x="239" y="58" width="13" height="112" rx="5"/><path d="M118 84h124v11H118zM118 112h124v11H118z"/><rect x="134" y="68" width="10" height="66" rx="5"/><rect x="156" y="68" width="10" height="66" rx="5"/><rect x="194" y="68" width="10" height="66" rx="5"/><rect x="216" y="68" width="10" height="66" rx="5"/></g>' +
  '<ellipse cx="180" cy="182" rx="40" ry="7" fill="#7fcbe0"/><use href="#kit" transform="translate(180 152)"/>' +
  '<path d="M136 146q-4 5 0 8 5-3 0-8zM224 144q-4 5 0 8 5-3 0-8z" fill="#5db4c9"/>' +
  '<path d="M36 200v-34q0-26 32-26t32 26v34z" fill="' + CORAL + '"/>' + arm('#ff836f', 'M94 166L122 172', 128, 171, SKS) + head('S', 68, 114, .68, 'S', 8) +
  '<path d="M262 200v-34q0-26 32-26t32 26v34z" fill="' + YEL + '"/>' + head('R', 294, 114, .68, 'S', -8) +
  arm('#f0b41f', 'M270 168L252 172', 250, 170, SKR) + '<path d="M226 160q18-9 38 0l3 24q-22 9-42 0z" fill="#fff"/><path d="M226 167q20-8 40 0M226 176q20-7 40 0" stroke="#ff9db0" stroke-width="4" fill="none"/>' },

/* the class listens: Ryan reads in front of the board, Sara is proud */
bigday: { c: '#1f45d8', box: [108, 16, 132], art:
  '<rect width="360" height="200" fill="#bcd3ff"/><rect y="150" width="360" height="50" fill="#e7b877"/><rect x="60" y="16" width="240" height="104" rx="8" fill="#a8743f"/><rect x="68" y="24" width="224" height="88" rx="4" fill="#1e6b52"/>' +
  '<g fill="none" stroke="#e9fff5" stroke-width="4" stroke-linecap="round" opacity=".9"><path d="M84 44h40M84 58h30M84 72h36"/><path d="M232 74h42M232 88h30"/></g><text x="252" y="58" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="24" fill="#ffe14d">abc</text>' +
  '<path d="M150 166v-40q0-22 30-22t30 22v40z" fill="' + YEL + '"/><path d="M166 164v26M194 164v26" stroke="#2c4a8f" stroke-width="16"/>' + head('R', 180, 76, .7, 'O', 0) +
  arm('#f0b41f', 'M156 128L166 142', 168, 143, SKR) + arm('#f0b41f', 'M204 128L194 142', 192, 143, SKR) + '<path d="M156 132q12-4 24 1 12-5 24-1v23q-12-4-24 1-12-5-24-1z" fill="#fff"/><path d="M180 133v23M162 140h12M162 147h12M186 140h12M186 147h12" stroke="#9db4ea" stroke-width="2.4" stroke-linecap="round"/>' +
  '<path d="M286 200v-24q0-22 28-22t28 22v24z" fill="' + CORAL + '"/>' + head('S', 314, 128, .62, 'S', -6) + arm('#ff836f', 'M292 178L278 160', 277, 155, SKS) + arm('#e85c46', 'M300 180L290 160', 289, 154, SKS) +
  '<g stroke="' + YEL + '" stroke-width="4" stroke-linecap="round"><path d="M268 146l-7-6M278 140l-2-9M290 140l4-8"/></g>' +
  '<g><circle cx="34" cy="180" r="24" fill="#5a3a1f"/><circle cx="92" cy="188" r="24" fill="#1f1a17"/><circle cx="150" cy="198" r="22" fill="#7a5230"/><circle cx="212" cy="200" r="21" fill="#2a1c12"/></g>' +
  '<path d="M12 200q4-10 22-10t22 10z" fill="#10a085"/><path d="M70 178q22-26 44 0-22-9-44 0z" fill="#e8445a"/>' },

/* a rainy day: two paper boats race in the puddle */
boat: { c: '#0a6ba3', box: [92, 62, 130], art:
  '<rect width="360" height="200" fill="#a9d8f5"/><g fill="#fff"><use href="#cld" transform="translate(56 36) scale(1.1)"/><use href="#cld" transform="translate(300 44) scale(1.2)"/></g>' +
  '<g fill="none" stroke-width="8"><path d="M104 104a76 76 0 0 1 152 0" stroke="#ff6f59"/><path d="M112 104a68 68 0 0 1 136 0" stroke="#ffc93c"/><path d="M120 104a60 60 0 0 1 120 0" stroke="#5fb457"/><path d="M128 104a52 52 0 0 1 104 0" stroke="#2f7bef"/></g>' +
  '<path d="M0 104q90-14 180-4t180-4v104H0z" fill="#7cc46a"/><ellipse cx="180" cy="160" rx="158" ry="38" fill="#2f86c9"/><ellipse cx="180" cy="158" rx="146" ry="32" fill="#4aa3e0"/>' +
  '<g fill="none" stroke="#bfe6ff" stroke-width="3.4" stroke-linecap="round"><path d="M76 160q9-6 18 0t18 0M224 178q9-6 18 0t18 0M150 180q8-5 16 0"/></g>' +
  '<g transform="translate(144 142)"><path d="M0-34L22 2H-22z" fill="#fff"/><path d="M0-34L10 2H-10z" fill="#e4ecff"/><path d="M-40-2h80L24 22h-48z" fill="#fff"/><path d="M-40-2h80l-6 9h-68z" fill="#d5e1ff"/><path d="M0-34v-16l16 7-16 7" fill="#ff6f59" stroke="#b7452f" stroke-width="2.4" stroke-linejoin="round"/></g>' +
  '<g transform="translate(224 148) scale(.86)"><path d="M0-34L22 2H-22z" fill="#fff"/><path d="M0-34L10 2H-10z" fill="#fff3c4"/><path d="M-40-2h80L24 22h-48z" fill="#fff"/><path d="M-40-2h80l-6 9h-68z" fill="#ffe9a8"/><path d="M0-34v-16l16 7-16 7" fill="#ffc93c" stroke="#b98200" stroke-width="2.4" stroke-linejoin="round"/></g>' +
  '<path d="M12 200v-44q0-26 32-26t32 26v44z" fill="' + CORAL + '"/>' + head('S', 44, 104, .66, 'O', 6) + arm('#ff836f', 'M68 154L92 142', 97, 140, SKS) +
  '<path d="M284 200v-44q0-26 32-26t32 26v44z" fill="' + YEL + '"/>' + head('R', 316, 104, .66, 'O', -6) + arm('#f0b41f', 'M292 154L268 142', 263, 140, SKR) },

/* a forest path to a big X near the river */
map: { c: '#2f7433', box: [148, 98, 98], art:
  '<rect width="360" height="200" fill="#d6efc3"/><circle cx="300" cy="38" r="20" fill="#ffd34d"/><g fill="#5fa35a"><use href="#pine" transform="translate(28 92) scale(.9)"/><use href="#pine" transform="translate(128 78) scale(.8)"/><use href="#pine" transform="translate(236 80) scale(.85)"/><use href="#pine" transform="translate(338 96) scale(.95)"/></g>' +
  '<path d="M0 104q90-20 180-10t180-8v114H0z" fill="#8fce78"/><path d="M360 118q-60 4-84 26t-20 56h52q0-30 14-44t38-16z" fill="#4aa3e0"/><path d="M346 134q-26 4-38 18M286 170q-4 12-4 22" stroke="#bfe6ff" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
  '<g fill="#2f8f4e"><use href="#pine" transform="translate(16 142) scale(1.15)"/><use href="#pine" transform="translate(346 128) scale(.9)"/></g>' +
  '<path d="M78 200v-38q0-26 32-26t32 26v38z" fill="' + CORAL + '"/>' + head('S', 110, 108, .68, 'O', 6) +
  '<path d="M208 200v-38q0-26 32-26t32 26v38z" fill="' + YEL + '"/>' + head('R', 240, 108, .68, 'S', -6) +
  '<path d="M112 142l22-6 20 7 22-7 21 7 22-7 21 6v52l-21-5-22 6-21-6-22 6-20-6-22 5z" fill="#f7e2b0" stroke="#c99a4b" stroke-width="3" stroke-linejoin="round"/><path d="M134 137v52M154 143v52M176 137v52M197 143v52M219 137v52" stroke="#e3c481" stroke-width="2"/>' +
  '<path d="M124 178q16-18 34-10t30-10" stroke="#8a5a34" stroke-width="4" stroke-dasharray="1 9" stroke-linecap="round" fill="none"/><path d="M200 146l16 16M216 146l-16 16" stroke="#e6362b" stroke-width="6.5" stroke-linecap="round"/><path d="M140 152l6-9 6 9zM226 182q5-5 9 0" stroke="#5fa35a" stroke-width="3" fill="none" stroke-linejoin="round"/>' +
  arm('#ff836f', 'M96 166L110 168', 112, 168, SKS) + arm('#f0b41f', 'M256 166L242 168', 240, 168, SKR) },

/* a story still to be written */
'new': { c: '#5a3fc9', box: [112, 26, 134], art:
  '<rect width="360" height="200" fill="#c9bdff"/><g fill="#fff" opacity=".55"><use href="#cld" transform="translate(54 48)"/><use href="#cld" transform="translate(312 40) scale(1.1)"/></g><path d="M0 162h360v38H0z" fill="#8f7be8"/>' +
  '<path d="M54 172v-36q0-24 30-24t30 24v36z" fill="' + CORAL + '"/>' + head('S', 84, 86, .66, 'S', 8) + '<path d="M246 172v-36q0-24 30-24t30 24v36z" fill="' + YEL + '"/>' + head('R', 276, 86, .66, 'S', -8) +
  '<path d="M104 78q38-14 76 0 38-14 76 0v98q-38-14-76 0-38-14-76 0z" fill="#fff"/><path d="M104 78q38-14 76 0v98q-38-14-76 0z" fill="#f4f0ff"/><path d="M180 78v98" stroke="#d2c7ff" stroke-width="4"/><path d="M118 98q22-7 46 0M118 114q22-7 46 0M118 130q16-5 30-2" stroke="#b7a8f5" stroke-width="5" stroke-linecap="round" fill="none"/>' +
  '<path d="M206 108q0-14 13-14t13 13q0 9-13 13v8" stroke="#5a3fc9" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="219" cy="146" r="5.5" fill="#5a3fc9"/>' +
  '<g transform="rotate(38 168 150)"><rect x="160" y="104" width="13" height="48" fill="#ffc93c"/><path d="M160 152h13l-6.5 14z" fill="#f3d49a"/><path d="M164.500 161.700h4l-2 4.300z" fill="#1d1d1d"/><rect x="160" y="96" width="13" height="10" rx="3" fill="#ff6f59"/></g>' +
  arm('#ff836f', 'M106 140L118 150', 121, 152, SKS) + arm('#f0b41f', 'M254 140L242 150', 239, 152, SKR) },

/* the day's practice is done: good night, book */
night: { c: '#16286f', box: [120, 20, 130], art:
  '<rect width="360" height="200" fill="#1c2f86"/><path d="M286 22a30 30 0 1 0 26 46 34 34 0 0 1-26-46z" fill="#ffe14d"/><g fill="#ffe9a0"><path d="M58 34l2.600 5.400 6 .8-4.400 4.200 1 6-5.200-2.800-5.200 2.800 1-6-4.400-4.200 6-.8zM206 22l2 4.200 4.600.6-3.400 3.200.8 4.600-4-2.200-4 2.200.8-4.600-3.400-3.200 4.600-.6z"/><circle cx="110" cy="26" r="2.600"/><circle cx="152" cy="50" r="2"/><circle cx="248" cy="58" r="2.600"/><circle cx="330" cy="100" r="2.400"/><circle cx="26" cy="86" r="2.400"/></g>' +
  '<path d="M0 158q90-26 180-12t180-10v64H0z" fill="#142263"/>' +
  '<path d="M86 184v-32q0-28 36-28t36 28v32z" fill="' + CORAL + '"/>' + head('S', 122, 98, .74, 'S', 6) + '<path d="M202 184v-32q0-28 36-28t36 28v32z" fill="' + YEL + '"/>' + head('R', 238, 98, .74, 'S', -6) +
  '<path d="M72 152q54-16 108 0 54-16 108 0v44q-54-14-108 0-54-14-108 0z" fill="#2350f5"/><path d="M80 146q50-14 100 0v42q-50-12-100 0z" fill="#fff"/><path d="M280 146q-50-14-100 0v42q50-12 100 0z" fill="#eef1ff"/>' +
  '<path d="M94 156q36-8 72 0M94 167q36-8 72 0M94 178q26-6 50-2M194 156q36-8 72 0M194 167q36-8 72 0M194 178q26-6 50-2" stroke="#c9d2f5" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M108 165.500q18-3 36-1" stroke="#ffe14d" stroke-width="7" stroke-linecap="round"/><circle cx="90" cy="150" r="8" fill="' + SKS + '"/><circle cx="270" cy="150" r="8" fill="' + SKR + '"/>' }
};

/* the two friends with their arms up, for a celebration (200 x 112) */
const CHEER = '<path d="M34 112V88q0-22 28-22t28 22v24z" fill="' + CORAL + '"/>' + arm('#ff836f', 'M40 84L20 58', 17, 52, SKS) + arm('#ff836f', 'M84 84L98 62', 100, 56, SKS) + head('S', 62, 42, .62, 'O', -5) +
  '<path d="M110 112V88q0-22 28-22t28 22v24z" fill="' + YEL + '"/>' + arm('#f0b41f', 'M116 84L104 62', 102, 56, SKR) + arm('#f0b41f', 'M160 84L180 58', 183, 52, SKR) + head('R', 138, 42, .62, 'O', 5);

const sym = (id, w, h, art) => '<symbol id="' + id + '" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMidYMid slice">' + art + '</symbol>';
const SVG = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' + DEFS + '</defs>' + Object.keys(SC).map(k => sym('sc-' + k, 360, 200, SC[k].art)).join('') + sym('sc-cheer', 200, 112, CHEER) + '</svg>';
if (typeof document !== 'undefined' && document.body) document.body.insertAdjacentHTML('afterbegin', SVG);

const key = id => SC[id] ? id : 'new';                         // stories Claude writes share one drawing
RS.art = {
  /* the whole scene, filling its box */
  scene: (id, cls) => '<svg class="scn' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#sc-' + key(id) + '" width="100%" height="100%"/></svg>',
  /* the middle of a scene, for a round station of the map or the certificate */
  dot: (id, cls) => { const [x, y, s] = SC[key(id)].box; return '<svg class="scn' + (cls ? ' ' + cls : '') + '" viewBox="' + x + ' ' + y + ' ' + s + ' ' + s + '" aria-hidden="true"><use href="#sc-' + key(id) + '" width="360" height="200"/></svg>'; },
  cheer: '<svg class="cheer" viewBox="0 0 200 112" aria-hidden="true"><use href="#sc-cheer" width="200" height="112"/></svg>',
  /* the story's deep colour, dark enough for white letters */
  deep: id => SC[key(id)].c,
  svg: SVG
};
})();
