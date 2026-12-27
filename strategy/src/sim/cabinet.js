// Тайный кабинет: долговые грамоты (их можно продать), чужие письма, перехват послов на дорогах, секретный раздел соседа.
import { G, W, N, P, chance, clamp, sum, best, nations, isP, log, bus, pname, dist, tOf, treaty, neigh, pick, rnd, ri, plural } from './core.js';
import { mods, has, nPower, blocPower, vassalsOf } from './realm.js';
import { opinion, trust, addOp, addTrust, opFlush, clauseText, drop, atWar, R } from './diplo.js';
import { court, seat, seats, ROLEK, VICES, roleName } from './court.js';
import { path, MISSIONS } from './agents.js';
import { joinSide, stance } from './crisis.js';
// ==== ДОЛГОВЫЕ ГРАМОТЫ ====
export const notes = () => G.notes ||= [];
export const notesOf = t => notes().filter(x => x.h === t), debtsOf = t => notes().filter(x => x.d === t);
export const owes = (d, h) => { let s = 0; for (const x of notes()) if (x.d === d && x.h === h) s += x.v; return s; };
export function mkNote(d, h, v, r, q) { if (!N(d) || !N(h) || d === h) return null; const L = notes().filter(x => x.d === d && x.h === h); if (L.length >= 3) { const x = best(L, x => -x.v); x.v = Math.min(3, x.v + 1); return x; } const x = { id: G.uid++, d, h, v, r, y: G.year }; notes().push(x); if (!q && (isP(d) || isP(h))) log('note', isP(h) ? `${N(d).n} выдаёт вам долговую грамоту: ${r}` : `Вы выдали долговую грамоту: ${r}. Держатель — ${N(h).n}`, { l: 1, n: isP(h) ? d : h, p: N(d).cap }); return x; }
export const burn = x => { G.notes = notes().filter(y => y !== x); };
export const SEV = { gold: 12, help: 34, vote: 16 };
export function honour(x, ask) { const D = N(x.d); return 18 + trust(x.d, x.h) * .35 + opinion(x.d, x.h) * .3 + D.per.ho * 22 + x.v * 8 - SEV[ask.k] - (ask.st ? Math.max(0, -ask.st) * .55 : 0); }
export const noteGold = x => Math.round(Math.max(4 * G.infl, N(x.d).gross * 9 * x.v));
export function dishonour(x) {   // отказ платить по грамоте: об этом узнают все
  const D = N(x.d), H = N(x.h); burn(x); D.prestige -= 6 + x.v * 2; addTrust(x.h, x.d, -28); addOp(x.h, x.d, 'broke', -26, 1); for (const k in neigh(x.d)) if (k !== x.h) addTrust(k, x.d, -7); let cl = 0; for (const i of D.provs) if (i !== D.cap && cl < 1 && (W.near[i].some(j => P(j).o === x.h) || W.over[i]?.some?.(j => P(j).o === x.h)) && !P(i).cl[x.h]) { P(i).cl[x.h] = G.t; cl++; }
  log('note', `${D.n} отказывается от своей печати. Держатель грамоты — ${H.n}${cl ? '. Появился законный повод для требований' : ''}`, { l: isP(x.d) || isP(x.h) ? 2 : 0, n: x.d, p: D.cap }); }
export function askNote(x, ask) {   // держатель предъявляет грамоту. Возвращает true, если долг исполнен
  const D = N(x.d), H = N(x.h); if (!D || !H) return false; const c = ask.k === 'help' && G.crises.find(c => c.id === ask.cid); if (ask.k === 'help') { if (!c) return false; const sd = c.sa.includes(x.h) ? 'a' : 'd'; ask.st = stance(x.d, c).v * (sd === 'd' ? 1 : -1); }
  if (!isP(x.d) && honour(x, ask) < 0) { dishonour(x); return false; } payNote(x, ask, c); return true; }
