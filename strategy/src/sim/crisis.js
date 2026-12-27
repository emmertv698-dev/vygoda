// Дипломатические кризисы — главный способ менять карту: требования, поддержка держав, уступки, посредники.
import { G, W, N, P, rnd, chance, clamp, sum, best, nations, isP, log, bus, pname, dist, tOf, treaty, neigh, top, known, isGP, pick } from './core.js';
import { mods, has, dirty, nPower, blocPower, vassalsOf, setOwner, newNation, elective, rebelName, govFor } from './realm.js';
import { opinion, trust, addOp, addTrust, atWar, setVassal, freeVassal, R, drop, breakTreaty, sign, TREATY, convertNation, opFlush, vassalMax } from './diplo.js';
import { CULTURES } from '../data/cultures.js';
import { combat, sidePower } from './conflict.js';
export const GOALS = {
  land: { n: 'Территориальное требование', i: 'treasure-map', sev: 1 }, vassal: { n: 'Требование покорности', i: 'kneeling', sev: 1.6 }, free: { n: 'Борьба за независимость', i: 'manacles', sev: 1 },
  humble: { n: 'Унижение соперника', i: 'broken-shield', sev: .6 }, ban: { n: 'Имперская опала', i: 'gavel', sev: 1.1 }, liberate: { n: 'Освобождение народов', i: 'flying-flag', sev: 1.3 }, throne: { n: 'Спор о престоле', i: 'crown', sev: 1.4 }, faith: { n: 'Спор о вере', i: 'prayer', sev: 1.3 } };
