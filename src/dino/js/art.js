/* ===== الرسوم الأخرى =====
   ART.turtle(mood)   سلحوف، السلحفاة الحكيمة      ART.nassay({mood, look})   نسّاي، غيمة النسيان
   ART.scene(id)      منظر جزيرة (يملأ أي مساحة)    ART.isle(id)                الجزيرة كما تُرى في الخريطة
   ART.ic(name)       أيقونة                        ART.fruit(i), ART.deco(id)  الثمار وزينة المحمية */
const ART = (() => {
  const f1 = n => Math.round(n * 10) / 10;
  let uid = 0;
  const rnd = seed => { let s = (seed * 9301 + 49297) % 233280 || 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

  /* ---------- سلحوف ---------- */
  function turtle(mood = '') {
    const D = '#3b2a12', SK = '#9ed36a', SD = '#6fae45', st = `stroke="${D}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
    const eyes = mood === 'happy' ? `<path d="M74 78q9 -12 18 0M108 78q9 -12 18 0" fill="none" ${st}/>`
      : mood === 'sleep' ? `<path d="M74 76q9 9 18 0M108 76q9 9 18 0" fill="none" ${st}/>`
        : `<g class="dne" style="transform-origin:100px 76px"><ellipse cx="85" cy="76" rx="6.4" ry="8" fill="#20160a"/><circle cx="87.6" cy="72.6" r="2.5" fill="#fff"/><ellipse cx="117" cy="76" rx="6.4" ry="8" fill="#20160a"/><circle cx="119.6" cy="72.6" r="2.5" fill="#fff"/></g>`;
    const mouth = mood === 'wow' ? `<ellipse cx="101" cy="103" rx="7" ry="8.5" fill="#7c2130" ${st} stroke-width="4"/>` : `<path class="tmouth" style="transform-origin:101px 99px" d="M86 97Q101 ${mood === 'think' ? 99 : 114} 116 97Q101 ${mood === 'think' ? 101 : 106} 86 97Z" fill="#7c2130" ${st} stroke-width="4"/>`;
    return `<svg class="turtle ${mood}" viewBox="0 0 200 212" aria-hidden="true">
<ellipse cx="100" cy="203" rx="62" ry="8" fill="#0b1a1a" opacity=".18"/>
<g class="tbody" style="transform-origin:100px 200px">
<path d="M62 176C52 178 48 190 54 198C64 204 82 202 86 194L88 174ZM138 176C148 178 152 190 146 198C136 204 118 202 114 194L112 174Z" fill="${SD}" ${st}/>
<path d="M100 92C146 92 168 118 168 148C168 180 138 192 100 192C62 192 32 180 32 148C32 118 54 92 100 92Z" fill="#c07a3c" ${st}/>
<path d="M36 156C44 178 70 186 100 186C130 186 156 178 164 156L168 150C166 180 138 192 100 192C62 192 34 180 32 150Z" fill="#8d5222"/>
<g fill="none" stroke="#8d5222" stroke-width="4" stroke-linejoin="round"><path d="M44 118l14 10l-4 18l-18 6M156 118l-14 10l4 18l18 6M54 146l10 18M146 146l-10 18"/></g>
<path d="M100 108C130 108 142 126 142 146C142 172 124 186 100 186C76 186 58 172 58 146C58 126 70 108 100 108Z" fill="#f7e6b4" ${st}/>
<path d="M62 140Q100 150 138 140M64 160Q100 170 136 160M100 112V184" fill="none" stroke="#d9bd78" stroke-width="3.6"/>
<g class="tarm" style="transform-origin:52px 130px"><path d="M58 124C40 120 24 106 16 88C12 78 24 72 30 80C38 96 52 104 66 110Z" fill="${SK}" ${st}/></g>
<path d="M142 124C160 128 174 142 176 156C174 166 162 164 158 156C152 146 142 142 134 140Z" fill="${SK}" ${st}/>
<path d="M82 110C70 116 64 112 62 106C82 116 118 116 138 106C136 114 128 118 118 112L122 132L110 128L100 134L96 112Z" fill="#ff5a4e" ${st} stroke-width="4"/>
<path d="M100 32C132 32 148 52 148 74C148 100 128 116 100 116C72 116 52 100 52 74C52 52 68 32 100 32Z" fill="${SK}" ${st}/>
<path d="M100 38C120 38 134 46 140 58C120 50 80 50 60 58C66 46 80 38 100 38Z" fill="#fff" opacity=".28"/>
${eyes}
<g fill="none" stroke="#5a3412" stroke-width="4.4"><circle cx="84" cy="76" r="16.5" fill="#fff" fill-opacity=".22"/><circle cx="118" cy="76" r="16.5" fill="#fff" fill-opacity=".22"/><path d="M100.5 75q.6 -3 1.6 0M67 74L54 70M135 74L147 70"/></g>
<path d="M66 54q12 -10 24 -2M110 52q12 -8 24 2" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M66 54q12 -10 24 -2M110 52q12 -8 24 2" fill="none" stroke="#c9d6b8" stroke-width="2.4" stroke-linecap="round" transform="translate(0 4)"/>
<ellipse cx="68" cy="94" rx="7" ry="5" fill="#ff6b6b" opacity=".35"/><ellipse cx="134" cy="94" rx="7" ry="5" fill="#ff6b6b" opacity=".35"/>
${mouth}
<path d="M94 116C92 126 97 132 101 136C105 132 110 126 108 116Z" fill="#fff" stroke="#c9d6b8" stroke-width="3"/>
<g><ellipse cx="100" cy="40" rx="56" ry="11" fill="#e2b06a" ${st}/><path d="M64 38C62 10 82 2 100 2C118 2 138 10 136 38C116 46 84 46 64 38Z" fill="#f0c986" ${st}/><path d="M64 31C84 40 116 40 136 31L136 39C116 47 84 47 64 39Z" fill="#2f8f6b"/><path d="M100 3V30" stroke="#d6a65f" stroke-width="4"/><circle cx="100" cy="37" r="6.5" fill="#ffd23f" stroke="${D}" stroke-width="3"/></g>
</g></svg>`;
  }

  /* ---------- نسّاي ----------
     look من ٠ إلى ١٧: لون وغطاء رأس لكل جزيرة   mood: '' ماكر، hurt، dizzy، sad، happy (بعد أن يصير صديقًا) */
  const NC = [['#a99ad6', '#5a4796', '#c9bdea'], ['#8fb3d9', '#34588a', '#bcd4ee'], ['#d09ac6', '#7c3a72', '#ebc4e4'], ['#9fc2a4', '#3f6b4a', '#c8e0cb'], ['#d9b48a', '#7d5426', '#f0d5b5'], ['#8f97b8', '#3a4270', '#bcc3de']];
  function nassay(o = {}) {
    const [C, D, L] = NC[(o.look || 0) % 6], m = o.mood || '', st = `stroke="${D}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`, hats = ['', 'leaf', 'helmet', 'flower', 'cap', 'chef', 'beanie', 'ranger', 'party'], hat = hats[(o.look || 0) % 9];
    const body = 'M58 168C30 170 14 150 20 128C2 116 6 88 30 84C28 56 56 40 80 52C92 26 134 22 150 48C176 38 204 58 200 86C224 92 228 122 206 132C210 156 186 172 162 164C146 182 108 184 94 170C82 176 68 176 58 168Z';
    let eyes;
    if (m === 'dizzy') eyes = [82, 146].map(x => `<circle cx="${x}" cy="100" r="19" fill="#fff" ${st} stroke-width="4.5"/><path d="M${x} 100m-10 0a10 10 0 1 1 10 10a7 7 0 1 1 -4 -12" fill="none" stroke="${D}" stroke-width="3.6" stroke-linecap="round"/>`).join('');
    else if (m === 'happy') eyes = `<path d="M64 104q18 -24 36 0M128 104q18 -24 36 0" fill="none" ${st}/>`;
    else {
      const px = m === 'hurt' ? 0 : 4, r = m === 'hurt' ? 5 : 8.5;
      eyes = `<g class="dne" style="transform-origin:114px 100px">${[82, 146].map(x => `<ellipse cx="${x}" cy="100" rx="19" ry="21" fill="#fff" ${st} stroke-width="4.5"/><circle cx="${x + px}" cy="${m === 'sad' ? 106 : 102}" r="${r}" fill="#241a3d"/><circle cx="${x + px + 3}" cy="${m === 'sad' ? 102 : 98}" r="2.8" fill="#fff"/>`).join('')}</g>`
        + (m === 'sad' ? `<path d="M58 78L98 70M170 78L130 70" ${st} fill="none" stroke-width="7"/><path d="M66 124c-5 8 -6 14 0 15s6 -7 0 -15z" fill="#6cc6f2"/>` : `<path d="M58 72L100 86M170 72L128 86" ${st} fill="none" stroke-width="8"/>`);
    }
    const mouth = m === 'hurt' || m === 'dizzy' ? `<path d="M92 140q8 -9 14 0t14 0t14 0" fill="none" ${st} stroke-width="5"/>` : m === 'sad' ? `<path d="M94 146q20 -16 40 0" fill="none" ${st} stroke-width="5"/>` : `<path d="M80 128Q114 140 152 126C150 150 132 160 114 160C96 160 84 150 80 128Z" fill="#53204f" ${st} stroke-width="5"/><path d="M88 131l10 3l-4 9zM138 131l-9 3l4 8z" fill="#fff"/><path d="M98 153Q114 142 132 152Q114 164 98 153Z" fill="#ff7f9e"/>`;
    const nums = o.bare ? '' : `<g class="nnum" font-family="Marhey,sans-serif" font-weight="700" font-size="30" fill="${D}" opacity=".75"><text x="4" y="58">${o.n1 || '٧'}</text><text x="204" y="44">${o.n2 || '٣'}</text><text x="176" y="204">${o.n3 || '٩'}</text><text x="34" y="204">؟</text></g>`;
    return `<svg class="nassay ${m}" viewBox="0 0 236 206" aria-hidden="true">${nums}<g class="nbody" style="transform-origin:114px 110px">
<g class="nhand" style="transform-origin:36px 140px"><circle cx="22" cy="150" r="13" fill="${C}" ${st}/></g><g class="nhand b" style="transform-origin:194px 140px"><circle cx="208" cy="152" r="13" fill="${C}" ${st}/></g>
<path d="${body}" fill="${C}"/><path d="M58 168C30 170 14 150 20 128C40 150 80 156 100 150C140 162 190 150 206 132C210 156 186 172 162 164C146 182 108 184 94 170C82 176 68 176 58 168Z" fill="${D}" opacity=".22"/><path d="M38 86C40 64 62 54 80 62M92 52C104 36 130 36 142 54" fill="none" stroke="${L}" stroke-width="11" stroke-linecap="round"/><path d="${body}" fill="none" ${st}/>
${eyes}${mouth}<ellipse cx="56" cy="128" rx="9" ry="6" fill="#ff7fa5" opacity=".4"/><ellipse cx="174" cy="128" rx="9" ry="6" fill="#ff7fa5" opacity=".4"/>
${hat ? `<g transform="translate(116 40) scale(1.35)">${DINO.HATS[hat]}</g>` : ''}</g></svg>`;
  }

  /* ---------- أشياء المناظر: كل واحد عند (٠،٠) وقاعدته على الأرض ---------- */
  const PR = {
    palm: c => `<path d="M-6 0C-4 -40 2 -70 14 -98L22 -94C12 -66 8 -36 9 0Z" fill="#a8713d"/><path d="M-3 -20l10 -2M0 -40l10 -3M5 -60l9 -4M11 -78l8 -4" stroke="#7e5027" stroke-width="3.4"/>${[[-160, .9], [-118, 1], [-72, 1], [-28, 1], [14, .9]].map(([a, s]) => `<path transform="translate(18 -96) rotate(${a}) scale(${s})" d="M0 0C20 -16 48 -14 66 6C46 4 26 8 0 0Z" fill="${c || '#3fa55a'}"/><path transform="translate(18 -96) rotate(${a}) scale(${s})" d="M4 -1C24 -8 44 -6 62 5" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2.4"/>`).join('')}<circle cx="14" cy="-90" r="6" fill="#8a4f22"/><circle cx="24" cy="-88" r="6" fill="#6f3d18"/>`,
    pine: c => `<rect x="-6" y="-22" width="12" height="24" rx="3" fill="#8a5a33"/><path d="M0 -124L30 -76H16L40 -44H22L48 -14H-48L-22 -44H-40L-16 -76H-30Z" fill="${c || '#2f8f5b'}" stroke="${c || '#2f8f5b'}" stroke-width="6" stroke-linejoin="round"/><path d="M0 -124L-30 -76H-16L-40 -44H-22L-48 -14H0Z" fill="#fff" opacity=".12"/>`,
    bamboo: c => [[-18, 104, -3], [0, 136, 1], [18, 112, 4]].map(([x, h, a]) => `<g transform="translate(${x} 0) rotate(${a})"><rect x="-5.5" y="${-h}" width="11" height="${h}" rx="5" fill="${c || '#7fbf4d'}"/>${[.2, .42, .64, .84].map(t => `<path d="M-6.5 ${-h * t}h13" stroke="#4d8a2c" stroke-width="3.6" stroke-linecap="round"/>`).join('')}<path d="M4 ${-h * .7}q22 -16 34 0q-20 6 -34 0zM-4 ${-h * .5}q-22 -16 -32 2q18 4 32 -2z" fill="#4f9e3d"/></g>`).join(''),
    cactus: c => `<path d="M-9 0V-72C-9 -86 9 -86 9 -72V0ZM-9 -26H-22C-32 -26 -34 -32 -34 -40V-52C-34 -62 -20 -62 -20 -52V-42H-9ZM9 -38H20C22 -38 22 -40 22 -42V-58C22 -68 36 -68 36 -58V-38C36 -28 30 -22 22 -22H9Z" fill="${c || '#4fae5c'}"/><path d="M-3 -4V-70M3 -4V-70" stroke="#fff" stroke-opacity=".25" stroke-width="2.6"/><circle cx="0" cy="-82" r="6" fill="#ff7fa5"/>`,
    crystal: c => `<path d="M-34 0L-40 -38L-28 -58L-12 -40L-10 0Z" fill="${c || '#8fa8ff'}"/><path d="M-14 0L-20 -76L0 -104L20 -74L14 0Z" fill="${DINO.mix(c || '#8fa8ff', '#ffffff', .25)}"/><path d="M10 0L16 -44L32 -60L44 -40L36 0Z" fill="${c || '#8fa8ff'}"/><path d="M0 -104L20 -74L14 0H0ZM32 -60L44 -40L36 0H26Z" fill="#1c1c60" opacity=".14"/><path d="M-12 -72L-2 -88M-34 -38L-28 -48" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>`,
    rock: c => `<path d="M-38 0C-44 -22 -30 -38 -14 -38C-8 -52 16 -52 22 -36C38 -34 44 -16 38 0Z" fill="${c || '#a7a79a'}"/><path d="M-14 -38C-8 -52 16 -52 22 -36C10 -30 -6 -28 -14 -38ZM-36 -12C-32 -24 -24 -30 -16 -30" fill="#fff" opacity=".25"/>`,
    pillar: c => `<path d="M-22 0L-17 -118C-14 -132 14 -134 18 -118L24 0Z" fill="${c || '#c99463'}"/><path d="M-20 -30C-6 -24 10 -26 22 -32L23 -20C10 -14 -8 -12 -21 -18ZM-18 -76C-6 -70 8 -72 20 -78L21 -66C8 -60 -8 -58 -19 -64Z" fill="#7a4a22" opacity=".28"/><path d="M-26 -116C-14 -138 18 -138 26 -116C18 -108 -16 -108 -26 -116Z" fill="#6cb55a"/>`,
    hexa: c => [[-34, 52], [-10, 88], [14, 70], [38, 40]].map(([x, h], i) => `<path d="M${x - 13} 0V${-h}L${x - 6} ${-h - 8}H${x + 7}L${x + 13} ${-h}V0Z" fill="${DINO.mix(c || '#e8a53a', '#5a3208', i * .1)}"/><path d="M${x - 13} ${-h}L${x - 6} ${-h - 8}H${x + 7}L${x + 13} ${-h}L${x + 6} ${-h + 7}H${x - 7}Z" fill="#ffe08a"/>`).join(''),
    volcano: () => `<path d="M-150 0C-110 -30 -70 -130 -42 -176C-24 -166 22 -166 42 -176C70 -130 112 -30 152 0Z" fill="#7c4a4e"/><path d="M-42 -176C-24 -166 22 -166 42 -176C46 -168 50 -160 54 -152C40 -120 30 -146 18 -128C8 -100 -6 -148 -18 -126C-30 -96 -40 -140 -56 -150Z" fill="#ff7a2f"/><path d="M-42 -176C-24 -166 22 -166 42 -176C30 -184 -30 -184 -42 -176Z" fill="#ffd23f"/><path d="M42 -176C70 -130 112 -30 152 0H60C70 -60 60 -130 42 -176Z" fill="#2a1030" opacity=".18"/><g class="smoke" fill="#e9dfe8" opacity=".85"><circle cx="-6" cy="-204" r="18"/><circle cx="16" cy="-222" r="24"/><circle cx="-12" cy="-240" r="20"/></g>`,
    mush: c => `<path d="M-9 0C-12 -20 -8 -30 -8 -34H10C10 -28 14 -18 11 0Z" fill="#fff1d9"/><path d="M-36 -32C-34 -62 -14 -70 2 -70C20 -70 38 -58 38 -32C20 -26 -18 -26 -36 -32Z" fill="${c || '#ff6f61'}"/><circle cx="-14" cy="-48" r="6" fill="#fff"/><circle cx="10" cy="-56" r="7" fill="#fff"/><circle cx="24" cy="-40" r="4.6" fill="#fff"/>`,
    fern: c => [-62, -34, -6, 22, 50].map(a => `<path transform="rotate(${a})" d="M0 0C-9 -22 -7 -44 0 -62C7 -44 9 -22 0 0Z" fill="${c || '#46a35e'}"/>`).join('') + [-62, -34, -6, 22, 50].map(a => `<path transform="rotate(${a})" d="M0 -4V-52" stroke="#fff" stroke-opacity=".28" stroke-width="2.4"/>`).join(''),
    bush: c => `<path d="M-46 0C-58 -20 -42 -36 -28 -32C-24 -52 10 -56 18 -38C36 -44 56 -24 46 0Z" fill="${c || '#5db466'}"/><path d="M-34 -20C-30 -28 -22 -30 -16 -26M0 -36C6 -40 12 -38 16 -32" stroke="#fff" stroke-opacity=".35" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    flower: c => `<path d="M0 0C-2 -14 2 -22 0 -34" stroke="#3d8f4c" stroke-width="5" fill="none" stroke-linecap="round"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="${f1(Math.cos(a / 57.3) * 9)}" cy="${f1(-40 + Math.sin(a / 57.3) * 9)}" r="7.4" fill="${c || '#ff8fc0'}"/>`).join('')}<circle cy="-40" r="6" fill="#ffd23f"/>`,
    star5: c => `<path d="M0 -34L9 -12L32 -14L14 2L22 24L0 12L-22 24L-14 2L-32 -14L-9 -12Z" transform="translate(0 -8) scale(.8 .55)" fill="${c || '#ff8a4c'}" stroke="${c || '#ff8a4c'}" stroke-width="9" stroke-linejoin="round"/><circle cx="-3" cy="-10" r="2.2" fill="#fff" opacity=".7"/><circle cx="8" cy="-7" r="2" fill="#fff" opacity=".7"/>`,
    shell: c => `<path d="M0 0C-26 -4 -30 -28 -16 -36C-6 -44 6 -44 16 -36C30 -28 26 -4 0 0Z" fill="${c || '#ffd0c2'}"/><path d="M0 -3V-38M-4 -3L-16 -32M4 -3L16 -32" stroke="#e59a88" stroke-width="3" stroke-linecap="round"/>`,
    coral: c => `<path d="M0 0V-30M0 -18C-14 -20 -20 -32 -20 -48M0 -26C14 -28 20 -40 18 -58M-20 -36C-30 -38 -34 -46 -34 -54M0 -30C-2 -44 2 -56 0 -68" stroke="${c || '#ff7fa5'}" stroke-width="11" fill="none" stroke-linecap="round"/>`,
    ice: c => `<path d="M-40 0L-28 -46L-16 -20L0 -92L16 -26L30 -56L42 0Z" fill="${c || '#c8f0ff'}"/><path d="M0 -92L16 -26L30 -56L42 0H4Z" fill="#5fb4e0" opacity=".3"/><path d="M-5 -58L-9 -34M-28 -32L-31 -18" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
    bones: () => `<path d="M-60 0C-58 -40 -40 -56 -30 -60M-34 0C-34 -48 -18 -66 -6 -70M-6 0C-8 -52 8 -72 20 -74M22 0C20 -46 34 -62 46 -62" stroke="#f6efdc" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M-66 -58C-20 -84 30 -84 66 -54" stroke="#e5dbc1" stroke-width="8" fill="none" stroke-linecap="round"/>`,
    reed: c => [-14, 0, 13].map((x, i) => `<path d="M${x} 0Q${x + 4} -40 ${x + (i - 1) * 8} -${70 + i * 9}" stroke="${c || '#5fa24a'}" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="${x + (i - 1) * 8}" cy="-${76 + i * 9}" rx="5" ry="13" fill="#9a6232"/>`).join(''),
    tuft: c => `<path d="M-14 0Q-14 -14 -20 -22Q-8 -16 -6 -2Q-4 -20 2 -28Q4 -14 6 -2Q10 -14 20 -18Q14 -8 14 0Z" fill="${c || '#4f9e4f'}"/>`,
    honey: () => `<path d="M0 -112C30 -112 36 -92 40 -70C44 -44 28 -26 0 -26C-28 -26 -44 -44 -40 -70C-36 -92 -30 -112 0 -112Z" fill="#f4b13d"/><path d="M-33 -92C-10 -84 12 -84 33 -92M-41 -68C-14 -58 16 -58 41 -68M-36 -44C-12 -34 14 -34 36 -44" stroke="#c97f15" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cy="-54" rx="11" ry="13" fill="#5a3208"/><path d="M-4 -26V0H6V-26" fill="#8a5a33"/>`,
    box: c => `<path d="M-30 0V-46H30V0Z" fill="${c || '#d79a55'}"/><path d="M-30 -46L-20 -60H40L30 -46Z" fill="#efc07e"/><path d="M30 0V-46L40 -60V-12Z" fill="#b1742f"/><path d="M-6 -46V-26H6V-46" fill="#fff2d2"/>`,
    gem: c => `<path d="M0 0L-30 -34L-16 -54H16L30 -34Z" fill="${c || '#5fd6a8'}"/><path d="M-30 -34H30M-16 -54L-8 -34L0 0L8 -34L16 -54" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linejoin="round"/>`,
  };
  const prop = (n, x, y, s = 1, c, flip) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(s * (flip ? -1 : 1) * 100) / 100} ${f1(s * 100) / 100})">${PR[n](c)}</g>`;
  const cloud = (x, y, s, o = .9) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-46 10C-60 8 -62 -12 -46 -14C-44 -32 -20 -36 -10 -24C0 -40 30 -36 32 -16C50 -18 58 6 42 10Z" fill="#fff" opacity="${o}"/>`;

  /* ---------- الجزر: الألوان وما ينبت فيها ---------- */
  const L = {
    2: { sky: ['#6cc9f4', '#d9f4ff'], far: '#8fd0c0', mid: '#63bb8d', g: ['#7fd06b', '#55ab4f'], sun: '#fff1a8', p: [['palm', '#3fa55a'], ['bush'], ['fern'], ['flower', '#ff8fc0']] },
    10: { sky: ['#ffc37a', '#fff0cf'], far: '#f0b27c', mid: '#d9a254', g: ['#f3d27a', '#d9ab4c'], sun: '#ffffff', p: [['bush', '#b9b04a'], ['tuft', '#c0a63f'], ['palm', '#7fae45'], ['rock', '#cfa77b']] },
    5: { sky: ['#5fcff0', '#e4fbff'], far: '#8fdbe8', mid: '#3fb7d8', g: ['#ffe6ad', '#edc77d'], sun: '#fff1a8', p: [['star5', '#ff8a4c'], ['shell'], ['coral', '#ff7fa5'], ['palm', '#3fa55a']], sea: true },
    1: { sky: ['#a9d8ff', '#eef8ff'], far: '#b9cfe6', mid: '#8fb0d2', g: ['#8fd3a4', '#5fae7e'], sun: '#ffffff', p: [['reed'], ['rock', '#b7c0c9'], ['bush', '#6fbf85'], ['tuft', '#5aa873']], lake: true },
    3: { sky: ['#8fdcc0', '#ecfbef'], far: '#6fb99a', mid: '#3f9670', g: ['#6dbb67', '#3f8f52'], sun: '#fff1a8', p: [['pine', '#2f8f5b'], ['pine', '#3fa56a'], ['mush', '#ff6f61'], ['fern']] },
    4: { sky: ['#ffd39a', '#fff3dc'], far: '#e3a673', mid: '#cf8a55', g: ['#e9b773', '#c98d4c'], sun: '#fff7d6', p: [['pillar', '#c99463'], ['cactus'], ['rock', '#d3a071'], ['pillar', '#b97f50']] },
    9: { sky: ['#ff9d6b', '#ffe2a8'], far: '#e27a5b', mid: '#c95f50', g: ['#f2b268', '#d98a45'], sun: '#fff0b8', p: [['cactus', '#6aa84f'], ['bones'], ['rock', '#d08a5a'], ['cactus', '#5b9b52']] },
    6: { sky: ['#ffe08a', '#fffbe0'], far: '#f0c15a', mid: '#dd9f36', g: ['#9ccb52', '#6fa336'], sun: '#ffffff', p: [['hexa'], ['honey'], ['flower', '#ff8f5c'], ['flower', '#b98cff']] },
    11: { sky: ['#a8e6c9', '#f4ffe9'], far: '#8fcf8f', mid: '#6bb864', g: ['#8ccf62', '#5fa544'], sun: '#fff1a8', p: [['bamboo'], ['bamboo', '#93cc57'], ['fern'], ['rock', '#a9b59a']] },
    8: { sky: ['#4a4690', '#a49be6'], far: '#5d57a8', mid: '#453f86', g: ['#7c77c4', '#575199'], sun: '#ffe9ff', p: [['crystal', '#8fd0ff'], ['crystal', '#c59bff'], ['mush', '#7fe0d0'], ['rock', '#6f69ae']], night: true },
    7: { sky: ['#7db8ff', '#ffeaf6'], far: '#c4c6ee', mid: '#a3a7de', g: ['#a5d98b', '#74b368'], sun: '#ffffff', p: [['pine', '#5a9f8c'], ['rock', '#b7b9d8'], ['flower', '#ff8fc0'], ['bush', '#84c57c']], bow: true, peaks: true },
    12: { sky: ['#5b2b57', '#ff8f5c'], far: '#7b3b56', mid: '#5f2c48', g: ['#8a5348', '#5d3338'], sun: '#ffd23f', p: [['rock', '#7a4a4a'], ['bones'], ['fern', '#7a9b4a'], ['rock', '#6a3d42']], volcano: true },
    a: { sky: ['#8fd8ff', '#ffffff'], far: '#c3e6f7', mid: '#9fd1ee', g: ['#eefaff', '#bfe2f2'], sun: '#ffffff', p: [['ice'], ['ice', '#b5e4fa'], ['pine', '#6fb8b0'], ['rock', '#b8d4e2']] },
    b: { sky: ['#3d1626', '#ff6b2f'], far: '#5a2030', mid: '#7a2c2c', g: ['#6b3a35', '#42201f'], sun: '#ffd23f', p: [['rock', '#5b3434'], ['box', '#c98142'], ['bones'], ['box', '#b06b35']], volcano: true },
    c: { sky: ['#ffb3d6', '#fff4d9'], far: '#f3b7e0', mid: '#c9a0ea', g: ['#a8e0b8', '#74c096'], sun: '#ffffff', p: [['flower', '#ff8fc0'], ['mush', '#a98bff'], ['bush', '#8fd0b0'], ['flower', '#6cc6f2']], bow: true },
    d: { sky: ['#0f5a4a', '#8fe8bd'], far: '#1e7a5e', mid: '#14634c', g: ['#4cb27f', '#2a8059'], sun: '#eafff4', p: [['gem', '#5fd6a8'], ['fern', '#3a9a68'], ['gem', '#8af2c0'], ['bamboo', '#5fb878']] },
    e: { sky: ['#1a1245', '#6a4fc0'], far: '#2d2168', mid: '#3d2d84', g: ['#5b48a8', '#3a2c78'], sun: '#ffe9a3', p: [['crystal', '#a98bff'], ['star5', '#ffd23f'], ['crystal', '#ff8fd0'], ['rock', '#4c3c94']], night: true },
    f: { sky: ['#ffcf5c', '#fff6cf'], far: '#eeb544', mid: '#d99a2b', g: ['#f7dc86', '#dcb04b'], sun: '#ffffff', p: [['gem', '#ffd23f'], ['pillar', '#e0b050'], ['palm', '#6fae45'], ['gem', '#ff8f6b']] },
  };
  const hill = (r, y, amp, n, w = 1200, bottom = 900) => { let d = `M-20 ${y}`; const st = (w + 40) / n; for (let i = 0; i < n; i++) { const x = -20 + i * st, h = amp * (.45 + r() * .75); d += `C${f1(x + st * .3)} ${f1(y - h)} ${f1(x + st * .7)} ${f1(y - h)} ${f1(x + st)} ${f1(y - (i === n - 1 ? 0 : r() * amp * .25))}`; } return d + `V${bottom}H-20Z`; };
  const peak = (r, y, amp, n) => { let d = `M-20 ${y}`; const st = 1240 / n; for (let i = 0; i < n; i++) d += `L${f1(-20 + (i + .5) * st)} ${f1(y - amp * (.6 + r() * .6))}L${f1(-20 + (i + 1) * st)} ${f1(y - r() * amp * .2)}`; return d + 'V900H-20Z'; };
  const stars = (r, n, h) => { let o = ''; for (let i = 0; i < n; i++) o += `<circle cx="${f1(r() * 1200)}" cy="${f1(r() * h)}" r="${f1(1 + r() * 2.2)}" fill="#fff" opacity="${f1(.4 + r() * .6)}"/>`; return o; };
  function bow(cx, cy, R, w, o = .55) { return ['#ff6b6b', '#ff9f43', '#ffe45e', '#6bdc8b', '#4dc3f0', '#5f7df0', '#b07df0'].map((c, i) => `<path d="M${cx - R + i * w} ${cy}A${R - i * w} ${R - i * w} 0 0 1 ${cx + R - i * w} ${cy}" fill="none" stroke="${c}" stroke-width="${w + .6}" opacity="${o}"/>`).join(''); }

  /* منظر كامل: صندوق ١٢٠٠ × ٩٠٠، والأرض من ٦٤٠ إلى تحت. low: ارتفاع الأرض كما تريد الشاشة */
  function scene(id, o = {}) {
    const s = L[id] || L[2], r = rnd((typeof id === 'number' ? id : id.charCodeAt(0)) * 37 + 5), k = 'sc' + (++uid), G = o.ground || 640; let h = '';
    h += `<rect width="1200" height="900" fill="url(#${k}s)"/>`;
    if (s.night) h += stars(r, 70, 480);
    const Y = v => Math.max(70 + (v - G + 520) * .25, v), sy = Math.max(150, G - 440); h += `<circle cx="${o.sunx || 910}" cy="${sy}" r="66" fill="${s.sun}" opacity=".95"/><circle cx="${o.sunx || 910}" cy="${sy}" r="104" fill="${s.sun}" opacity=".25"/>`;
    if (s.bow) h += bow(420, G + 40, 470, 18);
    if (!s.night && !s.volcano) h += `<g class="drift">${cloud(210, Y(G - 470), 1.5)}${cloud(640, Y(G - 520), 1.1, .75)}${cloud(1050, Y(G - 340), 1.2, .8)}</g>`;
    h += `<path d="${s.peaks ? peak(r, G - 60, 260, 6) : hill(r, G - 60, 190, 5)}" fill="${s.far}"/>`;
    if (s.volcano) h += prop('volcano', 330, G + 10, 1.75);
    h += `<path d="${hill(r, G - 10, 120, 4)}" fill="${s.mid}"/>`;
    if (s.sea || s.lake) h += `<rect x="-20" y="${G - 60}" width="1240" height="90" fill="${s.lake ? '#7cc4ee' : '#2fa9d6'}"/><path d="M80 ${G - 34}h90M330 ${G - 16}h120M620 ${G - 40}h80M860 ${G - 18}h130" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".55"/>`;
    // أشياء بعيدة ثم الأرض ثم أشياء قريبة على الجانبين، والوسط خالٍ
    for (let i = 0; i < 7; i++) { const [n, c] = s.p[i % s.p.length]; if (n === 'star5' || n === 'shell') continue; h += prop(n, 60 + i * 180 + r() * 60, G + 4 + r() * 8, .9 + r() * .4, c && DINO.mix(c, s.mid, .3), r() > .5); }
    h += `<path d="M-20 ${G + 6}C260 ${G - 26} 520 ${G + 20} 760 ${G - 2}C960 ${G - 18} 1100 ${G + 10} 1220 ${G - 6}V900H-20Z" fill="${s.g[0]}"/><path d="M-20 ${G + 96}C300 ${G + 60} 620 ${G + 128} 900 ${G + 86}C1040 ${G + 66} 1140 ${G + 90} 1220 ${G + 74}V900H-20Z" fill="${s.g[1]}" opacity=".55"/>`;
    for (let i = 0; i < 9; i++) h += prop('tuft', r() * 1200, G + 34 + r() * 200, .6 + r() * .5, DINO.mix(s.g[1], '#1d3a20', .12));
    if (!o.bare) [[70, 60, 1.7], [215, 34, 1.15], [1130, 60, 1.75], [985, 34, 1.2]].forEach(([x, y, z], i) => { const [n, c] = s.p[i % s.p.length]; h += prop(n, x, G + y, z, c, i > 1); });
    return `<svg class="scene" viewBox="0 0 1200 900" preserveAspectRatio="${o.fit || 'xMidYMax slice'}" aria-hidden="true"><defs><linearGradient id="${k}s" x2="0" y2="1"><stop stop-color="${s.sky[0]}"/><stop offset=".72" stop-color="${s.sky[1]}"/></linearGradient></defs>${h}</svg>`;
  }

  /* الجزيرة في الخريطة: صندوق ٢٤٠ × ١٩٠ */
  function isle(id, o = {}) {
    const s = L[id] || L[2], seed = (typeof id === 'number' ? id : id.charCodeAt(0)); let h = '';
    h += `<ellipse class="wave" cx="120" cy="142" rx="112" ry="40" fill="#fff" opacity=".35"/>`;
    h += `<path d="M16 132C18 108 52 98 84 96C116 88 158 90 186 100C214 106 228 120 224 138C218 164 166 176 120 176C70 176 18 162 16 132Z" fill="#c99b5b"/><path d="M16 128C18 104 52 94 84 92C116 84 158 86 186 96C214 102 228 116 224 132C218 156 166 166 120 166C70 166 18 154 16 128Z" fill="#ffe3a6"/>`;
    h += `<path d="M34 124C38 106 62 100 88 98C118 90 154 92 178 101C200 106 212 116 208 127C202 146 160 154 120 154C76 154 34 146 34 124Z" fill="${s.g[1]}"/><path d="M34 120C38 102 62 96 88 94C118 86 154 88 178 97C200 102 212 112 208 122C202 140 160 147 120 147C76 147 34 140 34 120Z" fill="${s.g[0]}"/>`;
    if (s.bow) h += `<g>${bow(118, 118, 66, 5, .8)}</g><path d="M46 116H194V150H46Z" fill="none"/>`;
    if (s.volcano) h += prop('volcano', 104, 116, .5); else if (s.peaks) h += `<path d="M62 116L96 44L116 78L134 52L172 116Z" fill="#a3a7de"/><path d="M96 44L84 70L95 66L104 72L107 62ZM134 52L125 66L134 64L142 70L145 70Z" fill="#fff"/>`;
    if (s.lake) h += `<ellipse cx="116" cy="124" rx="44" ry="12" fill="#7cc4ee"/><path d="M92 122h20M122 128h24" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`;
    if (s.bow) h += `<path d="M50 118C80 104 160 104 190 118V130H50Z" fill="${s.g[0]}"/>`;
    const spots = s.volcano || s.peaks ? [[52, 124, .42], [182, 126, .42], [160, 138, .36]] : [[58, 118, .56], [96, 106, .5], [176, 118, .56], [146, 106, .46]];
    spots.forEach(([x, y, z], i) => { const [n, c] = s.p[(i + (s.volcano ? 1 : 0)) % s.p.length]; h += prop(n, x, y, z, c, i % 2); });
    return `<svg class="isle" viewBox="0 0 240 190" aria-hidden="true">${h}</svg>`;
  }

  /* ---------- الثمار ---------- */
  const FR = [
    `<path d="M20 12C28 6 37 12 36 22C35 32 27 38 20 35C13 38 5 32 4 22C3 12 12 6 20 12Z" fill="#ff5a5a" stroke="#8e1f2c" stroke-width="2.6"/><path d="M20 12C20 7 22 4 25 2" stroke="#6b3a14" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M22 8C26 2 33 3 35 5C32 10 27 11 22 8Z" fill="#5fc25a" stroke="#1d5c25" stroke-width="1.6"/><path d="M9 19C9 15 11 13 14 12" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7"/>`,
    `<path d="M5 14C10 30 24 36 37 28C39 26 38 23 35 23C26 25 16 20 12 9C10 6 4 9 5 14Z" fill="#ffd84d" stroke="#8a6100" stroke-width="2.6" stroke-linejoin="round"/><path d="M11 18C16 26 24 29 31 28" stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".7"/>`,
    `<g stroke="#4a2486" stroke-width="2.2" fill="#a472e3"><circle cx="13" cy="17" r="6.4"/><circle cx="25" cy="16" r="6.4"/><circle cx="19" cy="25" r="6.4"/><circle cx="30" cy="24" r="5.6"/><circle cx="24" cy="32" r="5.6"/></g><path d="M20 10C20 6 22 4 24 3" stroke="#4d7a2a" stroke-width="3" stroke-linecap="round"/>`,
    `<path d="M4 14H36C36 27 29 35 20 35C11 35 4 27 4 14Z" fill="#ff5f6d" stroke="#1d5c25" stroke-width="3.4" stroke-linejoin="round"/><path d="M4 14H36" stroke="#8fe08a" stroke-width="3.6"/><g fill="#3a1220"><circle cx="13" cy="21" r="1.7"/><circle cx="20" cy="26" r="1.7"/><circle cx="27" cy="21" r="1.7"/></g>`,
    `<circle cx="20" cy="23" r="13" fill="#ff9f36" stroke="#8a4305" stroke-width="2.6"/><path d="M20 10C24 3 31 4 33 6C30 11 25 13 20 10Z" fill="#5fc25a" stroke="#1d5c25" stroke-width="1.6"/><path d="M12 20C13 16 15 15 18 14" stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".75"/>`,
  ];
  const fruit = (i = 0) => `<svg class="fr" viewBox="0 0 40 40" aria-hidden="true">${FR[((i % 5) + 5) % 5]}</svg>`;

  /* ---------- الأيقونات ---------- */
  const IC = {
    back: '<path d="M9 5l7 7l-7 7" fill="none"/>', close: '<path d="M6 6l12 12M18 6L6 18" fill="none"/>', check: '<path d="M5 13l5 5L19.5 7" fill="none"/>',
    play: '<path d="M17 4.5L6 12L17 19.5Z" fill="currentColor"/>', gear: '<circle cx="12" cy="12" r="3.4" fill="none"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1" fill="none"/>',
    sound: '<path d="M4 9.5v5h3.6L13 19V5L7.6 9.5Z" fill="currentColor"/><path d="M16.4 9q2.4 3 0 6M19 6.5q4.4 5.5 0 11" fill="none"/>', mute: '<path d="M4 9.5v5h3.6L13 19V5L7.6 9.5Z" fill="currentColor"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5" fill="none"/>',
    star: '<path d="M12 2.6l2.9 6.1l6.7 .8l-4.9 4.6l1.3 6.6L12 17.4l-6 3.3l1.3 -6.6L2.4 9.5l6.7 -.8Z" fill="currentColor"/>', lock: '<rect x="5" y="11" width="14" height="9.5" rx="2.4" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none"/>',
    bulb: '<path d="M12 3a6.4 6.4 0 0 0 -3.6 11.7c.7 .6 1 1.3 1 2.3h5.2c0 -1 .3 -1.7 1 -2.3A6.4 6.4 0 0 0 12 3ZM9.8 20.4h4.4" fill="none"/>', turn: '<path d="M19 8.5A7.8 7.8 0 1 0 20 13M19.6 3.6v5.2h-5.2" fill="none"/>', heart: '<path d="M12 20.4C4.5 15 2.8 11 3.6 7.8C4.8 3.8 9.8 3.4 12 7.2C14.2 3.4 19.2 3.8 20.4 7.8C21.2 11 19.5 15 12 20.4Z" fill="currentColor"/>',
    pen: '<path d="M4.5 19.5l1-4.2L16.6 4.2a1.9 1.9 0 0 1 2.7 0l.5.5a1.9 1.9 0 0 1 0 2.7L8.7 18.5Z" fill="none"/><path d="M14.4 6.4l3.2 3.2" fill="none"/>',
    mic: '<rect x="9" y="2.8" width="6" height="11.4" rx="3" fill="currentColor"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.2" fill="none"/>', clock: '<circle cx="12" cy="12.4" r="8.6" fill="none"/><path d="M12 7.4v5.2l3.4 2" fill="none"/>', del: '<path d="M4 6h10.5L21 12l-6.5 6H4ZM7.4 9.4l5 5.2M12.4 9.4l-5 5.2" fill="none"/>',
    flame: '<path d="M12.6 2.4C13.4 6.4 18.8 8.6 18.8 14.2C18.8 18.4 15.8 21.4 12 21.4C8.2 21.4 5.2 18.6 5.2 14.6C5.2 11.6 7 9.8 8 7.6C9 9 9.4 9.8 9.8 10.8C11.4 8.6 12.8 5.6 12.6 2.4Z" fill="currentColor"/>', family: '<circle cx="8" cy="7" r="3.2" fill="currentColor"/><circle cx="16.6" cy="8" r="2.6" fill="currentColor"/><path d="M2.6 20c0 -5 2 -8 5.4 -8s5.4 3 5.4 8ZM14.6 20h6.6c0 -4 -1.4 -7 -4.6 -7c-1 0 -1.8 .3 -2.5 .9" fill="currentColor"/>',
    copy: '<rect x="8" y="8" width="12" height="12.6" rx="2.4" fill="none"/><path d="M5 15.4V5.6C5 4.4 5.8 3.6 7 3.6h8.4" fill="none"/>', plus: '<path d="M12 5v14M5 12h14" fill="none"/>', minus: '<path d="M5 12h14" fill="none"/>', info: '<circle cx="12" cy="12" r="9" fill="none"/><path d="M12 11v5.4M12 7.4v.2" fill="none"/>',
    left: '<path d="M15 5l-7 7l7 7" fill="none"/>', right: '<path d="M9 5l7 7l-7 7" fill="none"/>', up: '<path d="M5 15l7 -7l7 7" fill="none"/>', down: '<path d="M5 9l7 7l7 -7" fill="none"/>', home: '<path d="M3.6 11.4L12 4l8.4 7.4M6 10v10h12V10" fill="none"/>',
  };
  const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ''}</svg>`;

  /* ---------- صور أزرار الصفحة الرئيسية: صندوق ١٠٠ × ٨٠ ---------- */
  const TILE = {
    map: `<path d="M10 20L36 10L64 20L90 10V60L64 70L36 60L10 70Z" fill="#ffe3a6" stroke="#5a3410" stroke-width="4" stroke-linejoin="round"/><path d="M36 10V60M64 20V70" stroke="#d9a95c" stroke-width="3"/><path d="M20 54Q30 38 44 44T62 34T82 26" fill="none" stroke="#ff6b3d" stroke-width="4" stroke-dasharray="1 8" stroke-linecap="round"/><path d="M76 16l12 12M88 16l-12 12" stroke="#e23c55" stroke-width="5" stroke-linecap="round"/>`,
    games: `<path d="M26 22H74C92 22 98 44 94 60C91 70 80 70 74 60L68 54H32L26 60C20 70 9 70 6 60C2 44 8 22 26 22Z" fill="#ff8a4c" stroke="#7a2c0c" stroke-width="4" stroke-linejoin="round"/><path d="M28 32V48M20 40H36" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="68" cy="34" r="4.6" fill="#ffe45e"/><circle cx="78" cy="42" r="4.6" fill="#6be0b0"/><circle cx="66" cy="46" r="4.6" fill="#7cc8ff"/>`,
    lab: `<path d="M40 8H60M44 8V32L22 64C18 72 22 76 30 76H70C78 76 82 72 78 64L56 32V8" fill="#e8fbff" stroke="#1d4f6b" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M34 50H66L76 66C78 71 75 73 70 73H30C25 73 22 71 24 66Z" fill="#4fd1a5"/><circle cx="42" cy="60" r="4" fill="#fff" opacity=".8"/><circle cx="56" cy="66" r="3" fill="#fff" opacity=".8"/><circle cx="50" cy="42" r="3" fill="#4fd1a5"/>`,
    album: `<rect x="18" y="8" width="60" height="66" rx="6" fill="#4d8ff0" stroke="#16336b" stroke-width="4"/><rect x="28" y="8" width="50" height="66" rx="4" fill="#fff6df" stroke="#16336b" stroke-width="4"/><path d="M53 22C62 22 68 36 68 46C68 56 62 62 53 62C44 62 38 56 38 46C38 36 44 22 53 22Z" fill="#8fe08a" stroke="#1d5c25" stroke-width="3.4"/><circle cx="48" cy="40" r="3.4" fill="#3d9a4a"/><circle cx="58" cy="48" r="4" fill="#3d9a4a"/>`,
    shop: `<path d="M16 34H84V72H16Z" fill="#fff6df" stroke="#5a3410" stroke-width="4" stroke-linejoin="round"/><path d="M10 34L18 12H82L90 34C90 42 77 42 77 34C77 42 63.5 42 63.5 34C63.5 42 50 42 50 34C50 42 36.500 42 36.500 34C36.500 42 23 42 23 34C23 42 10 42 10 34Z" fill="#ff5f6d" stroke="#7a1026" stroke-width="4" stroke-linejoin="round"/><path d="M36 13L34 36M64 13L66 36" stroke="#fff" stroke-width="7"/><rect x="54" y="48" width="18" height="24" fill="#c98142" stroke="#5a3410" stroke-width="3.4"/><rect x="26" y="48" width="20" height="14" fill="#9fdcff" stroke="#5a3410" stroke-width="3.4"/>`,
    park: `<path d="M6 70C10 48 30 44 50 46C74 44 92 50 94 70Z" fill="#7fd06b" stroke="#1d5c25" stroke-width="4"/><path d="M14 70V40M30 70V40M8 48H36M8 60H36" stroke="#a8713d" stroke-width="6" stroke-linecap="round"/><g transform="translate(36 2) scale(.32)">@D</g>`,
    table: `<rect x="14" y="8" width="72" height="66" rx="8" fill="#fff" stroke="#123f3a" stroke-width="4"/>${[0, 1, 2, 3].map(y => [0, 1, 2, 3].map(x => `<rect x="${20 + x * 16}" y="${13 + y * 14.6}" width="13" height="12" rx="3" fill="${['#ffd23f', '#5fc98a', '#5fc98a', '#ff9f5e', '#5fc98a', '#ffd23f', '#dfe9e4', '#5fc98a', '#dfe9e4', '#ff9f5e', '#5fc98a', '#ffd23f', '#5fc98a', '#dfe9e4', '#dfe9e4', '#5fc98a'][y * 4 + x]}"/>`).join('')).join('')}`,
    medal: `<path d="M34 6L50 34L66 6" fill="none" stroke="#4d8ff0" stroke-width="12"/><circle cx="50" cy="50" r="24" fill="#ffd23f" stroke="#8a5300" stroke-width="4"/><path d="M50 36l4.4 9l9.800 1.200l-7.200 6.700l1.900 9.700l-8.900 -4.900l-8.900 4.900l1.900 -9.700l-7.200 -6.700l9.800 -1.200z" fill="#fff"/>`,
  };
  const tile = n => `<svg class="tileic" viewBox="0 0 100 80" aria-hidden="true">${TILE[n].replace('@D', () => DINO.svg({ sp: 4, pal: 4, stage: 3, flat: true }).replace(/^<svg[^>]*>|<\/svg>$/g, ''))}</svg>`;

  /* ---------- زينة المحمية ---------- */
  const DECO = {
    palm: ['نخلة', 40, () => PR.palm()], pine: ['شجرة صنوبر', 40, () => PR.pine()], flowers: ['حوض زهور', 30, () => `<path d="M-52 0C-52 -14 52 -14 52 0Z" fill="#9b6a3a"/>` + [-36, -12, 12, 36].map((x, i) => `<g transform="translate(${x} -6)">${PR.flower(['#ff8fc0', '#6cc6f2', '#ffb84d', '#b98cff'][i])}</g>`).join('')],
    pond: ['بركة ماء', 60, () => `<ellipse rx="78" ry="22" cy="-8" fill="#c9a86a"/><ellipse rx="70" ry="18" cy="-9" fill="#5fc4ec"/><path d="M-36 -12h26M8 -4h34M-10 -18h24" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/><g transform="translate(52 -8) scale(.6)">${PR.reed()}</g>`],
    rockarch: ['قوس صخري', 70, () => `<path d="M-66 0C-70 -60 -40 -92 0 -92C42 -92 70 -58 66 0H36C38 -34 24 -54 0 -54C-24 -54 -38 -34 -36 0Z" fill="#b59a86"/><path d="M-52 -40C-44 -66 -24 -80 0 -80" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".35"/>`],
    slide: ['زحليقة', 90, () => `<path d="M-50 0V-84M-30 0V-84M-50 -20H-30M-50 -42H-30M-50 -64H-30" stroke="#4d8ff0" stroke-width="7" stroke-linecap="round"/><path d="M-34 -88H-10C6 -60 20 -18 66 -10V4H40C6 -2 -10 -40 -22 -72H-34Z" fill="#ff8a4c" stroke="#b34e17" stroke-width="4" stroke-linejoin="round"/>`],
    fountain: ['نافورة', 120, () => `<path d="M0 -62C-6 -90 -34 -92 -40 -66M0 -62C6 -90 34 -92 40 -66M0 -60V-96" stroke="#8fdcff" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-10 -20L-6 -62H6L10 -20Z" fill="#d8d2c4"/><ellipse rx="62" ry="17" cy="-12" fill="#bfb7a5"/><ellipse rx="52" ry="12" cy="-16" fill="#5fc4ec"/>`],
    volcano: ['بركان صغير', 150, () => `<g transform="scale(.56)">${PR.volcano()}</g>`], crystal: ['بلّورات', 80, () => PR.crystal('#8fd0ff')], bones: ['هيكل قديم', 80, () => PR.bones()],
    honey: ['خلية نحل', 60, () => PR.honey()], mush: ['فطر عملاق', 50, () => `<g transform="scale(1.3)">${PR.mush()}</g>`], bamboo: ['خيزران', 40, () => PR.bamboo()], ball: ['كرة قدم', 50, () => `<circle cy="-24" r="24" fill="#fff" stroke="#1d2440" stroke-width="4"/><path d="M0 -36l11 8l-4 13h-14l-4 -13zM0 -36V-48M11 -28L22 -32M7 -15L14 -5M-7 -15L-14 -5M-11 -28L-22 -32" fill="#1d2440" stroke="#1d2440" stroke-width="3.4" stroke-linejoin="round"/>`],
    tent: ['خيمة الحارس', 110, () => `<path d="M-70 0L0 -92L70 0Z" fill="#ffb84d" stroke="#8a4a0c" stroke-width="5" stroke-linejoin="round"/><path d="M0 -92L-22 0H22Z" fill="#7a3a0a"/><path d="M0 -92V-112L26 -104L0 -98" fill="#ff5a4e" stroke="#8a1f16" stroke-width="3" stroke-linejoin="round"/>`],
    flag: ['راية المحمية', 30, () => `<path d="M0 0V-108" stroke="#8a5a33" stroke-width="7" stroke-linecap="round"/><path d="M3 -106C22 -116 38 -96 58 -106V-66C38 -56 22 -76 3 -66Z" fill="#2fb573" stroke="#0f5c38" stroke-width="4" stroke-linejoin="round"/><path d="M30 -100C38 -98 42 -90 42 -84C42 -78 37 -74 30 -76C24 -78 20 -84 21 -90C22 -96 26 -101 30 -100Z" fill="#fff6df"/>`],
  };
  const deco = id => `<svg class="deco" viewBox="-90 -142 180 152" aria-hidden="true">${DECO[id][2]()}</svg>`;
  return { turtle, nassay, scene, isle, fruit, ic, tile, deco, DECO, L, PR, prop, FR, rnd, cloud };
})();
