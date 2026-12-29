/* ===== روبوتي: كل محطة تعطي قطعة =====
   ست خانات في كل واحدة أربع قطع، ومع آخر محطة خوذة ذهبية. ST.bot = {head, eyes, ant, arms, body, feet, helm, col}؛ ٠ القطعة البسيطة التي يبدأ بها. */
const SLOT = [['head', 'الرأس'], ['arms', 'الذراعان'], ['feet', 'القدمان'], ['eyes', 'العينان'], ['ant', 'الهوائي'], ['body', 'الجسم']];
const PARTN = {
  head: ['رأس بسيط', 'رأس مستدير', 'رأس تلفاز', 'رأس زجاجي', 'رأس صندوق العدّة'], arms: ['ذراعان بسيطتان', 'كمّاشتان', 'مفتاح ومطرقة', 'ذراعا نابض', 'مغناطيسان'], feet: ['قدمان بسيطتان', 'عجلتان', 'جنزير', 'نابضان', 'محرّكان نفّاثان'],
  eyes: ['عينان بسيطتان', 'عينان كبيرتان', 'عدسة واحدة', 'نظارة طيّار', 'عينان مضيئتان'], ant: ['بلا هوائي', 'مصباح', 'نابض', 'مروحة', 'صحن الإشارة'], body: ['جسم بسيط', 'صندوق التروس', 'برميل', 'صاروخ', 'شاشة الحروف'], helm: ['بلا خوذة', 'الخوذة الذهبية'],
};
const BOTC = ['#7D8F99', '#1C6FD6', '#DD5208', '#0A8A5D', '#C0308F', '#B5253A', '#6A55D6', '#22313A'];
/* المحطة → [الخانة، رقم القطعة، اسمها] */
const partOf = l => l.i >= 24 ? ['helm', 1, PARTN.helm[1]] : (([s]) => [s, (l.i / 6 | 0) + 1, PARTN[s][(l.i / 6 | 0) + 1]])(SLOT[l.i % 6]);
const stationOf = (s, v) => LESSONS.find(l => { const p = partOf(l); return p[0] === s && p[1] === v; });
const hasPart = (s, v) => !v || !!(stationOf(s, v) && ST.s[stationOf(s, v).id]);
const BP = (() => {
  const S = (c, w = 4) => `stroke="${dark(c, .55)}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`, I = '#22313A', ST0 = '#9FB2BC';
  const spring = (x, y, n, w, h, c = '#51626C') => { let d = `M${x} ${y}`; for (let i = 0; i < n; i++) d += `q${i % 2 ? -w : w} ${h / 2} 0 ${h}`; return `<path d="${d}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`; };
  const pair = f => f(1) + `<g transform="matrix(-1 0 0 1 260 0)">${f(0)}</g>`;
  return {
    head: [
      c => `<rect x="72" y="64" width="116" height="92" rx="20" fill="${lite(c, .55)}" ${S(c)}/>`,
      c => `<circle cx="66" cy="112" r="13" fill="${c}" ${S(c)}/><circle cx="194" cy="112" r="13" fill="${c}" ${S(c)}/><ellipse cx="130" cy="110" rx="64" ry="50" fill="${lite(c, .5)}" ${S(c)}/><path d="M86 84q14-18 38-20" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>`,
      c => `<rect x="62" y="58" width="136" height="100" rx="16" fill="${c}" ${S(c)}/><rect x="73" y="69" width="98" height="78" rx="14" fill="#DDF1FB" ${S(c, 3)}/><circle cx="184" cy="86" r="6.5" fill="#FFC531" ${S('#FFC531', 3)}/><circle cx="184" cy="106" r="6.5" fill="#fff" ${S(c, 3)}/><path d="M178 126h12M178 134h12" stroke="${dark(c, .55)}" stroke-width="3.5" stroke-linecap="round"/>`,
      c => `<path d="M70 146V112a60 58 0 0 1 120 0v34Z" fill="#DFF4FF" fill-opacity=".9" ${S('#4B93C6')}/><path d="M84 112a46 44 0 0 1 26-38" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><rect x="60" y="142" width="140" height="17" rx="8.5" fill="${c}" ${S(c)}/>`,
      c => `<path d="M108 60v-10q0-8 8-8h28q8 0 8 8v10" fill="none" stroke="${dark(c, .55)}" stroke-width="8"/><rect x="62" y="60" width="136" height="97" rx="10" fill="${c}" ${S(c)}/><path d="M62 82h136" stroke="${dark(c, .55)}" stroke-width="4"/><rect x="78" y="75" width="17" height="15" rx="3" fill="#FFC531" ${S('#FFC531', 3)}/><rect x="165" y="75" width="17" height="15" rx="3" fill="#FFC531" ${S('#FFC531', 3)}/><rect x="76" y="93" width="108" height="56" rx="12" fill="${lite(c, .72)}"/>`,
    ],
    eyes: [
      () => `<circle cx="106" cy="107" r="8" fill="${I}"/><circle cx="154" cy="107" r="8" fill="${I}"/>`,
      () => [104, 156].map(x => `<circle cx="${x}" cy="106" r="19" fill="#fff" ${S('#9FB2BC')}/><circle cx="${x + (x > 130 ? -3 : 3)}" cy="109" r="10" fill="${I}"/><circle cx="${x + (x > 130 ? -6 : 0)}" cy="105" r="3.5" fill="#fff"/>`).join(''),
      () => `<circle cx="130" cy="106" r="27" fill="#46566B" ${S('#46566B')}/><circle cx="130" cy="106" r="20" fill="#8FE3FF"/><circle cx="130" cy="106" r="11" fill="#1C6FD6"/><circle cx="130" cy="106" r="5" fill="${I}"/><circle cx="122" cy="97" r="4.5" fill="#fff"/>`,
      () => `<path d="M70 104h120" stroke="#6A4320" stroke-width="10"/><rect x="82" y="88" width="44" height="35" rx="15" fill="#FFC531" ${S('#FFC531')}/><rect x="134" y="88" width="44" height="35" rx="15" fill="#FFC531" ${S('#FFC531')}/><rect x="89" y="95" width="30" height="21" rx="10" fill="#CDEBFF"/><rect x="141" y="95" width="30" height="21" rx="10" fill="#CDEBFF"/><circle cx="106" cy="106" r="6.5" fill="${I}"/><circle cx="154" cy="106" r="6.5" fill="${I}"/>`,
      () => `<rect x="82" y="88" width="96" height="36" rx="16" fill="#22313A"/><path d="M94 109q9-15 18 0M148 109q9-15 18 0" fill="none" stroke="#7DF9FF" stroke-width="6" stroke-linecap="round"/>`,
    ],
    ant: [
      c => `<rect x="118" y="54" width="24" height="10" rx="4" fill="${c}" ${S(c)}/>`,
      () => `<path d="M130 62V44" stroke="#51626C" stroke-width="7"/><path d="M116 28a14 14 0 1 1 28 0q0 8-6 13v6h-16v-6q-6-5-6-13Z" fill="#FFE27A" ${S('#E39A00')}/><path d="M124 26l6 7 6-7" fill="none" stroke="#B37A00" stroke-width="3"/><path d="M106 12l-6-5M154 12l6-5M130 6V-1" stroke="#E39A00" stroke-width="4" stroke-linecap="round"/>`,
      () => spring(130, 62, 5, 18, -8) + `<circle cx="130" cy="14" r="11" fill="#E0364B" ${S('#E0364B')}/><circle cx="126" cy="10" r="3.5" fill="#fff" opacity=".8"/>`,
      () => `<path d="M130 62V34" stroke="#51626C" stroke-width="7"/><g class="prop"><path d="M130 30q-34-20-44-4 14 14 44 4ZM130 30q34 20 44 4-14-14-44-4Z" fill="#5FC3EE" ${S('#2D86B5')}/></g><circle cx="130" cy="30" r="7" fill="#FFC531" ${S('#FFC531', 3)}/>`,
      () => `<path d="M130 62V42" stroke="#51626C" stroke-width="7"/><path d="M98 16a34 30 0 0 0 52 30Z" fill="#fff" ${S('#7D8F99')}/><path d="M126 30l18-16" stroke="#51626C" stroke-width="5" stroke-linecap="round"/><circle cx="146" cy="12" r="6" fill="#E0364B" ${S('#E0364B', 3)}/><path d="M158 4q10 10 4 22" fill="none" stroke="#1C6FD6" stroke-width="4" stroke-linecap="round"/>`,
    ],
    arms: [
      c => pair(() => `<path d="M82 188Q52 194 44 226" fill="none" stroke="${ST0}" stroke-width="13" stroke-linecap="round"/><circle cx="43" cy="232" r="10" fill="${c}" ${S(c)}/>`),
      c => pair(() => `<path d="M82 188Q50 192 44 216" fill="none" stroke="#51626C" stroke-width="13" stroke-linecap="round"/><path d="M44 212c-20 0-26 20-18 38l11-6q-5-14 3-18h8q8 4 3 18l11 6c8-18 2-38-18-38Z" fill="${c}" ${S(c)}/>`),
      c => `<path d="M178 188Q210 192 216 214" fill="none" stroke="#51626C" stroke-width="13" stroke-linecap="round"/><path d="M82 188Q50 192 44 214" fill="none" stroke="#51626C" stroke-width="13" stroke-linecap="round"/><g transform="translate(43 222) rotate(-10)"><path d="M-6-4v42a6 6 0 0 0 12 0V-4a16 16 0 0 0 9-24v15l-9 6h-12l-9-6v-15a16 16 0 0 0 9 24Z" transform="rotate(180 0 8)" fill="${ST0}" ${S(ST0)}/></g><g transform="translate(218 222)"><path d="M-5 0v40a5 5 0 0 0 10 0V0Z" fill="#C98B4B" ${S('#C98B4B')}/><path d="M-22-18h34q12 0 14 14v4h-48Z" fill="${c}" ${S(c)}/></g>`,
      c => pair(() => `<g transform="rotate(28 80 188)">${spring(80, 190, 6, 20, 8)}</g><path d="M34 238a17 17 0 1 1 26 6l-3 10H37l-3-8Z" fill="${c}" ${S(c)}/><path d="M30 232q-9-3-8 7t11 7" fill="${c}" ${S(c)}/>`),
      () => pair(l => `<path d="M82 188Q50 192 43 212" fill="none" stroke="#51626C" stroke-width="13" stroke-linecap="round"/><path d="M19 254v-22a24 24 0 0 1 48 0v22H53v-22a10 10 0 0 0-20 0v22Z" fill="${l ? '#E0364B' : '#1C6FD6'}" ${S(l ? '#E0364B' : '#1C6FD6')}/><path d="M19 243h14v11H19ZM53 243h14v11H53Z" fill="#fff" ${S('#7D8F99', 3)}/>`),
    ],
    body: [
      c => `<rect x="82" y="170" width="96" height="90" rx="16" fill="${lite(c, .55)}" ${S(c)}/><circle cx="130" cy="215" r="10" fill="${c}"/>`,
      c => `<rect x="78" y="168" width="104" height="94" rx="14" fill="${c}" ${S(c)}/><rect x="90" y="180" width="80" height="70" rx="10" fill="#22313A"/>${gear(112, 212, 20, 8, '#FFC531', 'g1')}${gear(146, 226, 16, 7, '#9FB2BC', 'g2')}`,
      c => `<path d="M88 168h84q18 47 0 94H88q-18-47 0-94Z" fill="${c}" ${S(c)}/><path d="M82 188h96M82 242h96" stroke="#FFC531" stroke-width="9"/><path d="M82 188h96M82 242h96" stroke="${dark(c, .55)}" stroke-width="2" transform="translate(0 6)"/><circle cx="130" cy="215" r="13" fill="#fff" ${S(c, 3)}/><path d="M124 215l5 5 8-10" fill="none" stroke="#0A8A5D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
      c => `<path d="M88 214l-22 34v14l26-10M172 214l22 34v14l-26-10" fill="#FFC531" ${S('#FFC531')}/><path d="M92 262q-16-54 38-96 54 42 38 96Z" fill="${lite(c, .8)}" ${S(c)}/><path d="M107 190q9-13 23-24 14 11 23 24Z" fill="${c}" ${S(c, 3)}/><circle cx="130" cy="220" r="17" fill="#8FE3FF" ${S(c)}/><path d="M121 216q4-6 9-6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
      c => `<rect x="76" y="168" width="108" height="94" rx="16" fill="${c}" ${S(c)}/><rect x="86" y="179" width="88" height="62" rx="9" fill="#0F1A20"/><g font-family="Naskh" font-weight="700" font-size="42" text-anchor="middle"><text x="154" y="224" fill="#6FB0FF">ا</text><text x="129" y="218" fill="#FF9B5C">ى</text><text x="102" y="226" fill="#F08AD0">ة</text></g><circle cx="98" cy="252" r="4" fill="#5CF08B"/><circle cx="112" cy="252" r="4" fill="#FFC531"/>`,
    ],
    feet: [
      c => `<path d="M110 262v32M150 262v32" stroke="${ST0}" stroke-width="13"/><rect x="88" y="292" width="34" height="18" rx="8" fill="${c}" ${S(c)}/><rect x="138" y="292" width="34" height="18" rx="8" fill="${c}" ${S(c)}/>`,
      () => `<path d="M100 262v20h60v-20" fill="#51626C" ${S('#51626C')}/>${[98, 162].map(x => `<g class="whl"><circle cx="${x}" cy="290" r="25" fill="#22313A"/><circle cx="${x}" cy="290" r="13" fill="#FFC531" ${S('#FFC531', 3)}/><path d="M${x} 279v22M${x - 11} 290h22" stroke="#B37A00" stroke-width="3"/></g>`).join('')}`,
      c => `<rect x="102" y="260" width="56" height="16" fill="#51626C"/><rect x="66" y="272" width="128" height="42" rx="21" fill="#33444F" ${S('#33444F')}/><rect x="77" y="282" width="106" height="22" rx="11" fill="${lite(c, .6)}"/>${[92, 117, 143, 168].map(x => `<circle cx="${x}" cy="293" r="8" fill="${c}" ${S(c, 3)}/>`).join('')}<path d="M80 272v-4M98 272v-4M130 316v4M162 272v-4M180 272v-4M98 316v4M162 316v4" stroke="#33444F" stroke-width="6"/>`,
      c => spring(110, 262, 4, 18, 8) + spring(150, 262, 4, 18, 8) + `<path d="M86 312q0-18 22-18 16 0 16 18ZM136 312q0-18 16-18 22 0 22 18Z" fill="${c}" ${S(c)}/>`,
      () => [108, 152].map(x => `<path class="flm" d="M${x - 11} 294q11 34 22 0Z" fill="#FF9F43"/><path class="flm" d="M${x - 5} 294q5 20 10 0Z" fill="#FFE27A"/><path d="M${x - 12} 262h24l6 32h-36Z" fill="${ST0}" ${S('#7D8F99')}/><path d="M${x - 15} 280h30" stroke="#51626C" stroke-width="4"/>`).join(''),
    ],
    helm: [() => '', () => `<path d="M66 78Q62 34 130 32t64 46Z" fill="#FFC531" ${S('#E39A00')}/><path d="M112 34v24M148 34v24" stroke="#E39A00" stroke-width="6" stroke-linecap="round"/><rect x="54" y="70" width="152" height="15" rx="7.5" fill="#FFD766" ${S('#E39A00')}/><path d="M130 38l5 10 11 1.6-8 7.8 1.9 11-9.9-5.2-9.9 5.2 1.9-11-8-7.8 11-1.6Z" fill="#fff" ${S('#E39A00', 3)}/>`],
  };
})();
const VBOX = { head: '50 36 160 130', eyes: '76 70 108 74', ant: '80 -6 100 74', arms: '4 170 252 98', body: '54 158 152 112', feet: '58 254 144 72', helm: '46 22 168 70' };
const BOTPART = (s, v, c = '#1C6FD6') => `<svg class="bpart" viewBox="${VBOX[s]}" aria-hidden="true">${s === 'eyes' ? `<rect x="76" y="74" width="108" height="66" rx="16" fill="${lite(c, .7)}"/>` : ''}${BP[s][v](c)}</svg>`;
const BOT = (b = ST.bot, cls = '') => { const c = BOTC[b.col || 0], g = (s, x) => BP[s][hasPart(s, b[s]) ? b[s] || 0 : 0](x || c); return `<svg class="bot ${cls}" viewBox="0 -10 260 334" aria-hidden="true"><ellipse cx="130" cy="318" rx="78" ry="7" fill="#22313A" opacity=".18"/><g class="b-feet">${g('feet')}</g><g class="b-up"><g class="b-arms">${g('arms')}</g>${g('body')}<rect x="116" y="152" width="28" height="20" rx="4" fill="#51626C"/><g class="b-head">${b.helm && hasPart('helm', 1) ? '' : g('ant')}${g('head')}${g('eyes')}<path d="M116 137q14 11 28 0" fill="none" stroke="#22313A" stroke-width="5" stroke-linecap="round"/>${b.helm && hasPart('helm', 1) ? `<g transform="translate(0 -31)">${b.ant ? g('ant') : ''}</g>${g('helm')}` : ''}</g></g></svg>`; };

