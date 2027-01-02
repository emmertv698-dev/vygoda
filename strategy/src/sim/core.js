// Общее состояние. G — живая партия (чистый JSON, сохраняется целиком), W — неизменяемая карта.
export const G = {}, W = { prov: [], adj: [], sadj: [], seaAdj: [], seas: [], N: 0 };
export const bus = { h: {}, on(e, f) { (this.h[e] ||= []).push(f); }, emit(e, ...a) { for (const f of this.h[e] || []) f(...a); } };
export function setG(o) { natChanged(); tix = {}; tvv = -1; nb = {}; nbv = -1; for (const k in G) delete G[k]; Object.assign(G, o); bus.emit('fresh'); }   // новая партия не видит кэшей прежней
export function rnd() { let t = G.s = G.s + 0x6D2B79F5 | 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
export const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)), chance = p => rnd() < p, pick = a => a[Math.floor(rnd() * a.length)];
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v, sum = (a, f) => { let s = 0; for (const x of a) s += f(x); return s; };
export const best = (a, f) => { let b = null, m = -Infinity; for (const x of a) { const v = f(x); if (v > m) { m = v; b = x; } } return b; };
export const weighted = (a, f) => { let t = 0; const w = a.map(x => { const v = Math.max(0, f(x)); t += v; return v; }); if (!t) return null; let r = rnd() * t; for (let i = 0; i < a.length; i++) if ((r -= w[i]) <= 0) return a[i]; return a[a.length - 1]; };
export const N = t => G.nations[t], P = i => G.prov[i], alive = t => !!(t && G.nations[t]);
let nl = null, vi = null;
export const nations = () => nl ||= Object.values(G.nations);
export const natChanged = () => { nl = null; vi = null; };
const NOV = []; export function vassalsOf(t) { if (!vi) { vi = {}; for (const n of nations()) if (n.liege) (vi[n.liege] ||= []).push(n); } return vi[t] || NOV; }
export const isP = t => t === G.player;
export const MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], MONN = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
export const year = () => G.year;
export const era = () => { const y = G.year; return y < 300 ? 0 : y < 600 ? 1 : y < 1000 ? 2 : y < 1300 ? 3 : y < 1500 ? 4 : y < 1650 ? 5 : y < 1800 ? 6 : y < 1914 ? 7 : 8; };
export const nameEra = () => G.year < 480 ? 0 : G.year < 1550 ? 1 : 2;
export const pname = i => G.pn?.[i] || W.prov[i].n[nameEra()];
export const provsOf = t => N(t)?.provs || [];
export const dist = (a, b) => { const p = W.prov[a], q = W.prov[b]; return Math.hypot(p.x - q.x, p.y - q.y); };
export const roman = n => { let s = ''; for (const [v, r] of [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]) while (n >= v) { s += r; n -= v; } return s; };
// «Готы побеждает» → «Готы побеждают»: названия народов согласуются со сказуемым
export const plurName = s => /(ы|и|города|лотарингцы)$/.test(s) && !/(Мали|Чеди|Моси|Соланки|Кути|Рашти)$/.test(s); const V3 = { побеждает: 'побеждают', берёт: 'берут', теряет: 'теряют', уступает: 'уступают', отступает: 'отступают', выдаёт: 'выдают', обнародует: 'обнародуют', протестует: 'протестуют', разрывает: 'разрывают', отказывается: 'отказываются', отвечает: 'отвечают', принимает: 'принимают', отклоняет: 'отклоняют', поддерживает: 'поддерживают', вступает: 'вступают', покидает: 'покидают', распадается: 'распадаются', объявляет: 'объявляют', признаёт: 'признают', приносит: 'приносят', отражает: 'отражают', примиряет: 'примиряют', продаёт: 'продают', диктует: 'диктуют', платит: 'платят', входит: 'входят', делит: 'делят', пишет: 'пишут', раздувает: 'раздувают' }; const VR = new RegExp(`((?:ы|и|города)) (${Object.keys(V3).join('|')})(?![а-яё])`, 'g'); export const agree = s => s.replace(VR, (m, e, v) => `${e} ${V3[v]}`);
// Журнал и уведомления. lvl: 0 — мировая хроника, 1 — касается игрока, 2 — важно
export function log(k, text, o = {}) {
  const e = { t: G.t, y: G.year, m: G.month, k, x: agree(text), l: o.l || 0, p: o.p || 0, n: o.n || null };
  G.log.push(e); if (G.log.length > 700) G.log.splice(0, 120); bus.emit('log', e);
}
export const plural = (n, a, b, c) => { n = Math.abs(n) % 100; const d = n % 10; return n > 10 && n < 20 ? c : d === 1 ? a : d > 1 && d < 5 ? b : c; };
export function loadWorld(j) {
  const Np = j.prov.length; W.N = Np; W.meta = j; W.prov = [null, ...j.prov]; W.seas = j.seas; W.waste = j.waste;
  W.adj = Array.from({ length: Np + 1 }, () => []); for (const [a, b, l] of j.adj) { W.adj[a].push(b); W.adj[b].push(a); }
  W.str = Array.from({ length: Np + 1 }, () => []); for (const [a, b] of j.strait) { W.str[a].push(b); W.str[b].push(a); }
  W.near = W.adj.map((a, i) => i ? [...a, ...W.str[i]] : []);
  W.sadj = Array.from({ length: Np + 1 }, () => []); W.coastOf = Array.from({ length: j.seas.length + 1 }, () => []); for (const [p, s] of j.sadj) { W.sadj[p].push(s); W.coastOf[s].push(p); }
  W.seaAdj = Array.from({ length: j.seas.length + 1 }, () => []); for (const [a, b] of j.ssadj) { W.seaAdj[a].push(b); W.seaAdj[b].push(a); }
  // дальнее соседство через общую морскую зону
  W.over = W.prov.map((p, i) => { if (!p) return []; const s = new Set(); for (const z of W.sadj[i]) for (const q of W.coastOf[z]) if (q !== i) s.add(q); return [...s]; });
}

