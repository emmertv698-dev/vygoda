// Живые дворы. У каждой державы есть государь и четверо советников со своим нравом, грешком и ценой.
// Любой ответ ИИ складывается из их голосов, поэтому договор можно не только оплатить, но и уговорить.
import { G, W, N, P, chance, clamp, sum, best, nations, isP, log, bus, pname, dist, tOf, treaty, neigh, pick, rnd, weighted } from './core.js';
import { mods, has, nPower, blocPower, vassalsOf } from './realm.js';
import { opinion, trust, addOp, addTrust, evalDeal, applyDeal, dealOk, threat, gold2pt, pt2gold, counter, opFlush, covets, relShare } from './diplo.js';
import { CULTURES, namesFor } from '../data/cultures.js';
import { RELIGIONS } from '../data/lore.js';
import { FACES } from '../data/faces.js';
export const ROLES = { king: { n: 'Государь', f: 'r', i: 'crown' }, chan: { n: 'Канцлер', f: 'c', i: 'quill-ink' }, treas: { n: 'Казначей', f: 't', i: 'coins' }, marsh: { n: 'Маршал', f: 'm', i: 'crossed-swords' }, conf: { n: 'Духовник', f: 'p', i: 'prayer' } };
export const ROLEK = Object.keys(ROLES);
const LATE = { chan: 'Министр иностранных дел', treas: 'Министр финансов', marsh: 'Начальник штаба', conf: 'Советник по делам совести' }, OLD = { chan: 'Старший писец', treas: 'Хранитель казны', marsh: 'Воевода', conf: 'Жрец' };
export const roleName = (n, r) => r === 'king' ? (n.ruler.f ? 'Государыня' : 'Государь') : G.year > 1850 ? LATE[r] : G.year < 500 ? OLD[r] : r === 'conf' && RELIGIONS[n.rel].g === 'pagan' ? 'Верховный жрец' : r === 'conf' && RELIGIONS[n.rel].g === 'islam' ? 'Кади' : r === 'conf' && RELIGIONS[n.rel].g === 'dharmic' ? 'Наставник' : ROLES[r].n;
// нрав: имя, пояснение, множители к родам доводов
export const TEMPERS = {
  vain: { n: 'Тщеславный', i: 'mirror-mirror', d: 'Тает от лести и громких титулов', m: { flat: 1.9, honor: 1.3, logic: .7, force: .7, gold: 1 } },
  greedy: { n: 'Алчный', i: 'swap-bag', d: 'Любит золото больше отечества', m: { gold: 1.9, logic: 1.3, honor: .5, faith: .4, flat: .8 } },
  pious: { n: 'Набожный', i: 'prayer', d: 'Слышит слово Божье прежде слова посла', m: { faith: 2, honor: 1.2, gold: .5, secret: .7, flat: .6 } },
  wary: { n: 'Осторожный', i: 'turtle-shell', d: 'Больше всего боится ошибиться', m: { fear: 1.8, logic: 1.2, force: 1.1, honor: .8, flat: .7 } },
  martial: { n: 'Воинственный', i: 'crossed-swords', d: 'Уважает силу и общих врагов', m: { force: 1.6, foe: 1.6, honor: 1.2, fear: .5, logic: .7 } },
  honest: { n: 'Честный', i: 'scales', d: 'Не берёт взяток и помнит добро', m: { honor: 1.7, logic: 1.2, gold: -.6, secret: .4, flat: .3 } },
  sly: { n: 'Лукавый', i: 'fox-head', d: 'Ценит тайны и выгоду', m: { secret: 1.6, logic: 1.4, gold: 1.3, honor: .4, flat: .5 } },
  wise: { n: 'Учёный', i: 'open-book', d: 'Верит расчёту и примерам из прошлого', m: { logic: 1.7, honor: 1.1, force: .5, gold: .8, flat: .7 } },
  proud: { n: 'Родовитый', i: 'laurel-crown', d: 'Кровь и честь дома превыше всего', m: { kin: 1.7, honor: 1.4, force: -.4, gold: .4, flat: 1.2 } },
  merry: { n: 'Жизнелюб', i: 'wine-glass', d: 'Любой договор лучше обсуждать за столом', m: { feast: 2, flat: 1.3, kin: 1.2, fear: .4, logic: .8 } } };
