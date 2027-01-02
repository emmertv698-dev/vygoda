// Вход в игру: история дома Хоэнфельс или любая другая земля и эпоха.
import { G, N, P, W, rnd, pick, bus, nations, chance, clamp, neigh, pname } from '../sim/core.js';
import { newGame, tick as simTick } from '../sim/game.js';
import { faceBy, court, seat, roleName } from '../sim/court.js';
import { addOp, addTrust, opFlush } from '../sim/diplo.js';
import { CULTURES, namesFor } from '../data/cultures.js';
import * as E from './engine.js';
import { CAST, HERO, LOVE, TAGS } from './cast.js';
import { syncOut, syncIn, mail, warMonth, listen } from './world.js';
import { PROLOGUE } from './prologue.js';
import * as LD from './land.js'; import * as TI from './ties.js'; import * as HS from './state.js'; import * as TR from './trade.js'; import './strap.js'; import './neighbor.js'; import './voice.js'; import './house.js'; import './town.js'; import './roads.js'; import './talk.js'; export { letters, post, road, captainHere } from './hearth.js'; export { cantTalk, asks, guess, ASKN, tastes, heatWord, temper } from './talk.js';
export * from './engine.js'; export { LD, HS, TR, TI }; export { PROLOGUE }; export { CAST, HERO, LOVE, TAGS };
E.bus2.face = r => faceBy(N(G.player), r); bus.faceOf = n => seat(n, 'king').face; listen();
const AUTO = { events: false, build: true, tech: true, revolt: false, war: false, deal: false, aud: true };
const cast = (t, id, a) => { const n = N(t), p = E.person(id); if (!n) return; n.ruler = { ...n.ruler, n: p.n, f: p.f ? 1 : 0, face: p.face, cast: id, ...(a ? { a } : {}), ...(TEMP[id] ? { tm: TEMP[id] } : {}) }; };
const TEMP = { karl: 'wise', rival: 'proud', rudolf: 'vain', pfalz: 'martial', mainz: 'greedy', trier: 'pious', koeln: 'greedy', saxony: 'honest', branden: 'merry', marg: 'proud', banker: 'greedy', love: 'merry', son: 'honest' };
export function beginStory(hero, seed = Date.now() % 1e9) {
  newGame({ scen: 2, player: 'HOH', seed, auto: AUTO }); G.st = E.newState(hero, seed); const s = G.st; s.truth = ['uncle', 'rival', 'karl', 'father'][rnd() * 4 | 0]; s.yo = 21; s.pro = 0;
  for (const t in TAGS) cast(t, TAGS[t], { karl: 40, rival: 46, rudolf: 17, marg: 38, love: 20 }[TAGS[t]]); const m = N('HOH'); m.ruler = { ...m.ruler, n: HERO[hero].n, f: hero === 'f' ? 1 : 0, a: 21, cast: 'me', face: HERO[hero].face }; m.heir = null;
  G.treaties = G.treaties.filter(x => x.a !== 'HOH' && x.b !== 'HOH'); G.tv++; G.wars = G.wars.filter(w => ![w.a, w.d, ...w.sa, ...w.sd].includes('HOH')); TI.seed(s); opFlush(); syncOut(); return G; }
export function beginFree(scen, t, seed = Date.now() % 1e9) { newGame({ scen, player: t, seed, auto: AUTO }); return adopt(seed); }
export function adopt(seed = 1) {   // обычная партия получает людей и память; так же оживают сохранения прежних версий
  const t = G.player, n = N(t); G.auto = { ...G.auto, ...AUTO }; G.st = E.newState(n.ruler.f ? 'f' : 'm', seed); const s = G.st; s.on = 0; s.free = 1; s.yo = n.ruler.a; s.res = { gold: 30 + rnd() * 20 | 0, men: 26 + rnd() * 20 | 0, folk: 34 + rnd() * 20 | 0, name: clamp(14 + n.provs.length * 1.2, 14, 55) | 0 }; TI.seed(s); s.truth = 'uncle'; s.r = {}; s.pro = PROLOGUE.length;
  const c = seat(n, 'chan'), m = seat(n, 'marsh'); s.alias = { chan: { n: c.n, full: c.n, ti: roleName(n, 'chan').toLowerCase(), face: c.face }, captain: { n: m.n, full: m.n, ti: roleName(n, 'marsh').toLowerCase(), face: m.face }, me: { n: n.ruler.n, full: n.ruler.n, ti: n.n, face: bus.faceOf(n) } }; syncOut(); return G; }
