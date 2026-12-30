/* boss.js — the monster at the end of each world, a monster the player made (s.own, see maker.js), and the celebration after the last one */
(() => {
'use strict';
const F = window.F, A = F.art, {$, $$, el} = F;
const HP = [8, 9, 10, 10, 10, 11, 11, 14, 12, 16];

F.games.boss = (root, s) => {
  const sc = F.now, w = F.worlds[s.w], own = s.own, k = own ? 'own' : w.boss, B = own ? own.B : F.bosses[k], max = own ? 10 : HP[w.i], G = F.frame(root, s, {total: max, hearts: 4, exit: own?.leave});
  const kinds = s.kinds || ['mul', 'div'], deck = kinds => own ? new F.Deck({tables: [own.n], kinds, ks: own.n > 10 ? [2, 12] : [1, 10]}) : F.deckFor({...s, kinds}), first = deck(kinds.slice(0, 1)), second = deck(kinds.length > 1 ? kinds.slice(1) : kinds);
  const art = m => own ? A.made(own.look, m) : A.boss(k, m), clip = x => own ? B.clips[x] : `b-${k}-${x}`;
  let hp = max, said = 0; G.tick = () => G.bar(1 - hp / max); G.pace = 300;
  G.play.innerHTML = `<div class="fight"><div class="foe"><div class="fname"><b>${B.name}</b><span class="hp"><i></i><em></em></span></div><div class="fpic">${art('mad')}</div><div class="say fsay" hidden></div></div><div class="team"><div class="t1">${A.fannouk({})}</div><div class="t2">${A.shaheen()}</div></div></div>`;
  F.fit(G.play); const pic = $('.fpic', root), say = $('.fsay', root), team = $('.team', root), t1 = $('.t1', root), t2 = $('.t2', root), fight = $('.fight', root);
  const bar = () => { $('.hp i', root).style.width = hp / max * 100 + '%'; $('.hp em', root).textContent = k === 'cat' ? F.count(Math.ceil(hp / 2), {one: 'قلب واحد', two: 'قلبان', twog: 'قلبان', few: 'قلوب', many: 'قلبًا'}, 'n') : F.num(hp); };
  bar();
  const mood = m => { pic.innerHTML = art(m); }, face = (m, pose) => { t1.innerHTML = A.fannouk({mood: m, pose}); };
  let quiet = 0;
  const talk = (text, id, ms = 2800) => { say.innerHTML = F.t(text); say.hidden = false; say.classList.remove('popin'); void say.offsetWidth; say.classList.add('popin'); const n = ++quiet, told = id ? F.audio.after(id, () => sc.live && n === quiet) : Promise.resolve(false); if (ms) sc.after(ms, () => Promise.race([told, sc.wait(4500)]).then(() => { if (n === quiet) say.hidden = true; })); };
  /* something flies from one element to another inside the arena */
  const shoot = (html, from, to, ms) => { const h = fight.getBoundingClientRect(), a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), e = el(html); e.style.left = a.left + a.width / 2 - h.left + 'px'; e.style.top = a.top + a.height * .4 - h.top + 'px'; fight.append(e); const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height * .55 - a.top - a.height * .4; return F.anim(e, [{transform: 'translate(-50%,-50%) scale(.5)'}, {transform: `translate(calc(-50% + ${dx * .55}px),calc(-50% + ${dy * .7 - 40}px)) scale(1.35) rotate(200deg)`, offset: .55}, {transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(1) rotate(360deg)`}], ms, {easing: 'ease-in'}).then(() => e.remove()); };
  const hurt = n => { hp = Math.max(0, hp - n); bar(); G.tick(); mood('hit'); F.sfx(n > 1 ? 'boom' : 'hit'); F.float(fight, F.num('−' + n), pic.offsetLeft + pic.offsetWidth / 2, pic.offsetTop + pic.offsetHeight * .3); F.anim(pic, [{transform: 'none'}, {transform: 'translate(-12px,-10px) rotate(-5deg) scale(.95)'}, {transform: 'translate(12px,4px) rotate(4deg)'}, {transform: 'none'}], 380); for (let i = 0; i < 8; i++) { const d = el(`<i class="spark" style="left:${pic.offsetLeft + pic.offsetWidth / 2}px;top:${pic.offsetTop + pic.offsetHeight * .5}px;background:${F.pick(['#ffc93c', '#fff', '#ff5c4d'])}"></i>`), a = i * .8; fight.append(d); F.anim(d, [{transform: 'translate(-50%,-50%)', opacity: 1}, {transform: `translate(calc(-50% + ${Math.cos(a) * 110}px),calc(-50% + ${Math.sin(a) * 90}px)) scale(.2)`, opacity: 0}], 480).then(() => d.remove()); } };
  /* in the last fight, monsters that became friends come to help */
  let helped = 0;
  const allies = async () => {
    const ks = [['crab', 'jar', 'spider'], ['cactus', 'beetle', 'cat']][helped++]; if (!ks) return;
    F.cheer(root, 'أصدقاؤنا معنا!'); F.audio.after('b-allies', () => sc.live); const row = el(`<div class="allies">${ks.map(x => `<span class="popin">${A.boss(x, 'friend')}</span>`).join('')}</div>`); fight.append(row); await sc.wait(700);
    await Promise.all($$('span', row).map((x, i) => sc.wait(i * 130).then(() => shoot(`<b class="shot">${A.star(1)}</b>`, x, pic, 420)))); hurt(1); await sc.wait(450); row.remove(); if (hp > 0) mood('mad');
  };
  const next = async () => {
    if (!sc.live) return; if (hp <= 0) return win();
    const deck = G.deck = hp > max / 2 ? first : second, q = deck.next(), r = await G.ask(q); if (!sc.live) return;
    if (r.ok) {
      const big = G.run > 0 && G.run % 3 === 0; face('joy', 'cheer');
      if (big) { F.cheer(root, 'انقضاض شاهين!'); F.sfx('whoosh'); const a = t2.getBoundingClientRect(), b = pic.getBoundingClientRect(); F.anim(t2, [{transform: 'none'}, {transform: `translate(${(b.left - a.left) * .6}px,${b.top - a.top - 80}px) scale(1.25) rotate(-14deg)`, offset: .45}, {transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(1.1) rotate(18deg)`, offset: .7}, {transform: 'none'}], 1000, {easing: 'ease-in-out'}); await sc.wait(680); }
      else { F.sfx('whoosh'); await shoot(`<b class="shot">${F.num(q.ans)}</b>`, t1, pic, 460); }
      if (!sc.live) return; const was = hp; hurt(Math.min(big ? 2 : 1, hp));
      const cut = [Math.round(max * .67), Math.round(max * .34)][said]; if (hp > 0 && cut !== undefined && hp <= cut) { said++; talk(B.say[said - 1], clip(said)); if (k === 'storm') { await sc.wait(900); await allies(); } } else if (hp === 1 && was > 1 && said < 3) { said = 3; talk(B.say[2], clip(3)); }
      await sc.wait(430); if (!sc.live) return; if (hp > 0) mood('mad'); face('smile');
    } else {
      F.sfx('growl'); F.anim(pic, [{transform: 'none'}, {transform: 'translateY(26px) scale(1.12)'}, {transform: 'none'}], 460); await shoot(`<i class="mud"></i>`, pic, t1, 480); if (!sc.live) return;
      face('sad'); F.sfx('bad'); t1.classList.remove('shake'); void t1.offsetWidth; t1.classList.add('shake'); const h = G.loseHeart(); await sc.wait(520); if (!sc.live) return; face('smile'); if (!h) return rest();
    }
    next();
  };
  const rest = () => {
    sc.paused = true; const l = F.layer(`<div class="card dialog sadu" role="dialog" aria-label="استراحة"><div class="hello">${A.fannouk({mood: 'think', crop: 'bust'})}</div><h2>نحتاج إلى استراحة قصيرة</h2><p>كل محاولة تجعلنا أقوى. نكمل المعركة بقلوب جديدة، أو نتدرّب أولًا؟</p><div class="row"><button class="btn" data-go>نكمل المعركة</button><button class="btn plain" data-tr>نتدرّب أولًا</button></div></div>`);
    F.audio.say('b-rest');
    $('[data-go]', l.el).onclick = () => { F.sfx('good'); l.close(); sc.paused = false; G.heal(); hp = Math.min(max, hp + 2); bar(); G.tick(); next(); };
    $('[data-tr]', l.el).onclick = () => { F.sfx('tap'); l.close(); own ? F.show('go-practice', {t: [own.n], o: 'both', n: 10, type: false}) : F.show('map', {at: s}); };
  };
  const win = async () => {
    G.ans.replaceChildren(); G.qbox.hidden = true; $('.hp', root).style.opacity = 0; F.sfx('boom'); await F.anim(pic, [{transform: 'none', filter: 'none'}, {transform: 'scale(1.15) rotate(6deg)'}, {transform: 'scale(.2) rotate(-20deg)', opacity: .2}], 700); if (!sc.live) return;
    mood('friend'); F.sfx('open'); F.confetti(110); F.anim(pic, [{transform: 'scale(.2)', opacity: .2}, {transform: 'scale(1.15)'}, {transform: 'none', opacity: 1}], 520); face('joy', 'cheer'); talk(B.bye, clip('bye'), 0);
    const fresh = own ? own.won() : !F.me.friends.includes(k); if (fresh && !own) { F.me.friends.push(k); F.save(); }
    const b = el('<button class="btn palm big popin">أصدقاء!</button>'); G.ans.append(b); b.onclick = () => { b.remove(); G.total = G.n; const last = k === 'storm' && fresh; if (last) G.leave = () => F.show('finale'); if (own) { G.leave = own.leave; G.leaveText = 'وحوشي'; G.replay = own.again; } G.finish({title: `صار ${B.name} صديقنا!`, extra: fresh || !own ? 10 : 3, newBoss: fresh && !own ? {k, ...B, type: 'boss'} : null}); };
  };
  const go = el('<button class="btn big popin">هيا بنا!</button>'); G.ans.append(go); go.onclick = () => { F.sfx('good'); say.hidden = true; quiet++; next(); };
  F.sfx('growl'); F.anim(pic, [{transform: 'translateY(-120%)'}, {transform: 'translateY(6%) scale(1.06,.92)', offset: .7}, {transform: 'none'}], 700); sc.after(500, () => talk(B.hi, clip('hi'), 0));
};