export const tname = (k, f) => f ? TEMPERS[k].n.replace(/ый$/, 'ая') : TEMPERS[k].n;
export const VICES = { dice: ['Игрок', 'проигрывает казённые деньги в кости'], love: ['Тайная страсть', 'пишет чужой жене неосторожные письма'], heresy: ['Вольнодумец', 'хранит запрещённые книги'], thief: ['Казнокрад', 'ведёт две счётные книги'], plot: ['Заговорщик', 'переписывается с недовольными князьями'], drink: ['Пьяница', 'не помнит, что подписал вчера'], bastard: ['Незаконный сын', 'содержит вторую семью в дальнем монастыре'], fraud: ['Подделыватель', 'подчищает старые грамоты'] };
const TK = Object.keys(TEMPERS), VK = Object.keys(VICES), PREF = { chan: ['sly', 'wise', 'honest', 'vain'], treas: ['greedy', 'wary', 'wise', 'honest'], marsh: ['martial', 'proud', 'wary', 'merry'], conf: ['pious', 'pious', 'wise', 'honest', 'vain'] };
const hs = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ h >>> 15) >>> 0; };
const style = n => { const g = CULTURES[n.cul].g; return ['arabic', 'turkic', 'iranian', 'indic', 'dravidian', 'berber', 'african', 'semitic', 'egyptian'].includes(g) ? 'e' : G.year < 520 ? 'a' : G.year > 1480 ? 'n' : 'w'; };
const fpool = {}; const faces = (role, st) => fpool[role + st] ||= (() => { const L = Object.keys(FACES).filter(k => FACES[k][0].includes(role)), A = L.filter(k => FACES[k][1].includes(st)); return A.length ? A : L; })();
export const faceOf = (n, r, seed) => { const st = style(n), rl = r === 'king' ? (n.ruler.f ? 'q' : 'r') : ROLES[r].f, L = faces(rl, st); return L[hs(n.t + r + seed) % L.length]; };
const TMAP = { greedy: 'greedy', pious: 'pious', martial: 'martial', just: 'honest', generous: 'merry', ambitious: 'vain', charming: 'merry', schemer: 'sly', scholar: 'wise', admin: 'wise', peaceful: 'wary', sickly: 'wary', stubborn: 'proud', cruel: 'martial', diplomat: 'sly', builder: 'proud' };
function make(n, r, g) { const h = hs(n.t + r + g), L = namesFor(CULTURES[n.cul].nm, G.year), taken = [n.ruler?.n?.split(' ')[0], ...Object.values(n.ct || {}).map(c => c.n)], F = L.filter(x => !taken.includes(x)), nm = F.length ? F : L, pr = PREF[r]; return { g, n: nm[h % nm.length], tm: h % 10 < 6 ? pr[h % pr.length] : TK[(h >>> 5) % TK.length], v: VK[(h >>> 9) % VK.length], sk: 1 + (h >>> 13) % 5, a: 30 + (h >>> 17) % 28, y: G.year }; }
export function court(n) { const c = n.ct ||= {}; for (const r of ROLEK) if (r !== 'king' && !c[r]) c[r] = make(n, r, 0); return c; }
export function seat(n, r) {   // единый вид советника и государя
  if (r === 'king') { const R0 = n.ruler, t = R0.tr.map(x => TMAP[x]).find(Boolean) || 'proud'; return { r, n: R0.n, tm: t, v: VK[hs(n.t + R0.n) % VK.length], sk: R0.s[1], a: R0.a, face: faceOf(n, r, R0.n + n.reign), king: 1, f: R0.f }; }
  return { r, ...court(n)[r], face: cface(n, r) }; }
function cface(n, r) {   // при одном дворе два лица не повторяются
  const c = court(n), used = []; for (const q of ROLEK) { const L = faces(q === 'king' ? (n.ruler.f ? 'q' : 'r') : ROLES[q].f, style(n)), f0 = q === 'king' ? faceOf(n, q, n.ruler.n + n.reign) : faceOf(n, q, c[q].g + '|' + c[q].y); let i = L.indexOf(f0); for (let k = 0; k < L.length && used.includes(L[i]); k++) i = (i + 1) % L.length; if (q === r) return L[i]; used.push(L[i]); } }
