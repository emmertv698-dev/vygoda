// Сферы влияния: края, чья рука над ними лежит и кто дал в том слово. Слово держится, пока живы те, кто его давал.
import { G, W, N, P, isGP, nations, nameEra, top, bus } from './core.js';
import { blocPower } from './realm.js';
import { QS } from '../data/lands.js';
export const LN = [];   // {id, q, c: [зёрна], n: [[древнее], [позднее]], ps, x, y, cap}
export function bindLands() {   // каждая провинция отходит к ближайшему городу-зерну своего региона
  LN.length = 0; const pr = W.prov; W.land = new Array(pr.length).fill(-1); const miss = [];
  for (const q in QS) { const Q = QS[q], S = []; for (const l of Q.L) { const k = LN.length; LN.push({ id: q + '.' + l.id, q, c: l.c, n: l.n, ps: [], x: 0, y: 0, cap: 0 }); for (const c of l.c) { let i = 0; for (let j = 1; j < pr.length; j++) if (Q.g.includes(pr[j].g) && pr[j].n.includes(c)) { i = j; break; } if (i) { S.push([i, k]); LN[k].cap ||= i; } else miss.push(q + ':' + c); } }
    for (let i = 1; i < pr.length; i++) if (Q.g.includes(pr[i].g)) { let b = -1, d = 1e9; for (const [j, k] of S) { const z = Math.hypot(pr[i].x - pr[j].x, pr[i].y - pr[j].y); if (z < d) { d = z; b = k; } } W.land[i] = b; if (b >= 0) LN[b].ps.push(i); } }
  for (const l of LN) { for (const i of l.ps) { l.x += pr[i].x; l.y += pr[i].y; } l.x /= l.ps.length || 1; l.y /= l.ps.length || 1; }
  return miss; }
const late = () => nameEra() > 0 ? 1 : 0, pk = a => a[Math.min(a.length - 1, late())];
export const lname = (l, k = 0) => LN[l].n[late()][k];   // 0 именительный, 1 винительный, 2 родительный, 3 предложный
export const qname = q => pk(QS[q].n), qof = q => pk(QS[q].of), qat = q => pk(QS[q].at);
export const qlands = q => LN.map((l, i) => i).filter(i => LN[i].q === q);
export const sph = () => G.sph ||= {};
export const hands = s => !s ? [] : s.k === 'hand' ? [s.a] : s.k === 'two' ? [s.a, s.b] : [];
// насколько слово ещё связывает подписавшего: сам давал — да, наследник — наполовину, дальше — нет
export function bound(s, t) { const g = s?.sg?.[t], n = N(t); if (!g || !n) return 0; const d = (n.reign || 0) - g.r; return d <= 0 ? g.w : d === 1 ? g.w * .5 : 0; }
// чей голос слышат: великие державы, главы союзов и те, кто немногим слабее великих
let mj = new Set(), mjy = null, mjn = null; bus.on('fresh', () => { mjy = null; });
export function majors() { if (mjy === G.year && mjn === G.nations) { for (const t of mj) if (!N(t)) mj.delete(t); return mj; } mjy = G.year; mjn = G.nations; const g = G.gp.filter(N).map(blocPower).sort((a, b) => a - b), m = (g[g.length >> 1] || 1) * .34; mj = new Set(nations().filter(n => !n.liege && (isGP(n.t) || (n.union && G.unions[n.union]?.head === n.t) || blocPower(n.t) > m)).map(n => n.t)); return mj; }
export const major = t => majors().has(t) && !N(t)?.liege;
export const sOf = t => { const n = N(t); return n && !major(t) && W.land ? G.sph?.[W.land[n.cap]] || null : null; };   // сфера, в которой живёт малая держава
export const patrons = t => hands(sOf(t)).filter(N);
export const wards = t => nations().filter(n => n.t !== t && patrons(n.t).includes(t));
// насколько неудобно державе by трогать малую державу t: 0 — никто слова не давал
export function taboo(by, t) { const s = sOf(t); if (!s) return 0; const H = hands(s); if (H.includes(by)) return 0; return bound(s, by) * (s.k === 'none' ? .8 : 1); }
export const master = l => { const c = {}; for (const i of LN[l].ps) { const o = P(i).o && top(P(i).o); if (o) c[o] = (c[o] || 0) + 1; } let b = null; for (const t in c) if (!b || c[t] > c[b]) b = t; return b ? { t: b, sh: c[b] / LN[l].ps.length } : null; };
