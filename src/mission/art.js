/* ===== الرسوم: الصاروخ (له وجه)، والآيباد (له وجه)، والكواكب، والأيقونات ===== */
let _g = 0;
// الصاروخ واقفًا (stand: بلا مساحة اللهب تحته). وجهه في نافذته: نائم في الانتظار، ومستيقظ عند النداء (الصنف awake على الرسم نفسه)
const ROCKET = (cls = '', stand) => { const i = 'k' + (++_g); return `<svg class="rocket ${cls}" viewBox="0 0 120 ${stand ? 154 : 210}" aria-hidden="true"><defs><clipPath id="${i}"><path d="M60 4c22 24 34 58 34 94 0 16-3 30-7 42H33c-4-12-7-26-7-42C26 62 38 28 60 4z"/></clipPath></defs>
<g class="flame"><path d="M43 150c-4 22 8 38 17 56 9-18 21-34 17-56z" fill="#ffc53d"/><path d="M51 150c-3 14 4 25 9 37 5-12 12-23 9-37z" fill="#ff7a3d"/></g>
<path d="M29 94C11 102 3 124 4 152l30-15z" fill="#d8441a"/><path d="M91 94c18 8 26 30 25 58l-30-15z" fill="#b93410"/>
<g clip-path="url(#${i})"><rect width="120" height="150" fill="#f8f9ff"/><path d="M74 0h50v150H70c10-44 12-100 4-150z" fill="#d3d8f2"/><path d="M0 0h120v43H0z" fill="#f2501e"/><path d="M70 0h50v43H75C74 27 72 12 70 0z" fill="#cc3d12"/><path d="M0 114h120v8H0z" fill="#f2501e"/><path d="M74 114h50v8H73z" fill="#cc3d12"/></g>
<circle cx="60" cy="77" r="20" fill="#2b2f77"/><circle cx="60" cy="77" r="15.5" fill="#8fc0ff"/>
<g class="z" stroke="#1b1f4b" stroke-width="2.6" stroke-linecap="round" fill="none"><path d="M50.5 76q3 3 6 0M63.5 76q3 3 6 0"/></g>
<g class="w"><ellipse cx="54" cy="75" rx="2.5" ry="3.6" fill="#1b1f4b"/><ellipse cx="66" cy="75" rx="2.5" ry="3.6" fill="#1b1f4b"/><path d="M55 82.5q5 4.5 10 0" stroke="#1b1f4b" stroke-width="2.4" stroke-linecap="round" fill="none"/></g>
<path d="M41 140h38l-5 12H46z" fill="#2b2f77"/><path d="M57 118h6v30h-6z" fill="#d8441a"/></svg>`; };

// الآيباد في صفحة الجوال: نائم (لم يُربط)، صاحٍ (جاهز)، يرنّ (وصل النداء)
const TABLET = (cls = '') => `<svg class="tablet ${cls}" viewBox="0 0 132 104" aria-hidden="true">
<g class="waves" fill="none" stroke="#ffc53d" stroke-width="4" stroke-linecap="round"><path d="M12 30q-7 9-7 21"/><path d="M120 30q7 9 7 21"/><path d="M20 12Q12 17 7 24"/><path d="M112 12q8 5 13 12"/></g>
<rect x="18" y="20" width="96" height="74" rx="13" fill="#0e1033"/><rect x="25" y="27" width="82" height="60" rx="7" class="scr" fill="#8fc0ff"/>
<g class="z" stroke="#1b1f4b" stroke-width="3.4" stroke-linecap="round" fill="none"><path d="M45 55q5 5 10 0M77 55q5 5 10 0"/><path d="M61 69h10" stroke-width="3"/></g>
<g class="w"><ellipse cx="51" cy="52" rx="4.4" ry="6.4" fill="#1b1f4b"/><ellipse cx="81" cy="52" rx="4.4" ry="6.4" fill="#1b1f4b"/><circle cx="52.5" cy="49.5" r="1.6" fill="#fff"/><circle cx="82.5" cy="49.5" r="1.6" fill="#fff"/><path d="M57 66q9 8 18 0" stroke="#1b1f4b" stroke-width="3.4" stroke-linecap="round" fill="none"/><circle cx="40" cy="64" r="4" fill="#ff8f77" opacity=".7"/><circle cx="92" cy="64" r="4" fill="#ff8f77" opacity=".7"/></g></svg>`;

