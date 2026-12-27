// Послы — фигуры на карте. Каждое действие державы за рубежом совершает посол, который едет по дорогам и морю.
import { G, W, N, P, rnd, chance, clamp, best, nations, isP, log, pname, bus, dist, year, neigh } from './core.js';
import { mods, has, envoyMax, dirty, nPower, setOwner, kill, provIncome } from './realm.js';
import { addOp, addTrust, opinion, evalDeal, applyDeal, counter, dealOk, R, opFlush, trust } from './diplo.js';
import { RELIGIONS } from '../data/lore.js';
import { TECHS } from '../data/techs.js';
export const MISSIONS = {
  deal: { n: 'Везёт договор', i: 'scroll-unfurled', inf: 5, w: 1 },
  improve: { n: 'Улучшить отношения', i: 'shaking-hands', inf: 8, w: 0, d: 'Посол остаётся при дворе: +2 к отношениям в месяц до предела, пока вы его не отзовёте. С ним переговоры мгновенны.' },
  spy: { n: 'Разведывательная сеть', i: 'spy', inf: 10, w: 0, d: 'Тайная сеть растёт каждый месяц. Она нужна для притязаний, кражи технологий, мятежей и раскрытия тайных договоров.' },
  claim: { n: 'Обосновать притязание', i: 'treasure-map', inf: 25, w: 8, prov: 1, d: 'Юристы находят старую грамоту: у вас появится повод требовать эту провинцию.' },
  bribe: { n: 'Подкупить курфюрста', i: 'swap-bag', inf: 20, w: 3, d: 'Золото меняет его голос на следующих выборах.' },
  preach: { n: 'Проповедь', i: 'prayer', inf: 15, w: 10, prov: 1, d: 'Обращает провинцию в вашу веру. Чужая держава может обидеться.' },
  stir: { n: 'Поддержать недовольных', i: 'fist', inf: 30, w: 5, prov: 1, net: 25, d: 'Волнения в чужой провинции резко растут. Нужна сеть 25.' },
  steal: { n: 'Похитить знания', i: 'open-book', inf: 25, w: 6, net: 30, d: 'Выкрасть технологию, которой у вас нет. Нужна сеть 30.' },
  expose: { n: 'Раскрыть тайны', i: 'magnifying-glass', inf: 15, w: 3, net: 15, d: 'Обнародовать тайные договоры и поссорить союзников. Нужна сеть 15.' },
  dig: { n: 'Добыть письма', i: 'envelope', inf: 15, w: 4, net: 18, d: 'Лазутчики ищут то, что двор предпочёл бы сжечь. Письмо пригодится на аудиенции, для шантажа или на продажу. Нужна сеть 18.' },
  integrate: { n: 'Интеграция вассала', i: 'puzzle', inf: 30, w: 0, d: 'Долгая работа при дворе вассала: со временем его земли войдут в вашу державу.' },
  settle: { n: 'Освоить земли', i: 'village', inf: 15, w: 14, prov: 1, d: 'Караван поселенцев ставит острог или факторию на ничейной земле рядом с вашими границами.' },
  mediate: { n: 'Посредничество', i: 'peace-dove', inf: 20, w: 3, d: 'Склонить стороны кризиса к мирному решению.' } };
// ---- дорога: узлы 1..N — провинции, N+1.. — морские зоны ----
const nodeXY = i => i <= W.N ? [W.prov[i].x, W.prov[i].y] : [W.seas[i - W.N - 1].x * 4, W.seas[i - W.N - 1].y * 4];
let nbrs = null; const TC = { plains: 1, hills: 1.35, mountains: 2.1, forest: 1.35, taiga: 1.7, steppe: 1, drylands: 1.15, desert: 1.6 };
function graph() { if (nbrs) return nbrs; nbrs = Array.from({ length: W.N + W.seas.length + 1 }, () => []); const L = (a, b, c) => { const [x, y] = nodeXY(a), [u, v] = nodeXY(b), d = Math.hypot(x - u, y - v); nbrs[a].push(b, d * c); nbrs[b].push(a, d * c); };
  for (let i = 1; i <= W.N; i++) { for (const j of W.adj[i]) if (j > i) L(i, j, (TC[W.prov[i].t] + TC[W.prov[j].t]) / 2 || 1.2); for (const j of W.str[i]) if (j > i) L(i, j, 1.2); for (const s of W.sadj[i]) { const [x, y] = nodeXY(i), [u, v] = nodeXY(W.N + s), d = Math.hypot(x - u, y - v) * .75 + 45; nbrs[i].push(W.N + s, d); nbrs[W.N + s].push(i, d * .8); } }
  for (let s = 1; s <= W.seas.length; s++) for (const z of W.seaAdj[s]) if (z > s) L(W.N + s, W.N + z, .5); return nbrs; }
