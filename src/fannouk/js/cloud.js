/* cloud.js — inside Claude, keeps each player's progress in the family's own private storage too, so it follows them to another device.
   Opened anywhere else, the game simply keeps to this device. */
(() => {
'use strict';
const F = window.F, held = {};
F.cap = name => held[name] ||= (async () => { try { return (await window.claude?.use?.(name)) ?? null; } catch (e) { return null; } })();

/* same content, same text, whatever order the fields come in */
const flat = v => Array.isArray(v) ? `[${v.map(flat)}]` : v && typeof v === 'object' ? `{${Object.keys(v).sort().filter(k => v[k] !== undefined).map(k => JSON.stringify(k) + ':' + flat(v[k]))}}` : JSON.stringify(v ?? null);
const copy = v => JSON.parse(JSON.stringify(v));
const S = F.cloud = {on: false, push: () => later(2500), drop: id => { gone.add(id); later(100); }};
let col = null, timer = 0, busy = false; const stored = {}, gone = new Set();
const later = ms => { if (!col || !S.on) return; clearTimeout(timer); timer = setTimeout(send, ms); };
/* one write at a time, only for players whose content changed, and never before the stored copy has been read */
const send = async () => {
  if (busy || !col || !S.on) return; busy = true;
  try {
    for (const id of [...gone]) { await col.doc(id).set({gone: Date.now()}); gone.delete(id); delete stored[id]; }
    for (const p of [...F.root.players]) { const now = flat(p); if (stored[p.id] === now) continue; await col.doc(p.id).set({p: copy(p)}); stored[p.id] = now; }
    busy = false;
  } catch (e) {
    busy = false;
    if (e?.code === 'unavailable' || e?.code === 'resource_exhausted') setTimeout(() => later(0), 8000 + Math.random() * 6000);
    else { S.on = false; col = null; }                                  // this viewer may not write here: this device only
  }
};
const receive = snap => {
  if (snap.metadata.fromCache) return;                                  // wait for the real answer before trusting or writing anything
  const first = !S.on, had = F.root.players.length; let fresh = false, owe = first; S.on = true;
  for (const d of snap.docs) {
    const v = d.data(); if (!v) continue;
    const mine = F.root.players.find(p => p.id === d.id);
    if (v.gone) { if (mine && (mine.made || 0) < v.gone) { F.root.players = F.root.players.filter(p => p !== mine); if (F.me === mine) { F.me = null; F.root.cur = null; } fresh = true; } continue; }
    if (!v.p || typeof v.p !== 'object' || gone.has(d.id)) continue;
    const theirs = Object.assign(F.newPlayer(), copy(v.p), {id: d.id}); stored[d.id] = flat(v.p);
    if (!mine) { F.root.players.push(theirs); fresh = true; continue; }
    const both = F.merge(mine, theirs); if (flat(both) !== flat(mine)) { Object.keys(mine).forEach(k => { if (!(k in both)) delete mine[k]; }); Object.assign(mine, both); fresh = true; } if (flat(both) !== stored[d.id]) owe = true;
  }
  if (fresh) { F.keep(); if (document.documentElement.dataset.screen === 'title' || (!F.me && had)) F.show('title'); }
  if (owe) later(1200);
};
F.sync = async () => {
  if (!window.claude?.use) return;
  const [db, user] = await Promise.all([F.cap('db'), F.cap('user')]); if (!db || !user) return;
  let uid = null; try { uid = await user.id(); } catch (e) { /* signed out */ } if (!uid) return;
  col = db.collection('data/users/' + uid);
  col.onSnapshot(receive, () => { S.on = false; col = null; });
};
})();
