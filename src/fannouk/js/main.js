/* main.js — starts the game, and carries it over when a new version of the page arrives */
(() => {
'use strict';
const F = window.F, hot = window.claude?.hot;
/* where the player is, so a new version of the page puts them back there: a game or a lesson starts again from its beginning */
const PAGES = ['map', 'table', 'closet', 'album', 'arena', 'daily', 'mons', 'mission'];
const place = () => { const {n, a} = F.here || {}; return !F.me || !n ? null : a?.key ? {n, k: a.key} : n.startsWith('go-') ? {n, a} : PAGES.includes(n) ? {n} : n === 'maker' ? {n: 'mons'} : null; };
const goBack = at => {
  if (!F.me || !at) return F.show('title');
  if (!at.k) return F.show(at.n, at.a);
  const s = F.worlds.flatMap(w => w.stages).find(s => s.key === at.k); s ? F.playStage(s) : F.show('map');
};
const start = data => {
  F.load(data?.root);
  try { goBack(data?.at); } catch (e) { F.show('title'); }
  F.sync();
};
try { hot?.snapshot(() => { F.flush(); return JSON.parse(JSON.stringify({root: F.root, at: place()})); }); } catch (e) { /* no live updates here */ }
addEventListener('pagehide', () => F.flush());
document.addEventListener('visibilitychange', () => { if (document.hidden) F.flush(); });
document.addEventListener('contextmenu', e => { if (!e.target.closest?.('input,img')) e.preventDefault(); });
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
})();
