// Партия: создание, месячный такт, окна решений игрока, цели, сохранение.
import { natChanged, G, W, N, P, setG, rnd, ri, chance, clamp, sum, best, nations, isP, log, bus, pname, neigh, treaty, tOf, isGP, pick, weighted, loadWorld, resetIndex, MON } from './core.js';
import * as RL from './realm.js';
import * as DP from './diplo.js';
import * as AG from './agents.js';
import * as CR from './crisis.js';
import * as UN from './union.js';
import * as WD from './world.js';
import * as AI from './ai.js';
import { NATIONS, SCENARIOS } from '../data/nations.js';
import { CULTURES } from '../data/cultures.js';
import { RELIGIONS } from '../data/lore.js';
import { TECH_LIST, TECHS } from '../data/techs.js';
import { EVENTS, GOAL_DEFS } from '../data/events.js';
const { mods, boost, dirty } = RL;
const EV = Object.fromEntries(EVENTS.map(e => [e.id, e]));
export const setup = j => loadWorld(j);
export function newGame({ scen = 0, player = null, seed = 1, auto = {} } = {}) {
  const S = SCENARIOS[scen], L = NATIONS[scen]; resetIndex();
  setG({ v: 1, s: seed | 0, t: 0, year: S.year, month: 0, y0: S.year, scen, player, infl: 1, uid: 1, prov: [null], nations: {}, rel: {}, treaties: [], tv: 0, mapV: 1, agents: [], unions: {}, crises: [], wars: [], inbox: [], log: [], grave: [], gp: [], rank: [], coal: {}, formed: {}, cong: null, stat: { treaties: 0, wars: 0, crises: 0, deals: 0 }, goals: [], done: [], auto: { events: false, build: true, tech: false, revolt: false, ...auto }, over: null, sch: scen ? 1 : 0 });
  const [e0, y0] = scen ? [3, 1000] : [0, 1]; const early = { grain: 1 };
  for (let i = 1; i <= W.N; i++) { const s = W.prov[i]; G.prov.push({ o: null, pop: 1, c: CULTURES[s.c[scen]] ? s.c[scen] : 'latin', r: RELIGIONS[s.r[scen]] ? RELIGIONS[s.r[scen]].k : 'hellenic', good: goodFor(i), b: [], bq: null, ctl: 60, aut: 20, unr: 1, rev: 0, cores: [], cl: {} }); }
  if (!scen) for (let i = 1; i <= W.N; i++) { const p = P(i), k = PAGAN[CULTURES[p.c].g]; if (k && p.r === 'hellenic' && (W.prov[i].o[0] !== 'ROM' || rnd() < .6)) p.r = k; }
  const known = TECH_LIST.filter(t => t.year < S.year - 8).map(t => t.id); const by = {}, ow = W.prov.map(p => p ? p.o[scen] : '-'); for (let k = 0; k < 3; k++) for (let i = 1; i <= W.N; i++) { const p = W.prov[i]; if (ow[i] !== '-' || p.n[0] !== p.n[2] || p.n[0] !== p.n[1]) continue; const c = {}; let m = 0; for (const j of W.near[i]) { m++; if (ow[j] !== '-') c[ow[j]] = (c[ow[j]] || 0) + 1; } const t = Object.keys(c).sort((a, b) => c[b] - c[a])[0]; if (t && c[t] >= m * .34) ow[i] = t; } for (let i = 1; i <= W.N; i++) { const t = ow[i]; if (t && t !== '-') (by[t] ||= []).push(i); }
  const DT = { tribe: .72, horde: .74 }; for (const d of L) { const ps = by[d.t]; if (!ps) continue; const cn = CAPS[scen][d.t], cap = cn && ps.find(i => W.prov[i].n.includes(cn)) || best(ps, i => W.prov[i].w * 10 - (P(i).c === mainCul(ps) ? 0 : 4)), cul = P(cap).c, rel = NREL[scen][d.t] || P(cap).r; let tech = known.filter(id => rnd() < (DT[d.g] || .93)); tech = tech.filter(id => TECHS[id].req.every(q => tech.includes(q))); const n = RL.newNation({ t: d.t, n: d.n, c: d.c, g: d.g, e: d.e, cul, rel, provs: ps, cap, tech, ruler: { n: d.r, a: d.a }, gold: 40 + ps.length * 6, coh: d.t === 'ROM' ? 92 : ri(66, 90), prestige: Math.min(45, 5 + ps.length * .8), stab: 1 }); n.born = n.born2 = S.year - (d.t === 'ROM' ? 30 : ri(10, 90)); if (d.t === 'ROM') { n.stab = 3; n.prestige = 80; n.ruler.s = [6, 5, 4]; } }
  for (const d of L) if (d.liege && N(d.t) && N(d.liege)) { N(d.t).liege = d.liege; N(d.t).sub = 'vassal'; natChanged(); DP.addOp(d.t, d.liege, 'event', 20, .5); }
  for (let i = 1; i <= W.N; i++) { const p = P(i); p.pop = WD_cap(i) * (.72 + rnd() * .2); const w = W.prov[i].w; if (w >= 3) p.b.push('temple'); if (w >= 4) p.b.push('market'); if (w >= 4 && W.prov[i].co) p.b.push('harbor'); if (w >= 5) p.b.push('road', 'walls'); if (scen && w >= 5) p.b.push('library'); p.b = [...new Set(p.b)].slice(0, RL.slots(i)); }
  // признанные права: соплеменники по ту сторону границы
  for (const n of nations()) { dirty(n); if (n.g !== 'tribe') for (const i of n.provs) for (const j of W.near[i]) if (P(j).o && P(j).o !== n.t && P(j).c === n.cul && chance(.12)) P(j).cl[n.t] = 0; }
  UN.makeUnion(S.union); WD.waves; for (const n of nations()) { RL.realmTick(n); n.gold = Math.max(n.gold, n.gross * 14); } WD.rankYear();
  // стартовая паутина договоров
  const T = nations().filter(n => !n.liege); for (const n of T) for (const t in neigh(n.t)) { const o = N(t); if (!o || o.liege || n.t > t) continue; const op = DP.opinion(n.t, t) + DP.opinion(t, n.t); if (op > 10 && chance(.4)) DP.sign('trade', n.t, t); if (op > 25 && chance(.14)) DP.sign('ally', n.t, t); if (!RL.elective(n) && !RL.elective(o) && op > 5 && chance(.12)) DP.sign('marriage', n.t, t); if (op < -10 && chance(.15) && n.rivals.length < 2) { n.rivals.push(t); o.rivals.push(n.t); } }
  G.log = []; G.agents = []; if (player && N(player)) { N(player).res = null; newGoals(); } G.stat = { treaties: 0, wars: 0, crises: 0, deals: 0 }; return G;
}
const CAPS = [{ ROM: 'Рим', PAR: 'Гекатомпил' }, { BYZ: 'Константинополь', FRA: 'Париж', FAT: 'Каир', GAZ: 'Газни', BUY: 'Шираз', POL: 'Познань', HUN: 'Буда', LEO: 'Леон', SAC: 'Брауншвейг', FRC: 'Франкфурт', BAV: 'Регенсбург', KRH: 'Баласагун', CHO: 'Канчи', DEN: 'Зеландия' }], NREL = [{}, { FAT: 'shia', BUY: 'shia' }];
const PAGAN = { celtic: 'celtic', germanic: 'germanic', norse: 'germanic', slavic: 'slavic', baltic: 'baltic', uralic: 'finnic', steppe: 'scythian' };
const WD_cap = i => RL.popCap(i);
const mainCul = ps => { const c = {}; for (const i of ps) c[P(i).c] = (c[P(i).c] || 0) + W.prov[i].w; return best(Object.keys(c), k => c[k]); };
const GMAP = { italia: ['wine', 'oil', 'grain'], gallia: ['wine', 'grain', 'wool'], hispania: ['oil', 'wool', 'silver'], britannia: ['wool', 'tin', 'livestock'], hibernia: ['livestock', 'wool'], germania: ['timber', 'iron', 'livestock', 'grain'], bohemia: ['silver', 'timber', 'iron'], polonia: ['grain', 'timber', 'salt'], baltica: ['amber', 'timber', 'honey'], scandia: ['fish', 'iron', 'timber', 'furs'], rus: ['furs', 'honey', 'timber', 'grain'], steppe: ['horses', 'livestock', 'grain'], dacia: ['gold', 'salt', 'livestock'], illyria: ['iron', 'timber', 'wine'], thracia: ['grain', 'horses', 'wine'], graecia: ['oil', 'stone', 'wine'], anatolia: ['wool', 'grain', 'copper', 'silver'], armenia: ['horses', 'copper', 'wine'], syria: ['cloth', 'incense', 'oil'], mesopotamia: ['grain', 'cloth', 'dates'], persia: ['cloth', 'horses', 'silver'], transoxiana: ['silk', 'horses', 'cotton'], india: ['cotton', 'spices', 'grain', 'ivory'], arabia: ['incense', 'dates', 'horses'], aegyptus: ['grain', 'papyrus', 'cloth'], nubia: ['gold', 'ivory', 'livestock'], africa: ['oil', 'grain', 'dates', 'salt'] };
import { GOODS } from '../data/lore.js';
function goodFor(i) { const s = W.prov[i]; let L = (GMAP[s.g] || ['grain']).filter(g => GOODS[g]); if (s.co && rnd() < .18) return 'fish'; if ((s.t === 'taiga' || s.t === 'forest') && rnd() < .4) return s.t === 'taiga' ? 'furs' : 'timber'; if (s.t === 'desert' && GOODS.dates && rnd() < .5) return 'dates'; return L.length ? pick(L) : 'grain'; }

