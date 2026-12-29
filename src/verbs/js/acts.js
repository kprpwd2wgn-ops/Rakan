/* ===== أفعال فعلول: ما يفعله حين يأمره الطفل =====
   ACTS[ماضي الفعل] = [اسم الحركة، بقية الجملة]. doAct(مسرح، اسم) يبدأ الحركة وتستمر حتى تُستدعى الدالة التي تعود.
   PROPS أشياء تُرسم معه بوحدات رسمه (260×216، قدماه على y=176، فمه 24،106، وعينه 65،79)، وLOOPS ما يتحرك بالبرنامج، والباقي في style.css (.d-اسم) */
const ACTS = {
  'قَفَزَ': ['jump', 'عَالِيًا'], 'نَامَ': ['sleep', 'قَلِيلًا'], 'أَكَلَ': ['eat', 'تُفَّاحَةً'], 'شَرِبَ': ['drink', 'مَاءً'], 'ضَحِكَ': ['laugh', 'كَثِيرًا'], 'رَكَضَ': ['run', 'بِسُرْعَةٍ'], 'لَبِسَ': ['wear', 'قُبَّعَةً'],
  'قَرَأَ': ['read', 'كِتَابًا'], 'رَسَمَ': ['draw', 'شَمْسًا'], 'نَفَخَ': ['blow', 'بَالُونًا'], 'سَقَى': ['water', 'زَهْرَةً'], 'اِخْتَبَأَ': ['hide', 'فِي مَكَانِهِ'], 'فَتَحَ': ['open', 'صُنْدُوقًا'], 'سَبَحَ': ['swim', 'فِي الْبُحَيْرَةِ'],
};
/* جملته: الأمر له، والمضارع وهو يفعل، والماضي بعد أن انتهى */
const actSay = (p, t) => { const v = VB[p], x = ACTS[p][1]; return t === 'a' ? `يَا فَعْلُولُ، ${v.a} ${x.replace('مَكَانِهِ', 'مَكَانِكَ')}!` : t === 'm' ? `الْآنَ ${v.m} فَعْلُولٌ ${x}.` : `قَبْلَ قَلِيلٍ ${v.p.replace(/^اِ/, 'ا')} فَعْلُولٌ ${x}.`; };
const APPLE = '<path class="ln" d="M0-24C-20-34-34-20-30 0-27 18-14 26 0 20 14 26 27 18 30 0 34-20 20-34 0-24Z" fill="#E8434F"/><path d="M0-24q0-12 8-18" class="ln" fill="none"/><path class="ln" d="M4-34q12-12 24-6-6 12-24 6Z" fill="#7CC242"/>';
const RAYS = f => Array.from({ length: 8 }, (_, i) => f(i * 45)).join('');
const PROPS = {
  sleep: `<g class="zz">${[[10, 46, 34], [-24, 18, 44], [-62, -16, 56]].map(([x, y, s], i) => `<text x="${x}" y="${y}" style="font-size:${s}px;animation-delay:${i * .5}s">ز</text>`).join('')}</g>`,
  eat: `<g transform="translate(-46 150)"><g class="ap">${APPLE}</g></g>`,
  drink: '<g transform="translate(-52 176)"><path class="gl" d="M-24-66h48l-6 66h-36Z"/><clipPath id="glc"><path d="M-24-66h48l-6 66h-36Z"/></clipPath><g clip-path="url(#glc)"><rect class="wt" x="-26" y="-56" width="52" height="58"/></g><path class="ln" fill="none" d="M-24-66h48l-6 66h-36Z"/></g>',
  laugh: '<g class="ha"><text x="-34" y="60">هه</text><text x="-66" y="112">هه</text></g>',
  run: '<g class="sp"><path d="M232 60h52M222 92h70M236 124h44"/></g>',
  wear: ['#E4577A', '#FFC62E', '#3E8EDE'].map((c, i) => `<g class="ht" style="animation-delay:${i * 1.2}s"><path class="ln" fill="${c}" d="M62 24q36 14 78 0l-6-8q-2-34-32-36-30 2-34 36Z"/><path d="M69 8q32 11 64 0" fill="none" stroke="#fff" stroke-width="7"/></g>`).join(''),
  read: '<g transform="translate(-34 140)"><path class="ln" fill="#fff" d="M0-34Q-24-48-52-40v66q28-8 52 6 24-14 52-6v-66Q24-48 0-34Z"/><path class="ln" fill="none" d="M0-34v66"/><path d="M-42-26q16-3 32 3M-42-12q16-3 32 3M-42 2q16-3 32 3M10-23q16-6 32-3M10-9q16-6 32-3M10 5q16-6 32-3" fill="none" stroke="#8FA79A" stroke-width="5" stroke-linecap="round"/><path class="ln pg" fill="#F4FBEE" d="M0-34Q24-48 52-40v66q-28-8-52 6Z"/></g>',
  draw: `<g transform="translate(-54 88)"><path class="ln" d="M-22 60-36 92M22 60 36 92" fill="none"/><rect class="ln" x="-46" y="-58" width="92" height="118" rx="6" fill="#fff"/><circle class="dr" r="20" cy="0" fill="none"/>${RAYS(a => `<path class="dr ry" d="M0-28v-13" transform="rotate(${a})"/>`)}</g>`,
  blow: '<g transform="translate(14 104)"><g class="bl"><path class="ln" d="M0 0Q-14-10-24-34-34-66 0-72 34-66 24-34 14-10 0 0Z" fill="#E4577A" transform="rotate(-72)"/><ellipse cx="-50" cy="-34" rx="6" ry="13" fill="#fff" opacity=".6" transform="rotate(-60 -50 -34)"/></g></g>',
  water: `<g transform="translate(-58 176)"><g class="fl"><path d="M0-30V-66" stroke="#3B8C3F" stroke-width="8" stroke-linecap="round"/><path class="ln" d="M0-44q18-14 28-4-10 14-28 4Z" fill="#7CC242"/>${[0, 60, 120, 180, 240, 300].map(a => `<ellipse class="ln" cx="0" cy="-88" rx="9" ry="15" fill="#FF9BB3" transform="rotate(${a} 0 -72)"/>`).join('')}<circle class="ln" cy="-72" r="9" fill="#FFC62E"/></g><path class="ln" d="M-22-32h44l-7 32h-30Z" fill="#C4703A"/></g><g class="can" transform="translate(-14 30)"><path class="ln" d="M-14-24h44v40h-44Z" fill="#3E8EDE"/><path class="ln" d="M-14 0-40-16-46-8-14 14Z" fill="#3E8EDE"/><path class="ln" d="M30-18q24 0 20 20-6 14-20 10" fill="none"/></g><g class="dp"><path d="M-62 34v16M-52 42v16M-70 48v14"/></g>`,
  open: '<g transform="translate(-52 176)"><g class="bf"><ellipse class="ln" cx="-13" cy="-8" rx="13" ry="17" fill="#FFC62E" transform="rotate(-24 -13 -8)"/><ellipse class="ln" cx="13" cy="-8" rx="13" ry="17" fill="#FFC62E" transform="rotate(24 13 -8)"/><path class="ln" d="M0-20V8" fill="none"/></g><rect class="ln" x="-32" y="-44" width="64" height="44" rx="5" fill="#9464DB"/><path d="M0-44V0" stroke="#FFC62E" stroke-width="10"/><g class="ld"><rect class="ln" x="-37" y="-58" width="74" height="17" rx="5" fill="#B48CEB"/><path d="M0-58v17" stroke="#FFC62E" stroke-width="10"/></g></g>',
  swim: '<g class="wv"><path d="M-260 150q20-16 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0V260H-260Z"/></g><g class="bb"><circle cx="-30" cy="196" r="7"/><circle cx="8" cy="206" r="5"/><circle cx="170" cy="200" r="6"/></g>',
};
const spotAt = (S, x, y) => ({ x: S.cx + x * S.k, y: S.cy + y * S.k });
const beat = (ms, f) => async (S, g, on) => { while (on()) { f(S, g); await wait(ms); } };
const LOOPS = {
  jump: beat(820, () => SFX.knock()), run: beat(230, () => SFX.tick()), water: beat(900, () => SFX.water()), open: beat(2200, () => SFX.swish()), swim: beat(1300, () => SFX.water()), hide: async () => SFX.swish(),
  laugh: async (S, g, on) => { while (on()) { for (let i = 0; i < 4 && on(); i++) { SFX.hit({ f: 900, f2: 500, l: .07, v: .13, q: 2 }); await wait(150); } await wait(700); } },
  eat: async (S, g, on) => {
    const a = $('.ap', g); let n = 0;
    while (on()) { await wait(450); if (!on()) return; await S.lick(spotAt(S, -30, 146), () => { n = (n + 1) % 4; a.style.transform = `scale(${[1, .78, .52, 0][n]})`; }); SFX.gulp(); S.cls('gulp', 420); }
  },
  drink: async (S, g, on) => { const r = $('.wt', g); let n = 0; while (on()) { await wait(380); if (!on()) return; await S.lick(spotAt(S, -46, 118 + n * 9), () => { n = (n + 1) % 5; r.style.transform = `translateY(${n * 11}px)`; }); SFX.water(); } },
  /* يرسم الشمس بطرف لسانه */
  draw: async (S, g, on) => {
    const c = $('circle.dr', g), R = $$('.ry', g), tip = (r, a) => S.tongue(spotAt(S, -54 + r * Math.cos(a), 88 + r * Math.sin(a)), 1); S.busy++; S.c.classList.add('open');
    while (on()) {
      c.style.strokeDashoffset = 126; R.forEach(r => { r.style.opacity = 0; }); await tween(1300, t => { if (on()) { c.style.strokeDashoffset = 126 * (1 - t); tip(20, t * TAU); } }, 'io');
      for (let i = 0; i < 8 && on(); i++) { R[i].style.opacity = 1; tip(36, -Math.PI / 2 + i * Math.PI / 4); SFX.tick(); await wait(130); } await wait(900);
    }
    S.busy--; S.tongue(S.mouth(), 0);
  },
  blow: async (S, g, on) => {
    const b = $('.bl', g);
    while (on()) { for (let i = 1; i <= 5 && on(); i++) { b.style.transform = `scale(${(.24 + i * .2).toFixed(2)})`; SFX.hit({ f: 700, f2: 1500, l: .28, v: .09, a: .1 }); await wait(420); } if (!on()) return; await wait(260); SFX.pop(); b.style.transform = 'scale(0)'; await wait(500); }
  },
};
const doAct = (S, name) => {
  let on = true; const g = sv('g', { class: 'prop p-' + name }); g.innerHTML = PROPS[name] || ''; S.ch.append(g); S.c.classList.add('d-' + name); if (name === 'sleep') S.c.classList.add('sleep'); if (name === 'laugh') S.c.classList.add('open'); S.svg.dataset.act = name;
  if (LOOPS[name]) LOOPS[name](S, g, () => on && !S.dead);
  return () => { if (!on) return; on = false; g.remove(); S.c.classList.remove('d-' + name, 'sleep', 'open'); delete S.svg.dataset.act; };
};