export function payNote(x, ask, c) { const D = N(x.d), H = N(x.h); burn(x); addTrust(x.h, x.d, 10); addOp(x.h, x.d, 'kept', 8, .6); if (ask.k === 'gold') { const v = Math.min(noteGold(x), Math.max(0, D.gold * .7)); D.gold -= v; H.gold += v; } if (ask.k === 'help' && c) { c.nonote = 1; joinSide(c, x.d, c.sa.includes(x.h) ? 'a' : 'd'); } if (ask.k === 'vote') { const u = D.union && G.unions[D.union]; if (u) (u.pr ||= {})[x.d] = x.h; } if (isP(x.d) || isP(x.h)) log('note', `Долг уплачен: ${D.n} — ${H.n}`, { l: isP(x.h) ? 2 : 1, n: isP(x.h) ? x.d : x.h, p: D.cap }); }
export function forgive(x) { burn(x); addOp(x.d, x.h, 'helped', 22, .5); addTrust(x.d, x.h, 10); N(x.h).prestige += 1.5; }
// ==== ЧУЖИЕ ПИСЬМА ====
export const letters = () => G.letters ||= []; export const lettersOf = t => letters().filter(x => x.h === t);
export function mkLetter(h, ab, o = {}) {   // h — у кого письмо, ab — о ком
  const n = N(ab); if (!n || !N(h) || letters().filter(x => x.h === h && x.ab === ab).length >= 3) return null; const r = o.r || pick(['king', 'chan', 'treas', 'marsh', 'conf', 'chan']), s = seat(n, r), pt = G.treaties.find(x => x.secret && x.k === 'part' && (x.a === ab || x.b === ab)); let x, w, t = null;
  if (pt && !o.x && chance(.7)) { x = `${n.n} тайно делит земли державы ${N(pt.tg)?.n}`; w = 3; t = pt.tg; } else if (o.x) { x = o.x; w = o.w || 2; t = o.t || null; } else { x = `${roleName(n, r).toLowerCase()} ${s.n} ${VICES[s.v][1]}`; w = 1 + (r === 'king' ? 1 : 0) + (['plot', 'heresy', 'fraud'].includes(s.v) ? 1 : 0); }
  const L = { id: G.uid++, h, ab, r, x, w: clamp(w, 1, 3), t, y: G.year }; letters().push(L); if (isP(h)) log('letter', `В шкатулку легло письмо: ${x}`, { l: 2, n: ab, p: n.cap }); return L; }
export function publish(L) { const n = N(L.ab), h = N(L.h); G.letters = letters().filter(x => x !== L); if (!n) return; n.prestige -= 7 * L.w; n.legit = clamp(n.legit - 5 * L.w, 0, 100); if (L.r === 'king') n.stab = Math.max(-3, n.stab - (L.w > 2 ? 1 : 0)); addOp(L.ab, L.h, 'insult', -14 - 6 * L.w, .9); for (const k in neigh(L.ab)) if (k !== L.h) addOp(k, L.ab, 'event', -4 * L.w, 1, 30); if (L.t && N(L.t)) { addOp(L.t, L.ab, 'betrayed', -40, .8); const pt = G.treaties.find(x => x.secret && x.k === 'part' && x.tg === L.t && (x.a === L.ab || x.b === L.ab)); if (pt) { const o = pt.a === L.ab ? pt.b : pt.a; addOp(L.t, o, 'betrayed', -40, .8); drop(pt); } } const u = n.union && G.unions[n.union]; if (u && u.head === L.ab) u.ia = Math.max(0, u.ia - 2 * L.w); log('letter', `Скандал! ${h.n} обнародует письмо: ${L.x} (${n.n})`, { l: isP(L.ab) || isP(L.h) ? 2 : 1, n: L.ab, p: n.cap }); opFlush(); }
export function giveBack(L) { G.letters = letters().filter(x => x !== L); addOp(L.ab, L.h, 'helped', 10 + 6 * L.w, .7); addTrust(L.ab, L.h, 8); }
export const hushCost = L => Math.round(Math.max(5 * G.infl, N(L.ab).gross * 7 * L.w));
export function blackmail(L) {   // шантаж без аудиенции: деньги или скандал. true — заплатили
  const n = N(L.ab), h = N(L.h), v = Math.min(hushCost(L), n.gold); G.letters = letters().filter(x => x !== L); addOp(L.ab, L.h, 'demand', -10, .9); addTrust(L.ab, L.h, -12); if (v > hushCost(L) * .5 && rnd() < .8 - n.per.ho * .5 + L.w * .08) { n.gold -= v; h.gold += v; return v; } letters().push(L); publish(L); return 0; }