// ---------- такт ----------
export function tick() {
  if (G.over && !G.over.cont) return; G.t++; G.month++; if (G.month > 11) { G.month = 0; G.year++; }
  G.infl = Math.exp((G.year - 1) / 780); const Y = G.month === 0, L = nations();
  for (const n of L) RL.realmTick(n); WD.vassalTick(); DP.treatyTick(); for (const n of L) if (N(n.t)) WD.techTick(n);
  AG.agentsTick(); CR.crisisTick(); UN.unionTick(); WD.faithTick(); WD.congressTick();
  if (G.t % 4 === 1) for (let i = 1; i <= W.N; i++) { const p = P(i); if (p.bq && p.bq.t <= G.t) { p.b.push(p.bq.b); if (isP(p.o) && !G.auto.build) log('build', `Построено: ${pname(i)}`, { l: 1, p: i }); p.bq = null; G.bv = (G.bv || 0) + 1; } }
  L.forEach((n, k) => { if (!N(n.t)) return; const h = (n.t.charCodeAt(0) * 7 + n.t.charCodeAt(n.t.length - 1) * 13 + n.provs[0]) % 24, me = isP(n.t);
    if ((G.t + h) % 12 === 0) { WD.rulerYear(n); if (!N(n.t)) return; WD.realmYear(n); if (!N(n.t)) return; if (!me) { AI.aiYear(n); minor(n); } }
    if (me) { if (G.auto.build && (G.t + h) % 3 === 0) { const r = n.gross * 10; if (n.gold > r) { const b = AI.bestBuild(n, n.gold - r); if (b && b.s > .001) RL.build(b.i, b.b); } } n.autoTech = G.auto.tech; return; }
    if ((G.t + h) % 6 === 0) AI.aiEconomy(n); if ((G.t + h) % 4 === 0) AI.aiDiplomacy(n); if ((G.t + h) % 3 === 0) AI.aiCrisis(n); });
  if (G.t % 6 === 3) WD.revolts();
  if (Y) { DP.relYear(); WD.cultureYear(); WD.waves(); WD.rankYear(); if (G.year % 3 === 0) CR.coalitions(); for (const n of nations()) for (const k in n.cd) if (n.cd[k] < G.t) delete n.cd[k]; }
  if (G.player && N(G.player)) { inboxTick(); if (!(G.t % 3)) goalsTick(); if (chance(1 / 108) && G.t > 10) raise(); }
  if (G.year >= 2000 && !G.over) { G.over = { win: true, y: 2000 }; bus.emit('over'); }
}
function minor(n) { if (!chance(.07)) return; const L = EVENTS.filter(e => evOk(n, e)); const e = weighted(L, x => x.w || 1); if (e) apply(n, pick(e.o)[1]); }
export function evOk(n, e) { const u = n.union && G.unions[n.union]; return (!e.y || (G.year >= e.y[0] && G.year <= e.y[1])) && (!e.c || (e.c === 'high' ? n.prestige > 50 && n.stab >= 2 && !n.golden : e.c === 'head' ? u && u.head === n.t : e.c === 'member' ? u && u.head !== n.t : true)); }
export function apply(n, e) {
  if (e.gold) n.gold += e.gold * Math.max(n.gross || 1, .5); if (e.inf) n.inf = clamp(n.inf + e.inf, 0, 500); if (e.adm) n.adm = clamp(n.adm + e.adm, 0, 500); if (e.pre) n.prestige = clamp(n.prestige + e.pre, -100, 100); if (e.leg) n.legit = clamp(n.legit + e.leg, 0, 100); if (e.stab) n.stab = clamp(n.stab + e.stab, -3, 3); if (e.coh) n.coh = clamp(n.coh + e.coh, 0, 100); if (e.rp) n.rp = Math.max(0, n.rp + e.rp); if (e.ae) n.ae += e.ae; if (e.ia && n.union && G.unions[n.union]) { const u = G.unions[n.union]; u.ia = clamp(u.ia + e.ia, 0, 100); }
  if (e.op) for (const t in neigh(n.t)) DP.addOp(t, n.t, 'event', e.op, 1, 25); if (e.unr) for (const i of n.provs) P(i).unr = clamp(P(i).unr + e.unr, 0, 15); if (e.pop) for (const i of n.provs) P(i).pop *= 1 + e.pop / 100; if (e.b) boost(n, ...e.b); if (e.golden) n.golden = G.t + e.golden * 12; dirty(n); DP.opFlush(); }