/* ---------- after the storm ---------- */
F.screens.finale = root => {
  F.me.seen.finale = 1; F.save(); F.sfx('win'); F.confetti(140); setTimeout(() => F.confetti(90, .25, .3), 900); setTimeout(() => F.confetti(90, .75, .3), 1500);
  root.innerHTML = `${A.poster()}<div class="party"><h1>عادت الأرقام!</h1><div class="crowd">${F.worlds.map((w, i) => `<span class="popin" style="animation-delay:${i * 110}ms">${A.boss(w.boss, 'friend')}</span>`).join('')}</div><div class="duo">${A.fannouk({mood: 'joy', pose: 'cheer'})}${A.shaheen({mood: 'joy'})}</div><div class="card sadu"><p>${F.t('{name}، {أنقذتَ|أنقذتِ} المملكة! صار الوحوش العشرة أصدقاء، ورجع كل رقم إلى مكانه.')}</p><div class="row"><button class="btn" data-cert>شهادتي</button><button class="btn plain" data-map>إلى الخريطة</button></div></div></div>`;
  F.audio.say('finale');
  $('[data-cert]', root).onclick = () => { F.sfx('tap'); F.certificate(); }; $('[data-map]', root).onclick = () => { F.sfx('tap'); F.show('map'); };
};
})();