// ==== ПЕРЕХВАТ ПОСЛОВ ====
export function agentProv(a) { const p = path(a.from, a.at); if (!p) return 0; if (a.st === 'work') return p.n[p.n.length - 1]; let i = 1; while (i < p.cum.length - 1 && p.cum[i] < a.d) i++; const k = i > 0 && a.d - p.cum[i - 1] < p.cum[i] - a.d ? i - 1 : i; return p.n[Math.min(k, p.n.length - 1)]; }
const SEC = ['deal', 'spy', 'bribe', 'claim', 'expose', 'stir', 'steal', 'dig', 'settle', 'mediate', 'improve'];
export const guests = t => G.agents.filter(a => a.st === 'go' && a.n !== t && a.to !== t && !(a.hold > G.t) && SEC.includes(a.k) && (() => { const p = agentProv(a); if (!p || p > W.N) return false; const o = P(p).o; return o && (o === t || N(o)?.liege === t); })());
export const ICPT = { read: { n: 'Вскрыть письмо', i: 'envelope', c: 10, d: 'Прочесть и запечатать снова. Иногда внутри находится то, что стоит сберечь.' }, hold: { n: 'Задержать на заставе', i: 'locked-fortress', c: 8, d: 'Месяца четыре проверки подорожной. Обидно, но законно.' }, forge: { n: 'Подменить письмо', i: 'quill-ink', c: 30, d: 'Вместо дружбы адресат прочтёт оскорбление. Если поймают, рассорятся с вами оба двора.' }, rob: { n: 'Отнять казну', i: 'swap-bag', c: 5, d: 'Кошель посла поедет в другую сторону.' }, feast: { n: 'Принять с почётом', i: 'wine-glass', c: 0, d: 'Ночлег, ужин и свежие кони. Послы это помнят.' } };
export const icptOdds = (t, a, k) => { const n = N(t), s = N(a.n); return clamp((k === 'forge' ? .42 : .66) + n.ruler.s[1] * .05 + mods(n).counterspy / 220 + mods(n).spy / 300 - mods(s).spy / 260 - mods(s).envoySpeed / 400, .1, .95); };
const what = a => { const o = a.to && N(a.to); if (a.k === 'deal' && a.deal) { const d = a.deal, f = (L, s) => L.map(c => clauseText(c, s)).join(', '); const x = [d.m.length && f(d.m, 'm'), d.ga.length && `предлагают: ${f(d.ga, 'ga')}`, d.gb.length && `просят: ${f(d.gb, 'gb')}`].filter(Boolean).join('; '); return `${N(a.n).n} пишет державе ${o?.n}: ${x}`; } return `${N(a.n).n} → ${o ? o.n : pname(a.p)}: ${MISSIONS[a.k].n.toLowerCase()}${a.p ? ' (' + pname(a.p) + ')' : ''}`; };
export function intercept(t, a, k) {   // {ok, x, L}
  const n = N(t), s = N(a.n), I = ICPT[k]; if (!s) return { x: 'Посол уехал' }; if (n.inf < I.c) return { x: `Нужно ${I.c} влияния` }; n.inf -= I.c; const ok = rnd() < icptOdds(t, a, k), l = isP(t) ? 1 : 0;
  if (k === 'feast') { addOp(a.n, t, 'gift', 6, 1.2, 45); addTrust(a.n, t, 1.5); a.fed = 1; return { ok: 1, x: 'Посол уехал сытым и благодарным' }; }
  if (k === 'hold') { a.hold = G.t + ri(4, 8); addOp(a.n, t, 'insult', -7, 1); if (a.to) addOp(a.to, t, 'insult', -3, 1); return { ok: 1, x: `Посол задержан до ${a.hold - G.t > 5 ? 'полугода' : 'весны'}` }; }
  if (k === 'rob') { const v = Math.round(a.v * .8 || s.gross * 2); n.gold += v; addOp(a.n, t, 'insult', -24, 1); addTrust(a.n, t, -10); a.st = 'back'; a.d = 0; const p = path(a.at, a.from), f = a.from; a.from = a.at; a.at = f; a.L = p ? p.len : 1; return { ok: 1, x: `В казну легло ${v} золота. Посол вернётся домой пешком` }; }
  if (!ok) { addOp(a.n, t, 'spy', k === 'forge' ? -28 : -13, 1.2); addTrust(a.n, t, k === 'forge' ? -16 : -6); if (k === 'forge' && a.to) { addOp(a.to, t, 'spy', -20, 1.2); n.prestige -= 6; } return { ok: 0, x: k === 'forge' ? 'Подлог раскрыт: оба двора требуют объяснений' : 'Печать сломана неумело. Посол всё понял' }; }
  if (k === 'read') { a.seen = 1; let L = null; const part = a.deal?.m.find(c => c.k === 'part'); if (part) L = mkLetter(t, a.n, { x: `${s.n} и ${N(a.to).n} тайно делят земли державы ${N(part.tg)?.n}`, w: 3, t: part.tg, r: 'chan' }); else if (chance(.4)) L = mkLetter(t, chance(.6) || !a.to ? a.n : a.to); return { ok: 1, x: what(a), L }; }
  addOp(a.to, a.n, 'insult', -24, 1); addOp(a.n, a.to, 'refused', -12, 1); addTrust(a.to, a.n, -10); if (a.deal) a.deal = null; a.forged = 1; opFlush(); return { ok: 1, x: `Письмо подменено. ${N(a.to)?.n || 'Адресат'} прочтёт много нового о себе` }; }