const EFN = { inf: 'влияние', adm: 'адм. власть', pre: 'престиж', leg: 'легитимность', stab: 'стабильность', coh: 'сплочённость', rp: 'наука', ae: 'агрессия', ia: 'авторитет союза', op: 'отношения с соседями', unr: 'волнения' };
export function fxText(n, e) { const o = [], s = v => (v > 0 ? '+' : '−') + Math.abs(v); if (e.gold) o.push(`${s(Math.round(e.gold * Math.max(n.gross || 1, .5)))} золота`); for (const k in EFN) if (e[k]) o.push(`${s(e[k])} ${EFN[k]}`); if (e.pop) o.push(`${s(e.pop)}% населения`); if (e.b) o.push(`${EFX[e.b[0]]} ${s(e.b[1])}% на ${Math.round(e.b[2] / 12)} лет`); if (e.golden) o.push(`золотой век на ${e.golden} лет`); return o.join(', ') || 'без последствий'; }
import { EFFECT_NAMES as EFX } from '../data/techs.js';
function raise() { const n = N(G.player); if (G.inbox.some(q => q.k === 'event')) return; const L = EVENTS.filter(e => evOk(n, e) && !(G.seen || []).includes(e.id)); const e = weighted(L, x => x.w || 1); if (!e) return; (G.seen ||= []).push(e.id); if (G.seen.length > 14) G.seen.shift(); if (G.auto.events) { apply(n, pick(e.o)[1]); return; } G.inbox.push({ id: G.uid++, k: 'event', e: e.id, t: G.t, till: G.t + 12 }); bus.emit('inbox'); }
// ---------- окна решений ----------
export function inboxTick() { for (const q of [...G.inbox]) { if (G.auto.events && q.k === 'event' || G.auto.revolt && q.k === 'revolt') { answer(q, 0); continue; } if (q.till <= G.t) answer(q, -1); } }
export function choices(q) {   // {t: заголовок, d: текст, i: значок, o: [[надпись, пояснение, запрет?]]}
  const n = N(G.player); switch (q.k) {
    case 'event': { const e = EV[q.e]; return { t: e.t, d: e.d, i: e.i, o: e.o.map(x => [x[0], fxText(n, x[1]), x[1].gold < 0 && n.gold < -x[1].gold * n.gross ? 'Не хватает золота' : '']) }; }
    case 'revolt': { const ps = q.ps.filter(i => P(i).o === n.t); return { t: 'Мятеж', i: 'fist', p: ps[0], d: `${ps.map(pname).join(', ')} — народ берётся за оружие. Наместник прислал гонца и на всякий случай собрал вещи.`, o: [['Даровать автономию', '+25 автономии, волнения утихнут'], ['Подавить силой', 'Исход зависит от мощи, сплочённости и стабильности'], ['Сделать вассалом', 'Земли отделятся, но сохранят присягу'], ['Отпустить', 'Провинции уйдут']] }; }
    case 'wave': { const w = WD.wavePay(q); return { t: 'Великое переселение', i: 'horse-head', p: q.ps[0], d: `Целый народ стоит у границы и просит земли или золота, причём не слишком вежливо. Под угрозой: ${q.ps.map(pname).join(', ')}.`, o: [['Откупиться', `−${w} золота, −5 престижа`, n.gold < w ? 'Не хватает золота' : ''], ['Поселить как федератов', 'Часть земель станет вассальным владением пришельцев'], ['Держать рубежи', 'Возможна потеря провинций — или слава']] }; }
    case 'fall': return { t: 'Держава трещит по швам', i: 'cracked-shield', d: 'Наместники перестали отвечать на письма. Одни чеканят свою монету, другие примеряют венец.', o: [['Великое обновление', '−160 адм. власти, казна пустеет, сплочённость +35', n.adm < 160 ? 'Нужно 160 адм. власти' : ''], ['Отпустить окраины', 'Дальние края отделятся, ядро уцелеет'], ['Не верю слухам', 'Скорее всего, держава расколется']] };
    case 'throne': return N(q.to) ? { t: 'Пустующий престол', i: 'crown', p: N(q.to).cap, d: `В державе ${N(q.to).n} пресеклась династия. Ваш брак даёт вам право на её корону, но при дворе вас не любят.`, o: [['Заявить права', 'Начнётся кризис за престол'], ['Отступиться', '+10 отношений']] } : null;
    case 'call': { const c = G.crises.find(x => x.id === q.cid); if (!c) return null; const al = treaty(G.player, c.d, 'ally') || treaty(G.player, c.d, 'guarantee') ? c.d : c.a; return { t: 'Союзник зовёт', i: 'tribal-shield', p: c.p, crisis: c.id, d: `${N(al).n} просит встать рядом. ${N(c.a).n} против ${N(c.d).n}: ${CR.goalText(c, 1)}.`, o: [['Мы с вами', 'Вы войдёте в кризис на его стороне'], ['Не в этот раз', 'Доверие рухнет, союз будет расторгнут']] }; } }
  return null; }
