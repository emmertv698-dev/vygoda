// Державы и провинции: модификаторы, доходы, население, сплочённость, создание и распад государств.
import { tOf, natChanged, vassalsOf, G, W, N, P, rnd, ri, chance, pick, clamp, sum, best, nations, isP, log, bus, pname, dist, roman, era, weighted } from './core.js';
import { TECHS, EFFECT_NAMES } from '../data/techs.js';
import { GOV } from '../data/nations.js';
import { CULTURES, NAMES, namesFor } from '../data/cultures.js';
import { RELIGIONS, GOODS, BUILDINGS, TRAITS, REFORMS } from '../data/lore.js';
const KEYS = Object.keys(EFFECT_NAMES);
export const has = (n, u) => !!n.un[u];                       // открыта ли возможность технологией
export function mods(n) { if (n.md) return n.md; return n.md = calc(n); }
export function dirty(n) { n.md = null; }
function calc(n) {
  const m = {}; for (const k of KEYS) m[k] = 0;
  const add = e => { for (const k in e) if (k in m) m[k] += e[k]; };
  for (const t in n.tech) add(TECHS[t].e);
  const g = GOV[n.g]; m.govCap += g.cap; m.legit += g.legit; m.admin += g.admin;
  if (n.ruler) for (const t of n.ruler.tr) add(TRAITS[t][2]);
  if (RELIGIONS[n.rel]) add(RELIGIONS[n.rel].e);
  m.unrest -= n.stab * 1.2; m.tax += n.stab * 3; m.dipRep += n.prestige > 60 ? 1 : n.prestige < -30 ? -1 : 0;
  m.legitUnrest = (50 - n.legit) / 18; m.unrest += m.legitUnrest;
  if (n.union) { const u = G.unions[n.union]; if (u) { if (u.reforms.includes('peace')) m.unrest -= 2; if (u.reforms.includes('eternal')) { m.tax += 10; m.research += 10; } if (u.reforms.includes('union')) { m.tax += 15; m.research += 15; m.trade += 20; } if (u.head === n.t) { if (u.reforms.includes('crown')) m.prestige += 15; if (u.reforms.includes('chancery')) m.envoys += 1; } } }
  // образование: библиотеки и университеты с убывающей отдачей
  let rs = 0, inf = 0, pre = 0, cul = 0; for (const i of n.provs) for (const b of P(i).b) { const e = BUILDINGS[b].e; rs += e.research || 0; inf += e.influence || 0; pre += e.prestige || 0; cul += e.culture || 0; if (e.power) m.power += e.power / Math.sqrt(n.provs.length); }
  m.research += 45 * (1 - Math.exp(-rs / 32)); m.bInf = inf; m.bPre = Math.min(pre, .8);
  for (const k in n.boost) if (k in m) m[k] += n.boost[k].v;
  if (n.golden > G.t) { m.tax += 12; m.research += 12; m.prestige += 10; }
  return m;
}
export const popCap = i => { const s = W.prov[i], p = P(i), n = p.o && N(p.o), g = n ? mods(n).growth : 0; const w = [0, .55, 1, 1.5, 2.05, 2.7, 3.5][s.w] || .55; return Math.pow(Math.min(s.a, 60000) / 1000, .9) * s.f * 15 * w * Math.exp(g / 45) * (n ? 1 : .5) * (1 + (p.b.includes('farm') ? .15 : 0) + (p.dev || 0) * .06); };
export const goodVal = i => GOODS[P(i).good][2];
// месячный доход провинции
export function provIncome(i, n = N(P(i).o)) {
  const p = P(i), m = mods(n); let bt = 0, bp = 0, btr = 0; for (const b of p.b) { const e = BUILDINGS[b].e; bt += e.tax || 0; bp += e.prod || 0; btr += e.trade || 0; }
  const eff = p.ctl / 100 * (1 - p.aut / 100), q = Math.pow(p.pop, .8);
  return { tax: q * .013 * (1 + (m.tax + bt) / 100) * eff, prod: q * .0062 * goodVal(i) * (1 + (m.prod + bp) / 100) * (.35 + .65 * eff), trade: q * .0045 * (W.prov[i].co ? 1.35 : 1) * (1 + (m.trade + btr) / 100) * (.4 + .6 * eff) };
}
const LW = new Proxy([], { get: (t, i) => t[i] ??= clamp(.3 + W.prov[i].a / 42000, .34, .8) });   // мелкое имперское графство управляется легче, чем степь
export const load = n => { let s = 0; for (const i of n.provs) { const p = P(i); s += LW[i] + Math.min(1.4, p.pop / 700 / Math.max(1, Math.pow(G.infl, .35))) + (p.c === n.cul ? 0 : .22); } return s; };
export const power = n => {   // отвлечённая мощь державы: входной параметр для будущего боевого модуля
  const m = mods(n); let s = 0; for (const i of n.provs) { const p = P(i); s += p.pop * (.35 + .65 * p.ctl / 100) * (p.c === n.cul ? 1 : .8); }
  return Math.pow(Math.max(1, s), .7) * (1 + m.power / 100) * (.55 + .45 * n.mil) * (.55 + n.coh / 220) * (1 + n.stab * .03) * (n.boostPow || 1);
};
export const nPower = t => { const n = N(t); if (!n) return 0; if (n.pwT !== G.t) { n.pw = power(n); n.pwT = G.t; } return n.pw; };
export { vassalsOf };
export const circles = t => { const n = N(t), u = n?.union && G.unions[n.union]; return u && u.head === t && u.reforms.includes('circles') ? sum(u.members, m => m === t ? 0 : nPower(m)) * .25 : 0; };
export const blocPower = t => nPower(t) + circles(t) + sum(vassalsOf(t), v => nPower(v.t) * (v.lib < 50 ? .6 : .2));
export const envoyMax = n => 2 + mods(n).envoys + (n.provs.length > 25 ? 1 : 0);
export const buildCost = (n, b) => Math.round(BUILDINGS[b].c * G.infl * (1 + mods(n).build / 100));
export const canBuild = (i, b) => { const p = P(i), n = N(p.o), d = BUILDINGS[b]; return n && !p.b.includes(b) && (!d.u || has(n, d.u)) && (!d.coast || W.prov[i].co) && (!d.cap || n.cap === i) && p.b.length + (p.bq ? 1 : 0) < slots(i); };
export const slots = i => clamp(2 + Math.floor(W.prov[i].w * .8) + Math.floor((G.year) / 330) + (P(i).dev || 0), 2, 14);
export function build(i, b) { const p = P(i), n = N(p.o), c = buildCost(n, b); if (!canBuild(i, b) || p.bq || n.gold < c) return false; n.gold -= c; p.bq = { b, t: G.t + 10 + Math.round(BUILDINGS[b].c / 25) }; return true; }
export const devCost = (n, i) => Math.round(40 * G.infl * (1 + (P(i).dev || 0) * .6));
export function develop(i) { const p = P(i), n = N(p.o), c = devCost(n, i); if (n.gold < c || n.adm < 25) return false; n.gold -= c; n.adm -= 25; p.dev = (p.dev || 0) + 1; p.ctl = Math.min(100, p.ctl + 6); return true; }

