/* art-bosses.js — the ten number monsters (each one's body shows its table: 2 claws, 3 eyes, 8 legs...) and the album animals.
   Moods: mad (default), hit, friend. */
(() => {
'use strict';
const F = window.F, A = F.art, {form, P, E, line, INK, id} = A;
const mir = (w, s) => `<g transform="matrix(-1 0 0 1 ${w} 0)">${s}</g>`;
const shadow = (x, y, rx, ry = 9) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#000" opacity=".16"/>`;

/* side: -1 left eye, 1 right eye, 0 middle */
const eye = (x, y, r, m, skin, side) => {
  if (m === 'hit') return side === 0 ? line(`M${x - r * .6} ${y} L${x + r * .6} ${y}`, INK, 6) : line(`M${x + side * r * .6} ${y - r * .55} L${x - side * r * .45} ${y} L${x + side * r * .6} ${y + r * .55}`, INK, 6);
  const c = id(), px = m === 'friend' ? x : x - side * r * .22, py = m === 'friend' ? y : y + r * .16, pr = m === 'friend' ? r * .74 : r * .52;
  return `<g class="eye"><clipPath id="${c}"><circle cx="${x}" cy="${y}" r="${r + .9}"/></clipPath><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><g clip-path="url(#${c})"><circle cx="${px}" cy="${py}" r="${pr}" fill="${INK}"/><circle cx="${px + pr * .34}" cy="${py - pr * .36}" r="${pr * .36}" fill="#fff"/>${m === 'friend' ? `<circle cx="${px - pr * .36}" cy="${py + pr * .4}" r="${pr * .18}" fill="#fff"/>` : `<path d="M${x - r * 1.2} ${y - r * 1.3} L${x + r * 1.2} ${y - r * 1.3} L${x + r * 1.2} ${y - r * (side > 0 ? .62 : side < 0 ? .02 : .35)} L${x - r * 1.2} ${y - r * (side < 0 ? .62 : side > 0 ? .02 : .35)} Z" fill="${skin}"/>`}</g></g>`;
};
const mouth = (x, y, w, m) => m === 'friend' ? `<path d="M${x - w} ${y - 4} C${x - w * .8} ${y + w * .9} ${x + w * .8} ${y + w * .9} ${x + w} ${y - 4} C${x + w * .4} ${y + 3} ${x - w * .4} ${y + 3} ${x - w} ${y - 4} Z" fill="#7c2433"/><path d="M${x - w * .5} ${y + w * .42} C${x - w * .2} ${y + w * .16} ${x + w * .2} ${y + w * .16} ${x + w * .5} ${y + w * .42} C${x + w * .2} ${y + w * .66} ${x - w * .2} ${y + w * .66} ${x - w * .5} ${y + w * .42} Z" fill="#ff8a86"/>`
  : m === 'hit' ? line(`M${x - w} ${y + 4} q${w * .33} -10 ${w * .66} 0 t${w * .66} 0 t${w * .66} 0`, INK, 5)
  : `<path d="M${x - w} ${y + 2} C${x - w * .4} ${y + 10} ${x + w * .5} ${y + 8} ${x + w} ${y - 8} C${x + w * .9} ${y + w * .55} ${x - w * .6} ${y + w * .75} ${x - w} ${y + 2} Z" fill="#7c2433"/><path d="M${x - w * .5} ${y + 5} l${w * .14} ${w * .3} l${w * .16} ${-w * .27} Z M${x + w * .3} ${y + 4} l${w * .14} ${w * .3} l${w * .16} ${-w * .33} Z" fill="#fff"/>`;
const blush = (x1, x2, y, m) => m === 'friend' ? `<ellipse cx="${x1}" cy="${y}" rx="10" ry="6" fill="#ff6f6a" opacity=".42"/><ellipse cx="${x2}" cy="${y}" rx="10" ry="6" fill="#ff6f6a" opacity=".42"/>` : '';

const B = {
  /* 2 claws */
  crab: m => { const c = ['#ff6a4d', '#d0402e', '#ff9c82'];
    const claw = `<g class="limb">${line('M66 170 C44 156 36 132 40 104', c[1], 17)}${form(P('M8 84 C-2 46 22 14 56 16 C42 32 42 46 48 58 C54 46 68 42 80 48 C82 78 60 106 34 106 C20 106 11 98 8 84 Z'), c[0], `<path d="M8 84 C20 98 50 96 80 48 L88 60 L60 116 L6 112 Z" fill="${c[1]}"/><path d="M18 60 C20 40 32 28 44 24" stroke="${c[2]}" stroke-width="6" fill="none" stroke-linecap="round"/>`)}</g>`;
    const legs = line('M74 204 C54 204 40 212 36 230 M66 192 C44 188 26 196 18 212 M86 214 C70 220 60 230 58 242', c[1], 11);
    return shadow(140, 246, 92) + legs + mir(280, legs) + claw + mir(280, claw)
      + line('M112 128 L106 92 M168 128 L174 92', c[1], 13)
      + form(P('M140 112 C82 112 48 142 48 178 C48 214 88 232 140 232 C192 232 232 214 232 178 C232 142 198 112 140 112 Z'), c[0], `<path d="M60 206 C110 226 200 220 236 160 L240 240 L50 240 Z" fill="${c[1]}"/><path d="M70 152 C84 132 108 124 130 122" stroke="${c[2]}" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="204" cy="152" r="7" fill="${c[1]}"/><circle cx="188" cy="138" r="4.500" fill="${c[1]}"/>`)
      + eye(104, 82, 23, m, c[0], -1) + eye(176, 82, 23, m, c[0], 1) + blush(86, 194, 180, m) + mouth(140, 174, 34, m); },
  /* 5 toes on every foot */
  dhub: m => { const c = ['#e6b545', '#bb8529', '#ffdf8d'];
    let tail = ''; const pts = [[196, 214, 27], [222, 206, 24], [242, 188, 21], [252, 164, 18], [252, 140, 15], [244, 120, 12], [232, 106, 9]];
    pts.forEach(([x, y, r], i) => { const a = [20, 42, 62, 84, 108, 130, 150][i]; tail = `<g transform="translate(${x} ${y}) rotate(${-a})"><path d="M${-r * .5} ${-r * .8} L${-r * .1} ${-r * 1.65} L${r * .5} ${-r * .7} Z M${-r * .5} ${r * .8} L${-r * .1} ${r * 1.65} L${r * .5} ${r * .7} Z" fill="#a4521f"/><ellipse rx="${r}" ry="${r * .96}" fill="${i % 2 ? c[1] : '#cf9a35'}"/></g>` + tail; });
    const toes = (x, y, s = 1) => [-20, -10, 0, 10, 20].map(d => `<ellipse cx="${x + d * s}" cy="${y + Math.abs(d) * -.12}" rx="${5.4 * s}" ry="${7 * s}" fill="${c[2]}"/>`).join('');
    const arm = `<g class="limb">${line('M92 158 C64 158 46 142 42 120', c[0], 20)}${[-46, -22, 0, 22, 46].map(a => `<path d="M42 116 l0 -24" transform="rotate(${a} 42 116)" stroke="${c[2]}" stroke-width="9" stroke-linecap="round"/>`).join('')}<circle cx="42" cy="116" r="12.500" fill="${c[0]}"/></g>`;
    return shadow(146, 246, 94) + tail + arm + mir(280, arm)
      + form(P('M140 98 C102 98 82 142 80 186 C78 224 104 240 140 240 C176 240 202 224 200 186 C198 142 178 98 140 98 Z'), c[0], `<path d="M156 98 C186 140 184 216 150 244 L206 244 L206 98 Z" fill="${c[1]}"/><ellipse cx="138" cy="192" rx="37" ry="48" fill="#fff0c4"/>`)
      + `<ellipse cx="104" cy="238" rx="28" ry="12" fill="${c[1]}"/><ellipse cx="176" cy="238" rx="28" ry="12" fill="${c[1]}"/>` + toes(104, 243) + toes(176, 243)
      + form(P('M140 30 C94 30 62 54 58 88 C56 116 92 130 140 130 C188 130 224 116 222 88 C218 54 186 30 140 30 Z'), c[0], `<path d="M190 30 C212 70 190 118 130 134 L230 134 L230 30 Z" fill="${c[1]}"/><path d="M80 66 C92 48 112 40 132 38" stroke="${c[2]}" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="140" cy="46" r="6" fill="#d9772b"/><circle cx="122" cy="52" r="4" fill="#d9772b"/><circle cx="158" cy="52" r="4" fill="#d9772b"/>`)
      + eye(102, 74, 20, m, c[0], -1) + eye(178, 74, 20, m, c[0], 1) + '<circle cx="132" cy="90" r="2.600" fill="#7a4a16"/><circle cx="148" cy="90" r="2.600" fill="#7a4a16"/>' + blush(80, 200, 100, m) + mouth(140, 104, 36, m); },
  /* 3 eyes and 3 legs */
  jar: m => { const c = ['#e07b4c', '#b2522f', '#f6a679'];
    let band = ''; for (let i = 0; i < 9; i++) band += `<path d="M${36 + i * 24} 212 l12 -16 l12 16 Z" fill="#fff"/><path d="M${48 + i * 24} 196 l12 16 l12 -16 Z" fill="#1c8fa3"/>`;
    const arm = `<g class="limb">${line('M62 118 C26 112 16 148 34 168', c[1], 16)}<circle cx="37" cy="172" r="14" fill="${c[0]}"/></g>`;
    return shadow(140, 248, 88) + [92, 140, 188].map(x => form(P(`M${x - 13} 222 L${x + 13} 222 L${x + 9} 248 L${x - 9} 248 Z`), c[1])).join('') + arm + mir(280, arm)
      + form(P('M98 66 C60 90 40 128 44 168 C48 212 90 236 140 236 C190 236 232 212 236 168 C240 128 220 90 182 66 Z'), c[0], `<path d="M168 60 C214 110 214 200 150 240 L240 240 L240 60 Z" fill="${c[1]}"/><path d="M62 150 C62 124 72 104 88 90" stroke="${c[2]}" stroke-width="10" fill="none" stroke-linecap="round"/><g>${band}</g><path d="M30 192 L250 192 M30 216 L250 216" stroke="#26222f" stroke-width="4"/>`)
      + form(E(140, 66, 54, 14), c[1]) + form(E(140, 56, 60, 15), c[0], `<path d="M150 40 L204 40 L204 74 L140 74 Z" fill="${c[1]}"/>`) + '<ellipse cx="140" cy="54" rx="46" ry="9" fill="#5c2417"/>'
      + `<g transform="rotate(-10 140 44)">${form(P('M96 46 C100 22 122 12 140 12 C158 12 180 22 184 46 C160 54 120 54 96 46 Z'), '#1c8fa3', '<path d="M150 6 C172 16 176 34 172 54 L190 54 L190 6 Z" fill="#126a7c"/>')}<circle cx="140" cy="9" r="8" fill="#ffc93c"/></g>`
      + eye(92, 122, 19, m, c[0], -1) + eye(140, 110, 22, m, c[0], 0) + eye(188, 122, 19, m, c[1], 1) + blush(74, 206, 150, m) + mouth(140, 156, 30, m)
      + line('M204 88 l8 12 l-6 9 l8 12', '#7d3319', 3.5); },
  /* 4 arms */
  cactus: m => { const c = ['#43b06f', '#2a8652', '#86dba0'];
    const limb = (d) => line(d, c[0], 30) + line(d, c[2], 5, 'transform="translate(-7 -3)" opacity=".75"');
    const L = `<g class="limb">${limb('M112 118 L74 118 C62 118 56 110 56 98 L56 74')}</g><g class="limb">${limb('M112 178 L58 178 C44 178 36 170 36 158 L36 140')}</g>`;
    const R = `<g class="limb">${limb('M168 118 L206 118 C218 118 224 110 224 98 L224 80')}</g><g class="limb">${limb('M168 178 L222 178 C236 178 244 170 244 158 L244 136')}</g>`;
    const spine = [[116, 186], [140, 200], [164, 186], [128, 220], [154, 222], [140, 66], [54, 96], [226, 100], [38, 160], [242, 156], [84, 178], [196, 178]].map(([x, y]) => `<path d="M${x - 5} ${y - 6} L${x} ${y} L${x + 5} ${y - 6}" stroke="#eafbe9" stroke-width="2.600" fill="none" stroke-linecap="round"/>`).join('');
    return shadow(140, 250, 96) + L + R
      + form(P('M140 34 C112 34 100 56 100 86 L100 246 L180 246 L180 86 C180 56 168 34 140 34 Z'), c[0], `<path d="M154 30 C166 60 164 200 156 250 L186 250 L186 30 Z" fill="${c[1]}"/><path d="M112 82 C112 62 118 50 128 44" stroke="${c[2]}" stroke-width="7" fill="none" stroke-linecap="round"/>`) + spine
      + `<g transform="translate(140 32)">${[0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="0" cy="-13" rx="8" ry="12" fill="#ff6f86" transform="rotate(${a})"/>`).join('')}<circle r="8" fill="#ffd34d"/></g>`
      + form(P('M40 252 C70 226 100 236 140 232 C180 236 212 226 240 252 Z'), '#e9b25c', '<path d="M150 236 C190 240 214 236 244 256 L150 256 Z" fill="#c98b3a"/>')
      + eye(120, 104, 18, m, c[0], -1) + eye(160, 104, 18, m, c[1], 1) + blush(112, 168, 130, m) + mouth(140, 142, 25, m); },
  /* 6 legs */
  beetle: m => { const c = ['#22a596', '#136e66', '#7be0d0'];
    const leg = (d) => line(d, '#26404a', 11);
    const L = `<g class="limb">${leg('M86 140 C58 130 44 112 40 90')}</g><g class="limb">${leg('M82 172 C54 172 36 162 24 146')}</g>${leg('M104 214 C98 228 90 238 78 246')}`;
    return shadow(140, 250, 80) + L + mir(280, L)
      + form(P('M140 76 C84 76 58 120 58 166 C58 214 96 238 140 238 C184 238 222 214 222 166 C222 120 196 76 140 76 Z'), c[0], `<path d="M160 70 C206 120 200 210 146 244 L228 244 L228 70 Z" fill="${c[1]}"/><path d="M74 160 C74 130 88 110 106 100" stroke="${c[2]}" stroke-width="9" fill="none" stroke-linecap="round"/>`)
      + form(P('M140 124 C108 124 96 152 96 182 C96 214 116 230 140 230 C164 230 184 214 184 182 C184 152 172 124 140 124 Z'), '#ffd98a', '<path d="M152 120 C176 150 172 214 144 236 L190 236 L190 120 Z" fill="#e0a94c"/><path d="M90 170 C120 180 160 180 190 170 M92 192 C120 202 160 202 188 192 M98 212 C124 220 156 220 182 212" stroke="#c98b3a" stroke-width="4" fill="none"/>')
      + form(P('M134 40 C128 18 134 4 152 0 C146 12 150 22 160 36 Z'), '#26404a', '<path d="M150 0 L166 0 L166 40 L150 40 C142 26 142 10 150 0 Z" fill="#172a33"/>')
      + form(P('M140 30 C102 30 80 54 80 84 C80 114 106 132 140 132 C174 132 200 114 200 84 C200 54 178 30 140 30 Z'), '#33586a', '<path d="M168 26 C190 66 180 116 134 136 L206 136 L206 26 Z" fill="#213f4e"/><path d="M96 68 C102 54 114 46 126 43" stroke="#6f9bb0" stroke-width="7" fill="none" stroke-linecap="round"/>')
      + eye(114, 78, 18, m, '#33586a', -1) + eye(166, 78, 18, m, '#213f4e', 1) + blush(98, 182, 100, m) + mouth(140, 104, 25, m)
      + (m === 'friend' ? '' : line('M112 122 C104 132 108 140 116 142 M168 122 C176 132 172 140 164 142', '#ffc93c', 7)); },
  /* 9 rings */
  worm: m => { const c = ['#a5cf45', '#79a52b', '#d8f08e'];
    const seg = [[262, 230, 12], [243, 224, 16], [219, 219, 19], [192, 218, 22], [162, 219, 24], [131, 216, 26], [102, 203, 27], [82, 179, 28], [76, 149, 28]];
    return shadow(170, 246, 104) + seg.map(([x, y, r], i) => (i < 6 ? `<ellipse cx="${x - 6}" cy="${y + r - 2}" rx="7" ry="6" fill="#e8743a"/><ellipse cx="${x + 7}" cy="${y + r - 2}" rx="7" ry="6" fill="#c95a26"/>` : '')
        + form(E(x, y, r), i % 2 ? '#ffd045' : c[0], `<circle cx="${x - r * .28}" cy="${y - r * .3}" r="${r}" fill="${i % 2 ? '#ffe07a' : c[2]}" opacity=".55"/><path d="M${x - r} ${y + r * .3} C${x} ${y + r * .9} ${x + r * .7} ${y + r * .4} ${x + r * .9} ${y - r * .6} L${x + r * 1.2} ${y + r * 1.2} L${x - r} ${y + r * 1.2} Z" fill="${i % 2 ? '#dc9d1d' : c[1]}"/>`)).join('')
      + line('M92 52 C84 34 70 26 58 26 M132 48 C136 28 148 18 160 18', '#5c7d1e', 6) + '<circle cx="56" cy="26" r="8" fill="#e8743a"/><circle cx="163" cy="17" r="8" fill="#e8743a"/>'
      + form(E(110, 86, 50, 46), c[0], `<path d="M130 40 C164 80 146 130 90 142 L170 142 L170 40 Z" fill="${c[1]}"/><path d="M72 78 C78 64 88 56 100 53" stroke="${c[2]}" stroke-width="8" fill="none" stroke-linecap="round"/>`)
      + eye(90, 80, 18, m, c[0], -1) + eye(132, 80, 18, m, c[0], 1) + blush(74, 148, 102, m) + mouth(110, 106, 22, m); },
  /* 8 legs */
  spider: m => { const c = ['#8a5590', '#5d3565', '#c08bc6'];
    const L = `<g class="limb">${line('M104 132 C70 96 44 84 30 46', c[1], 9)}</g><g class="limb">${line('M98 148 C64 128 32 128 12 100', c[1], 9)}</g><g class="limb">${line('M98 164 C64 162 34 172 14 196', c[1], 9)}</g><g class="limb">${line('M106 180 C80 192 58 212 50 244', c[1], 9)}</g>`;
    const gem = (x, y, s, r, a, b) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 -26 L11 -8 L8 14 L-8 14 L-11 -8 Z" fill="${a}"/><path d="M0 -26 L11 -8 L8 14 L1 14 L2 -8 Z" fill="${b}"/></g>`;
    return line('M140 -10 L140 40', '#dff6f4', 3) + shadow(140, 250, 70) + L + mir(280, L)
      + gem(104, 44, 1, -34, '#8ff0ea', '#37b9c0') + gem(140, 28, 1.25, 0, '#8ff0ea', '#37b9c0') + gem(176, 44, 1, 34, '#8ff0ea', '#37b9c0')
      + form(E(140, 92, 62, 58), c[0], `<path d="M162 30 C206 80 196 140 130 156 L210 156 L210 30 Z" fill="${c[1]}"/><path d="M92 82 C96 62 108 50 122 45" stroke="${c[2]}" stroke-width="9" fill="none" stroke-linecap="round"/>`)
      + form(P('M140 118 C98 118 78 144 78 174 C78 208 106 228 140 228 C174 228 202 208 202 174 C202 144 182 118 140 118 Z'), c[0], `<path d="M172 112 C196 156 186 212 134 232 L210 232 L210 112 Z" fill="${c[1]}"/>`)
      + eye(114, 162, 20, m, c[0], -1) + eye(166, 162, 20, m, c[0], 1) + [[96, 134, 5.5], [122, 127, 6.5], [158, 127, 6.5], [184, 134, 5.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x + 1.6}" cy="${y - 1.8}" r="${r * .34}" fill="#fff"/>`).join('')
      + blush(94, 186, 188, m) + mouth(140, 196, 24, m); },
  /* seven lives: seven hearts on his belt */
  cat: m => { const c = ['#edf3f6', '#bfced9', '#ffffff'], sp = '#6c8294';
    const spot = (x, y, r, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M${-r} 0 C${-r} ${-r} ${r * .6} ${-r * 1.1} ${r} ${-r * .2}" stroke="${sp}" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
    const ear = form(P('M70 74 C60 44 62 22 72 14 C92 20 112 34 118 48 Z'), c[0], '<path d="M76 62 C72 44 74 32 80 28 C92 34 102 42 104 50 Z" fill="#f7a9a4"/>');
    const heart = (x, y) => `<path transform="translate(${x} ${y}) scale(.62)" d="M0 8 C-14 -2 -9 -14 0 -7 C9 -14 14 -2 0 8 Z" fill="#fff"/>`;
    const paw = `<g class="limb">${form(P('M92 178 C72 176 52 164 46 146 C42 134 58 126 66 136 C74 148 88 154 104 158 Z'), c[0], `<path d="M46 150 C60 176 84 180 104 180 L104 168 C84 168 66 162 54 142 Z" fill="${c[1]}"/>`)}</g>`;
    return shadow(144, 248, 92) + form(P('M186 236 C236 246 262 214 256 176 C252 146 224 138 218 156 C214 170 232 176 226 196 C220 214 200 212 184 212 Z'), c[0], `<path d="M190 246 C250 250 262 200 250 150 L272 150 L272 260 L190 260 Z" fill="${c[1]}"/><path d="M212 236 L208 210 M234 224 L222 206 M252 200 L226 192 M256 172 L230 172" stroke="${sp}" stroke-width="8"/>`)
      + paw + mir(280, paw)
      + form(P('M140 124 C102 124 84 162 82 198 C80 232 106 244 140 244 C174 244 200 232 198 198 C196 162 178 124 140 124 Z'), c[0], `<path d="M156 120 C188 162 182 226 146 250 L206 250 L206 120 Z" fill="${c[1]}"/>`) + spot(100, 176, 8, -30) + spot(182, 186, 8, 60)
      + form(P('M80 200 C110 214 170 214 200 200 L200 224 C170 238 110 238 80 224 Z'), '#e8384f', '<path d="M160 196 L210 190 L210 240 L156 240 Z" fill="#b4233a"/>') + [92, 108, 124, 140, 156, 172, 188].map((x, i) => heart(x, 220 - Math.abs(i - 3) ** 1.6 * .9)).join('')
      + `<ellipse cx="110" cy="243" rx="24" ry="11" fill="${c[0]}"/><ellipse cx="170" cy="243" rx="24" ry="11" fill="${c[1]}"/>`
      + ear + mir(280, ear)
      + form(P('M140 36 C92 36 62 62 60 96 C58 128 96 144 140 144 C184 144 222 128 220 96 C218 62 188 36 140 36 Z'), c[0], `<path d="M186 34 C212 74 196 128 136 148 L230 148 L230 34 Z" fill="${c[1]}"/><path d="M128 40 L132 58 M140 38 L140 58 M152 40 L148 58" stroke="${sp}" stroke-width="6" stroke-linecap="round"/>`)
      + spot(84, 66, 8, -40) + spot(196, 66, 8, 40) + spot(74, 104, 6, -80)
      + eye(108, 88, 19, m, c[0], -1) + eye(172, 88, 19, m, c[1], 1) + '<path d="M130 106 C130 101 150 101 150 106 C150 112 142 116 140 116 C138 116 130 112 130 106 Z" fill="#f0817c"/>' + line('M88 112 L58 106 M88 120 L60 122 M192 112 L222 106 M192 120 L220 122', '#94a7b5', 3) + blush(86, 194, 112, m) + mouth(140, 122, 24, m); },
  /* thunder cloud */
  cloud: m => { const c = ['#6b829b', '#46596f', '#a5bace'];
    const bolt = `<path transform="translate(-6 30)" d="M44 128 L18 170 L38 168 L22 208 L66 154 L44 156 L62 128 Z" fill="#ffd23f"/><path transform="translate(-6 30)" d="M62 128 L44 156 L66 154 L22 208 L52 152 L34 152 Z" fill="#f2a516"/>`;
    return shadow(140, 250, 84) + [[96, 214], [124, 226], [156, 216], [186, 228]].map(([x, y]) => `<path d="M${x} ${y - 14} C${x + 9} ${y} ${x + 7} ${y + 10} ${x} ${y + 10} C${x - 7} ${y + 10} ${x - 9} ${y} ${x} ${y - 14} Z" fill="#6fd0ee"/>`).join('') + `<g class="limb">${bolt}</g><g class="limb">${mir(280, bolt)}</g>`
      + form(P('M66 196 C28 196 14 164 32 142 C20 108 54 84 82 92 C92 50 150 36 178 66 C214 52 248 82 240 116 C270 130 266 184 220 194 C190 206 100 206 66 196 Z'), c[0], `<path d="M30 176 C80 194 190 196 240 120 L280 100 L280 210 L20 210 Z" fill="${c[1]}"/><path d="M50 122 C54 108 68 102 82 106 M98 84 C106 66 126 56 146 60" stroke="${c[2]}" stroke-width="10" fill="none" stroke-linecap="round"/>`)
      + eye(108, 126, 22, m, c[0], -1) + eye(172, 126, 22, m, c[0], 1) + blush(84, 196, 154, m) + mouth(140, 158, 32, m)
      + (m === 'friend' ? '' : line('M84 94 L128 112 M196 94 L152 112', '#26303c', 9)); },
  /* the sandstorm that scattered the numbers */
  storm: m => { const c = ['#dca65a', '#a8712f', '#f6d08e'];
    const band = (y, rx, ry, dx, k) => `<g class="swirl s${k}">${form(E(140 + dx, y, rx, ry), k % 2 ? c[0] : '#cf9549', `<path d="M${140 + dx} ${y - ry} C${160 + dx + rx * .4} ${y - ry * .4} ${140 + dx + rx * .5} ${y + ry} ${130 + dx} ${y + ry} L${140 + dx + rx} ${y + ry} L${140 + dx + rx} ${y - ry} Z" fill="${c[1]}"/>`)}${line(`M${140 + dx - rx * .82} ${y - ry * .1} C${140 + dx - rx * .5} ${y + ry * .62} ${140 + dx} ${y + ry * .7} ${140 + dx + rx * .36} ${y + ry * .5}`, c[2], 5)}</g>`;
    const n = (x, y, t, s, r) => `<text x="${x}" y="${y}" font-family="'Baloo Bhaijaan 2',sans-serif" font-weight="800" font-size="${s}" fill="#fff" stroke="#a8712f" stroke-width="5" paint-order="stroke" transform="rotate(${r} ${x} ${y})" text-anchor="middle">${t}</text>`;
    const arm = `<g class="limb">${line('M64 128 C36 118 22 134 30 150 C36 160 50 156 46 146', c[0], 13)}</g>`;
    return shadow(140, 252, 60) + band(238, 24, 11, 4, 1) + band(218, 38, 16, -8, 2) + band(192, 56, 21, 7, 3) + band(158, 76, 27, -5, 4) + arm + mir(280, arm) + band(116, 96, 36, 4, 5) + band(66, 112, 40, 0, 6)
      + form(E(140, 50, 84, 20), '#8d5a22', '<ellipse cx="150" cy="58" rx="78" ry="16" fill="#6b4116"/>') + line('M80 50 C100 38 160 36 190 46', '#b98140', 5)
      + n(38, 74, F.num(3), 34, -16) + n(246, 100, F.num(7), 36, 14) + n(96, 40, '×', 34, -10) + n(182, 36, F.num(9), 32, 12) + n(222, 178, '÷', 34, 10) + n(56, 190, F.num(4), 30, -12)
      + eye(108, 96, 23, m, '#cf9549', -1) + eye(172, 96, 23, m, '#cf9549', 1) + blush(82, 198, 124, m) + mouth(140, 134, 34, m); },
};
A.parts = {eye, mouth, blush, shadow, mir};                                // the monster workshop (maker.js) uses the same eyes and mouths
A.bossKeys = Object.keys(B);
A.boss = (k, m = 'mad', cls = '') => A.svg(280, 260, B[k](m), `boss boss-${k} is-${m} ${cls}`);

/* ---------- album animals ---------- */
const face2 = (x1, x2, y, r = 7) => [x1, x2].map(x => `<g class="eye"><circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x + r * .3}" cy="${y - r * .35}" r="${r * .36}" fill="#fff"/></g>`).join('');
const smile = (x, y, w = 8) => line(`M${x - w} ${y} C${x - w * .5} ${y + w * .8} ${x + w * .5} ${y + w * .8} ${x + w} ${y}`, INK, 3.4);
const Z = {
  turtle: () => shadow(120, 186, 84, 8) + form(P('M42 150 C24 150 12 166 16 178 C34 184 56 176 66 164 Z'), '#6fb98a', '<path d="M10 170 L70 160 L70 190 L10 190 Z" fill="#438a62"/>') + form(P('M176 150 C196 152 206 168 200 180 C182 184 164 176 156 164 Z'), '#5aa577')
    + form(P('M186 130 C214 126 226 100 216 80 C206 62 180 66 174 88 C170 104 166 118 158 128 Z'), '#7cc897', '<path d="M224 80 C222 116 200 130 170 134 L230 140 Z" fill="#4c9a6e"/>') + face2(192, 208, 92, 6) + smile(202, 106, 7)
    + form(P('M26 154 C28 98 64 66 106 66 C148 66 182 98 184 154 C140 170 70 170 26 154 Z'), '#c98a45', '<path d="M130 60 C176 90 176 140 150 170 L194 170 L194 60 Z" fill="#96602a"/><path d="M106 66 L88 100 L122 100 Z M88 100 L58 128 L86 156 L124 156 L152 128 L122 100 M58 128 L28 132 M152 128 L184 132 M86 156 L80 168 M124 156 L130 168 M88 100 L66 82 M122 100 L146 82" stroke="#f0c98a" stroke-width="5" fill="none" stroke-linejoin="round"/>'),
  dolphin: () => '<path d="M20 168 C60 150 90 178 130 164 C168 152 196 172 226 160 L226 196 L20 196 Z" fill="#5cc8dc"/>' + form(P('M34 120 C52 62 118 34 168 62 C184 70 196 82 204 96 L226 104 C230 110 224 116 214 116 C200 120 186 122 174 122 C146 124 104 122 74 150 C66 158 50 170 28 172 C32 160 36 152 46 144 C34 142 22 144 12 150 C14 136 22 126 34 120 Z'), '#5b9fc4', '<path d="M60 160 C96 116 150 118 214 118 L228 100 L200 100 C150 108 100 100 60 150 Z" fill="#e7f5fa"/><path d="M30 122 C40 118 46 128 46 142 L10 156 L10 130 Z" fill="#3f7fa3"/>') + form(P('M108 48 C106 28 94 16 80 12 C82 30 78 44 72 58 Z'), '#3f7fa3') + form(P('M120 118 C116 138 102 150 86 154 C88 138 92 126 100 116 Z'), '#3f7fa3') + face2(176, 176, 88, 6) + line('M190 106 C198 110 208 111 218 110', INK, 3) + '<path d="M28 176 C64 160 92 188 132 174 C168 162 196 182 226 170 L226 200 L28 200 Z" fill="#2fa9c4"/>',
  oryx: () => shadow(120, 190, 66, 8) + line('M96 66 C92 40 92 20 96 -2 M144 66 C148 40 148 20 144 -2', '#4a3a33', 8) + form(P('M70 84 C46 72 36 78 34 88 C42 100 58 104 74 100 Z'), '#f2e9dc') + form(P('M170 84 C194 72 204 78 206 88 C198 100 182 104 166 100 Z'), '#dccfbe')
    + form(P('M84 132 C66 146 56 170 56 192 L184 192 C184 170 174 146 156 132 Z'), '#fbf6ee', '<path d="M140 130 L190 130 L190 196 L136 196 Z" fill="#dccfbe"/>') + form(P('M120 50 C90 50 70 68 72 94 C74 118 90 136 96 152 C100 164 110 170 120 170 C130 170 140 164 144 152 C150 136 166 118 168 94 C170 68 150 50 120 50 Z'), '#fffaf2', '<path d="M136 48 C160 80 150 130 128 174 L176 174 L176 48 Z" fill="#e6dac9"/><path d="M120 60 L106 74 L112 96 L120 100 L128 96 L134 74 Z" fill="#6b4b3a"/><path d="M98 138 C104 128 136 128 142 138 C142 156 132 160 120 160 C108 160 98 156 98 138 Z" fill="#6b4b3a"/><path d="M84 96 C80 110 84 122 92 132 L98 126 C92 116 92 106 94 98 Z M156 96 C160 110 156 122 148 132 L142 126 C148 116 148 106 146 98 Z" fill="#8a6350"/>') + face2(90, 150, 94, 7.5) + line('M112 150 C116 155 124 155 128 150', '#fff', 3),
  camel: () => `<svg x="-6" y="-14" width="252" height="222" viewBox="0 0 270 236">${A.camel({coat: 'tan'}).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`,
  falcon: () => `<svg x="18" y="-4" width="204" height="206" viewBox="0 0 200 220">${A.shaheen().replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`,
  hoopoe: () => shadow(112, 190, 56, 7) + [-46, -28, -10, 8, 26].map((a, i) => `<g transform="rotate(${a} 128 74)"><path d="M128 74 C116 48 118 24 128 8 C138 24 140 48 128 74 Z" fill="${i % 2 ? '#f0a35e' : '#e88f45'}"/><path d="M128 8 C133 16 136 24 136 30 L120 30 C120 24 123 16 128 8 Z" fill="#2c2430"/></g>`).join('')
    + form(P('M128 62 C104 62 92 80 92 102 C84 130 60 148 40 176 C78 188 122 186 142 160 C158 140 158 116 156 96 C154 76 146 62 128 62 Z'), '#f2a862', '<path d="M140 60 C162 100 156 160 90 190 L170 190 L170 60 Z" fill="#d27f3a"/><path d="M96 116 C84 140 62 158 40 176 C70 184 96 180 116 168 C124 150 116 128 96 116 Z" fill="#2c2430"/><path d="M92 128 C100 134 108 146 112 160 M80 142 C88 148 96 158 100 172 M66 154 C74 160 82 168 86 180" stroke="#fff" stroke-width="7" fill="none"/>') + line('M154 92 C176 92 194 98 210 110', '#4d3f47', 6) + face2(136, 136, 88, 7) + line('M112 182 L110 192 M128 176 L130 190', '#4d3f47', 5),
  hedgehog: () => { let sp = ''; for (let i = 0; i < 17; i++) { const a = -170 + i * 11.5; sp += `<path d="M-9 0 L0 -26 L9 0 Z" fill="${i % 2 ? '#7a5a48' : '#93705a'}" transform="translate(104 126) rotate(${a + 90}) translate(0 -66)"/>`; }
    return shadow(112, 188, 78, 8) + sp + form(P('M104 52 C58 52 30 88 30 130 C30 166 60 182 104 182 C148 182 178 166 178 130 C178 88 150 52 104 52 Z'), '#7a5a48', '<path d="M60 90 l8 -14 l8 14 Z M90 76 l8 -14 l8 14 Z M52 122 l8 -14 l8 14 Z M82 108 l8 -14 l8 14 Z M112 96 l8 -14 l8 14 Z M74 142 l8 -14 l8 14 Z" fill="#a9866f"/>')
      + form(P('M150 98 C118 98 100 122 100 146 C100 170 120 182 150 182 C176 182 188 172 206 158 C212 152 210 146 202 142 C190 134 184 98 150 98 Z'), '#f3dcc0', '<path d="M100 164 C140 176 180 172 212 148 L212 190 L100 190 Z" fill="#dcbb95"/>') + '<circle cx="205" cy="150" r="8" fill="#2a2233"/><ellipse cx="124" cy="110" rx="13" ry="14" fill="#c99c7c"/>' + face2(150, 176, 134, 7) + smile(174, 158, 9) + '<ellipse cx="80" cy="184" rx="14" ry="7" fill="#dcbb95"/><ellipse cx="146" cy="186" rx="14" ry="7" fill="#dcbb95"/>'; },
  ibex: () => shadow(120, 190, 62, 8) + [0, 1].map(i => `<g ${i ? 'transform="matrix(-1 0 0 1 240 0)"' : ''}>${line('M102 62 C94 24 62 6 34 18 C22 24 16 36 18 48', i ? '#6b5140' : '#806350', 15)}${[[88, 30, 60], [70, 17, 85], [50, 15, 105], [33, 22, 140]].map(([x, y, a]) => `<path d="M-9 0 L9 0" transform="translate(${x} ${y}) rotate(${a})" stroke="#4d392d" stroke-width="5" stroke-linecap="round"/>`).join('')}</g>`).join('')
    + form(P('M74 88 C52 80 42 86 40 96 C48 106 62 108 76 104 Z'), '#c79463') + form(P('M166 88 C188 80 198 86 200 96 C192 106 178 108 164 104 Z'), '#a87747') + form(P('M86 138 C70 150 60 172 60 192 L180 192 C180 172 170 150 154 138 Z'), '#d5a271', '<path d="M138 130 L186 130 L186 196 L134 196 Z" fill="#b17f4e"/>')
    + form(P('M120 56 C90 56 72 74 74 98 C76 120 92 136 98 152 C102 162 110 168 120 168 C130 168 138 162 142 152 C148 136 164 120 166 98 C168 74 150 56 120 56 Z'), '#dcab7a', '<path d="M136 52 C160 84 150 132 128 172 L176 172 L176 52 Z" fill="#b98755"/><path d="M100 140 C106 130 134 130 140 140 C140 156 130 160 120 160 C110 160 100 156 100 140 Z" fill="#f7e6d2"/>') + form(P('M108 162 C108 184 114 194 120 200 C126 194 132 184 132 162 Z'), '#5b4334') + face2(92, 148, 98, 7.5) + '<ellipse cx="114" cy="142" rx="2.500" ry="1.800" fill="#5b4334"/><ellipse cx="126" cy="142" rx="2.500" ry="1.800" fill="#5b4334"/>' + smile(120, 150, 7),
  leopard: () => { const c = '#f3c069', d = '#d2933f', k = '#6b4423'; const sp = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${k}" stroke-width="3.500" stroke-dasharray="${r * 1.7} ${r * .7}"/>`;
    const ear = form(E(72, 58, 20, 20), c, '<circle cx="74" cy="60" r="11" fill="#f7a58b"/>');
    return shadow(120, 190, 74, 8) + line('M172 176 C214 180 222 148 206 128', d, 15) + line('M206 128 l-4 -6', k, 15) + form(P('M120 116 C88 116 70 146 70 192 L170 192 C170 146 152 116 120 116 Z'), c, `<path d="M136 112 L176 112 L176 196 L134 196 C150 166 148 136 136 112 Z" fill="${d}"/><ellipse cx="118" cy="176" rx="24" ry="32" fill="#fff0d2"/>`) + sp(82, 160) + sp(158, 156) + sp(154, 178) + sp(84, 182)
      + ear + mir(240, ear) + form(P('M120 42 C82 42 58 66 58 96 C58 126 84 142 120 142 C156 142 182 126 182 96 C182 66 158 42 120 42 Z'), c, `<path d="M154 38 C182 76 164 130 112 146 L190 146 L190 38 Z" fill="${d}"/><path d="M120 104 C100 100 86 112 88 126 C94 138 108 144 120 144 C132 144 146 138 152 126 C154 112 140 100 120 104 Z" fill="#fff0d2"/>`)
      + sp(104, 60) + sp(136, 60) + sp(120, 74, 4) + sp(76, 82) + sp(164, 82) + sp(74, 106, 4) + sp(166, 106, 4) + face2(98, 142, 92, 8.5) + '<path d="M112 108 C112 104 128 104 128 108 C128 113 122 116 120 116 C118 116 112 113 112 108 Z" fill="#8a3f35"/>' + smile(113, 122, 7) + smile(127, 122, 7); },
  flamingo: () => '<path d="M30 178 C70 166 170 166 210 178 L210 200 L30 200 Z" fill="#79d3df"/>' + line('M118 128 L118 184 M134 128 L142 152 L130 160', '#e0647a', 6) + form(P('M54 112 C60 80 96 70 130 78 C156 84 172 100 172 116 C168 138 120 146 90 138 C74 134 60 126 44 130 Z'), '#ff8fa0', '<path d="M50 126 C90 134 140 132 176 104 L176 150 L44 150 Z" fill="#e0647a"/><path d="M78 100 C96 90 122 92 136 104 C122 118 94 120 78 100 Z" fill="#ffb7c0"/>') + line('M160 106 C188 98 196 72 176 58 C160 48 150 34 164 24', '#ff8fa0', 13) + form(P('M150 22 C152 8 172 4 184 14 C194 22 204 26 206 38 C200 44 192 40 186 34 C174 38 154 36 150 22 Z'), '#ff8fa0', '<path d="M190 16 L212 24 L212 48 L186 38 Z" fill="#fff"/><path d="M198 26 L214 24 L212 48 L196 42 Z" fill="#2c2430"/>') + face2(172, 172, 20, 4.5),
};
A.animalKeys = Object.keys(Z);
A.animal = (k, cls = '') => k === 'fennec' ? A.fannouk({cls, wear: {}, fur: 'sand'}) : A.svg(240, 204, Z[k](), `animal ${cls}`);
})();
