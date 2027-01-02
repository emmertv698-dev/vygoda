// Что сцены делают с большим миром: союзы, войны, браки, смерти правителей.
import { G, N, P, W, nations, clamp, dist, best, chance } from '../sim/core.js';
import { sign, addOp, addTrust, atWar, drop, opinion, setVassal } from '../sim/diplo.js';
import { treaty, tOf } from '../sim/core.js';
import { nPower, newRuler } from '../sim/realm.js';
import { draftCrisis, toWar, endWar } from '../sim/crisis.js';
import { muster, armiesOf, field } from '../sim/war.js';
import { succeed } from '../sim/world.js';
import { S, addRes, addRel } from './engine.js';
const ok = t => t && N(t) && N(G.player) && t !== G.player;
export const ally = (t, y = 15) => { if (ok(t) && !treaty(t, G.player, 'ally')) sign('ally', G.player, t, { end: G.t + y * 12 }); };
export const friend = (t, y = 10) => { if (ok(t) && !treaty(t, G.player, 'nap') && !treaty(t, G.player, 'ally')) sign('nap', G.player, t, { end: G.t + y * 12 }); };
export const wed = t => { if (ok(t) && !treaty(t, G.player, 'marriage')) sign('marriage', G.player, t); };
export const cut = t => { for (const x of tOf(G.player).filter(x => x.a === t || x.b === t)) drop(x); };
export const fight = t => ok(t) && atWar(t, G.player);
export function war(t, by = t, k = 'humble') {   // война без долгих предисловий
  if (!ok(t) || atWar(t, G.player) || N(t).union && N(t).union === N(G.player).union && N(t).liege === G.player) return; cut(t); const a = by, d = by === t ? G.player : t; if (N(a).liege === d || N(d).liege === a) return; const c = draftCrisis(a, d, { k }); c.id ||= G.uid++; if (!G.crises.includes(c)) G.crises.push(c); toWar(c); return c; }
export const truce = t => { const w = G.wars.find(w => (w.a === t || w.d === t) && (w.a === G.player || w.d === G.player)); if (w) endWar(w, 'w'); };
export const die = t => { const n = N(t); if (n) { delete n.ruler.cast; succeed(n, 'death'); } };
export const mine = i => P(i)?.o === G.player;
export const homes = () => N(G.player)?.provs || [];
export const nearT = (q, n = 6) => nations().filter(o => o.t !== G.player && q(o)).sort((a, b) => dist(a.cap, N(G.player).cap) - dist(b.cap, N(G.player).cap)).slice(0, n);
export const has2 = (t, k) => ok(t) && !!treaty(t, G.player, k);