export const seats = n => ROLEK.map(r => seat(n, r));
const kk = (t, r) => t + r + (r === 'king' ? N(t).ruler.n : court(N(t))[r].g);
export const knows = (t, r) => t === G.player || !!(G.know ||= {})[kk(t, r)] || (G.rel[G.player]?.[t]?.net || 0) > 20 || (r === 'king' && opinion(t, G.player) > 30);
export const learnTemper = (t, r) => { (G.know ||= {})[kk(t, r)] = 1; };
export function replace(n, r, why) { const o = court(n)[r]; n.ct[r] = make(n, r, o.g + 1); n.ct[r].y = G.year; if (isP(n.t) || o.pay === G.player) log('court', `${n.n}: ${o.n} (${roleName(n, r).toLowerCase()}) ${why}. Место занял ${n.ct[r].n}`, { l: isP(n.t) ? 1 : 2, n: n.t, p: n.cap }); }
// ---- голоса: чей это довод ----
const DOM = [[/золот|казн|торгов|выплат|дань|подат|расход|платит|бремя/i, 'treas'], [/вер[аыу]\b|единовер|иновер|обряд|вера|отцов/i, 'conf'], [/сил|угроз|страх|защит|щит|враг|соперн|земл|утрата|границ|виды|риск|буфер|поглощ|соседями|опасн|армия|война|сражен/i, 'marsh'], [/честь|престиж|независимост|династ|корон|вассал|суверен|держава|дом|столиц|последняя/i, 'king']];
export const speaker = t => { for (const [re, r] of DOM) if (re.test(t)) return r; return 'chan'; };
export function voices(e) { const o = {}; for (const r of ROLEK) o[r] = { v: 0, why: [] }; for (const [t, v] of e.why) { const s = o[speaker(t)]; s.v += v; s.why.push([t, v]); } return o; }
// ---- купленные придворные ----
export const pension = (n, o) => Math.round(Math.max(6 * G.infl, (o.gross || 1) * 9));
export const bought = (t, by) => { const n = N(t), c = n?.ct; if (!c) return 0; let s = 0; for (const r in c) if (c[r].pay === by) s += 5 + c[r].sk; return s; };
export function buyOdds(n, o, r) { const c = seat(o, r), q = { greedy: .5, sly: .32, vain: .22, merry: .18, wary: .05, martial: .02, wise: .05, proud: -.12, pious: -.1, honest: -.4 }[c.tm] || 0; return clamp(.28 + q + (R0(n.t, o.t) / 260) + n.ruler.s[1] * .03 + mods(n).bribe / 300 - mods(o).counterspy / 250 + (c.pay && c.pay !== n.t ? -.15 : 0), .03, .92); }
const R0 = (a, b) => G.rel[a]?.[b]?.net || 0;
export function buy(n, o, r) {   // '' — успех, иначе текст
  if (r === 'king') return 'Государя не купить пенсией'; const c = court(o)[r], v = pension(n, o); if (c.pay === n.t) return 'Он уже ваш'; if (n.gold < v) return 'Не хватает золота'; if (n.inf < 12) return 'Не хватает влияния'; n.inf -= 12;
  if (rnd() < buyOdds(n, o, r)) { n.gold -= v; c.pay = n.t; c.since = G.t; learnTemperIf(n, o, r); return ''; }
  learnTemperIf(n, o, r); if (c.tm === 'honest' || chance(.35)) { addOp(o.t, n.t, 'spy', -16, 1.3); n.prestige -= 3; return `${c.n} швырнул кошель на стол и позвал стражу. ${o.n} возмущена.`; } n.gold -= v * .3; return `${c.n} взял задаток, но служить не стал`; }
const learnTemperIf = (n, o, r) => { if (isP(n.t)) learnTemper(o.t, r); };
export function sweep(n) {   // проверка собственного двора
  const c = court(n), L = ROLEK.filter(r => r !== 'king' && c[r].pay && c[r].pay !== n.t), F = []; for (const r of L) if (rnd() < .45 + mods(n).counterspy / 160 + n.ruler.s[1] * .05) F.push({ r, by: c[r].pay, c: { ...c[r] } }); return F; }