const cache = new Map();
export const routeFor = (a, b, pen) => pen ? astar(a, b, pen) : path(a, b);
export function path(a, b) { const key = a * 4096 + b; if (cache.has(key)) return cache.get(key); const r = astar(a, b); if (cache.size > 5000) cache.clear(); cache.set(key, r); return r; }
function astar(a, b, pen) {
  const g = graph(), n = g.length, D = new Float64Array(n).fill(1e9), pr = new Int32Array(n), H = []; const [tx, ty] = nodeXY(b); const h = i => { const [x, y] = nodeXY(i); return Math.hypot(x - tx, y - ty) * .5; };
  const push = (k, v) => { let i = H.length; H.push([k, v]); while (i) { const p = i - 1 >> 1; if (H[p][0] <= k) break; H[i] = H[p]; i = p; } H[i] = [k, v]; }; const pop = () => { const r = H[0], l = H.pop(); if (H.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= l[0]) break; H[i] = H[c]; i = c; } H[i] = l; } return r; };
  D[a] = 0; push(h(a), a); while (H.length) { const [, i] = pop(); if (i === b) break; const e = g[i]; for (let q = 0; q < e.length; q += 2) { const j = e[q], d = D[i] + e[q + 1] * (pen ? pen(j) : 1); if (d < D[j] - 1e-6) { D[j] = d; pr[j] = i; push(d + h(j), j); } } }
  let r = null; if (D[b] < 1e9) { r = { n: [b], len: D[b] }; let i = b; while (i !== a) { i = pr[i]; r.n.unshift(i); } r.pts = r.n.map(nodeXY); r.w = r.n.map(i => i > W.N ? 1 : 0); let L = 0; r.cum = [0]; for (let q = 1; q < r.n.length; q++) { L += D[r.n[q]] - D[r.n[q - 1]]; r.cum.push(L); } }
  return r;
}
export const speed = n => 105 * (1 + (mods(n).envoySpeed + (P(n.cap).b.includes('road') ? 15 : 0)) / 100) * (year() > 1850 ? 3 : year() > 1500 ? 1.6 : 1);   // условных пикселей в месяц
export const travel = (n, a, b) => { const p = path(a, b); return p ? Math.max(1, Math.ceil(p.len / speed(n))) : 99; };
export const agentsOf = t => G.agents.filter(a => a.n === t);
export const freeEnvoys = n => envoyMax(n) - G.agents.reduce((s, a) => s + (a.n === n.t ? 1 : 0), 0);
export const resident = (a, b) => G.agents.find(x => x.n === a && x.to === b && x.st === 'work' && x.k === 'improve');
export const missionCost = (n, k) => Math.round(MISSIONS[k].inf * (1 + (n.provs.length > 20 ? .2 : 0)));
export function canSend(n, k, to, prov) {
  const M = MISSIONS[k]; if (!M) return 'Нет такого поручения'; if (freeEnvoys(n) <= 0) return 'Нет свободных послов'; if (n.inf < missionCost(n, k)) return 'Не хватает влияния'; const o = to && N(to);
  if (k === 'settle') { if (P(prov).o) return 'Земля уже занята'; if (!W.near[prov].some(q => P(q).o === n.t) && !(G.year > 900 && W.over[prov].some(q => P(q).o === n.t))) return 'Слишком далеко от границ'; if (n.gold < settleCost(n, prov)) return 'Не хватает золота'; if (G.agents.some(a => a.k === 'settle' && a.n === n.t && a.p === prov)) return 'Поселенцы уже в пути'; } else if (k !== 'preach' && k !== 'mediate' && (!o || to === n.t)) return 'Нужна чужая держава'; if (M.net && (R(n.t, to).net || 0) < M.net) return `Нужна сеть ${M.net}`;
  if (k === 'claim') { if (P(prov).cl[n.t] || P(prov).cores.includes(n.t)) return 'Притязание уже есть'; if (!W.near[prov].some(q => P(q).o === n.t) && !W.over[prov].some(q => P(q).o === n.t)) return 'Только соседние земли'; }
  if (k === 'preach' && P(prov).r === n.rel) return 'Уже единоверцы'; if (k === 'bribe') { const u = o.union && G.unions[o.union]; if (!u || !u.electors.includes(to)) return 'Не курфюрст'; if (n.union !== o.union) return 'Вы не член союза'; if (n.gold < bribeCost(n, o)) return 'Не хватает золота'; }
  if (k === 'integrate') { if (o.liege !== n.t) return 'Не ваш вассал'; if (opinion(to, n.t) < 50) return 'Нужны отношения от +50'; if (o.union && G.unions[o.union].head !== n.t) return `Члена союза защищает ${G.unions[o.union].n}`; if (o.union && G.unions[o.union].reforms.includes('peace') && !G.unions[o.union].reforms.includes('hereditary')) return 'Союзный мир хранит малых членов'; if (G.t - (o.vt ||= G.t) < 240) return `Рано: присяге должно быть 20 лет`; } if ((k === 'improve' || k === 'spy' || k === 'integrate') && G.agents.some(a => a.n === n.t && a.to === to && a.k === k)) return 'Посол уже там';
  return '';
}
export const bribeCost = (n, o) => Math.round(Math.max(8 * G.infl, o.gross * 14));
export const settleCost = (n, i) => Math.round((14 + W.prov[i].w * 6) * G.infl);
export function send(n, k, o = {}) {
  if (!o.free) { const e = k === 'deal' ? (freeEnvoys(n) <= 0 ? 'Нет свободных послов' : n.inf < missionCost(n, k) ? 'Не хватает влияния' : '') : canSend(n, k, o.to, o.p); if (e) return e; n.inf -= missionCost(n, k); }
  const dst = o.p || N(o.to)?.cap; if (!dst) return 'Нет цели'; const p = path(n.cap, dst); if (!p) return 'Туда не добраться';
  if (k === 'bribe') { const c = bribeCost(n, N(o.to)); n.gold -= c; o.v = c; }
  if (k === 'settle') n.gold -= settleCost(n, o.p);
  G.agents.push({ id: G.uid++, n: n.t, k, to: o.to || null, p: o.p || null, from: n.cap, at: dst, d: 0, L: p.len, st: 'go', w: 0, t: G.t, deal: o.deal || null, cid: o.cid || null, v: o.v || 0 }); return '';
}
export function recall(a) { if (a.st === 'back') return; a.k0 = a.k; if (a.st === 'work') { a.st = 'back'; a.d = 0; const n = N(a.n), p = path(a.at, n.cap); a.from = a.at; a.at = n.cap; a.L = p ? p.len : 1; } else { a.st = 'back'; const p = path(a.at, a.from); const t = a.from; a.from = a.at; a.at = t; a.d = Math.max(0, a.L - a.d); a.L = p ? p.len : a.L; } }
export function agentXY(a, f = 0) { const p = path(a.from, a.at); if (!p) return null; if (a.st === 'work') return { x: p.pts[p.pts.length - 1][0], y: p.pts[p.pts.length - 1][1], sea: 0, done: 1 }; const d = clamp(a.d + (f ? speed(N(a.n)) * f : 0), 0, p.len); let i = 1; while (i < p.cum.length - 1 && p.cum[i] < d) i++; if (p.pts.length < 2) return { x: p.pts[0][0], y: p.pts[0][1], sea: 0 }; const k = (d - p.cum[i - 1]) / Math.max(1e-6, p.cum[i] - p.cum[i - 1]); return { path: p, i, k, sea: p.w[i] || p.w[i - 1] }; }
const say = (a, t, l = 1, pr) => { if (isP(a.n) || isP(a.to)) log('envoy', t, { l, p: pr || a.p || N(a.to)?.cap, n: isP(a.n) ? a.to : a.n }); };
export function agentsTick() {
  for (const a of [...G.agents]) {
    const n = N(a.n); if (!n) { G.agents.splice(G.agents.indexOf(a), 1); continue; }
    if (a.st === 'back') { a.d += speed(n); if (a.d >= a.L) G.agents.splice(G.agents.indexOf(a), 1); continue; }
    if (a.st === 'go') { if (a.hold > G.t) continue; if (a.to && !N(a.to)) { recall(a); continue; } a.d += speed(n); if (a.d >= a.L) { a.st = 'work'; a.w = 0; if (a.k === 'improve') say(a, `Посол прибыл ко двору: ${N(a.to).n}`); } else continue; }
    if (a.to && !N(a.to) || a.back) { recall(a); continue; } a.w++; const o = a.to && N(a.to), M = MISSIONS[a.k], sk = n.ruler.s[1];
    switch (a.k) {
      case 'improve': { const cap = 25 + sk * 3 + mods(n).dipRep * 2; const m = R(a.to, a.n).m.improve; if ((m ? m[0] : 0) < cap) addOp(a.to, a.n, 'improve', 1.2 + sk * .12, .9, cap); if (a.w % 6 === 0) { addTrust(a.to, a.n, .8); addTrust(a.n, a.to, .3); } break; }
      case 'spy': { const r = R(a.n, a.to); r.net = clamp((r.net || 0) + clamp(1.4 + (mods(n).spy - mods(o).counterspy) * .03 + sk * .1, .3, 4), 0, 100); if (chance(.006 * clamp(1 + mods(o).counterspy / 30 - mods(n).spy / 40, .3, 3))) { r.net *= .4; addOp(a.to, a.n, 'spy', -14, 1.5); n.prestige -= 2; say(a, `${o.n}: пойман соглядатай (${n.n})`, 2); if (!isP(a.n)) recall(a); } break; }
      case 'integrate': { if (o.liege !== a.n || opinion(a.to, a.n) < 0) { say(a, `Интеграция прервана: ${o.n}`, 2); recall(a); break; } o.int = (o.int || 0) + (1 + mods(n).integ / 100 + sk * .08) / (3.2 + o.provs.length * .55); if (o.int >= 100) { log('integ', `${o.n} входит в состав державы: ${n.n}`, { l: isP(a.n) ? 2 : 1, p: o.cap, n: a.n }); for (const i of [...o.provs]) setOwner(i, a.n, { core: chance(.5), peace: true, ctl: 60 }); n.ae += 4; n.prestige += 5; recall(a); } break; }
      default: if (a.w >= M.w) { finish(a, n, o); if (a.st !== 'back') recall(a); }
    }
  }
}
function finish(a, n, o) {
  const sk = n.ruler.s[1];
  switch (a.k) {
    case 'deal': if (a.deal) deliver(a.deal); break;
    case 'dig': { R(a.n, a.to).net -= 12; if (chance(.62 + sk * .04)) bus.emit('dig', a.n, a.to); else say(a, `Тайник пуст: ${o.n}`); break; }
    case 'claim': { P(a.p).cl[a.n] = G.t; n.ae += 1; addOp(a.to, a.n, 'demand', -6, 1); say(a, `Притязание обосновано: ${pname(a.p)} (${n.n})`, isP(a.to) ? 2 : 1); break; }
    case 'bribe': { const u = o.union && G.unions[o.union]; if (u) { const b = (u.br ||= {}); (b[a.to] ||= {})[a.n] = (b[a.to][a.n] || 0) + 22 * (1 + mods(n).bribe / 100); addOp(a.to, a.n, 'bribe', 12, 1.2); say(a, `${o.n}: курфюрст принял дар и обещает подумать`); } break; }
    case 'preach': { const p = P(a.p), z = RELIGIONS[n.rel].z, q = .3 + z * .1 + mods(n).conv * .004 + (p.o === a.n ? .2 : 0) + sk * .02 - (RELIGIONS[p.r].z > 1 ? .2 : 0); if (chance(q)) { p.r = n.rel; G.mapV++; n.prestige += 1.5; say(a, `${pname(a.p)} принимает веру: ${RELIGIONS[n.rel].n}`); } else say(a, `Проповедь не нашла отклика: ${pname(a.p)}`); if (p.o !== a.n && p.o) addOp(p.o, a.n, 'heretic', -8, 1); break; }
    case 'settle': { const p = P(a.p); if (p.o) { say(a, `Поселенцев опередили: ${pname(a.p)}`); n.gold += settleCost(n, a.p) * .5; break; } setOwner(a.p, a.n, { core: true, peace: true, ctl: 40 }); if (chance(.35)) p.c = n.cul; if (chance(.3)) p.r = n.rel; p.pop = Math.max(p.pop, 6); n.prestige += 1; say(a, `Новые земли освоены: ${pname(a.p)}`, 2); break; }
    case 'stir': { const p = P(a.p); R(a.n, a.to).net -= 25; p.unr = clamp(p.unr + 6, 0, 15); p.rev = (p.rev || 0) + 25; if (chance(.35)) { addOp(a.to, a.n, 'spy', -20, 1.2); say(a, `Раскрыто: ${n.n} раздувает смуту — ${pname(a.p)}`, 2); } else say(a, `Смута разгорается: ${pname(a.p)}`); break; }
    case 'steal': { R(a.n, a.to).net -= 30; const L = Object.keys(o.tech).filter(t => !n.tech[t] && TECHS[t].req.every(q => n.tech[q])); if (L.length) { const t = best(L, x => -TECHS[x].cost); n.rp += TECHS[t].cost * .5; n.res = t; say(a, `Похищены чертежи: ${TECHS[t].n}`); } else say(a, 'Красть нечего: мы знаем не меньше'); break; }
    case 'expose': { R(a.n, a.to).net -= 15; const s = G.treaties.filter(x => x.secret && (x.a === a.to || x.b === a.to)); for (const x of s) { x.secret = 0; if (x.k === 'part' && N(x.tg)) for (const q of [x.a, x.b]) addOp(x.tg, q, 'betrayed', -45, .8); const y = x.a === a.to ? x.b : x.a; for (const r of [...N(y)?.rivals || [], ...o.rivals]) { addOp(r, y, 'against', -15, 1); addOp(r, a.to, 'against', -15, 1); } } o.prestige -= 4 + s.length * 6; say(a, s.length ? `Тайны раскрыты: ${o.n} уличена в тайных договорах` : `${o.n}: тайных договоров не найдено, но слухи пущены`); break; }
    case 'mediate': bus.emit('mediate', a.cid, a.n); break;
  } opFlush();
}
// Договор доставлен: ИИ оценивает, игроку приходит окно предложения
export function deliver(d) {
  const A = N(d.a), B = N(d.b); if (!A || !B) return; const e = dealOk(d); if (isP(d.b)) { if (!e && G.auto.deal && petty(d)) { const y = evalDeal(d).v >= 0; if (y) applyDeal(d); else B.cd['no_' + d.a] = G.t + 18; log('deal', `Канцлер ${y ? 'принял' : 'отклонил'} предложение: ${A.n}`, { l: 2, n: d.a, p: A.cap }); return y ? 'yes' : 'no'; } if (!e) G.inbox.push({ id: G.uid++, k: 'deal', d, t: G.t, till: G.t + 6 }); bus.emit('inbox'); return; }
  if (e) { if (isP(d.a)) log('deal', `${B.n}: переговоры сорваны (${e.toLowerCase()})`, { l: 2, n: d.b, p: B.cap }); return 'void'; }
  const v = evalDeal(d); if (isP(d.a) && v.v < 0 && v.v > -110 && !G.auto.aud) { G.inbox = G.inbox.filter(q => q.k !== 'audience' || q.d.b !== d.b); G.inbox.push({ id: G.uid++, k: 'audience', d, t: G.t, till: G.t + 9 }); log('deal', `${B.n}: двор колеблется и готов выслушать посла`, { l: 2, n: d.b, p: B.cap }); bus.emit('inbox'); return 'aud'; } if (v.v >= 0) { applyDeal(d); if (isP(d.a)) log('deal', `${B.n} принимает предложение`, { l: 2, n: d.b, p: B.cap }); return 'yes'; }
  B.cd['no_' + d.a] = G.t + 18; if (isP(d.a)) { const c = counter(d); if (c) { G.inbox.push({ id: G.uid++, k: 'counter', d: c, t: G.t, till: G.t + 8 }); log('deal', `${B.n} отвечает встречным предложением`, { l: 2, n: d.b, p: B.cap }); bus.emit('inbox'); return 'counter'; } log('deal', `${B.n} отклоняет предложение: ${v.why.filter(x => x[1] < 0).slice(0, 2).map(x => x[0].toLowerCase()).join(', ')}`, { l: 2, n: d.b, p: B.cap }); }
  else if (v.v < -45) addOp(d.a, d.b, 'refused', -3, 1, 12); return 'no';
}
// Игрока не заваливают мелочами: рядовые просьбы не чаще раза в год-полтора, и только от тех, кто что-то значит
const SMALL = ['marriage', 'trade', 'nap', 'pass']; export const petty = d => d.m.length > 0 && d.m.every(c => SMALL.includes(c.k)) && !d.gb.length;
function worth(d) { const n = N(d.a), p = petty(d), k = p ? 'po' : 'pi'; if (d.thr) return true; if (G.inbox.filter(q => q.k === 'deal').length >= 2 || G.t < (G[k] || 0)) return false; const near = neigh(d.b)[d.a]; if (p && nPower(d.a) < nPower(d.b) * (near ? .08 : .25)) return false; G[k] = G.t + (p ? 10 + Math.floor(rnd() * 9) : 5); return true; }
export function offer(d) { const n = N(d.a), e = dealOk(d); if (e) return e; if (isP(d.b) && !isP(d.a) && !worth(d)) return 'Не время'; const r = resident(d.a, d.b); if (r) { if (n.inf < 5) return 'Не хватает влияния'; n.inf -= 5; return { r: deliver(d) }; } const s = send(n, 'deal', { to: d.b, deal: d }); return s || { r: 'sent' }; }