const PLANET = (c1, c2, ring) => `<svg class="planet" viewBox="0 0 120 120" aria-hidden="true">${ring ? `<ellipse cx="60" cy="62" rx="56" ry="15" fill="none" stroke="${ring}" stroke-width="7" transform="rotate(-18 60 62)"/>` : ''}<circle cx="60" cy="60" r="38" fill="${c1}"/><path d="M60 22a38 38 0 0 1 0 76c16-10 24-22 24-38S76 32 60 22z" fill="${c2}"/><circle cx="46" cy="48" r="6" fill="${c2}"/><circle cx="54" cy="74" r="8" fill="${c2}"/><circle cx="38" cy="66" r="3.6" fill="${c2}"/>${ring ? `<path d="M6.8 79.4C14 88 42 84 66 76S116 53 113.2 44.6" fill="none" stroke="${ring}" stroke-width="7"/>` : ''}</svg>`;

// أيقونات بخط واحد
const I = (p, o = '') => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${o}>${p}</svg>`;
const ICON = {
  gear: I('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.700M12 18.500v2.700M4 7.400l2.300 1.350M17.700 15.250 20 16.600M4 16.600l2.300-1.350M17.700 8.750 20 7.400"/><circle cx="12" cy="12" r="7"/>'),
  mic: I('<rect x="8.500" y="2.500" width="7" height="12" rx="3.500"/><path d="M5 11.500a7 7 0 0 0 14 0M12 18.500V22"/>'),
  image: I('<rect x="3" y="4" width="18" height="16" rx="4"/><circle cx="9" cy="10" r="1.800"/><path d="m4 18 5.500-4.500L13 16l3.500-3.500L21 16.500"/>'),
  file: I('<path d="M6 2.500h8l5 5V19a2.500 2.500 0 0 1-2.500 2.500h-10A2.500 2.500 0 0 1 4 19V5a2.500 2.500 0 0 1 2-2.500zM14 2.500V8h5"/><path d="M9 17v-3.500M12 18v-5.500M15 17v-3.500"/>'),
  bell: I('<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15zM10 21.500h4M12 5V2.500"/>'),
  play: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.200v15.600a1.200 1.200 0 0 0 1.850 1L20.400 13a1.200 1.200 0 0 0 0-2L8.850 3.200A1.200 1.200 0 0 0 7 4.200z" fill="currentColor"/></svg>',
  stop: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="5.500" y="5.500" width="13" height="13" rx="3" fill="currentColor"/></svg>',
  check: I('<path d="m4.500 12.500 5 5 10-11"/>'), x: I('<path d="M5.500 5.500l13 13M18.500 5.500l-13 13"/>'), back: I('<path d="M9 5l7 7-7 7"/>'), next: I('<path d="M15 5l-7 7 7 7"/>'),
  trash: I('<path d="M4 6.500h16M9 6V3.500h6V6M6.500 6.500 7.500 20h9l1-13.500M10 11v5M14 11v5"/>'),
  star: I('<path d="m12 3 2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z"/>'),
  share: I('<path d="M12 15V3M8 6.500 12 2.700l4 3.800M7.500 10H6a2 2 0 0 0-2 2v7.500a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V12a2 2 0 0 0-2-2h-1.500"/>'),
  plusbox: I('<rect x="3.500" y="3.500" width="17" height="17" rx="4.500"/><path d="M12 8v8M8 12h8"/>'),
  dots: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><circle cx="5" cy="12" r="2.200"/><circle cx="12" cy="12" r="2.200"/><circle cx="19" cy="12" r="2.200"/></g></svg>',
  copy: I('<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M16 8V6a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v7a3 3 0 0 0 3 3h2"/>'),
  repeat: I('<path d="M4 11V9.500A4.500 4.500 0 0 1 8.500 5H19M16 2l3.300 3L16 8M20 13v1.500a4.500 4.500 0 0 1-4.500 4.500H5M8 22l-3.300-3L8 16"/>'),
  sound: I('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>'),
  phone: I('<rect x="6.500" y="2" width="11" height="20" rx="3"/><path d="M11 18.500h2"/>'), pad: I('<rect x="3.500" y="4" width="17" height="16" rx="3"/><path d="M11 17h2"/>'),
  sun: I('<circle cx="12" cy="12" r="4.200"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>'),
};