export function courtYear(n) {   // раз в год: старение, отставки, разоблачения, вербовка со стороны ИИ
  const c = n.ct; if (c) for (const r in c) { const x = c[r]; x.a++; if (x.pay && !N(x.pay)) delete x.pay; if (chance(x.a > 70 ? .2 : x.a > 58 ? .08 : .015)) { replace(n, r, x.a > 58 ? 'отошёл от дел' : 'попал в немилость'); continue; }
    if (x.pay) { const b = N(x.pay), cost = pension(b, n) * .28; b.gold -= cost; if (b.gold < 0 && !isP(b.t)) { delete x.pay; continue; } if (chance(.05 * clamp(1 + mods(n).counterspy / 25 - mods(b).spy / 50, .3, 3))) { addOp(n.t, b.t, 'spy', -20, 1.2); addTrust(n.t, b.t, -12); b.prestige -= 4; log('spy', `${n.n}: ${roleName(n, r).toLowerCase()} ${x.n} уличён в службе другому двору (${b.n})`, { l: isP(n.t) || isP(b.t) ? 2 : 0, n: n.t, p: n.cap }); bus.emit('caught', n, b, x); replace(n, r, 'изгнан'); } } }
  if (!isP(n.t) && G.player && n.per.ho < .55 && n.gold > n.gross * 18 && chance(.05)) { const p = N(G.player); if (p && (neigh(n.t)[p.t] || n.rivals.includes(p.t) || (n.union && n.union === p.union && chance(.3)))) { const r = pick(ROLEK.filter(r => r !== 'king' && !court(p)[r].pay)); if (r && rnd() < buyOdds(n, p, r) * .7) { court(p)[r].pay = n.t; n.gold -= pension(n, p); } } } }

