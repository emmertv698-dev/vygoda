// Действия игрока, которых нет у ИИ в явном виде: предпросмотр требований, компромисс, соперники, смена веры, созыв конгресса.
import { G, W, N, P, clamp, nations, log, bus, neigh, treaty, tOf, known, isGP } from './core.js';
import { mods, has, dirty, nPower, vassalsOf, elective } from './realm.js';
import { opinion, addOp, addTrust, opFlush, relShare, convertNation, breakTreaty, freeVassal } from './diplo.js';
import { GOALS, crisisBlock, claimable, goalCost, draftCrisis, stance, ratio, resolve } from './crisis.js';
import { RELIGIONS } from '../data/lore.js';
import { callCongress, CG } from './world.js';
import { uOf, join } from './union.js';
export const me = () => N(G.player);
// ---- какие требования можно предъявить и почему нельзя ----
export function demands(d) {
  const a = G.player, A = me(), D = N(d), o = [], own = A.liege === d, add = (k, no, x = {}) => { const g = { k, ...x }; o.push({ k, g, cost: goalCost(A, k), no: no || crisisBlock(a, d, k) || (A.inf < goalCost(A, k) ? `Нужно ${goalCost(A, k)} влияния` : '') }); };
  if (own) add('free', ''); else {
    const cl = claimable(a, d); add('land', cl.length ? '' : 'Нет притязаний: отправьте посла обосновать их', { ps: cl });
    const r = nPower(d) / Math.max(1, nPower(a)); add('vassal', isGP(d) ? 'Великая держава не присягнёт' : D.provs.length > 14 ? 'Слишком велика' : r > .6 ? 'Слишком сильна' : !has(A, 'vassalage') && !['empire', 'caliphate', 'horde'].includes(A.g) ? 'Нужна ленная система' : '');
    add('humble', A.rivals.includes(d) ? '' : 'Только против соперника');
    const lib = D.provs.filter(i => P(i).c !== D.cul && !P(i).cores.includes(d) || (P(i).c !== D.cul && P(i).unr > 5)); const by = {}; for (const i of lib) (by[P(i).c] ||= []).push(i); const L = Object.values(by).sort((x, y) => y.length - x.length)[0]; add('liberate', L && L.length >= 2 ? '' : 'Нет угнетённых народов', L ? { ps: L.slice(0, 8), c: P(L[0]).c } : {});
    add('faith', RELIGIONS[A.rel].g === RELIGIONS[D.rel].g && A.rel === D.rel ? 'Единоверцы' : relShare(D, A.rel) < .25 ? 'Единоверцев меньше четверти населения' : ''); }
  return o;
}
// ---- предпросмотр: кто за кого встанет ----
export function preview(d, g) { const c = draftCrisis(G.player, d, g), S = c.und.map(t => ({ t, ...stance(t, c) })).sort((x, y) => Math.abs(y.v) - Math.abs(x.v)); const f = { ...c, sa: [...c.sa, ...S.filter(s => s.v < -32).map(s => s.t)], sd: [...c.sd, ...S.filter(s => s.v > 32).map(s => s.t)] }; return { c, S, r: ratio(c), rf: ratio(f) }; }
// ---- компромисс ----
export function compromise(c, dry) { const mine = c.a === G.player ? 'a' : 'd', o = N(mine === 'a' ? c.d : c.a), r = ratio(c), ok = mine === 'a' ? r > .85 + o.per.ho * .3 : r < 1.9 - o.per.ho * .4; const no = (c.cmp || 0) > G.t ? 'Недавно отвергнут' : G.t - c.t0 < 2 ? 'Стороны ещё не остыли' : ''; if (dry) return { ok, no }; if (no) return no; if (ok) { resolve(c, 'c'); return ''; } c.cmp = G.t + 6; c.heat = Math.max(5, c.heat - 6); return `${o.n} не идёт на уступки: сила пока на их стороне`; }
export function press(c) { const n = me(); if (n.inf < 15) return 'Нужно 15 влияния'; n.inf -= 15; c.heat = Math.min(100, c.heat + 18); return ''; }
export function calm(c) { const n = me(); if (n.inf < 15) return 'Нужно 15 влияния'; n.inf -= 15; c.heat = Math.max(4, c.heat - 20); return ''; }
// ---- соперники ----
export function toggleRival(t) { const n = me(), i = n.rivals.indexOf(t); if (i >= 0) { if ((n.cd['rv_' + t] || 0) > G.t) return 'Рано мириться: прошло меньше пяти лет'; n.rivals.splice(i, 1); opFlush(); return ''; } if (n.rivals.length >= 3) return 'Не больше трёх соперников'; if (treaty(G.player, t, 'ally')) return 'Это ваш союзник'; if (N(t).liege === G.player) return 'Это ваш вассал'; n.rivals.push(t); n.cd['rv_' + t] = G.t + 60; addOp(t, G.player, 'insult', -12, 1); for (const o of nations()) if (o.rivals.includes(t)) opFlush(); opFlush(); return ''; }
export const breakBy = x => { breakTreaty(x, G.player); };
export function release(v) { freeVassal(v); addOp(v, G.player, 'liberated', 40, .5); addTrust(v, G.player, 20); me().prestige += 4; log('free', `${N(v).n} освобождена от присяги`, { l: 2, n: v, p: N(v).cap }); }
// ---- вера ----
export const faithOptions = () => { const n = me(), s = {}; let t = 0; for (const i of n.provs) { const p = P(i); s[p.r] = (s[p.r] || 0) + p.pop; t += p.pop; } return Object.entries(s).map(([r, v]) => ({ r, sh: v / t })).sort((a, b) => b.sh - a.sh); };
export function adopt(r) { const n = me(), sh = relShare(n, r); if (sh < .3) return 'Нужно не меньше 30% единоверцев'; if (n.adm < 100) return 'Нужно 100 адм. власти'; if ((n.cd.faith || 0) > G.t) return 'Вера недавно менялась'; n.adm -= 100; n.legit = clamp(n.legit - 10, 0, 100); n.cd.faith = G.t + 360; convertNation(n, r); return ''; }
// ---- союз и конгресс ----
export function askJoin(u) { const n = me(), op = opinion(u.head, n.t); const no = n.union ? 'Вы уже в союзе' : n.liege ? 'Вассал не решает сам' : !u.members.some(m => neigh(n.t)[m] >= 1) ? 'Нет общей границы' : n.rel !== u.faith && !u.reforms.includes('relpeace') ? `Нужна вера: ${RELIGIONS[u.faith].n}` : op < 20 ? `Глава расположен к вам на ${op}, нужно 20` : isGP(n.t) && u.ia < 40 ? 'Члены боятся великой державы' : n.inf < 40 ? 'Нужно 40 влияния' : ''; return { no, go() { if (no) return no; n.inf -= 40; join(u, n.t); return ''; } }; }
export const congressOpts = () => { const n = me(), no = !has(n, 'congress') ? 'Нужна технология «Концерт держав»' : G.cong ? 'Конгресс уже заседает' : !isGP(n.t) ? 'Созвать может только великая держава' : (n.cd.cong || 0) > G.t ? 'Недавно созывали' : n.inf < 80 ? 'Нужно 80 влияния' : ''; const L = [{ k: 'free' }, { k: 'peace' }]; for (const t of G.gp) if (t !== n.t && N(t) && N(t).ae > 8) L.push({ k: 'contain', tg: t }); if (G.year > 1800) for (const t of G.gp) if (t !== n.t && N(t)) L.push({ k: 'recog', tg: t }); return { no, L }; };
export function doCongress(x) { const o = congressOpts(); if (o.no) return o.no; const n = me(); n.inf -= 80; n.cd.cong = G.t + 240; callCongress(n.t, x); return ''; }
export function lobbyCong(t, dir) { const c = G.cong, n = me(); if (!c) return 'Конгресс окончен'; const v = 8 + c.w[t] * 5; if (n.inf < v) return `Нужно ${v} влияния`; n.inf -= v; c.lob[t] = (c.lob[t] || 0) + dir * (16 + n.ruler.s[1] * 2 + mods(n).dipRep * 1.5); return ''; }
// ---- союзники-просьбы и подсказки ----
export const alerts = () => { const n = me(), o = []; return o; };