// Быстрые указатели: договоры и соседи. Не сохраняются, перестраиваются по счётчикам G.tv / G.mapV.
let tix = {}, tvv = -1; const NOT = [];
function tIndex() { if (tvv === G.tv) return; tvv = G.tv; tix = {}; for (const x of G.treaties) { (tix[x.a] ||= []).push(x); (tix[x.b] ||= []).push(x); } }
export const tOf = t => { tIndex(); return tix[t] || NOT; };
export const treaty = (a, b, k) => { for (const x of tOf(a)) if (x.k === k && (x.a === b || x.b === b)) return x; return null; };
let nb = {}, nbv = -1;
export function neigh(t) {   // {тег: длина соприкосновения}; морское соседство весит меньше
  if (nbv !== G.mapV) { nbv = G.mapV; nb = {}; for (const k in G.nations) nb[k] = {};
    for (let i = 1; i <= W.N; i++) { const o = G.prov[i].o; if (!o || !nb[o]) continue; for (const j of W.adj[i]) { const q = G.prov[j].o; if (q && q !== o) nb[o][q] = (nb[o][q] || 0) + 1; } for (const j of W.str[i]) { const q = G.prov[j].o; if (q && q !== o) nb[o][q] = (nb[o][q] || 0) + .7; } if (W.prov[i].co) for (const j of W.over[i]) { const q = G.prov[j].o; if (q && q !== o) nb[o][q] = Math.max(nb[o][q] || 0, .2); } } }
  return nb[t] || {};
}
export const resetIndex = () => { natChanged(); tvv = -1; nbv = -1; };
export const top = t => { let n = G.nations[t]; while (n && n.liege && G.nations[n.liege]) n = G.nations[n.liege]; return n ? n.t : t; };
export const known = (a, b) => { const p = N(a), q = N(b); if (!p || !q) return false; if (neigh(a)[b] || p.liege === b || q.liege === a || (p.union && p.union === q.union)) return true; return dist(p.cap, q.cap) < 780 + G.year * .75 + (p.provs.length + q.provs.length) * 4; };
export const isGP = t => G.gp.includes(t);