// ==== АУДИЕНЦИЯ: словесный поединок ====
// Довод: имя, значок, род (по нему работает нрав), сила, слова посла, кому обычно говорят
const q = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
export function argPool(a, b, d) {   // какие доводы даёт сама история мира
  const A = N(a), B = N(b), L = [], add = (id, n, i, k, v, t, to, x = {}) => { if (v > 0) L.push({ id, n, i, k, v: Math.round(v), t, to, ...x }); }; const op = opinion(b, a), foe = B.rivals.filter(r => A.rivals.includes(r) && N(r)), m = G.rel[b]?.[a]?.m || {}, big = nPower(a) / Math.max(1, nPower(b)), sk = A.ruler.s[1];
  if (foe.length) add('foe', 'Общий враг', 'crossed-swords', 'foe', 16, `«${N(foe[0]).n} точит нож на обоих. Вы правда хотите встретить его в одиночку?»`, 'marsh');
  let dn = null, dv = 0; for (const k in neigh(b)) if (k !== a && N(k) && opinion(b, k) < 5) { const v = threat(b, k); if (v > dv) { dv = v; dn = k; } } if (dn && dv > .25) add('shadow', 'Тень за спиной', 'shadow-follower', 'fear', 9 + dv * 7, `«Спросите свою стражу на границе, спокойно ли она спит. ${N(dn).n} не спит вовсе.»`, 'marsh');
  if (treaty(a, b, 'marriage')) add('kin', 'Родная кровь', 'diamond-ring', 'kin', 16, '«Мы не чужие. За этим столом сидят дядя и племянник, а не два писца.»', 'king');
  if (A.cul === B.cul || CULTURES[A.cul].g === CULTURES[B.cul].g) add('tongue', 'Язык предков', 'family-tree', 'kin', A.cul === B.cul ? 12 : 8, '«Наши деды пели одни песни. Неужели внукам нужен переводчик?»', 'chan');
  if (A.rel === B.rel) add('faith', 'Единая вера', RELIGIONS[A.rel].i, 'faith', 13, '«Мы преклоняем колени перед одним алтарём. Пусть и подписи наши стоят рядом.»', 'conf'); else add('conscience', 'Веление совести', 'prayer', 'faith', 7, '«Обряды у нас разные, а клятва перед небом весит одинаково.»', 'conf');
  add('trade', 'Счётная книга', 'abacus', 'logic', 9 + Math.min(8, Math.log2(1 + Math.min(A.gross, B.gross)) * 2), `«Вот цифры. Каждый год без договора стоит вашей казне ${Math.max(1, Math.round(B.gross * 1.5))} золота.»`, 'treas');
  if (trust(b, a) > 45) add('word', 'Честное слово', 'wax-seal', 'honor', (trust(b, a) - 30) * .35, '«Назовите хоть одну грамоту, которую мой государь нарушил. Я подожду.»', 'king');
  if (m.helped || m.liberated || m.elected) add('debt', 'Память о помощи', 'tribal-shield', 'honor', 18, '«Когда вам было худо, мы пришли без зова. Сегодня пришли мы.»', 'king');
  if (big > 1.15) add('force', 'Железный кулак', 'mailed-fist', 'force', Math.min(22, 7 + Math.log2(big) * 7), '«Мой государь просит. В следующий раз приедет маршал, он просить не умеет.»', 'marsh', { risk: 'Отношения −8, память об угрозах' });
  add('flatter', 'Лесть', 'charm', 'flat', 7 + sk, '«В чужих краях говорят: мудрее вашего совета только сама мудрость.»', 'chan'); add('feast', 'Пир для двора', 'wine-glass', 'feast', 8 + sk * .6, '«О делах завтра. Сегодня вино, музыканты и олень на вертеле.»', 'marsh', { gold: Math.max(2, Math.round(A.gross * 1.5)), pat: 1 });
  add('purse', 'Тяжёлый кошель', 'swap-bag', 'gold', 15, '«Мелочь на свечи и благочестивые нужды. Пересчитывать не обязательно.»', 'treas', { gold: Math.max(3, Math.round(B.gross * 3)), risk: 'Честный оскорбится' });
  if (A.union && A.union === B.union) add('empire', 'Один союз', 'round-table', 'honor', 9 + G.unions[A.union].ia * .1, `«Мы сидим на одном сейме. Чужим будет приятно узнать, что ${G.unions[A.union].n} не держит слова сама перед собой.»`, 'chan');
  if (tOf(a).filter(x => x.k === d.m[0]?.k).length >= 2) { const x = tOf(a).filter(x => x.k === d.m[0].k)[0]; add('precedent', 'Пример соседей', 'scroll-unfurled', 'logic', 11, `«Такую же грамоту подписала держава ${N(x.a === a ? x.b : x.a).n}. Жалоб я не слышал.»`, 'chan'); }
  if (B.wars) add('peril', 'Час беды', 'broken-shield', 'fear', 14, '«Ваши люди гибнут, пока мы выбираем слова. Подпишем и пошлём гонца сегодня же.»', 'marsh'); if (B.gold < B.gross * 3) add('empty', 'Пустая казна', 'receive-money', 'logic', 13, '«Ваш казначей уже третью неделю не поднимает глаз. Я знаю, что это значит.»', 'treas');
  if (A.prestige > 40) add('glory', 'Имя государя', 'laurels', 'honor', 6 + A.prestige * .12, '«О моём государе поют в трёх странах. Стоять с ним рядом почётно, стоять против него глупо.»', 'king');
  for (const s of (G.letters || []).filter(s => s.h === a && s.ab === b).slice(0, 2)) add('letter' + s.id, 'Чужое письмо', 'envelope', 'secret', 12 + s.w * 8, `«Ко мне попал любопытный лист: ${s.x}. Мой государь готов забыть, что читал его.»`, s.r || 'chan', { lid: s.id, risk: 'Письмо сгорит, доверие упадёт' });
  for (const s of (G.notes || []).filter(s => s.h === a && s.d === b).slice(0, 1)) add('note' + s.id, 'Долговая грамота', 'wax-seal', 'honor', 14 + s.v * 8, `«Узнаёте печать? ${s.r}. Пришло время платить.»`, 'king', { nid: s.id }); const pal = ROLEK.find(r => r !== 'king' && court(B)[r].pay === a); if (pal) add('friend', 'Свой человек', 'hidden', 'secret', 15, `«Пусть скажет ${court(B)[pal].n}. Его совету двор доверяет.»`, pal, { own: pal });
  return L; }
export function openAudience(d) {   // d — сделка, которую везёт посол игрока
  const e = evalDeal(d), A = N(d.a), pool = argPool(d.a, d.b, d); const hand = 4 + (A.ruler.s[1] > 3 ? 1 : 0); const X = { d, base: e.v, sh: {}, pat: 4 + (opinion(d.b, d.a) > 20 ? 1 : 0) + (mods(A).dipRep > 1 ? 1 : 0), rnd: 0, pool: pool.map(x => x.id), used: {}, hand: [], log: [], hs: hand, t: G.t }; for (const r of ROLEK) X.sh[r] = 0; G.aud = X; draw(X, pool); say(X, seatName(d.b, 'king'), greet(d)); return X; }