// ---------- провинции меняют хозяина ----------
export function setOwner(i, t, o = {}) {
  const p = P(i), old = p.o; if (old === t) return;
  if (old && N(old)) { const n = N(old); n.provs.splice(n.provs.indexOf(i), 1); dirty(n); if (!o.quiet) n.lost = G.t; }
  p.o = t || null; p.bq = null; p.occ = null; p.sg = null; p.unr = o.peace ? 1 : 3; p.rev = 0; p.sep = o.core || (t && p.cores.includes(t)) ? 0 : 1; p.ctl = o.ctl ?? (o.peace ? 55 : 35); p.aut = o.aut ?? 30;
  if (t && N(t)) { const n = N(t); n.provs.push(i); dirty(n); if (o.core && !p.cores.includes(t)) p.cores.push(t); delete p.cl[t]; }
  G.mapV++; if (old && N(old)) { const n = N(old); if (!n.provs.length) kill(old, t); else if (n.cap === i) { n.cap = best(n.provs, q => P(q).pop * (P(q).c === n.cul ? 2 : 1)); n.coh = clamp(n.coh - 12, 0, 100); if (isP(old)) log('cap', `Столица перенесена: ${pname(n.cap)}`, { l: 2, p: n.cap, n: old }); } }
}
export function kill(t, by) {
  const n = N(t); if (!n) return; bus.emit('death', t, by);
  G.grave.push({ n: n.n, y: G.year, c: n.c, by: by && N(by) ? N(by).n : null, f: n.born }); delete G.nations[t]; natChanged(); delete G.rel[t]; for (const k in G.rel) delete G.rel[k][t];
  G.treaties = G.treaties.filter(x => x.a !== t && x.b !== t); G.tv++;
  for (const v of nations()) { if (v.liege === t) { v.liege = null; v.sub = null; natChanged(); } v.rivals = v.rivals.filter(r => r !== t); }
  for (const a of G.agents) if (a.to === t) a.back = true; G.agents = G.agents.filter(a => a.n !== t);
  for (const k in G.unions) { const u = G.unions[k]; u.members = u.members.filter(x => x !== t); u.electors = u.electors.filter(x => x !== t); }
  if (t === G.player) { G.over = { win: false, y: G.year }; bus.emit('over'); }
}
let tagN = 0;
export const COLORS = ['#a0522d', '#4682b4', '#6b8e23', '#b8860b', '#8b5a8c', '#2e8b7a', '#c1693c', '#7b68b0', '#5f8a5f', '#b04a5a', '#4f7fa8', '#a89a3a', '#8a4b6b', '#3f8f9f', '#b0703f', '#6f7fbf', '#7fa84f', '#c08f8f', '#5a6f8a', '#9f8f5f', '#d08850', '#5fae9f', '#a05fa0', '#6fa0d0', '#c9a050', '#7a9a7a'];
export const EMBL = { celtic: ['triquetra', 'boar', 'stag-head', 'harp'], germanic: ['wolf-head', 'raven', 'eagle-head', 'bear-head', 'lion'], norse: ['raven', 'drakkar', 'battle-axe'], slavic: ['sun', 'bear-head', 'eagle-head', 'trident', 'mounted-knight'], romance: ['fleur-de-lys', 'lion', 'castle', 'tower-flag', 'eagle-emblem'], italic: ['eagle-emblem', 'laurels', 'wolf-head'], turkic: ['wolf-head', 'falcon-moon', 'bow-arrow', 'horse-head'], steppe: ['horse-head', 'bow-arrow', 'sun'], arabic: ['crescent-blade', 'samara-mosque', 'crossed-sabres', 'star-altar'], iranian: ['lion', 'sun', 'fire-shrine', 'horse-head'], indic: ['chakram', 'elephant', 'lotus-flower', 'tiger-head', 'sun'], dravidian: ['tiger', 'elephant', 'lotus', 'boar'] };
export function rulerName(n, f) {
  const C = CULTURES[n.cul], L = NAMES[C.nm]; f = f ?? chance(.08); const nm = pick(f ? L.f : namesFor(C.nm, G.year)); n.nm[nm] = (n.nm[nm] || 0) + 1; const k = n.nm[nm]; return { n: nm + (k > 1 ? ' ' + roman(k) : ''), f: f ? 1 : 0 };
}
export function newRuler(n, o = {}) {
  const r = rulerName(n, o.n ? (o.f || /^(Динамия|Пифодорида|Кандака|Медб|Дидда)/.test(o.n) ? 1 : 0) : o.f), T = Object.keys(TRAITS), tr = [pick(T)]; if (chance(.45)) { const u = pick(T); if (!tr.includes(u)) tr.push(u); }
  const s = () => clamp(Math.round(rnd() * 3 + rnd() * 3 + (o.b || 0)), 0, 6);
  return { n: o.n || r.n, f: r.f, a: o.a ?? ri(18, 42), s: [s(), s(), s()], tr, since: G.t };
}
export function newNation(o) {
  let t = o.t; if (!t) do t = 'X' + (G.tagN = (G.tagN || 0) + 1); while (G.nations[t]);
  const n = { t, n: o.n, c: o.c || pick(COLORS), g: o.g || 'kingdom', e: o.e || pick(EMBL[CULTURES[o.cul].g] || ['edged-shield', 'sun', 'lion', 'crown', 'tower-flag', 'horse-head']), cul: o.cul, rel: o.rel, cap: o.cap || o.provs[0], provs: [], born: G.year, liege: o.liege || null, sub: o.liege ? 'vassal' : null, lib: 20,
    gold: (o.gold ?? 40) * G.infl, inf: 60, adm: 60, prestige: o.prestige || 5, legit: 60, stab: o.stab ?? 1, coh: o.coh ?? 85, mil: 1, tech: {}, un: {}, res: null, rp: 0, rivals: [], nm: {}, boost: {}, union: null, ae: 0, glory: 0, ruler: null, heir: null, gross: .6 * G.infl, net: 0, inc: { tax: 0, prod: 0, trade: 0 }, exp: { admin: 0, mil: 0, envoys: 0, build: 0 }, over: 0, wars: 0, div: 0, per: { ag: rnd(), tr: rnd(), pi: rnd(), ho: rnd() }, hist: [], cd: {}, md: null, tax: 1 };
  G.nations[t] = n; natChanged(); G.rel[t] = {}; for (const id of o.tech || []) learn(n, id, true);
  for (const i of o.provs) { setOwner(i, t, { core: true, peace: true, ctl: 80, aut: 10, quiet: true }); }
  n.ruler = newRuler(n, o.ruler || {}); if (o.ruler?.n) { n.ruler.n = o.ruler.n; } newHeir(n, .7); G.mapV++; return n;
}
export const elective = n => GOV[n.g].term || GOV[n.g].elect;
export function newHeir(n, p = .5) { n.heir = !elective(n) && chance(p) ? { ...newRuler(n, { a: ri(0, 18) }), cl: ri(35, 95) } : null; }
export function learn(n, id, q) { if (n.tech[id]) return; n.tech[id] = 1; for (const u of TECHS[id].u) n.un[u] = 1; dirty(n); if (!q) bus.emit('tech', n, TECHS[id]); }
export function rebelName(cul, prov, exclude = new Set()) {
  const C = CULTURES[cul], used = new Set(nations().map(n => n.n)); const c = C.reb.filter(x => !used.has(x)); if (c.length && chance(.85)) return pick(c);
  if (G.year > 600 && !used.has(C.realm)) return C.realm; const f = G.year < 500 ? 'Держава' : G.year < 1500 ? pick(['Княжество', 'Герцогство', 'Графство']) : G.year < 1800 ? 'Герцогство' : 'Республика', nm = `${f} ${pname(prov)}`; return used.has(nm) ? `Вольный ${pname(prov)}` : nm;
}
export const govFor = (n0, cul) => { const y = G.year; if (y > 1920) return chance(.7) ? 'democracy' : 'dictatorship'; if (y > 1820) return chance(.5) ? 'constitutional' : 'republic'; const g = CULTURES[cul].g; if (n0 && n0.g === 'horde' || (g === 'steppe' && y < 700)) return 'horde'; if (['germanic', 'slavic', 'baltic', 'uralic', 'celtic', 'norse', 'berber'].includes(g) && y < 550) return 'tribe'; return y > 550 && y < 1500 && chance(.5) ? 'duchy' : 'kingdom'; };