// ==== ТАЙНЫЙ РАЗДЕЛ ====
export function splitOf(a, b, tg) {   // естественный раздел: каждому ближняя сторона
  const T = N(tg), pa = [], pb = [], da = i => Math.min(...N(a).provs.map(j => dist(i, j))), db = i => Math.min(...N(b).provs.map(j => dist(i, j))); const w = i => (P(i).c === N(a).cul || P(i).cl[a] ? -40 : 0) + (P(i).c === N(b).cul || P(i).cl[b] ? 40 : 0);
  for (const i of T.provs) (da(i) + w(i) < db(i) ? pa : pb).push(i); const lim = Math.max(3, Math.ceil(T.provs.length * .55)); pa.sort((x, y) => da(x) - da(y)); pb.sort((x, y) => db(x) - db(y)); return { pa: pa.slice(0, Math.ceil(lim / 2) + 1), pb: pb.slice(0, Math.ceil(lim / 2) + 1) }; }
export const parts = t => G.treaties.filter(x => x.k === 'part' && (x.a === t || x.b === t));
export function partGoal(x, me) { const mine = x.a === me ? x.pa : x.pb, his = x.a === me ? x.pb : x.pa, o = x.a === me ? x.b : x.a; const f = L => L.filter(i => P(i).o === x.tg); return { k: 'land', ps: f(mine), sh: { [o]: f(his) }, part: 1 }; }
// ==== месячный ход кабинета ====
export function cabinetTick() {
  if (G.t % 12 === 5) { G.notes = notes().filter(x => N(x.d) && N(x.h) && G.year - x.y < 45); G.letters = letters().filter(x => N(x.ab) && N(x.h) && G.year - x.y < 40); }
  // союзники по грамотам в кризисах
  for (const c of G.crises) for (const h of [c.a, c.d]) if (!isP(h) && chance(.12)) { const x = notes().find(x => x.h === h && c.und.includes(x.d) && !isP(x.d)); if (x) askNote(x, { k: 'help', cid: c.id }); else { const y = isP(G.player) && c.und.includes(G.player) && notes().find(x => x.h === h && x.d === G.player); if (y && !G.inbox.some(q => q.k === 'dun')) { G.inbox.push({ id: G.uid++, k: 'dun', nid: y.id, ask: { k: 'help', cid: c.id }, t: G.t, till: G.t + 8 }); bus.emit('inbox'); } } }
  const p = G.player && N(G.player); if (p) {
    if (chance(.012)) { const y = debtsOf(G.player).filter(x => G.year - x.y > 2)[0]; if (y && !isP(y.h) && !G.inbox.some(q => q.k === 'dun')) { const u = p.union && p.union === N(y.h).union && G.unions[p.union]; G.inbox.push({ id: G.uid++, k: 'dun', nid: y.id, ask: { k: u && u.vac && u.electors.includes(G.player) ? 'vote' : 'gold' }, t: G.t, till: G.t + 8 }); bus.emit('inbox'); } }
    if (chance(.02)) { const L = letters().find(x => x.ab === G.player && !isP(x.h)); if (L && !G.inbox.some(q => q.k === 'black')) { G.inbox.push({ id: G.uid++, k: 'black', lid: L.id, t: G.t, till: G.t + 8 }); bus.emit('inbox'); } }
    // перепродажа ваших долгов
    if (chance(.006)) { const x = pick(debtsOf(G.player).filter(x => !isP(x.h))); if (x) { const h0 = N(x.h), to = best(nations().filter(n => n.t !== x.h && !isP(n.t) && (n.rivals.includes(G.player) || (neigh(G.player)[n.t] && opinion(n.t, G.player) < 0)) && n.gold > noteGold(x)), n => n.gold); if (to) { to.gold -= noteGold(x) * .7; h0.gold += noteGold(x) * .7; x.h = to.t; log('note', `${h0.n} продаёт вашу долговую грамоту. Новый держатель — ${to.n}`, { l: 2, n: to.t, p: to.cap }); } } }
    // чужие заставы
    for (const a of G.agents) if (isP(a.n) && a.st === 'go' && !(a.hold > G.t) && !a.stop) { const i = agentProv(a); if (!i || i > W.N) continue; const o = P(i).o; if (!o || o === a.to || isP(o) || N(o).liege === G.player) continue; const op = opinion(o, G.player), bad = N(o).rivals.includes(G.player) ? .12 : op < -25 ? .05 : 0; if (bad && chance(bad)) { a.stop = 1; if (chance(.5)) { a.hold = G.t + ri(3, 6); log('envoy', `Вашего посла задержали на заставе: ${N(o).n}`, { l: 2, n: o, p: i }); } else { if (chance(.5)) mkLetter(o, G.player); log('envoy', `Письмо вашего посла вскрыто: ${N(o).n}`, { l: 2, n: o, p: i }); } } } }
  // дворы ИИ тоже находят письма друг о друге
  if (chance(.25)) { const n = pick(nations()); if (n && !isP(n.t) && n.rivals.length) { const r = pick(n.rivals); if (N(r) && (R(n.t, r).net || 0) > 15 && chance(.5)) mkLetter(n.t, r); const L = lettersOf(n.t)[0]; if (L && !isP(L.ab) && chance(.4)) publish(L); } }
}
bus.on('favor', (d, h) => mkNote(d, h, 1, `обещание по договору ${G.year} года`)); bus.on('dig', (h, ab) => mkLetter(h, ab));
bus.on('caught', (n, by, x) => { if (chance(.5)) mkLetter(n.t, by.t, { x: `${by.n} платит пенсию чужому советнику по имени ${x.n}`, w: 2 }); });
bus.on('elect', (u, old) => { if (u.head === old || u.reforms.includes('hereditary')) return; for (const e of u.electors) if (e !== u.head && chance(isP(e) || isP(u.head) ? .6 : .25) && opinion(e, u.head) > 0) mkNote(u.head, e, 1, `голос курфюрста на выборах ${G.year} года`); });
export const helpNote = (c, t, h) => { if (c.nonote || N(t).liege || N(h).liege) return; if (chance(isP(t) ? .9 : isP(h) ? .7 : .3)) mkNote(h, t, treaty(t, h, 'ally') ? 1 : 2, `помощь в кризисе ${G.year} года`); };