E.scene('origin', { manual: 1, gen: 1, bg: 'dusk', who: 'chan' }, {   // откуда вы взялись: короткая предыстория для любой земли
  _: (s, x) => { const n = N(G.player), foe = Object.keys(neigh(n.t)).filter(N).sort((a, b) => N(b).provs.length - N(a).provs.length)[0]; x.foe = foe; const old = n.ruler.a > 42; return [old ? `${n.ruler.n}. Это имя здесь произносят тише, чем остальные. Год ${G.year}-й.` : `${n.ruler.n}. Это имя ещё не привыкло к титулу. Год ${G.year}-й.`, old ? pick(['Сегодня утром вы не сразу вспомнили, сколько лет сидите на этом месте. И это вас разбудило лучше холодной воды.', 'Ночью вам приснилось, что вас забыли. Утром вы велели позвать канцлера раньше обычного.', 'Вчера умер последний человек, который помнил вас ребёнком. Теперь некому спорить с вашей летописью.']) : pick([`Старый правитель умер на рассвете, за едой, с ложкой в руке. Корону передали вам ещё тёплой.`, `Вы вернулись домой после семи лет в чужих краях. Вас узнала только собака.`, `Вас выбрали, потому что двое других претендентов не могли договориться, кто из них хуже.`]), old ? 'chan: Я служу вам давно, а спросить боялся. Как вы сюда попали на самом деле?' : 'chan: Прежде чем люди войдут, скажите мне одно. Чтобы я знал, кому служу. Как вы сюда попали на самом деле?', [['«Мой брат должен был сидеть здесь. Я помню об этом каждый день»', 'a', { fx: ['! folk+6', '!b Вы сели в чужое кресло и не забыли об этом.'] }], ['«Я взял{|а} это сам{|а}»', 'b', { fx: ['! men+12 folk-4', '!b Вы взяли власть своими руками.'] }], ['«Меня никто не спрашивал»', 'c', { fx: ['! name+6', '!b Вас не спрашивали, хотите ли вы править.'] }]]]; },
  a: ['chan: Мёртвые хорошие советники. Они не просят жалованья.', { go: 'q' }], b: ['chan: Тогда вы знаете, что это можно повторить. Будем держать дверь закрытой.', { go: 'q' }], c: ['chan: Лучшие из тех, кому я служил, начинали так же.', { go: 'q' }],
  q: [(s, x) => x.foe && N(x.foe) ? `За окном дорога, и по ней ездят чужие. ${N(x.foe).n} ближе, чем хотелось бы.` : 'За окном дорога, и по ней ездят чужие.', 'chan: И последнее. Чего вы хотите? Не для записи.', [['«Чтобы ко мне приезжали мириться»', 'z', { fx: ['! name+5 #vow=peace', '!B Ваш замысел: стать тем, к кому едут мириться.'] }], ['«Чтобы нас боялись»', 'z', { fx: ['! men+8 #vow=fear', '!B Ваш замысел: чтобы вас боялись.'] }], ['«Чтобы люди не разбегались»', 'z', { fx: ['! folk+8 #vow=folk', '!B Ваш замысел: чтобы людям было куда возвращаться.'] }]]], z: ['Он записывает. Потом зачёркивает и записывает снова, крупнее.', [['Впустить людей', '']]] });
export function month() {   // один месяц жизни
  const s = G.st, me = G.player; syncOut(); simTick(); if (!N(me)) return; syncIn(1); if (!s) return; if (s.on) keep(s); else N(me).ruler && (s.hero = N(me).ruler.f ? 'f' : 'm');
  mail(); warMonth(); LD.landMonth(); HS.stateMonth(); TR.tradeMonth(); E.director(); if (s.free && s.alias && G.month === 0) { const n = N(me); s.alias.me = { n: n.ruler.n, full: n.ruler.n, ti: n.n, face: bus.faceOf(n) }; } }
function keep(s) {   // мир не отнимает у истории её людей раньше срока
  const m = N('HOH'); m.ruler.a = s.yo; if (s.heir && !m.heir) m.heir = { n: s.heir.n, f: s.heir.f, a: s.heir.a, s: [3, 3, 3], tr: ['just'], since: G.t, cl: 90 }; else if (!s.heir) m.heir = null;
  if (N('BNR') && s.dead.rival && !s.f.sonup) { s.f.sonup = 1; const n = N('BNR'); n.ruler = { ...n.ruler, n: 'Фридрих', f: 0, a: 28, face: 'rivalson', tm: 'honest', cast: 'son' }; }
  if (s.f.over && !s.f.free2) { s.f.free2 = 1; for (const t in TAGS) if (N(t)) delete N(t).ruler.cast; } }
export const canRide = t => t !== G.player && !!N(t);