export function answer(q, i) {
  G.inbox = G.inbox.filter(x => x.id !== q.id); const n = N(G.player); if (!n) return; const C = choices(q); if (i >= 0 && C?.o[i]?.[2]) i = C.o.length - 1; let r = '';
  switch (q.k) {
    case 'event': { const e = EV[q.e]; apply(n, e.o[i < 0 ? e.o.length - 1 : i][1]); break; } case 'revolt': r = WD.revoltOutcome(n, q.ps, ['grant', 'fight', 'vassal', 'go'][i < 0 ? 1 : i]); break; case 'wave': r = WD.waveOutcome(q, ['pay', 'settle', 'hold'][i < 0 ? 2 : i]); log('wave', r, { l: 2, p: q.ps[0] }); break;
    case 'fall': if (i === 0) { n.adm -= 160; n.gold -= Math.max(0, n.gold) * .8; n.coh = clamp(n.coh + 35, 0, 100); n.born2 = G.year - 60; } else RL.fragment(n, i === 1 ? .45 : .8); break;
    case 'throne': if (i === 0) { const c = CR.startCrisis(n.t, q.to, { k: 'throne' }); if (typeof c === 'string') r = c; } else DP.addOp(q.to, n.t, 'event', 10); break;
    case 'call': { const c = G.crises.find(x => x.id === q.cid); if (!c) break; const def = treaty(G.player, c.d, 'ally') || treaty(G.player, c.d, 'guarantee'); const al = def ? c.d : c.a; if (i === 0) CR.joinSide(c, n.t, def ? 'd' : 'a'); else { const x = def || treaty(G.player, c.a, 'ally'); if (x) DP.breakTreaty(x, n.t); DP.addOp(al, n.t, 'betrayed', -25, .8); c.und = c.und.filter(t => t !== n.t); } break; }
    case 'deal': case 'counter': if (i === 0) { const e = DP.dealOk(q.d); if (e) r = e; else DP.applyDeal(q.d); } else if (q.k === 'deal') DP.addOp(q.d.a, n.t, 'refused', q.d.thr ? 0 : -4, 1, 14); break;
    case 'ultimatum': case 'diet': case 'elect': case 'cong': case 'agenda': break; }
  bus.emit('inbox'); return r; }
