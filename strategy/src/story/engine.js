// Живая история поверх живого мира. Сцены — короткие разговоры с развилками; люди помнят сказанное;
// несколько линий идут одновременно, и никто не ждёт вечно. Всё состояние лежит в G.st и сохраняется вместе с партией.
import { G, W, N, P, rnd, ri, chance, clamp, bus, pname, pick, MON, isP } from '../sim/core.js';
import { addOp, addTrust, opinion } from '../sim/diplo.js';
import { dec, cap1 } from '../sim/speech.js';
import { CAST, HERO, LOVE, TAGS } from './cast.js';
export const SCENES = {}, TOPICS = {}, CLUES = {}, THREADS = [];
export const S = () => G.st;
export const bus2 = { face: () => 'm01' };   // подбор лица гостя по роли: задаёт экран
export const scene = (id, o, n) => { SCENES[id] = { id, ...o, n }; };
export const moment = (id, o, n) => scene(id, { map: 1, wait: 6, ...o }, n);
export const topic = (who, id, o) => { (TOPICS[who] ||= []).push({ id, ...o }); };
// ---------- люди ----------
export const female = id => id === 'me' ? S().hero === 'f' : id === 'sib' ? S().hero === 'm' : id === 'love' ? S().hero === 'm' : id === 'heir' ? !!S().heir?.f : !!CAST[id]?.f;
const nm = id => id === 'me' ? HERO[S().hero] : id === 'sib' ? HERO[S().hero === 'm' ? 'f' : 'm'] : id === 'love' ? LOVE[S().hero === 'm' ? 'f' : 'm'] : id === 'heir' ? S().heir : null;
export const now = () => S()?.date || { y: G.year, m: G.month };
export function person(id, x) {   // {n, full, ti, face, f}; id может быть тегом державы: '@FRA', или разовым гостем из x.g
  if (id === 'guest') return { full: x?.g?.n, ti: '', ...x?.g };
  if (id[0] === '@') { const n = N(id.slice(1)); if (!n) return { n: '…', full: '…', ti: '', face: 'm01' }; const c = S()?.on && TAGS[n.t] && castRules(TAGS[n.t]) ? TAGS[n.t] : null; if (c) return person(c); return { n: n.ruler.n, full: n.ruler.n, ti: n.n, face: bus.faceOf?.(n) || 'm01', f: n.ruler.f, tag: n.t }; }
  const c = CAST[id] || {}, q = nm(id); if (id === 'me') return S()?.alias?.me ? { ...S().alias.me, f: S().hero === 'f' } : { n: q.n, full: `${q.n} фон Хоэнфельс`, ti: 'вы', face: q.face, f: S().hero === 'f' }; const o = { n: c.n, full: c.full || c.n, ti: c.ti || '', face: c.face, f: !!c.f, tag: c.tag, ...(q ? { n: q.n, full: q.full || `${q.n} фон Хоэнфельс`, ti: q.ti || c.ti, face: q.face, f: female(id) } : {}) }; o.ti = T(o.ti); const a = S().alias?.[id]; return a ? { ...o, ...a } : o; }
export const castRules = id => { const t = CAST[id]?.tag, n = t && N(t), s = S(); return !!(n && s && s.on && !s.dead?.[id] && n.ruler.cast === id); };
export const alive = id => !S().dead?.[id];
export const rel = id => S().r[id] || 0;
export const relWord = v => v > 60 ? 'пойдёт за вас в огонь' : v > 32 ? 'на вашей стороне' : v > 10 ? '{w:рад|рада} вам' : v > -10 ? 'присматривается к вам' : v > -32 ? 'не доверяет вам' : v > -60 ? 'держит зло' : 'желает вам смерти';
// ---------- текст ----------
const CASE = { '': 0, v: 1, r: 2, d: 3, t: 4 };
export function T(s, x) {
  const st = S(); if (!s) return ''; const sex = k => k === 's' ? female('sib') : k === 'l' ? female('love') : k === 'h' ? female('heir') : k === 'w' ? !!x?.f : st?.hero === 'f';
  return s.replace(/\{(?:([slhw]):)?([^{}|]*)\|([^{}]*)\}/g, (_, k, a, b) => sex(k) ? b : a).replace(/\{(\w+)(?:\.([vrdt]))?\}/g, (m, k, c) => { const q = k[0].toLowerCase() + k.slice(1), i = CASE[c || ''], P0 = ['me', 'sib', 'love', 'heir'].includes(q) ? nm(q) : null; if (P0) return P0.c ? P0.c[i] : P0.n; if (x && x[q] !== undefined) { const v = String(x[q]); return k !== q ? cap1(c ? dec(v, i) : v) : c ? dec(v, i) : v; } return m; }); }
