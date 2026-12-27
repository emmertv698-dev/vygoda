// Дипломатия: отношения с объяснимыми причинами, договоры, стол переговоров и оценка предложений ИИ.
import { natChanged, G, W, N, P, rnd, chance, clamp, sum, best, nations, isP, log, pname, dist, tOf, treaty, neigh, top, known, bus, isGP } from './core.js';
import { mods, has, dirty, nPower, blocPower, vassalsOf, elective, setOwner, boost } from './realm.js';
import { CULTURES } from '../data/cultures.js';
import { RELIGIONS } from '../data/lore.js';

export const TREATY = {   // срок в годах (0 — бессрочно), значок, базовое место в «ёмкости договоров»
  nap: { n: 'Договор о ненападении', s: 'Ненападение', i: 'truce', y: 20, u: null, d: 'Стороны не начинают кризисов друг против друга.' },
  trade: { n: 'Торговый договор', s: 'Торговля', i: 'trade', y: 40, u: null, d: 'Обе казны получают доход, соразмерный меньшей из экономик.' },
  marriage: { n: 'Династический брак', s: 'Брак', i: 'diamond-ring', y: 50, u: null, d: 'Породнившиеся дома дружнее, а пресёкшаяся династия открывает путь к унии.' },
  ally: { n: 'Союз', s: 'Союз', i: 'shaking-hands', y: 0, cap: 1, u: null, d: 'Союзник обязан встать рядом в кризисе — или потерять лицо.' },
  guarantee: { n: 'Гарантия неприкосновенности', s: 'Гарантия', i: 'edged-shield', y: 25, cap: .5, u: null, dir: 1, d: 'Гарант вступится, если подзащитному выдвинут требования.' },
  customs: { n: 'Таможенный союз', s: 'Пошлинный союз', i: 'cash', y: 0, cap: .5, u: 'customs', d: 'Вдвое выгоднее торгового договора и ведёт к сближению.' } };
export const CLAUSE = {
  gold: { n: 'Золото', i: 'coins' }, tribute: { n: 'Ежегодные выплаты', i: 'receive-money' }, prov: { n: 'Провинция', i: 'treasure-map' }, vassal: { n: 'Вассальная присяга', i: 'kneeling' }, vote: { n: 'Голос на выборах главы союза', i: 'vote' }, leave: { n: 'Разорвать союз', i: 'broken-heart-zone' }, embargo: { n: 'Торговый разрыв', i: 'cancel' }, faith: { n: 'Принять веру', i: 'prayer' }, claim: { n: 'Отказ от притязаний', i: 'scroll-quill' }, support: { n: 'Поддержка в кризисе', i: 'tribal-shield' }, favor: { n: 'Долг чести', i: 'wax-seal' }, join: { n: 'Вступить в священный союз', i: 'temple-gate' }, spyout: { n: 'Высылка соглядатаев', i: 'spy' } };
export const OPM = { improve: 'Труды послов', gift: 'Щедрые дары', broke: 'Нарушенное слово', took: 'Захват земель', helped: 'Встали на нашу сторону', against: 'Выступили против нас', betrayed: 'Бросили в беде', refused: 'Отвергнутая просьба', insult: 'Оскорбление', bribe: 'Щедрый подарок двору', liberated: 'Подарили свободу', demand: 'Угрозы и ультиматумы', heretic: 'Преследуют единоверцев', kept: 'Держат слово', spy: 'Пойманный шпион', ceded: 'Уступка земель', diet: 'Голос на сейме', fought: 'Память о войне', mediated: 'Мудрое посредничество', ban: 'Имперская опала', elected: 'Поддержали на выборах', event: 'Недавние события' };
export const R = (a, b) => { const r = G.rel[a] ||= {}; return r[b] ||= { tr: 30, m: {}, f: 0 }; };
export function addOp(a, b, k, v, dec = 1.2, max = 60) { if (!N(a) || !N(b) || a === b) return; const m = R(a, b).m, o = m[k]; const nv = clamp((o ? o[0] : 0) + v, -max, max); m[k] = [nv, dec]; if (oc[a]) oc[a][b] = undefined; }
export function addTrust(a, b, v) { if (!N(a) || !N(b)) return; const r = R(a, b); if (v > 0) v *= 1 + mods(N(b)).trust / 100; r.tr = clamp(r.tr + v, 0, 100); }
export function relYear() { for (const a in G.rel) { const ra = G.rel[a]; if (!N(a)) { delete G.rel[a]; continue; } for (const b in ra) { const r = ra[b]; if (!N(b)) { delete ra[b]; continue; } let e = 0; for (const k in r.m) { const o = r.m[k]; o[0] -= Math.sign(o[0]) * Math.min(Math.abs(o[0]), o[1]); if (Math.abs(o[0]) < .5) delete r.m[k]; else e = 1; } r.tr += (30 - r.tr) * .01; if (!e && Math.abs(r.tr - 30) < 2 && !r.f && !r.net) delete ra[b]; } } }