/* ---------- شاشة روبوتي ---------- */
SCR.bot = (root, at) => {
  let sl = at || 'head'; const got = LESSONS.filter(doneL).length;
  root.innerHTML = top1('روبوتي') + `<div class="botw"><button class="bots" data-a="bj" aria-label="المس روبوتك">${BOT()}</button><div class="botp"><p class="cen mut">${got ? `معك ${cnt(got, 'قطعة', 'قطعتان', 'قطع')} من ${AR(LESSONS.length)}. كل محطة تكملها تعطيك قطعة.` : 'كل محطة تكملها تعطيك قطعة لروبوتك.'}</p><div class="tabs" role="tablist"></div><div class="prts"></div></div></div>`;
  const draw = () => {
    $('.bots', root).innerHTML = BOT(); $('.tabs', root).innerHTML = [...SLOT, ['helm', 'الخوذة'], ['col', 'اللون']].map(([k, n]) => `<button class="tab ${k === sl ? 'on' : ''}" role="tab" aria-selected="${k === sl}" data-a="bs:${k}">${n}</button>`).join('');
    $('.prts', root).innerHTML = sl === 'col' ? BOTC.map((c, i) => `<button class="prt colr ${(ST.bot.col || 0) === i ? 'on' : ''}" data-a="bp:${i}" style="--c:${c}" aria-label="لون ${AR(i + 1)}"><i></i></button>`).join('') : PARTN[sl].map((n, v) => { const h = hasPart(sl, v), l = v ? stationOf(sl, v) : null; return `<button class="prt ${h ? '' : 'lock'} ${(ST.bot[sl] || 0) === v ? 'on' : ''}" data-a="bp:${v}">${v || sl !== 'ant' && sl !== 'helm' ? BOTPART(sl, v, BOTC[ST.bot.col || 0]) : '<i class="none"></i>'}<span>${n}</span>${h ? '' : `<small>${DR[l.t].q}، المحطة ${AR(l.no)}</small>`}</button>`; }).join('');
  };
  root._bs = k => { sl = k; draw(); }; root._bp = v => { if (sl !== 'col' && !hasPart(sl, v)) { const l = stationOf(sl, v); go('st', l.id); return; } ST.bot[sl] = v; SV.save(); SFX.clack(); draw(); const b = $('.bot', root); b.classList.add('hop'); }; draw();
};
ACT.bs = (a, b) => b.closest('.scr')._bs(a); ACT.bp = (a, b) => b.closest('.scr')._bp(+a);
ACT.bj = (a, b) => { const n = $('.bot', b); n.classList.remove('hop'); void n.getBoundingClientRect(); n.classList.add('hop'); SFX.gears(.5); SFX.pop(); };