export const goalText = (c, long) => { const g = c.g, d = N(c.d)?.n || g.dn; switch (g.k) { case 'land': return g.ps.length === 1 ? `Уступка: ${pname(g.ps[0])}` : `Уступка земель (${g.ps.length}): ${g.ps.slice(0, long ? 9 : 3).map(pname).join(', ')}${g.ps.length > (long ? 9 : 3) ? '…' : ''}`; case 'vassal': return `Вассальная присяга: ${d}`; case 'free': return `Независимость: ${N(c.a)?.n || g.an}`; case 'humble': return `Публичное унижение: ${d}`; case 'ban': return `Исполнение имперской опалы: ${d}`; case 'liberate': return `Освобождение земель: ${g.nn}`; case 'throne': return `Престол державы ${d}`; case 'faith': return `Обращение державы ${d}`; } };
const ch = t => sum(vassalsOf(t), () => 1);
export function crisisBlock(a, d, k) {   // почему нельзя начать
  const A = N(a), D = N(d); if (!A || !D || a === d) return 'Нет цели'; if (A.liege && k !== 'free') return 'Вассал не ведёт свою политику'; if (D.liege === a) return 'Это ваш вассал'; if (D.liege && k !== 'free' && k !== 'ban') return `Требования предъявляют сюзерену: ${N(D.liege).n}`;
  if (treaty(a, d, 'ally')) return 'Вы союзники'; if (treaty(a, d, 'nap')) return 'Действует договор о ненападении'; if (atWar(a, d)) return 'Идёт война'; if ((A.cd['tr_' + d] || 0) > G.t) return 'Действует перемирие'; if (G.crises.some(c => c.a === a || (c.a === d && c.d === a))) return 'Другой кризис не завершён'; if (G.crises.some(c => c.d === d)) return 'Держава уже в кризисе';
  if (k !== 'free' && k !== 'ban' && A.union && A.union === D.union) { const u = G.unions[A.union]; if (u.reforms.includes('landfriede')) return 'Вечный земский мир запрещает распри в союзе'; } return '';
}
export function claimable(a, d) { return N(d).provs.filter(i => P(i).cl[a] || P(i).cores.includes(a)); }
export const goalCost = (A, k) => Math.round(({ land: 30, vassal: 40, free: 15, humble: 25, ban: 0, liberate: 30, throne: 30, faith: 40 })[k]);
export function draftCrisis(a, d, g) {   // черновик кризиса: кто втянут с первого дня. Используется и в игре, и для предпросмотра игроку
  const A = N(a), D = N(d), c = { id: 0, a, d, g: { ...g, dn: D.n, an: A.n }, sa: [a, ...vassalsOf(a).filter(v => v.t !== d).map(v => v.t)], sd: [d, ...vassalsOf(d).filter(v => v.t !== a).map(v => v.t)], und: [], heat: 8, t0: G.t, p: g.ps?.[0] || D.cap, log: [] };
  const near = new Set([...Object.keys(neigh(a)), ...Object.keys(neigh(d)), ...tOf(a).map(x => x.a === a ? x.b : x.a), ...tOf(d).map(x => x.a === d ? x.b : x.a), ...G.gp.filter(t => N(t) && dist(N(t).cap, c.p) < 700 + G.year * .8)]); if (D.union) near.add(G.unions[D.union].head); if (A.union) near.add(G.unions[A.union].head);
  for (const t of near) if (N(t) && !N(t).liege && !c.sa.includes(t) && !c.sd.includes(t)) c.und.push(t); return c;
}
export function startCrisis(a, d, g, free) {
  const A = N(a), D = N(d), e = crisisBlock(a, d, g.k); if (e && !free) return e; const c0 = goalCost(A, g.k); if (!free) { if (A.inf < c0) return 'Не хватает влияния'; A.inf -= c0; }
  const c = draftCrisis(a, d, g); c.id = G.uid++; G.crises.push(c); G.stat.crises++; addOp(d, a, 'demand', g.k === 'free' ? -15 : -25, 1.1); if (!D.rivals.includes(a) && D.rivals.length < 3 && chance(.4)) D.rivals.push(a);
  log('crisis', `Кризис! ${A.n} против ${D.n}. ${goalText(c)}`, { l: isP(a) || isP(d) ? 2 : isGP(a) || c.und.includes(G.player) ? 1 : 0, p: c.p, n: a }); if (isP(d)) G.inbox.push({ id: G.uid++, k: 'ultimatum', cid: c.id, t: G.t, till: G.t + 400 }); else if (c.und.includes(G.player) && (treaty(G.player, a, 'ally') || treaty(G.player, d, 'ally') || treaty(d, G.player, 'guarantee'))) G.inbox.push({ id: G.uid++, k: 'call', cid: c.id, t: G.t, till: G.t + 10 }); bus.emit('crisis', c); return c;
}
export function stance(t, c) {   // >0 — за обороняющегося, <0 — за зачинщика; с причинами
  const o = [], add = (x, v) => { v = Math.round(v); if (v) o.push([x, v]); }, n = N(t); add('Отношение к сторонам', (opinion(t, c.d) - opinion(t, c.a)) * .45); add('Доверие', (trust(t, c.d) - trust(t, c.a)) * .2);
  if (treaty(t, c.d, 'ally')) add(`Союз: ${N(c.d).n}`, 60); if (treaty(t, c.a, 'ally')) add(`Союз: ${N(c.a).n}`, -45); for (const x of tOf(c.d)) if (x.k === 'guarantee' && x.a === t && x.b === c.d) add('Гарантия неприкосновенности', 60);
  const A = N(c.a), D = N(c.d); if (n.rivals.includes(c.a)) add('Соперник в беде', 24); if (n.rivals.includes(c.d)) add('Соперник в беде', -24); if (c.g.k !== 'free') add('Страх перед захватчиком', Math.min(34, A.ae * .5)); if (G.coal[c.a]?.includes(t)) add('Коалиция', 40);
  const u = D.union && G.unions[D.union]; if (u) { const h = u.head === t; if (A.union !== D.union && n.union === D.union && c.g.k !== 'ban') add(u.n, h ? 45 + u.ia * .3 : 12 + u.ia * .25); if (h && A.union === D.union && c.g.k !== 'ban' && c.g.k !== 'free') add('Нарушен мир союза', 25 + u.ia * .2); if (c.g.k === 'ban' && n.union === D.union) add('Приговор сейма', -30 - u.ia * .3); }
  if (c.g.k === 'free') add('Сочувствие к восставшим', isGP(c.d) && n.per.ag > .4 ? -14 : 6); if (c.prom?.[t]) add('Обещанная награда', c.prom[t]); add('Цена вмешательства', o.reduce((s, x) => s + x[1], 0) > 0 ? -16 : 16); return { v: o.reduce((s, x) => s + x[1], 0), why: o };
}
export const ratio = c => sidePower(c.sa, c.a) / Math.max(1, sidePower(c.sd, c.d) * (1.12 + mods(N(c.d)).fort / 160));
export function joinSide(c, t, s) { if (c.sa.includes(t) || c.sd.includes(t)) return; c.und = c.und.filter(x => x !== t); const L = s === 'a' ? c.sa : c.sd, h = s === 'a' ? c.a : c.d, o = s === 'a' ? c.d : c.a; L.push(t, ...vassalsOf(t).filter(v => !c.sa.includes(v.t) && !c.sd.includes(v.t)).map(v => v.t)); addOp(h, t, 'helped', 18, .8); addTrust(h, t, 8); addOp(o, t, 'against', -18, 1); for (const k of ['nap', 'ally']) { const x = treaty(t, o, k); if (x) breakTreaty(x, t); } log('side', `${N(t).n} поддерживает: ${N(h).n}`, { l: isP(t) || isP(h) || isP(o) ? 2 : 0, n: t, p: c.p }); }
bus.on('support', (id, t, forT) => { const c = G.crises.find(x => x.id === id); if (c) joinSide(c, t, c.sa.includes(forT) ? 'a' : 'd'); });
export const swayCost = (n, t) => Math.round(18 + nPower(t) / Math.max(1, nPower(n.t)) * 8);
export function sway(c, by, t, gold) {   // склонить державу: влияние или золото
  const n = N(by), o = N(t); if (!n || !o || !c.und.includes(t)) return 'Нельзя'; const s = c.sa.includes(by) ? -1 : 1; if (gold) { const v = Math.round(Math.max(10 * G.infl, o.gross * 12)); if (n.gold < v) return 'Не хватает золота'; n.gold -= v; o.gold += v; } else { const v = swayCost(n, t); if (n.inf < v) return 'Не хватает влияния'; n.inf -= v; }
  (c.prom ||= {})[t] = (c.prom[t] || 0) + s * (gold ? 20 : 13 + n.ruler.s[1] * 1.5 + mods(n).dipRep); return '';
}
export function yieldCost(c, side) { return side === 'd' ? 8 + 6 * GOALS[c.g.k].sev : 10; }
export function resolve(c, res) {   // 'a' — требования приняты, 'd' — зачинщик отступил, 'c' — компромисс, 'x' — кризис распался
  const i = G.crises.indexOf(c); if (i < 0) return; G.crises.splice(i, 1); G.inbox = G.inbox.filter(q => q.cid !== c.id); const A = N(c.a), D = N(c.d); if (!A || !D) return; const l = isP(c.a) || isP(c.d) ? 2 : isGP(c.a) || isGP(c.d) ? 1 : 0;
  A.cd['tr_' + c.d] = D.cd['tr_' + c.a] = G.t + 120;
  if (res === 'a') { log('end', `${D.n} уступает. ${goalText(c)}`, { l, p: c.p, n: c.a }); D.prestige -= yieldCost(c, 'd'); A.prestige += 6; enforce(c, 1, .75); }
  else if (res === 'c') { log('end', `Компромисс: ${A.n} и ${D.n} договорились`, { l, p: c.p, n: c.a }); D.prestige -= 2; A.prestige += 1; enforce(c, .5, .4); addOp(c.d, c.a, 'demand', 8); }
  else if (res === 'd') { log('end', `${A.n} отступает от требований к державе ${D.n}`, { l, p: c.p, n: c.d }); A.prestige -= yieldCost(c, 'a'); D.prestige += 8; A.legit -= 4; if (c.g.k === 'free') { A.lib = 10; } } opFlush(); bus.emit('crisisEnd', c, res);
}
export function enforce(c, part = 1, ae = 1) {
  const A = N(c.a), D = N(c.d), g = c.g; if (!A || !D) return; const inU = A.union && A.union === D.union, u = inU && G.unions[A.union];
  switch (g.k) {
    case 'land': { let L = g.ps.filter(i => P(i).o === c.d); L.sort((x, y) => (P(y).cores.includes(c.a) - P(x).cores.includes(c.a)) || P(x).pop - P(y).pop); L = L.slice(0, Math.max(1, Math.ceil(L.length * part))); let v = 0; for (const i of L) { v += P(i).cores.includes(c.a) ? .4 : P(i).c === A.cul ? 1.4 : 2.2 + Math.sqrt(P(i).pop / Math.max(1, G.infl)) * .04; setOwner(i, c.a); } A.ae += v * 2.1 * ae; addOp(c.d, c.a, 'took', -12 - L.length * 5, .7, 80); if (u && u.head !== c.a) { u.ia -= 3; } break; }
    case 'vassal': if (part < 1) { sign('tribute', c.d, c.a, { v: D.gross * .12, end: G.t + 240 }); break; } setVassal(c.d, c.a); A.ae += (5 + D.provs.length * 1.1) * ae; addOp(c.d, c.a, 'took', -20, .8, 80); break;
    case 'free': freeVassal(c.a); A.prestige += 10; A.stab = Math.min(3, A.stab + 1); addOp(c.d, c.a, 'against', -25, 1); for (const v of c.sa) if (v !== c.a) { addOp(c.a, v, 'liberated', 30, .5); if (N(v)?.liege === c.d && part === 1) freeVassal(v); } break;
    case 'humble': D.prestige -= 22 * part; A.prestige += 14 * part; { const v = Math.max(0, Math.min(D.gold * .4, D.gross * 18)) * part; D.gold -= v; A.gold += v; } A.rivals = A.rivals.filter(x => x !== c.d); D.rivals = D.rivals.filter(x => x !== c.a); break;
    case 'ban': { const L = (g.ps || []).filter(i => P(i).o === c.d); for (const i of L.slice(0, Math.ceil(L.length * part))) { const own = P(i).cores.find(t => t !== c.d && N(t)?.union === A.union) || c.a; setOwner(i, own, { peace: true }); } if (u) { delete u.ban?.[c.d]; u.electors = u.electors.filter(t => t !== c.d || part < 1); u.ia += 6 * part; } D.prestige -= 20; break; }
    case 'liberate': { const L = g.ps.filter(i => P(i).o === c.d); if (L.length >= 1 && D.provs.length > L.length) { const cul = P(L[0]).c; const x = newNation({ n: rebelName(cul, L[0]), g: govFor(null, cul), cul, rel: P(L[0]).r, provs: L.slice(0, Math.max(1, Math.ceil(L.length * part))), tech: Object.keys(D.tech) }); addOp(x.t, c.a, 'liberated', 50, .4); sign('guarantee', c.a, x.t); log('born', `Рождается держава: ${x.n}`, { l: 1, n: x.t, p: x.cap }); } A.prestige += 8; A.ae += 2; break; }
    case 'throne': if (part < 1) { sign('marriage', c.a, c.d); break; } setVassal(c.d, c.a, 'union'); A.ae += (3 + D.provs.length * .7) * ae; A.prestige += 10; log('union', `Личная уния: ${A.n} и ${D.n}`, { l: 1, n: c.a, p: D.cap }); break;
    case 'faith': if (part === 1) convertNation(D, A.rel); else D.stab--; A.prestige += 8; A.ae += 3; break;
  } A.ae = Math.min(150, A.ae); G.mapV++; dirty(A); dirty(D);
}
export function toWar(c) { const i = G.crises.indexOf(c); if (i < 0) return; G.crises.splice(i, 1); G.inbox = G.inbox.filter(q => q.cid !== c.id); const w = { id: c.id, a: c.a, d: c.d, sa: c.sa, sd: c.sd, g: c.g, p: c.p, sc: 0, t0: G.t, ev: [], ext: {} }; G.wars.push(w); G.stat.wars++; for (const t of w.sa) for (const s of w.sd) for (const k of ['trade', 'nap', 'marriage', 'customs', 'ally']) { const x = treaty(t, s, k); if (x) drop(x); } combat.start(w); log('war', `Война: ${N(c.a).n} против ${N(c.d).n}`, { l: w.sa.includes(G.player) || w.sd.includes(G.player) ? 2 : isGP(c.a) || isGP(c.d) ? 1 : 0, p: c.p, n: c.a }); bus.emit('war', w); }
export function crisisTick() {
  for (const c of [...G.crises]) {
    const A = N(c.a), D = N(c.d); if (!A || !D || (c.g.k === 'land' && !c.g.ps.some(i => P(i).o === c.d)) || (c.g.k === 'free' && A.liege !== c.d)) { resolve(c, 'x'); continue; } c.sa = c.sa.filter(N); c.sd = c.sd.filter(N); c.und = c.und.filter(t => N(t) && !N(t).liege);
    c.heat += 4.2 + A.per.ag * 3 + (c.push || 0); const m = G.t - c.t0;
    for (const t of [...c.und]) { if (isP(t)) continue; if (!chance(.22)) continue; const s = stance(t, c).v; if (s > 32) joinSide(c, t, 'd'); else if (s < -32) joinSide(c, t, 'a'); }
    if (m >= 3 && chance(.16)) for (const [h, o] of [[A, c.d], [D, c.a]]) if (!isP(h.t) && c.und.length && h.inf > 60) { const t = best(c.und, x => nPower(x) - Math.abs(stance(x, c).v) * 5); if (t) sway(c, h.t, t); }
    const r = ratio(c), sev = GOALS[c.g.k].sev;
    if (m >= 4) {
      if (!isP(c.d) && r > 1.35 + D.per.ho * .5 + sev * .25 && chance(.03 + .06 * clamp(r - 1.4, 0, 2))) { if (isP(c.a) || !chance(.35)) { resolve(c, 'a'); continue; } resolve(c, 'c'); continue; }
      if (!isP(c.a) && r < 1.02 + (1 - A.per.ag) * .25 && chance(.14)) { resolve(c, 'd'); continue; }
      if (!isP(c.a) && !isP(c.d) && r > .95 && r < 1.5 && chance(.03)) { resolve(c, 'c'); continue; }
    }
    if (c.heat >= 100) { c.heat = 100; if (!isP(c.a) && r < 1 && chance(.7)) resolve(c, 'd'); else if (!isP(c.d) && r > 2.4 && chance(.7)) resolve(c, 'a'); else toWar(c); }
  }
  for (const n of nations()) n.wars = 0;
  for (const w of [...G.wars]) { if (!N(w.a) || !N(w.d) || (w.g.k === 'free' && N(w.a).liege !== w.d)) { G.wars.splice(G.wars.indexOf(w), 1); combat.end(w, 'x'); continue; } w.sa = w.sa.filter(N); w.sd = w.sd.filter(N); for (const t of [...w.sa, ...w.sd]) { N(t).wars++; }
    const q = combat.month(w); w.sc = clamp(w.sc + q.d, -100, 100); if (q.note) { w.ev.push([G.t, q.note]); if (w.ev.length > 12) w.ev.shift(); w.p = q.p || w.p; } for (const t of [w.a, w.d]) { const n = N(t); n.coh = clamp(n.coh - .05, 0, 100); }
    const y = (G.t - w.t0) / 12, A = N(w.a), D = N(w.d); if (w.sc >= 100) endWar(w, 'a'); else if (w.sc <= -100) endWar(w, 'd'); else if (y > 1 && w.sc > 55 && !isP(w.d) && chance(.08)) endWar(w, 'a'); else if (y > 1 && w.sc < -40 && !isP(w.a) && !isP(w.d) && chance(.08)) endWar(w, 'd'); else if (y > 4 && !isP(w.a) && !isP(w.d) && chance(.05)) endWar(w, w.sc > 30 ? 'c' : 'w'); else if (y > 12) endWar(w, w.sc > 35 ? 'c' : 'w'); }
}
export function endWar(w, res) {
  const i = G.wars.indexOf(w); if (i < 0) return; G.wars.splice(i, 1); const A = N(w.a), D = N(w.d), l = w.sa.includes(G.player) || w.sd.includes(G.player) ? 2 : 1; combat.end(w, res); A.cd['tr_' + w.d] = D.cd['tr_' + w.a] = G.t + 144; addOp(w.a, w.d, 'fought', -20, 1); addOp(w.d, w.a, 'fought', -20, 1);
  if (res === 'a') { log('peace', `Мир: победа — ${A.n}. ${goalText(w)}`, { l, p: w.p, n: w.a }); enforce(w, 1, 1.15); A.prestige += 12; D.prestige -= 15; D.coh -= 6; }
  else if (res === 'd') { log('peace', `Мир: ${D.n} отражает требования державы ${A.n}`, { l, p: w.p, n: w.d }); A.prestige -= 18; D.prestige += 14; A.coh -= 6; A.stab = Math.max(-3, A.stab - 1); const v = Math.max(0, Math.min(A.gold * .5, A.gross * 24)); A.gold -= v; D.gold += v; const L = A.provs.filter(p => P(p).cores.includes(w.d) || P(p).cl[w.d]); for (const p of L.slice(0, 3)) if (A.provs.length > 1) setOwner(p, w.d); if (w.g.k === 'free') A.lib = 5; }
  else if (res === 'c') { log('peace', `Мир: взаимные уступки, ${A.n} и ${D.n}`, { l, p: w.p, n: w.a }); enforce(w, .5, .8); }
  else log('peace', `Белый мир: ${A.n} и ${D.n}`, { l, p: w.p, n: w.a }); dirty(A); if (N(w.d)) dirty(D); opFlush(); G.lastWar = G.t; bus.emit('peace', w, res);
}
// переговоры о мире для игрока: примет ли противник
export function peaceEval(w, res) { const pa = w.sa.includes(G.player) ? 1 : -1, s = w.sc * pa, y = (G.t - w.t0) / 12; const win = (pa === 1 ? 'a' : 'd'); const v = res === win ? s - 55 + y * 2 : res === 'w' ? 8 + s * .4 + y * 3 - (s < -30 ? 40 : 0) : res === 'c' ? (pa === 1 ? s - 22 + y * 2 : 30 - s * .2 + y * 2) : 999; return Math.round(v); }
bus.on('mediate', (id, t) => { const c = G.crises.find(x => x.id === id), n = N(t); if (!c || !n) return; const v = (opinion(c.a, t) + opinion(c.d, t)) * .25 + mods(n).dipRep * 5 + n.ruler.s[1] * 5 + n.prestige * .2 + 8; if (chance(clamp(v / 70, .08, .85))) { addOp(c.a, t, 'mediated', 15, .7); addOp(c.d, t, 'mediated', 20, .7); n.prestige += 10; n.medi = (n.medi || 0) + 1; log('mediate', `${n.n} примиряет стороны: ${N(c.a).n} и ${N(c.d).n}`, { l: isP(t) ? 2 : 1, n: t, p: c.p }); resolve(c, 'c'); } else { c.heat = Math.max(10, c.heat - 25); if (isP(t)) log('mediate', 'Посредничество не удалось, но накал спал', { l: 2, p: c.p }); } });
export function coalitions() { for (const k in G.coal) if (!N(k) || N(k).ae < 24) { delete G.coal[k]; } for (const n of nations()) { if (n.ae < 34 || n.liege) continue; const can = G.year > 1450 || nations().some(x => has(x, 'coalition')); if (!can && n.ae < 60) continue; const L = Object.keys(neigh(n.t)).concat(G.gp).filter((t, i, a) => a.indexOf(t) === i && N(t) && t !== n.t && !N(t).liege && opinion(t, n.t) < -28 && !treaty(t, n.t, 'nap') && !isP(t)); if (L.length >= 3) { if (!G.coal[n.t]) log('coal', `Коалиция против державы ${n.n}: ${L.slice(0, 5).map(t => N(t).n).join(', ')}`, { l: isP(n.t) ? 2 : 1, n: n.t, p: n.cap }); G.coal[n.t] = L; } } }