// Мнение державы a о державе b: список причин [текст, число]
export function opinionWhy(a, b) { const out = []; opEach(a, b, (t, v) => { v = Math.round(v); if (v) out.push([t, v]); }); return out; }
function opEach(a, b, add) {
  const A = N(a), B = N(b); if (!A || !B || a === b) return; const late = G.year > 1750 ? .4 : 1;
  const ra = RELIGIONS[A.rel], rb = RELIGIONS[B.rel];
  if (A.rel === B.rel) add('Единоверцы', 10 * late); else if (ra.g !== rb.g && ra.g !== 'pagan' && rb.g !== 'pagan') add('Иная вера', -16 * late); else add('Чужие обряды', (ra.g === 'christian' && G.year > 1517 && G.year < 1650 ? -16 : -6) * late);
  if (A.cul === B.cul) add('Один народ', 10); else if (CULTURES[A.cul].g === CULTURES[B.cul].g) add('Родственные народы', 6);
  if (neigh(a)[b] >= 1) add('Спорное соседство', -5 - Math.min(5, neigh(a)[b] * .4));
  if (A.rivals.includes(b)) add('Мы соперники', -45); else if (B.rivals.includes(a)) add('Считают нас соперником', -22);
  let cl = 0; if (neigh(a)[b]) for (const i of A.provs) if (P(i).cl[b]) cl++; if (cl) add('Притязают на наши земли', -12 - Math.min(28, cl * 6));
  for (const x of tOf(a)) if (x.a === b || x.b === b) { if (x.k === 'ally') add('Союз', 25); else if (x.k === 'marriage') add('Династический брак', 14 + mods(B).marriage * .3); else if (x.k === 'trade') add('Торговый договор', 8); else if (x.k === 'nap') add('Договор о ненападении', 6); else if (x.k === 'customs') add('Таможенный союз', 16); else if (x.k === 'guarantee' && x.b === a) add('Гарантируют нашу безопасность', 14); else if (x.k === 'tribute') add(x.a === b ? 'Платят нам' : 'Мы платим им', x.a === b ? 8 : -10); }
  if (A.liege === b) add('Наш сюзерен', 8); if (B.liege === a) add('Наш вассал', 10); if (A.liege && A.liege === B.liege) add('Общий сюзерен', 4);
  if (A.union && A.union === B.union) { const u = G.unions[A.union]; add(u.n, u.reforms.includes('peace') ? 12 : 5); if (u.head === b) add('Глава союза', u.ia * .12); }
  if (B.ae > 1) { const d = dist(A.cap, B.cap), pr = neigh(a)[b] ? 1 : clamp(1.15 - d / 900, .1, .8); add('Боязнь их расширения', -Math.min(75, B.ae * pr)); }
  add('Престиж', B.prestige * .09); const mb = mods(B); add('Обходительность послов', Math.min(18, mb.opinion * .5)); add('Репутация', mb.dipRep * 1.5);
  let cr = 0; for (const r of A.rivals) if (B.rivals.includes(r)) cr++; if (cr) add('Общий враг', 14 * cr);
  const r = G.rel[a]?.[b]; if (r) for (const k in r.m) add(OPM[k] || k, r.m[k][0]);
}
let oc = {}, oct = -1, osum = 0; const oadd = (t, v) => { osum += Math.round(v); };
export function opinion(a, b) { const q = G.t / 3 | 0; if (oct !== q) { oc = {}; oct = q; } const r = oc[a] ||= {}; let v = r[b]; if (v === undefined) { osum = 0; opEach(a, b, oadd); r[b] = v = osum < -100 ? -100 : osum > 100 ? 100 : osum; } return v; }
export const opFlush = (a, b) => { if (a) { if (oc[a]) delete oc[a][b]; if (oc[b]) delete oc[b][a]; } else oc = {}; };
export const trust = (a, b) => G.rel[a]?.[b]?.tr ?? 30;
export const dipMax = n => 2 + mods(n).dipCap + (isGP(n.t) ? 1 : 0); export const dipUse = t => sum(tOf(t), x => x.k === 'guarantee' && x.b === t ? 0 : TREATY[x.k]?.cap || 0);
export const allies = t => tOf(t).filter(x => x.k === 'ally').map(x => x.a === t ? x.b : x.a);
export function sign(k, a, b, o = {}) {
  if (!N(a) || !N(b) || (TREATY[k] && treaty(a, b, k) && !TREATY[k].dir)) return; const T = TREATY[k];
  const x = { id: G.uid++, k, a, b, t: G.t, end: o.end ?? (T && T.y ? G.t + T.y * 12 : 0), ...o }; G.treaties.push(x); G.tv++; opFlush(a, b); G.stat.treaties++;
  if (k === 'nap' || k === 'ally') { N(a).rivals = N(a).rivals.filter(z => z !== b); N(b).rivals = N(b).rivals.filter(z => z !== a); }
  if (k === 'customs') { const q = treaty(a, b, 'trade'); if (q) drop(q); }
  if (T && !x.secret) log('treaty', k === 'guarantee' ? `${N(a).n} берёт под защиту: ${N(b).n}` : `${T.n}: ${N(a).n} и ${N(b).n}`, { l: isP(a) || isP(b) ? 1 : 0, n: a, p: N(b).cap }); return x;
}
export function drop(x) { const i = G.treaties.indexOf(x); if (i >= 0) { G.treaties.splice(i, 1); G.tv++; opFlush(x.a, x.b); } }
export function breakTreaty(x, by) {   // односторонний разрыв: удар по доверию у всех, кто знает
  const o = x.a === by ? x.b : x.a, n = N(by); drop(x); addOp(o, by, 'broke', x.k === 'ally' ? -30 : -18, 1.2); addTrust(o, by, x.k === 'ally' ? -30 : -20); n.prestige -= x.k === 'ally' ? 6 : 3; for (const k in neigh(by)) if (k !== o) addTrust(k, by, -5);
  log('break', `${n.n} разрывает договор «${TREATY[x.k]?.s || 'Выплаты'}» — ${N(o).n}`, { l: isP(by) || isP(o) ? 2 : 0, n: by, p: N(o).cap });
}
export function treatyTick() {
  for (const x of [...G.treaties]) { const A = N(x.a), B = N(x.b); if (!A || !B) { drop(x); continue; }
    if (x.k === 'tribute') { const v = Math.min(x.v, Math.max(0, A.gold * .5 + (A.net > 0 ? A.net : 0))); A.gold -= v; B.gold += v; A.tribN = (A.tribN || 0) - v; B.tribN = (B.tribN || 0) + v; if (v < x.v * .3) x.miss = (x.miss || 0) + 1; if (x.miss > 14) { breakTreaty(x, x.a); continue; } }
    if (x.end && G.t >= x.end) { drop(x); addTrust(x.a, x.b, 8); addTrust(x.b, x.a, 8); addOp(x.a, x.b, 'kept', 8, .6); addOp(x.b, x.a, 'kept', 8, .6); if (isP(x.a) || isP(x.b)) log('expire', `Истёк срок: ${TREATY[x.k]?.n || 'выплаты'} — ${N(isP(x.a) ? x.b : x.a).n}`, { l: 1, n: isP(x.a) ? x.b : x.a, p: N(x.b).cap }); continue; }
    if (x.k === 'marriage' && (elective(A) || elective(B))) drop(x); else if (x.k === 'ally' && G.t % 6 === 0) { addTrust(x.a, x.b, .35); addTrust(x.b, x.a, .35); }
  }
}
export function setVassal(v, l, sub = 'vassal') { const V = N(v); if (!V || !N(l) || top(l) === v) return; for (const w of vassalsOf(v)) if (w.liege === v) w.liege = l; V.liege = l; V.sub = sub; V.lib = 25; V.int = 0; V.vt = G.t; for (const x of [...tOf(v)]) if (['ally', 'guarantee', 'nap'].includes(x.k)) drop(x); V.rivals = []; natChanged(); G.mapV++; opFlush(); }
export function freeVassal(v) { const V = N(v); if (!V) return; V.liege = null; V.sub = null; V.int = 0; natChanged(); G.mapV++; opFlush(); }