// ---------- распад ----------
export function clusters(n, keepCap = true) {   // связные группы провинций по регионам и культурам, без столичного ядра
  const seen = new Set(), out = [], cg = i => W.prov[i].g; if (keepCap) { const lim = Math.max(3, Math.floor(n.provs.length * .3)); const q = [n.cap]; seen.add(n.cap); while (q.length && seen.size < lim) { const i = q.shift(); for (const j of W.near[i]) if (P(j).o === n.t && !seen.has(j) && (cg(j) === cg(n.cap) || P(j).c === n.cul) && seen.size < lim) { seen.add(j); q.push(j); } } }
  for (const i of n.provs) { if (seen.has(i)) continue; const c = [i], q = [i]; seen.add(i); const mx = ri(7, 22); while (q.length && c.length < mx) { const a = q.shift(); for (const j of W.near[a]) if (P(j).o === n.t && !seen.has(j) && (cg(j) === cg(i) || CULTURES[P(j).c].g === CULTURES[P(i).c].g) && c.length < mx) { seen.add(j); c.push(j); q.push(j); } } out.push(c); }
  return out;
}
export function fragment(n, sev = .65) {
  const cl = clusters(n), born = []; const name0 = n.n; let east = null;
  if (n.t === 'ROM' && G.year > 250 && !n.eastDone) {   // раздел Рима: Восток живёт своей судьбой
    const e = n.provs.filter(i => ['graecia', 'thracia', 'anatolia', 'syria', 'aegyptus', 'armenia'].includes(W.prov[i].g)); if (e.length > 14) { const cap = e.find(i => W.prov[i].n[0] === 'Византий') || e[0];
      east = newNation({ n: 'Восточный Рим', c: '#7f2f8f', g: 'empire', e: 'eagle-emblem', cul: 'greek', rel: n.rel, provs: e, cap, tech: Object.keys(n.tech), coh: 96, gold: 400 / Math.max(1, G.infl) + 200, prestige: 40, stab: 2 }); n.eastDone = 1; born.push(east); for (const i of cl) i.dead = i.some(j => P(j).o !== n.t); } }
  for (const c of cl) { const L = c.filter(i => P(i).o === n.t); if (L.length < 2 || !chance(sev) || n.provs.length - L.length < 2) continue; const cap = best(L, i => P(i).pop), cc = {}; for (const i of L) cc[P(i).c] = (cc[P(i).c] || 0) + P(i).pop; const cul = best(Object.keys(cc), k => cc[k]);
    const x = newNation({ n: rebelName(cul, cap), g: govFor(null, cul), cul, rel: best([...new Set(L.map(i => P(i).r))], r => sum(L.filter(i => P(i).r === r), i => P(i).pop)), provs: L, cap, tech: Object.keys(n.tech), coh: ri(78, 100) }); born.push(x); }
  n.coh = Math.max(n.coh, 58); n.stab = Math.max(-1, n.stab - 1); n.legit = clamp(n.legit - 10, 10, 100); n.born2 = G.year; dirty(n);
  if (born.length) log('fall', `${name0} распадается: ${born.slice(0, 5).map(b => b.n).join(', ')}${born.length > 5 ? ' и другие' : ''}`, { l: isP(n.t) ? 2 : 1, p: n.cap, n: n.t }); return born;
}