const seatName = (t, r) => r;
const greet = d => { const o = opinion(d.b, d.a); return o > 40 ? 'Старым друзьям у нас всегда ставят кресло. Говорите.' : o > 5 ? 'Мы слушаем. Но учтите: слушать и соглашаться мы умеем порознь.' : o > -25 ? 'Говорите коротко. Двор устал, а я тем более.' : 'Не понимаю, кто вас впустил. Впрочем, раз уж вы здесь…'; };
export const say = (X, who, x, k) => { X.log.push({ who, x, k }); if (X.log.length > 40) X.log.shift(); };
function draw(X, pool) { pool ||= argPool(X.d.a, X.d.b, X.d); const inH = new Set(X.hand.map(c => c.id)); let L = pool.filter(c => !inH.has(c.id) && !X.used[c.id]); while (X.hand.length < X.hs && L.length) { const c = weighted(L, x => x.v + 6); X.hand.push(c); L = L.filter(x => x !== c); } if (X.hand.length < 2) for (const c of pool) if (!X.hand.some(h => h.id === c.id) && X.hand.length < X.hs) X.hand.push(c); }
export const audScore = X => X.base + sum(ROLEK, r => X.sh[r]);
export function audVoices(X) { const v = voices(evalDeal(X.d)); for (const r of ROLEK) v[r].v += X.sh[r]; return v; }
const REPLY = { good: { vain: 'Наконец-то посол, который понимает, с кем говорит.', greedy: 'Звучит… весомо. Продолжайте.', pious: 'Устами вашими говорит не одна корысть.', wary: 'Вы правы. Лучше договориться сейчас, чем жалеть потом.', martial: 'Вот это разговор! Коротко и по делу.', honest: 'Справедливо. Я скажу за вас слово.', sly: 'Тонко. Я бы сделал так же.', wise: 'Расчёт верен. Я проверил дважды.', proud: 'В вас чувствуется порода.', merry: 'Налейте послу ещё! Он мне нравится.' }, bad: { vain: 'Вы говорите со мной, как с конюхом.', greedy: 'Словами казну не наполнишь.', pious: 'Избавьте храм от базарных речей.', wary: 'Это рискованно. Слишком рискованно.', martial: 'Болтовня. Где мечи?', honest: 'Вы предлагаете мне ЭТО? При свидетелях?', sly: 'Слишком просто. Где подвох?', wise: 'В ваших выкладках три ошибки. Продолжать?', proud: 'Мой род не привык к такому тону.', merry: 'Скука смертная.' }, meh: ['Мы вас услышали.', 'Возможно. А возможно, и нет.', 'Я приму это к сведению.', 'Так говорил и прошлый посол.'] };
const OBJ = { king: 'Честь короны не лежит на весах рядом с солониной.', chan: 'Прошлый договор мы читали три дня и всё равно пожалели.', treas: 'А кто заплатит? Нет, вы скажите: кто за это заплатит?', marsh: 'Мои люди на границе рассказывают о вас другое.', conf: 'Народ в храмах уже шепчется. Мне отвечать за его души.' };
export function playArg(id, r) {   // довод id обращён к советнику r. Возвращает {v, ok}
  const X = G.aud; if (!X || X.done) return null; const a = X.d.a, b = X.d.b, A = N(a), B = N(b), c = X.hand.find(x => x.id === id); if (!c || !B) return null; if (c.gold && A.gold < c.gold) return { e: 'Не хватает золота' }; const s = seat(B, r), T = TEMPERS[s.tm], mul = c.own ? (c.own === r ? 1.4 : .6) : T.m[c.k] ?? 1; const rep = X.used[c.id] ? .4 : 1, tgt = c.to === r ? 1.12 : 1, pr = (X.last === r ? .8 : 1);
  let v = c.v * mul * rep * tgt * pr * (.85 + rnd() * .3) * (.72 + A.ruler.s[1] * .04); const got = audScore(X) - X.base; if (v > 0) v *= clamp(1.1 - got / 80, .25, 1.1); v = Math.round(clamp(v, -26, 42)); X.sh[r] += v; X.used[c.id] = 1; X.last = r; X.rnd++; X.pat += (c.pat || 0) - 1; X.hand = X.hand.filter(x => x !== c); if (c.gold) A.gold -= c.gold; learnTemper(b, r);
  say(X, 'me', c.t, c.n); const good = mul >= 1.25 && v > 0, bad = v < 0 || mul <= .55; say(X, r, good ? REPLY.good[s.tm] : bad ? REPLY.bad[s.tm] : pick(REPLY.meh), v);
  if (c.k === 'force') { addOp(b, a, 'demand', -8, 1); } if (c.k === 'gold' && mul < 0) addOp(b, a, 'insult', -10, 1); if (c.lid) { G.letters = G.letters.filter(x => x.id !== c.lid); addTrust(b, a, -10); addOp(b, a, 'insult', -8, 1); } if (c.nid) { G.notes = G.notes.filter(x => x.id !== c.nid); }
  // возражение: самый недовольный бьёт в ответ
  if (X.pat > 0 && audScore(X) < 0 && X.rnd > 1 && chance(.6)) { const V = audVoices(X), w = best(ROLEK.filter(z => z !== r), z => -V[z].v); if (V[w].v < 0) { const k = -Math.round(3 + rnd() * 5); X.sh[w] += k; say(X, w, OBJ[w], k); } }
  draw(X); if (X.pat <= 0) finishAudience(); return { v, mul }; }