// ---------- честолюбивые замыслы ----------
const GP = { allies: n => [DP.allies(n.t).length, 2], marry: n => [tOf(n.t).filter(x => x.k === 'marriage').length, 3], trade: n => [tOf(n.t).filter(x => x.k === 'trade' || x.k === 'customs').length, 5], prest: n => [Math.round(n.prestige), 60], vassal: n => [RL.vassalsOf(n.t).length, 3], gp: n => [isGP(n.t) ? 1 : 0, 1], crown: n => [n.union && G.unions[n.union]?.head === n.t ? 1 : 0, 1], elector: n => [n.union && G.unions[n.union]?.electors.includes(n.t) ? 1 : 0, 1], reform: (n, g) => [n.union && G.unions[n.union]?.head === n.t && G.unions[n.union].reforms.length > g.b ? 1 : 0, 1], found: (n, g) => [Object.values(G.unions).some(u => u.f >= g.y && u.hist[0][1] === n.n) ? 1 : 0, 1], mediator: (n, g) => [(n.medi || 0) > g.b ? 1 : 0, 1], prov: (n, g) => [Math.max(0, n.provs.length - g.b), 5], tech: (n, g) => [(n.ahead || 0) > g.b ? 1 : 0, 1], uni: n => [sum(n.provs, i => (P(i).b.includes('library') ? 1 : 0) + (P(i).b.includes('university') ? 1 : 0)), 3], form: (n, g) => [Object.values(G.formed).length && G.formed[n.n] ? 1 : 0, 1], faith: n => [Math.round(DP.relShare(n, n.rel) * 100), 90], rich: n => [Math.round(n.gold / Math.max(.5, n.gross)), 60], calm: n => [Math.max(0, 1 - n.provs.filter(i => P(i).unr > 5).length), 1] };
const base = (n, k) => k === 'reform' ? (n.union ? G.unions[n.union].reforms.length : 0) : k === 'mediator' ? n.medi || 0 : k === 'tech' ? n.ahead || 0 : n.provs.length;
const okGoal = (n, k) => ({ crown: n.union && G.unions[n.union]?.head !== n.t && !G.unions[n.union].reforms.includes('hereditary'), elector: n.union && !G.unions[n.union]?.electors.includes(n.t), reform: n.union && G.unions[n.union]?.head === n.t, found: !n.union && !n.liege, form: WD.formable(n).length > 0, gp: !isGP(n.t), marry: !RL.elective(n), mediator: n.un.mediate, uni: n.un.library, vassal: !n.liege }[k] ?? true);
export const goalProg = g => { const [a, b] = GP[g.k](N(G.player), g); return { a, b, ok: a >= b }; };
export function newGoals() { const n = N(G.player); while (G.goals.length < 3) { const L = Object.keys(GOAL_DEFS).filter(k => !G.goals.some(g => g.k === k) && !G.done.slice(-7).includes(k) && okGoal(n, k) && !goalProg({ k, b: base(n, k), y: G.year }).ok); const k = pick(L); if (!k) break; G.goals.push({ k, b: base(n, k), y: G.year }); } }
export function goalsTick() { const n = N(G.player); for (const g of [...G.goals]) { if (goalProg(g).ok) { G.goals.splice(G.goals.indexOf(g), 1); G.done.push(g.k); apply(n, GOAL_DEFS[g.k][3]); n.glory += 10; log('goal', `Замысел исполнен: ${GOAL_DEFS[g.k][0]} (${fxText(n, GOAL_DEFS[g.k][3])})`, { l: 2, p: n.cap }); bus.emit('goal', g); } else if (!okGoal(n, g.k)) G.goals.splice(G.goals.indexOf(g), 1); } newGoals(); }
export const dropGoal = g => { G.goals.splice(G.goals.indexOf(g), 1); G.done.push(g.k); newGoals(); };
bus.on('tech', (n, t) => { if (t.year > G.year) n.ahead = (n.ahead || 0) + 1; });
// ---------- сохранение ----------
export const serialize = () => JSON.stringify(G, (k, v) => k === 'md' ? null : typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 1e4) / 1e4 : v);
export function restore(s) { const o = typeof s === 'string' ? JSON.parse(s) : s; if (!o || o.v !== 1 || !o.nations) throw Error('Неизвестный формат сохранения'); setG(o); resetIndex(); DP.opFlush(); G.mapV++; G.tv++; return G; }
export const dateText = () => `${MON[G.month]} ${G.year} г.`;