const fieldShare = n => { let s = 0; for (const a of G.armies || []) if (a.n === n.t) s += a.s; return s ? Math.min(1, s / Math.max(1, nPower(n.t))) : 0; };
// ---------- месячный ход державы ----------
export function realmTick(n) {
  const m = mods(n), full = !n.inc0 || (G.t + n.t.charCodeAt(n.t.length - 1)) % 3 === 0, inc = full ? { tax: 0, prod: 0, trade: 0 } : { ...n.inc0 }; if (full) n.ld = load(n); const over = Math.max(0, n.ld / Math.max(10, m.govCap) - 1); n.over = over;
  const cx = n.cap, warp = n.wars > 0 ? 1 : 0;
  if (full) for (const i of n.provs) {
    const p = P(i), s = W.prov[i]; const v = provIncome(i, n); if (p.occ && N(p.occ)) { N(p.occ).gold += (v.tax + v.prod) * 1.2; p.unr = Math.min(15, p.unr + .3); } else { inc.tax += v.tax; inc.prod += v.prod; inc.trade += v.trade; }
    const cap = popCap(i); p.pop = clamp(p.pop + p.pop * .0045 * clamp(1 - p.pop / cap, -2, 1), 3, 1e6);
    const core = p.cores.includes(n.t), far = Math.min(24, dist(i, cx) / 60) * (p.b.includes('railway') ? .4 : p.b.includes('road') ? .75 : 1);
    const same = p.c === n.cul, kin = CULTURES[p.c].g === CULTURES[n.cul].g, rel = p.r === n.rel, relg = RELIGIONS[p.r].g === RELIGIONS[n.rel].g;
    let bc = 0, ba = 0, bu = 0; for (const b of p.b) { const e = BUILDINGS[b].e; bc += e.control || 0; ba += e.autonomy || 0; bu += e.unrest || 0; }
    const tc = clamp(92 - far * 1.4 - (core ? 0 : 14) - (same ? 0 : kin ? 5 : 10) - over * 55 + bc + m.control + (n.coh - 60) * .25 + (i === cx ? 20 : 0), 8, 100), ta = clamp(12 + far * .7 + (same ? 0 : 8) + (core ? 0 : 14) + over * 30 + ba + m.autonomy + (p.autx || 0), 0, 95);
    p.ctl += clamp(tc - p.ctl, -2.2, 1.6); p.aut += clamp(ta - p.aut, -1.2, 1.5);
    const tu = 3 + m.unrest + bu + (same ? -1.5 : kin ? .5 : 2) + (rel ? -1 : relg ? 1.2 : 2.2) + (core ? 0 : 2.5) + over * 7 + (55 - n.coh) / 14 + (n.tax - 1) * 4 + warp * 1 - p.aut / 28 + (p.sep ? Math.max(0, 3 - (G.t - (p.sepT || (p.sepT = G.t))) / 240) : 0);
    p.unr += clamp(tu - p.unr, -.5, .45); p.unr = clamp(p.unr, 0, 15);
    if (!core && p.ctl > 55 && p.unr < 5) { p.coreP = (p.coreP || 0) + 3; if (p.coreP > 420) { p.cores.push(n.t); p.coreP = 0; } }
  }
  if (full) n.inc0 = { ...inc }; if (n.tax !== 1) inc.tax *= n.tax;
  const gross = inc.tax + inc.prod + inc.trade; const infl = G.infl; const ag = G.agents.reduce((s, a) => s + (a.n === n.t ? 1 : 0), 0);
  const exp = { admin: gross * clamp(.2 + over * .3 - m.admin / 600, .08, .7), mil: gross * (.21 * n.mil + .6 * fieldShare(n)), envoys: ag * .22 * infl * Math.min(1, gross / (4 * infl)), build: sum(n.provs, i => P(i).b.length) * .012 * infl };
  for (const x of tOf(n.t)) { if (x.k === 'trade' || x.k === 'customs') { { const o = N(x.a === n.t ? x.b : x.a); if (o) inc.trade += Math.min(gross, o.gross || 0) * (x.k === 'customs' ? .085 : .045) + .05 * infl; } } }
  n.gross = gross; n.inc = inc; n.exp = exp; const net = inc.tax + inc.prod + inc.trade - exp.admin - exp.mil - exp.envoys - exp.build; n.net = net + (n.tribN || 0); n.gold += net; n.tribN = 0;
  if (n.gold < 0) { n.debt = (n.debt || 0) + 1; if (n.debt > 24) { n.gold = 20 * infl; n.debt = 0; n.stab = Math.max(-3, n.stab - 1); n.prestige -= 15; n.legit -= 8; dirty(n); log('bank', `${n.n} объявляет банкротство`, { l: isP(n.t) ? 2 : 0, n: n.t, p: n.cap }); } } else { n.debt = 0; const lim = gross * 36; if (n.gold > lim) n.gold -= (n.gold - lim) * .012; }
  // влияние, административная власть, престиж, легитимность, сплочённость
  const r = n.ruler; n.infM = 1 + r.s[1] * .32 + m.dipRep * .12 + m.bInf + clamp(n.prestige, -50, 100) * .008 + (n.union && G.unions[n.union]?.head === n.t && G.unions[n.union].reforms.includes('crown') ? G.unions[n.union].members.length * .1 : 0); n.admM = 1 + r.s[0] * .32 + m.admin * .018;
  n.inf = clamp(n.inf + n.infM * (n.over > .5 ? .7 : 1), 0, 500); n.adm = clamp(n.adm + n.admM * (1 - Math.min(.5, over)), 0, 500);
  n.prestige = clamp(n.prestige + (m.prestige * .012 - n.prestige * .0035) + m.bPre * .5, -100, 100); n.legit = clamp(n.legit + (55 + m.legit * .55 + n.stab * 4 - n.legit) * .012, 0, 100); n.ae = Math.max(0, n.ae - .055 * (1 + m.aeDecay / 100));
  let al = 0, ap = 0; if (full) for (const i of n.provs) { const p = P(i); ap += p.pop; if (p.c !== n.cul) al += p.pop * (CULTURES[p.c].g === CULTURES[n.cul].g ? .25 : 1) * (p.r === n.rel ? .75 : 1.15); } if (full) n.div = ap ? al / ap : 0; const age = clamp((G.year - (n.born2 || n.born) - 130) / 260, 0, 1) * 50 * clamp(n.provs.length / 38, 0, 1) * (G.year > 1750 ? .55 : 1); const small = n.provs.length < 6 ? 8 : 0;
  const ct = clamp(75 + small - over * 60 - age - Math.min(30, n.div * 34) * (n.provs.length > 6 ? 1 : .4) - Math.max(0, n.provs.length - 45) * .11 + n.stab * 4 + (n.legit - 50) * .13 + Math.min(12, m.admin * .06) + (n.g === 'horde' ? -12 - Math.min(20, n.provs.length * .5) : 0), 0, 100); n.cohT = ct; n.coh = clamp(n.coh + (ct - n.coh) * .0045, 0, 100);
  if (n.golden && n.golden < G.t) { n.golden = 0; dirty(n); }
  if ((G.t + n.t.charCodeAt(1)) % 12 === 0) { for (const k in n.boost) if (n.boost[k].t < G.t) delete n.boost[k]; dirty(n); n.glory += Math.max(0, n.prestige) * .02 + Math.sqrt(n.provs.length) * .12 + (n.union && G.unions[n.union]?.head === n.t ? .5 : 0); }
  if (!(G.t % 60)) n.hist.push([G.year, n.provs.length, Math.round(gross * 10) / 10, Math.round(nPower(n.t))]); if (n.hist.length > 420) n.hist.splice(0, 60);
}
export const boost = (n, k, v, months) => { n.boost[k + '_' + (G.uid++)] = null; delete n.boost[k + '_' + (G.uid - 1)]; const o = n.boost[k]; n.boost[k] = { v: (o && o.t > G.t ? o.v : 0) + v, t: G.t + months }; dirty(n); };
export const stabCost = n => Math.round((55 + 22 * Math.max(0, n.stab)) * (1 + mods(n).stabCost / 100) * (1 + n.provs.length / 220));
export function raiseStab(n) { const c = stabCost(n); if (n.stab >= 3 || n.adm < c) return false; n.adm -= c; n.stab++; dirty(n); return true; }
export const renewCost = n => ({ adm: Math.round(110 + n.provs.length * 1.4), gold: Math.round((60 + n.provs.length * 6) * G.infl) });
export function renew(n) { const c = renewCost(n); if (n.adm < c.adm || n.gold < c.gold || (n.cd.renew || 0) > G.t) return false; n.adm -= c.adm; n.gold -= c.gold; n.coh = clamp(n.coh + 18, 0, 100); n.born2 = Math.min(G.year - 60, (n.born2 || n.born) + 35); n.stab = Math.max(-1, n.stab - 1); n.cd.renew = G.t + 720; dirty(n); return true; }
export const GOVREQ = { kingdom: n => n.g !== 'kingdom' && (n.provs.length >= 3 || G.year > 400), duchy: n => ['tribe', 'horde'].includes(n.g) && G.year > 500, empire: n => n.provs.length >= 25 && n.prestige >= 40 && !['empire', 'caliphate'].includes(n.g), republic: n => has(n, 'freecity') || CULTURES[n.cul].g === 'italic' || CULTURES[n.cul].g === 'hellenic', city: n => has(n, 'freecity') && n.provs.length <= 2, theocracy: n => n.legit > 60 && n.provs.length < 8, constitutional: n => has(n, 'parliament'), democracy: n => !!n.tech.suffrage, dictatorship: n => G.year > 1900, caliphate: n => RELIGIONS[n.rel].g === 'islam' && n.provs.length >= 18 };
export const govOptions = n => Object.keys(GOVREQ).filter(g => g !== n.g && GOVREQ[g](n));
export function setGov(n, g, free) { if (!free) { if (n.adm < 90) return false; n.adm -= 90; n.stab = Math.max(-3, n.stab - 1); } n.g = g; if (elective(n)) n.heir = null; else if (!n.heir) newHeir(n, .6); dirty(n); log('gov', `${n.n}: новый строй — ${GOV[g].n.toLowerCase()}`, { l: isP(n.t) ? 2 : 0, n: n.t, p: n.cap }); return true; }