export function observe(r) { const X = G.aud; if (!X || X.done) return; const B = N(X.d.b), s = seat(B, r); learnTemper(B.t, r); X.pat -= 1; say(X, 'me', `(Посол молчит и наблюдает: ${s.n}.)`); say(X, r, `${TEMPERS[s.tm].n}. ${TEMPERS[s.tm].d}.`, 'eye'); if (X.pat <= 0) finishAudience(); }
export function sweeten() {   // «Чего вы хотите?» — двор называет цену с учётом уже сказанного
  const X = G.aud; if (!X || X.done) return null; const gain = audScore(X) - X.base, d = X.d, e = evalDeal(d); const n = N(d.b), o = N(d.a), need = -(e.v + gain) + 2; if (need <= 0) return d; const has0 = d.ga.find(x => x.k === 'gold'), base = has0 ? gold2pt(n, has0.v) : 0, v = Math.ceil(pt2gold(n, base + need)); if (need > 90) return null; const c = { ...d, ga: d.ga.map(x => ({ ...x })) }; if (v <= o.gold) { const g = c.ga.find(x => x.k === 'gold'); if (g) g.v = v; else c.ga.push({ k: 'gold', v }); return c; } if (!c.ga.some(x => x.k === 'favor')) { c.ga.push({ k: 'favor' }); const z = evalDeal(c).v + gain; if (z >= 0) return c; } return null; }
export function setTerms(d) { const X = G.aud; const g = audScore(X) - X.base; X.d = d; X.base = evalDeal(d).v; say(X, 'me', '«Мой государь готов добавить к сказанному.»', 'Новые условия'); return X.base + g; }
export function finishAudience() {   // удар по рукам или вежливый отказ
  const X = G.aud; if (!X || X.done) return; const d = X.d, B = N(d.b), A = N(d.a), s = audScore(X), e = dealOk(d); X.done = e ? 'void' : s >= 0 ? 'yes' : 'no'; if (X.done === 'yes') { applyDeal(d); const g = s - X.base; if (X.base < 0) { A.prestige += clamp(-X.base * .06, 1, 5); A.wins = (A.wins || 0) + 1; } say(X, 'king', g > 30 ? 'Вы опасный человек. Подпишем, пока я не передумал.' : 'Да будет так. Несите печать.'); log('deal', `${B.n} принимает предложение после аудиенции`, { l: 2, n: d.b, p: B.cap }); }
  else { B.cd['no_' + d.a] = G.t + 14; say(X, 'king', e ? 'Обстоятельства изменились. Говорить больше не о чем.' : s > -15 ? 'Почти. Приезжайте через год, с новыми словами.' : 'Аудиенция окончена. Стража проводит.'); log('deal', `${B.n} отклоняет предложение после аудиенции`, { l: 2, n: d.b, p: B.cap }); } opFlush(); bus.emit('aud', X); return X; }
export const closeAudience = () => { G.aud = null; };
// лицо для любого человека: наследник, полководец, гонец
export const faceNew = (n, role, seed, used) => { const rl = role === 'king' ? (n.ruler.f ? 'q' : 'r') : ROLES[role].f, L = faces(rl, style(n)), h = hs(n.t + role + seed); for (let i = 0; i < L.length; i++) { const k = L[(h + i) % L.length]; if (!used.includes(k)) return k; } return L[h % L.length]; };   // за одним столом двух одинаковых лиц не бывает
export const faceRole = (n, role, seed) => { const L = faces(role, style(n)); return L[hs(n.t + seed) % L.length]; };
export const faceRuler = (n, r) => r === n.ruler ? seat(n, 'king').face : faceRole(n, r.f ? 'q' : 'r', r.n);