// ---------- оценка условий ----------
export const threat = (a, b) => { const r = blocPower(b) / Math.max(1, blocPower(a)); return neigh(a)[b] ? clamp((r - .7) * .9, 0, 3) : clamp((r - 1.5) * .25, 0, 1); };   // насколько b опасен для a
export const covets = (a, b) => { let s = 0; for (const i of N(b)?.provs || []) { const p = P(i); if (p.cl[a]) s += 2; if (p.cores.includes(a)) s += 3; else if (p.c === N(a).cul) s += 1; } return s; };
export const gold2pt = (n, v) => { const g = Math.max(.6 * G.infl, n.gross || 1); const x = v / (g * 9); return 26 * Math.log2(1 + x) * (n.gold < 0 ? 1.4 : 1); };
export const pt2gold = (n, p) => (Math.pow(2, Math.max(0, p) / 26) - 1) * Math.max(.6 * G.infl, n.gross || 1) * 9;
export function provWorth(n, i) { const p = P(i); const s = sum(n.provs, q => P(q).pop) || 1; return 14 + 70 * Math.min(1, p.pop / s * 3) + Math.sqrt(p.pop) * .55 + (p.cores.includes(n.t) ? 14 : 0) + (p.c === n.cul ? 12 : 0) + p.b.length * 2; }
// ценность условия для n, если контрагент — o. side: 'm' взаимное, 'get' — n получает, 'give' — n отдаёт
export function clauseValue(n, o, c, side) {
  const a = n.t, b = o.t, op = opinion(a, b), tr = trust(a, b), out = [], add = (t, v) => { v = Math.round(v); if (v) out.push([t, v]); }; const s = side === 'get' ? 1 : -1;
  switch (c.k) {
    case 'nap': add('Польза спокойной границы', 6 + threat(a, b) * 16); add('Отношения', op * .22); add('Доверие', (tr - 40) * .2); add('Виды на их земли', -Math.min(45, covets(a, b) * 5)); if (n.rivals.includes(b)) add('Соперничество', -40); break;
    case 'trade': add('Выгода торговли', 9 + n.per.tr * 8); add('Отношения', op * .3); if (n.rivals.includes(b)) add('Соперничество', -45); break;
    case 'customs': add('Выгода торговли', 14 + n.per.tr * 10); add('Боязнь поглощения', -30 - clamp(nPower(b) / nPower(a) - 1, 0, 4) * 8); add('Отношения', op * .5); add('Доверие', (tr - 50) * .5); break;
    case 'marriage': add('Честь дома', 2 + clamp(o.prestige - n.prestige, -60, 60) * .15 + mods(o).marriage * .4); add('Отношения', op * .35); add('Доверие', (tr - 35) * .2); if (RELIGIONS[n.rel].g !== RELIGIONS[o.rel].g && G.year < 1800) add('Иноверцы', -26); else if (n.rel !== o.rel && G.year < 1800) add('Иной обряд', -8); if (n.rivals.includes(b)) add('Соперничество', -50); break;
    case 'ally': { add('Цена обязательств', -26 - n.per.ho * 4); add('Отношения', op * .5); add('Доверие', (tr - 35) * .4); const foes = n.rivals.filter(r => o.rivals.includes(r)).length; add('Общий враг', foes * 22); let dn = 0; for (const k in neigh(a)) if (k !== b && opinion(a, k) < 0) dn = Math.max(dn, threat(a, k)); add('Нужда в защите', Math.min(34, dn * 18)); add('Их сила', clamp(Math.log2(blocPower(b) / Math.max(1, blocPower(a))), -2.5, 2) * 7); if (dipUse(a) + 1 > dipMax(n)) add('Договоров уже слишком много', -28 * (dipUse(a) + 1 - dipMax(n))); if (n.rivals.includes(b)) add('Соперничество', -90); if (covets(a, b) > 5) add('Виды на их земли', -Math.min(35, covets(a, b) * 2)); if (!neigh(a)[b] && dist(n.cap, o.cap) > 520 && G.year < 1700) add('Слишком далеко', -26); if (tOf(b).some(x => x.k === 'ally' && n.rivals.includes(x.a === b ? x.b : x.a))) add('Они в союзе с нашим врагом', -40); if (c.secret) add('Тайна снижает риск', 8); break; }
    case 'guarantee': if (side === 'get') { add('Надёжный щит', 8 + clamp(Math.log2(nPower(b) / Math.max(1, nPower(a))), 0, 3) * 5); if (op < -20) add('Не верим в искренность', op * .4); } else { add('Бремя защиты', -24); add('Отношения', op * .4); add('Буфер против соперника', n.rivals.some(r => neigh(b)[r]) ? 20 : 0); } break;
    case 'gold': add(side === 'get' ? 'Золото' : 'Расход казны', s * gold2pt(n, c.v)); if (side === 'give' && n.gold < c.v) add('Казна пуста', -999); break;
    case 'tribute': add(side === 'get' ? 'Ежегодные выплаты' : 'Ежегодная дань', s * (gold2pt(n, c.v * c.y * 12 * .8) + (side === 'give' ? 8 : 0))); if (side === 'give') add('Страх', Math.min(40, threat(a, b) * 14)); break;
    case 'prov': { const w = provWorth(n, c.p); if (side === 'get') { const near = W.near[c.p].some(q => P(q).o === a); add(pname(c.p), w * (near ? .8 : .45) + (P(c.p).cl[a] ? 10 : 0)); } else { add(`Утрата: ${pname(c.p)}`, -w * (P(c.p).unr > 8 ? .7 : 1.25) - 12); if (c.p === n.cap) add('Столица не продаётся', -999); if (n.provs.length < 2) add('Последняя земля', -999); } break; }
    case 'vassal': if (side === 'give') { add('Потеря независимости', -122 - Math.min(80, n.provs.length * 8)); add('Соотношение сил', clamp(Math.log2(blocPower(b) / Math.max(1, nPower(a))), -2, 5) * 14); if (n.union) add('Щит союза', -20); add('Отношения', op * .4); add('Доверие', (tr - 40) * .4); add('Репутация', mods(o).dipRep * 4); let dn = 0; for (const k in neigh(a)) if (k !== b) dn = Math.max(dn, threat(a, k)); add('Страх перед соседями', Math.min(28, dn * 9)); if (n.rel !== o.rel) add('Иная вера', -14); if (isGP(a)) add('Великая держава', -200); if (n.g === 'tribe') add('Племя ищет покровителя', 8); } else { add('Новый вассал', 40); if (vassalsOf(a).length >= vassalMax(n)) add('Предел вассалов', -60); } break;
    case 'vote': if (side === 'get') add('Обещанный голос', 24); else { const u = G.unions[n.union]; add('Свобода выбора', -18); add('Отношения', op * .35); if (u && u.head === a) add('Корона уже наша', -200); add('Имперский престиж', o.prestige * .12); } break;
    case 'leave': { const x = c.t; if (side === 'give') { add('Разрыв союза', -34 - opinion(a, x) * .3 - (trust(a, x) - 30) * .3); } else add('Противник изолирован', n.rivals.includes(x) ? 26 : 8); break; }
    case 'embargo': if (side === 'give') { add('Потеря торговли', treaty(a, c.t, 'trade') || treaty(a, c.t, 'customs') ? -26 : -6); add('Отношение к ним', -opinion(a, c.t) * .4); } else add('Давление на соперника', n.rivals.includes(c.t) ? 18 : 5); break;
    case 'faith': if (side === 'give') { const sh = relShare(n, o.rel); add('Вера отцов', -90 + n.per.pi * -30); add('Единоверцы в стране', sh * 110); add('Отношения', op * .4); add('Соотношение сил', clamp(Math.log2(nPower(b) / Math.max(1, nPower(a))), -1, 3) * 8); } else add('Обращённый народ', 30 + n.per.pi * 25); break;
    case 'claim': add(side === 'get' ? 'Отказ от притязаний на нас' : 'Отказ от прав', side === 'get' ? 6 + 5 * n.provs.filter(i => P(i).cl[b]).length : -8 - 9 * o.provs.filter(i => P(i).cl[a] || P(i).cores.includes(a)).length); break;
    case 'support': { const cr = G.crises.find(x => x.id === c.id); if (!cr) break; const oth = cr.sa.includes(b) ? cr.d : cr.a; if (side === 'give') { add('Риск войны', -24); add('Отношения', op * .45); add('Отношение к противнику', -opinion(a, oth) * .45); if (n.rivals.includes(oth)) add('Наш соперник', 25); } else add('Поддержка', 30); break; }
    case 'favor': if (side === 'get') add('За ними долг', 16); else add('Долг чести', -18); break;
    case 'join': { const u = G.unions[c.u]; if (!u) break; if (side === 'give') { add('Часть суверенитета', -26 - Math.min(40, n.provs.length * 1.5)); add('Отношения с главой', opinion(a, u.head) * .3); add('Авторитет союза', u.ia * .25); add('Близость к союзу', u.members.filter(m => neigh(a)[m] >= 1).length * 7); if (n.rel !== u.faith && !u.reforms.includes('relpeace')) add('Иная вера', -22); let dn = 0; for (const k in neigh(a)) if (!u.members.includes(k)) dn = Math.max(dn, threat(a, k)); add('Страх перед соседями', Math.min(26, dn * 10)); if (isGP(a)) add('Великая держава', -30); } else add('Союз растёт', 26); break; }
    case 'spyout': if (side === 'give') add('Потеря сети', -10); else add('Покой', 8); break;
  } return out;
}
export const relShare = (n, r) => { let s = 0, t = 0; for (const i of n.provs) { const p = P(i); t += p.pop; if (p.r === r) s += p.pop; } return t ? s / t : 0; };
export const vassalMax = n => 2 + mods(n).vassalCap;
// сделка: { a: предлагает, b: отвечает, m: [взаимные], ga: [даёт a], gb: [даёт b] }
export function evalDeal(d, who = d.b) {
  const n = N(who), o = N(who === d.b ? d.a : d.b); const out = []; if (!n || !o) return { v: -999, why: [['Державы больше нет', -999]] }; const mine = who === d.b ? d.gb : d.ga, their = who === d.b ? d.ga : d.gb;
  for (const c of d.m) out.push(...clauseValue(n, o, c, 'm')); for (const c of their) out.push(...clauseValue(n, o, c, 'get')); for (const c of mine) out.push(...clauseValue(n, o, c, 'give'));
  if (d.m.length + mine.length) { const rep = mods(o).dipRep * 2 + o.ruler.s[1] * 1.5 - 3; out.push(['Искусство посла', Math.round(rep)]); const f = R(o.t, n.t).f ? 0 : 0; if (f) out.push(['Долг', f]); const w = R(n.t, o.t).f; if (w > 0 && mine.length + d.m.length) out.push(['Мы у них в долгу', Math.min(24, w * 12)]); }
  if (d.thr) { const t = threat(who, o.t); out.push(['Угроза', Math.round(clamp(t * 24 - 14 - n.per.ho * 12, -25, 60))]); }
  if (who === d.b && (n.cd['no_' + o.t] || 0) > G.t && d.m.length) out.push(['Недавний отказ', -8]);
  const g = {}; for (const [t, v] of out) g[t] = (g[t] || 0) + v; const why = Object.entries(g).filter(x => x[1]).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1])); return { v: Math.round(sum(why, x => x[1])), why };
}
// что вообще можно положить на стол
export function clauseOk(d, side, c) {
  const a = N(d.a), b = N(d.b), g = side === 'gb' ? b : a, r = side === 'gb' ? a : b; if (!a || !b) return 'Нет стороны';
  if (side === 'm') { const T = TREATY[c.k]; if (!T) return 'Нельзя'; if (treaty(a.t, b.t, c.k)) return 'Уже действует'; if (T.u && !has(a, T.u) && !has(b, T.u)) return 'Нужна технология'; if (c.k === 'trade' && treaty(a.t, b.t, 'customs')) return 'Есть таможенный союз'; if (c.k === 'marriage' && (elective(a) || elective(b))) return 'Нужны две династии'; if (c.k === 'ally' && (a.liege || b.liege)) return 'Вассал не заключает союзов'; if (c.k === 'nap' && (a.liege === b.t || b.liege === a.t)) return 'Уже связаны присягой'; if (c.secret && !has(a, 'secret') && !has(b, 'secret')) return 'Нужна технология'; if (atWar(a.t, b.t) && c.k !== 'nap') return 'Идёт война'; return ''; }
  switch (c.k) {
    case 'gold': return g.gold < c.v ? 'Не хватает золота' : ''; case 'tribute': return g.liege === r.t ? 'Вассал уже платит' : ''; case 'prov': return P(c.p).o !== g.t ? 'Чужая земля' : c.p === g.cap ? 'Столица' : g.provs.length < 2 ? 'Последняя земля' : !has(a, 'purchase') && !has(b, 'purchase') && !P(c.p).cl[r.t] && !P(c.p).cores.includes(r.t) ? 'Нужно притязание или технология «покупка провинций»' : '';
    case 'vassal': return g.liege ? 'Уже чей-то вассал' : r.liege ? 'Вассал не принимает присягу' : !has(r, 'vassalage') && g.g !== 'tribe' && !['empire', 'caliphate', 'horde'].includes(r.g) ? 'Нужна ленная система' : vassalsOf(r.t).length >= vassalMax(r) ? 'Достигнут предел вассалов' : '';
    case 'vote': { const u = g.union && G.unions[g.union]; return !u || !u.electors.includes(g.t) ? 'Не курфюрст' : r.union !== g.union ? 'Не член союза' : u.reforms.includes('hereditary') ? 'Корона наследственная' : ''; }
    case 'leave': return treaty(g.t, c.t, 'ally') ? '' : 'Нет союза'; case 'embargo': return treaty(g.t, c.t, 'trade') || treaty(g.t, c.t, 'customs') ? '' : 'Нет торговли'; case 'faith': return g.rel === r.rel ? 'Единоверцы' : !has(r, 'concordat') && G.year < 300 ? 'Нужен конкордат' : '';
    case 'claim': return r.provs.some(i => P(i).cl[g.t] || P(i).cores.includes(g.t)) ? '' : 'Нет притязаний'; case 'support': { const x = G.crises.find(q => q.id === c.id); return x && (x.sa.includes(r.t) || x.sd.includes(r.t)) && !x.sa.includes(g.t) && !x.sd.includes(g.t) ? '' : 'Нельзя'; }
    case 'join': { const u = G.unions[c.u]; return !u || u.head !== r.t ? 'Нужен глава союза' : g.union ? 'Уже в союзе' : g.liege ? 'Вассал' : ''; } case 'spyout': return R(g.t, r.t).net > 5 ? '' : 'Нет сети'; case 'favor': return ''; } return 'Нельзя';
}
export const atWar = (a, b) => G.wars.some(w => (w.sa.includes(a) && w.sd.includes(b)) || (w.sa.includes(b) && w.sd.includes(a)));
export function dealOk(d) { for (const s of ['m', 'ga', 'gb']) for (const c of d[s]) { const e = clauseOk(d, s, c); if (e) return e; } return d.m.length + d.ga.length + d.gb.length ? '' : 'Стол пуст'; }
export function applyDeal(d) {
  const A = N(d.a), B = N(d.b); const g = (from, to, c) => { switch (c.k) {
    case 'gold': from.gold -= c.v; to.gold += c.v; if (d.m.length + d.gb.length === 0 || c.gift) { addOp(to.t, from.t, 'gift', clamp(gold2pt(to, c.v) * .6, 3, 35), 1.6, 45); addTrust(to.t, from.t, 3); } break;
    case 'tribute': sign('tribute', from.t, to.t, { v: c.v, end: G.t + c.y * 12 }); break; case 'prov': setOwner(c.p, to.t, { peace: true }); addOp(to.t, from.t, 'ceded', 14, .8); log('cede', `${pname(c.p)} переходит по договору: ${from.n} → ${to.n}`, { l: isP(from.t) || isP(to.t) ? 2 : 0, p: c.p, n: to.t }); break;
    case 'vassal': setVassal(from.t, to.t); to.prestige += 6; log('vassal', `${from.n} приносит присягу: сюзерен — ${to.n}`, { l: isP(from.t) || isP(to.t) ? 2 : 0, p: from.cap, n: to.t }); break;
    case 'vote': { const u = G.unions[from.union]; if (u) (u.pr ||= {})[from.t] = to.t; break; } case 'leave': { const x = treaty(from.t, c.t, 'ally'); if (x) breakTreaty(x, from.t); addTrust(to.t, from.t, 5); break; } case 'embargo': for (const k of ['trade', 'customs']) { const x = treaty(from.t, c.t, k); if (x) breakTreaty(x, from.t); } break;
    case 'faith': convertNation(from, to.rel); addOp(to.t, from.t, 'event', 20, .6); break; case 'claim': for (const i of to.provs) { delete P(i).cl[from.t]; const k = P(i).cores.indexOf(from.t); if (k >= 0) P(i).cores.splice(k, 1); } break;
    case 'support': bus.emit('support', c.id, from.t, to.t); break; case 'favor': R(from.t, to.t).f = (R(from.t, to.t).f || 0) + 1; break; case 'join': bus.emit('join', c.u, from.t); break; case 'spyout': R(from.t, to.t).net = 0; break; } };
  const used = R(B.t, A.t).f > 0 && (d.m.length || d.gb.length); for (const c of d.m) sign(c.k, d.a, d.b, c.secret ? { secret: 1 } : {}); for (const c of d.ga) g(A, B, c); for (const c of d.gb) g(B, A, c); if (used) R(B.t, A.t).f--;
  addTrust(d.a, d.b, 3); addTrust(d.b, d.a, 3); if (d.thr) { addOp(d.b, d.a, 'demand', -22, 1); A.ae += 3; } opFlush(); G.stat.deals++;
}
export function convertNation(n, r) { const old = n.rel; if (old === r) return; n.rel = r; n.stab = Math.max(-3, n.stab - 1); dirty(n); for (const i of n.provs) if (P(i).r === old && (i === n.cap || chance(.25))) P(i).r = r; log('faith', `${n.n} принимает новую веру: ${RELIGIONS[r].n}`, { l: isP(n.t) ? 2 : G.gp.includes(n.t) ? 1 : 0, n: n.t, p: n.cap }); opFlush(); G.mapV++; }
// встречное предложение: ИИ добирает недостающие очки золотом, выплатами, землёй или убирает лишнее
export function counter(d) {
  const e = evalDeal(d); if (e.v >= 0) return d; const n = N(d.b), o = N(d.a), need = -e.v + 2; const c = { ...d, m: [...d.m], ga: d.ga.map(x => ({ ...x })), gb: d.gb.map(x => ({ ...x })) }; if (need > 130) return null;
  const has0 = c.ga.find(x => x.k === 'gold'), base = has0 ? gold2pt(n, has0.v) : 0; let v = Math.ceil(pt2gold(n, base + need)); const tryq = x => { const q = evalDeal(x); return q.v >= 0 && !dealOk(x) ? x : null; };
  if (v <= o.gold) { if (has0) has0.v = v; else c.ga.push({ k: 'gold', v }); const q = tryq(c); if (q) return q; if (!has0) c.ga.pop(); }
  for (const f of ['favor', 'claim']) if (!c.ga.some(x => x.k === f) && !clauseOk(c, 'ga', { k: f })) { c.ga.push({ k: f }); const q = tryq(c); if (q) return q; }
  const y = 20, m = Math.round(pt2gold(n, need - 14) / (y * 12 * .8) * 100) / 100; if (m > 0 && m < o.gross * .25) { c.ga.push({ k: 'tribute', v: m, y }); const q = tryq(c); if (q) return q; c.ga.pop(); }
  const w = o.provs.filter(i => !clauseOk(c, 'ga', { k: 'prov', p: i }) && (P(i).cl[n.t] || P(i).c === n.cul)); if (w.length) { c.ga.push({ k: 'prov', p: best(w, i => P(i).cl[n.t] ? 2 : 1) }); const q = tryq(c); if (q) return q; c.ga.pop(); }
  if (c.m.length + c.gb.length > 1) { const all = [...c.m.map(x => ['m', x]), ...c.gb.map(x => ['gb', x])]; let wst = null, wv = 0; for (const [s, x] of all) { const z = sum(clauseValue(n, o, x, s === 'm' ? 'm' : 'give'), q => q[1]); if (z < wv) { wv = z; wst = [s, x]; } } if (wst) { c[wst[0]] = c[wst[0]].filter(x => x !== wst[1]); return tryq(c); } } return null;
}
export const clauseText = (c, side) => { const T = TREATY[c.k]; if (T) return T.n + (c.secret ? ' (тайно)' : ''); const f = v => v >= 100 ? Math.round(v).toLocaleString('ru') : Math.round(v * 10) / 10; switch (c.k) { case 'gold': return `${f(c.v)} золота`; case 'tribute': return `${f(c.v * 12)} золота в год, ${c.y} лет`; case 'prov': return `Провинция ${pname(c.p)}`; case 'leave': return `Разорвать союз: ${N(c.t)?.n}`; case 'embargo': return `Прекратить торговлю: ${N(c.t)?.n}`; case 'join': return `Вступить: ${G.unions[c.u]?.n}`; } return CLAUSE[c.k]?.n || c.k; };