// ---------- сила дома ----------
export const RES = { gold: 'Казна', men: 'Войско', folk: 'Народ', name: 'Имя' };
export const resWord = { gold: v => v < 8 ? 'пуста' : v < 25 ? 'почти пуста' : v < 50 ? 'держимся' : v < 75 ? 'полна' : 'сундуки не закрываются', men: v => v < 8 ? 'некому стоять на стене' : v < 25 ? 'горстка людей' : v < 50 ? 'гарнизон' : v < 75 ? 'сильная рота' : 'армия, о которой говорят', folk: v => v < 8 ? 'точит косы' : v < 25 ? 'ропщет' : v < 50 ? 'терпит' : v < 75 ? 'верит вам' : 'молится за вас', name: v => v < 8 ? 'над ним смеются' : v < 25 ? 'мало кто его знает' : v < 50 ? 'его слышали' : v < 75 ? 'его уважают' : 'его называют вслед за императором' };
// ---------- казна в монетах и понятная книга доходов ----------
const COIN = [[400, ['денарий', 'денария', 'денариев']], [1300, ['марка', 'марки', 'марок']], [1560, ['гульден', 'гульдена', 'гульденов']], [1860, ['талер', 'талера', 'талеров']], [9e9, ['золотой', 'золотых', 'золотых']]];
export const unit = () => { const s = S(), n = N(G.player); return s.gs ||= 160 * Math.max(1, Math.round((n?.gross || .56) / .9)); };
export const coins = v => { const u = unit(), a = Math.abs(v * u); return Math.round(a < 1000 ? a / 5 : a / 10) * (a < 1000 ? 5 : 10); };
export const num = v => String(v).replace(/\B(?=(\d{3})+$)/g, '\u202f');
export const short = v => v < 1e5 ? num(v) : v < 1e6 ? `${Math.round(v / 1e3)} тыс.` : `${String(Math.round(v / 1e5) / 10).replace('.', ',')} млн`;
export const money = (v, sign) => { const c = coins(v), W0 = COIN.find(q => G.year < q[0])[1], w = W0[c % 10 === 1 && c % 100 !== 11 ? 0 : [2, 3, 4].includes(c % 10) && ![12, 13, 14].includes(c % 100) ? 1 : 2]; return `${v < 0 ? '−' : sign ? '+' : ''}${num(c)} ${w}`; };
export const LEDGER = [], AIM = [];   // кто платит в казну и к чему тянутся войско, народ, имя: строки добавляют соседние файлы
export const ledger = () => { const s = S(); return LEDGER.flatMap(f => f(s) || []).filter(l => l && Math.abs(l.v) > .004); };
export const aims = () => { const s = S(), o = { men: 30, folk: 42, name: 30 }; for (const f of AIM) { const d = f(s) || {}; for (const k in d) o[k] += d[k]; } for (const k in o) o[k] = clamp(o[k], 4, 96); return o; };
export const fresh = { ch: [] };   // что изменилось только что: показывает экран
export function addRes(k, v) { const s = S(); if (v < 0 && s.soft) v *= .8; const o = s.res[k]; s.res[k] = clamp(o + v, 0, k === 'gold' ? 200 : 100); if (Math.abs(v) >= 1) fresh.ch.push({ k, v }); }
export function addRel(id, v, quiet) { const s = S(); s.r[id] = clamp((s.r[id] || 0) + v, -100, 100); if (!quiet && Math.abs(v) >= 4) fresh.ch.push({ p: id, v }); const t = CAST[id]?.tag; if (t && N(t) && G.player && N(G.player)) { addOp(t, G.player, 'story', v * .7, .4, 60); addTrust(t, G.player, v * .25); } }
export const mem = (id, x) => { const s = S(); (s.mem[id] ||= []).push({ ...now(), x: T(x) }); fresh.ch.push({ m: id }); };
export const memOf = id => S().mem[id] || [];
export const book = (x, big) => { S().book.push({ ...now(), x: T(x), b: big ? 1 : 0 }); };
export const has = f => !!S().f[f]; export const val = f => S().f[f];
export const flag = (f, v = 1) => { if (v) S().f[f] = v; else delete S().f[f]; };
export const clue = id => { const s = S(); if (!s.clues.includes(id)) { s.clues.push(id); fresh.ch.push({ c: id }); } };
export const promise = (id, who, x, months) => { S().prom.push({ id, who, x: T(x), due: G.t + months }); };
export const owe = id => S().prom.find(p => p.id === id); export const kept = id => { S().prom = S().prom.filter(p => p.id !== id); };
export const kill = (id, why) => { const s = S(); (s.dead ||= {})[id] = { y: G.year, why }; s.q = s.q.filter(q => q.who !== id); };
// «! uncle+10 gold-5 #flag -#flag clue:knot go:node», «!m uncle текст», «!b текст», «!B важный текст», «!p кто|код|месяцы|текст»
export function fx(line, play) {
  const t = line.slice(1); let m; if ((m = t.match(/^m (\w+) ([\s\S]+)$/))) return mem(m[1], m[2]); if ((m = t.match(/^([bB]) ([\s\S]+)$/))) return book(m[2], m[1] === 'B'); if ((m = t.match(/^p (\w+)\|(\w+)\|(\d+)\|([\s\S]+)$/))) return promise(m[2], m[1], m[4], +m[3]);
  for (const a of t.trim().split(/\s+/)) { if ((m = a.match(/^(\w+)([+-]\d+)$/))) { if (RES[m[1]]) addRes(m[1], +m[2]); else addRel(m[1], +m[2]); } else if ((m = a.match(/^-#(\w+)$/))) flag(m[1], 0); else if ((m = a.match(/^#(\w+)(?:=(.+))?$/))) flag(m[1], m[2] ?? G.t + 1); else if ((m = a.match(/^clue:(\w+)$/))) clue(m[1]); else if ((m = a.match(/^kill:(\w+)$/))) kill(m[1]); else if ((m = a.match(/^kept:(\w+)$/))) kept(m[1]); else if ((m = a.match(/^bg:(\w+)$/)) && play) play.bg = m[1]; else if ((m = a.match(/^(\w+):(.+)$/))) bus.emit('cine', m[1], m[2]); else if (a) throw Error('Непонятный знак в сцене: ' + a); } }
// ---------- ход сцены ----------
// узел: массив строк, функций и наборов ответов. «uncle: …» — реплика, «me: …» — ваша, без имени — рассказ.
export function start(id, x = {}) { const c = SCENES[id]; if (!c) return null; fresh.ch = []; if (c.date) S().date = { y: c.date[0], m: c.date[1] - 1 }; const p = { id, x, bg: val0(c.bg, x) || 'castle', who: val0(c.who, x) || null, lines: [], opts: null, node: null, done: false, map: c.map }; enter(p, c.from ? c.from(S(), x) : '_'); return p; }
const val0 = (v, x) => typeof v === 'function' ? v(S(), x) : v;
export function enter(p, node) {
  const c = SCENES[p.id]; p.lines = []; p.opts = null; p.timer = 0; p.silent = null; let L = Array.isArray(node) ? node : typeof node === 'function' ? node(S(), p.x, p) : c.n[node]; p.node = typeof node === 'string' ? node : p.node; bus2.trace?.(p.id, p.node); if (typeof L === 'function') L = L(S(), p.x, p); if (L && typeof L === 'object' && !Array.isArray(L)) L = [L]; if (typeof L === 'string') return L === '' ? finish(p) : enter(p, L); if (!L) { if (typeof node === 'string') throw Error(`${p.id}: нет узла ${node}`); return finish(p); }
  const seen = { go: undefined }; const run = L => { for (const q of L) { if (seen.go !== undefined) return; if (q == null || q === false) continue; if (typeof q === 'string') { if (q[0] === '!') { const g = q.match(/go:(\w+)/); fx(q.replace(/go:\w+/, ''), p); if (g) seen.go = g[1]; } else p.lines.push(parse(q, p)); } else if (typeof q === 'function') { const r = q(S(), p.x, p); if (r == null) continue; if (typeof r === 'string') { if (r[0] === '>') seen.go = r.slice(1); else run([r]); } else if (Array.isArray(r)) run([r].flat().length && !isOpts(r) ? r : [r]); else if (r.go !== undefined) seen.go = r.go; } else if (isOpts(q)) setOpts(p, q); else if (Array.isArray(q)) run(q); else if (q.go !== undefined) seen.go = q.go; else if (q.timer) { p.timer = q.timer; p.silent = q.silent; } else if (q.bg) p.bg = q.bg; } };
  run(L); if (seen.go !== undefined && !p.opts) { const keep = p.lines; if (seen.go === '') { p.next = ''; } else { enter(p, seen.go); p.lines = [...keep, ...p.lines]; } } else if (!p.opts) p.next = ''; return p; }
const isOpts = q => Array.isArray(q) && q.length && Array.isArray(q[0]) && typeof q[0][0] === 'string' && q[0].length > 1;
function setOpts(p, q) { const s = S(); const L = []; for (const [t, to, o = {}] of q) { if (o.if && !o.if(s, p.x)) continue; const no = o.need && Object.entries(o.need).find(([k, v]) => s.res[k] < v); L.push({ t: T(t, p.x), to, h: o.h ? T(val0(o.h, p.x), p.x) : '', fx: o.fx, no: no ? { gold: 'Казна пуста', men: 'Мало людей', folk: 'Народ не пойдёт за вами', name: 'Ваше имя ещё мало весит' }[no[0]] : '' }); } p.opts = L.length ? L : null; }
function parse(q, p) { const m = q.match(/^(@?\w+): ([\s\S]+)$/); let w = null, t = q; if (m && (m[1][0] === '@' || m[1] === 'who' || m[1] === 'me' || m[1] === 'guest' || CAST[m[1]])) { w = m[1] === 'who' ? p.who : m[1]; t = m[2]; if (w !== 'me') { p.who = w; (S().met ||= {})[w] = G.t + 1; } } const x = p.x?.f === undefined && p.who ? { ...p.x, f: p.who === 'me' ? female('me') : person(p.who, p.x).f } : p.x; return { w, t: T(t, x) }; }
export function choose(p, i) { const o = i < 0 ? { to: p.silent, fx: null } : p.opts?.[i]; if (!o || o.no) return p; fresh.ch = []; if (o.fx) for (const f of [o.fx].flat()) typeof f === 'function' ? f(S(), p.x, p) : fx(f, p); p.picked = (p.picked || 0) + 1; if (o.to == null || o.to === '') finish(p); else enter(p, o.to); return p; }
export function finish(p) { if (p.done) return p; p.done = true; p.opts = null; const s = S(); if (s) { s.done[p.id] = G.t || 1; s.cnt = (s.cnt || 0) + 1; s.q = s.q.filter(q => q.k !== p.qk); } SCENES[p.id]?.end?.(s, p.x); return p; }
export const later = (id, months, x) => { (S().later ||= []).push({ id, t: G.t + months, x }); };
export const CAST2 = CAST;
// ---------- режиссёр ----------
export function newState(hero, seed) { return { v: 1, on: 1, hero, seed, f: {}, r: { gran: 30, chan: 25, sib: 30, uncle: 0, rival: -5, karl: 0, banker: 0, captain: 0, love: 0 }, mem: {}, res: { gold: 34, men: 24, folk: 40, name: 18 }, q: [], done: {}, clues: [], book: [], prom: [], dead: {}, nx: 0, k: 1, focus: null, acc: null, yo: hero ? 12 : 30 }; }
const ready = c => { const s = S(), at = c.at; if (c.manual) return false; if (s.done[c.id] && !c.rep) return false; if (c.rep && s.done[c.id] && G.t - s.done[c.id] < c.rep) return false; if (s.q.some(q => q.id === c.id)) return false; if (c.gen ? 0 : !s.on) return false; if (at && (G.year < at[0] || G.year === at[0] && G.month < (at[1] || 1) - 1)) return false; if (c.to && (G.year > c.to[0] || G.year === c.to[0] && G.month > (c.to[1] || 12) - 1)) return false; const w = val0(c.who, {}); if (w && w[0] !== '@' && !alive(w)) return false; return c.when ? !!c.when(s) : true; };
export function invite(id, x, o = {}) { const c = SCENES[id], s = S(); const ctx = x || (c.x ? c.x(s) : {}); if (!ctx) return null; const w = o.who || val0(c.who, ctx); const q = { k: s.k++, id, x: ctx, t: G.t, left: o.wait ?? val0(c.wait, ctx) ?? 9, who: w, hook: T(val0(o.hook || c.hook, ctx) || '', { ...ctx, f: w ? person(w, ctx).f : 0 }), map: c.map ? 1 : 0, p: val0(c.p, ctx) || ctx.p || 0, auto: o.auto ?? c.auto ? 1 : 0 }; q.max = q.left; s.q.push(q); bus.emit('visitor', q); return q; }
export function director() {   // раз в месяц: кто приедет, кто устал ждать, что случится на карте
  const s = S(); if (!s) return; delete s.date;
  for (const q of [...s.q]) { if (q.auto || q.left >= 99) continue; if (--q.left <= 0) { s.q = s.q.filter(z => z !== q); const c = SCENES[q.id]; s.done[q.id] = G.t; if (c?.late) { const L = typeof c.late === 'function' ? c.late(s, q.x) : c.late; for (const l of [L].flat()) if (l && typeof l === 'string') fx(l[0] === '!' ? l : '!b ' + l); } bus.emit('left', q, c); } }
  for (const p of [...s.prom]) if (p.due <= G.t) { s.prom = s.prom.filter(z => z !== p); flag('broke_' + p.id); addRel(p.who, -14); mem(p.who, `Вы обещали: ${p.x} И не сделали.`); addRes('name', -3); bus.emit('broken', p); }
  for (const l of [...s.later || []]) if (l.t <= G.t) { s.later = s.later.filter(z => z !== l); if (!l.x?.t || N(l.x.t)) invite(l.id, l.x || {}); }
  const r = s.res, calm = s.q.filter(q => !q.map).length, A0 = aims(); r.gold = clamp(r.gold + ledger().reduce((a, l) => a + l.v, 0), 0, 200); r.men = clamp(r.men + (A0.men - r.men) * .024, 0, 100); r.folk = clamp(r.folk + (A0.folk - r.folk) * .014, 0, 100); r.name = clamp(r.name + (A0.name - r.name) * (r.name > A0.name ? .004 : .010), 0, 100);
  if (G.month === 0) { s.yo++; if (s.heir) s.heir.a++; }
  const L = Object.values(SCENES).filter(ready); const A = L.filter(c => c.auto); if (A.length && !s.q.some(q => q.auto)) { const c = A.sort((a, b) => pri(b) - pri(a))[0]; invite(c.id); return; }
  if (calm < 3 && G.t >= s.nx) { const V = L.filter(c => !c.auto && !c.map), last = s.lastWho; let b = null, m = 0; for (const c of V) { const v = pri(c) * (.55 + rnd() * .9) * (s.focus && c.arc === s.focus ? 1.9 : 1) * (val0(c.who, {}) === last ? .6 : 1); if (v > m) { m = v; b = c; } } if (b && invite(b.id)) { s.lastWho = val0(b.who, {}); s.nx = G.t + (calm ? ri(2, 3) : ri(1, 2)); } }
  if (s.q.filter(q => q.map).length < 2 && chance(.34)) { const V = L.filter(c => c.map && !c.auto); let b = null, m = 0; for (const c of V) { const v = pri(c) * rnd(); if (v > m) { m = v; b = c; } } if (b) invite(b.id); } }
const pri = c => val0(c.pri, {}) ?? 1;
export const nextAuto = () => S()?.q.find(q => q.auto);
export function open(q) { const p = start(q.id, q.x); if (p) { p.qk = q.k; if (!p.who && q.who) p.who = q.who; } return p; }
export const when = e => `${MON[e.m]} ${e.y}`;
