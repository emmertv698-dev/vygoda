// Мелкие кирпичи интерфейса: экранирование, числа, гербы, портреты, обновление DOM без мигания.
import { G, N, P, W, pname, nations, plural } from '../sim/core.js';
import { faceRuler } from '../sim/court.js';
import { HEADS } from '../data/heads.js';
import { GOV } from '../data/nations.js';
import { ICONS, arms, SH } from './icons.js';
import { SET } from './state.js';
export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// ---- числа ----
const nf = (v, d) => v.toLocaleString('ru-RU', { maximumFractionDigits: d, minimumFractionDigits: 0 });
export const num = v => { const a = Math.abs(v); return (a >= 1e6 ? nf(v / 1e6, 1) + ' млн' : a >= 1e4 ? nf(v / 1e3, a >= 1e5 ? 0 : 1) + ' тыс' : a >= 100 ? nf(v, 0) : a >= 10 ? nf(v, 1) : nf(v, a < 1 ? 2 : 1)).replace('-', '−'); };
export const sgn = (v, d = 1) => { const r = Math.abs(v) >= 100 ? Math.round(v) : Math.round(v * 10 ** d) / 10 ** d; return `<b class="${r > 0 ? 'pos' : r < 0 ? 'neg' : 'zero'}">${r > 0 ? '+' : ''}${num(r)}</b>`; };
export const pop = v => v >= 1000 ? nf(v / 1000, v >= 1e4 ? 0 : 1) + ' млн' : nf(Math.max(1, v), 0) + ' тыс';
export const yrs = n => `${n} ${plural(n, 'год', 'года', 'лет')}`, mons = n => `${n} ${plural(n, 'месяц', 'месяца', 'месяцев')}`;
export const till = t => { const m = Math.max(0, t - G.t); return m >= 24 ? yrs(Math.round(m / 12)) : mons(m); };
export const when = t => { const m = G.y0 * 12 + t; return `${Math.floor(m / 12)}`; };
// ---- значки и гербы: каждый контур лежит в документе один раз ----
let spr = null; const have = new Set(); const put = (id, h) => { if (have.has(id)) return; have.add(id); if (!spr) { spr = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); spr.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden'); spr.setAttribute('aria-hidden', 'true'); document.body.prepend(spr); } const t = document.createElement('template'); t.innerHTML = `<svg>${h}</svg>`; spr.append(...t.content.firstChild.childNodes); };
export const ic = (n, cls = '') => { if (!ICONS[n]) { console.warn('нет значка', n); n = 'edged-shield'; } put('i-' + n, `<symbol id="i-${n}" viewBox="0 0 512 512"><path d="${ICONS[n]}"/></symbol>`); return `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${n}"/></svg>`; };
const hk = s => { let h = 5; for (const c of s) h = h * 33 + c.charCodeAt(0) | 0; return (h >>> 0).toString(36); };
export const coat = (n, cls = '') => { if (!n) return ''; const a = arms(n), id = 'c' + hk(a.c + a.p + a.c2 + a.e); if (!have.has(id)) put(id, `<symbol id="${id}" viewBox="-4 -4 108 120"><clipPath id="${id}k"><path d="${SH}"/></clipPath><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></linearGradient><g clip-path="url(#${id}k)"><rect width="100" height="112" fill="${a.c}"/>${a.p ? `<path d="${a.p}" fill="${a.c2}"/>` : ''}<path d="${ICONS[a.e]}" fill="${a.f}" transform="translate(21 20) scale(.1133)"/><rect width="100" height="112" fill="url(#${id}g)"/></g><path d="${SH}" fill="none" stroke="#1a130b" stroke-width="8"/><path d="${SH}" fill="none" stroke="#d9b866" stroke-width="3.5"/></symbol>`); return `<svg class="coat ${cls}" aria-hidden="true"><use href="#${id}"/></svg>`; };
// ---- портреты из Battle for Wesnoth ----
const HI = Object.fromEntries(HEADS.map((k, i) => [k, i])), HR = Math.ceil(HEADS.length / 10) - 1;
export const fp = (k, cls = '') => { const i = HI[k] ?? 0; return `<span class="fp ${cls}" style="background-position:${(i % 10 / 9 * 100).toFixed(2)}% ${((i / 10 | 0) / HR * 100).toFixed(2)}%"></span>`; };   // голова
export const fig = (k, cls = '') => `<img class="fig ${cls}" src="assets/face/${k}.webp" alt="" decoding="async">`;   // по пояс
export const face = (n, r = n.ruler, cls = '') => { if (!r) return ''; if (r.a < 15) return `<span class="face med ${cls}" style="--c:${n.c}">${ic('person')}</span>`; return fp(faceRuler(n, r), 'face ' + cls); };
export const title = n => { const r = n.ruler; if (!r) return ''; let t = GOV[n.g].t; if (r.f) t = { Король: 'Королева', Император: 'Императрица', Герцог: 'Герцогиня', Вождь: 'Правительница', Хан: 'Хатун', Монарх: 'Королева', Халиф: 'Правительница', Первосвященник: 'Первосвященница' }[t] || t; return t; };
// ---- ссылки и полосы ----
export const nat = (t, x = '') => { const n = N(t); return n ? `<button class="nl" data-a="nation:${t}">${coat(n)}<span>${esc(n.n)}</span>${x}</button>` : '<span class="nl gone">держава исчезла</span>'; };
export const prv = i => `<button class="pl" data-a="goto:${i}">${esc(pname(i))}</button>`;
export const bar = (v, o = {}) => `<span class="bar ${o.cls || ''}" ${o.tip ? `data-tip="${esc(o.tip)}"` : ''}><i style="width:${Math.max(0, Math.min(100, v))}%${o.c ? `;background:${o.c}` : ''}"></i>${o.mark !== undefined ? `<u style="left:${Math.max(0, Math.min(100, o.mark))}%"></u>` : ''}</span>`;
// «Числа в переговорах» выключены по умолчанию: люди говорят словами
const SW = v => { const a = Math.abs(v); return v === 0 ? 'всё равно' : (a >= 30 ? 'очень ' : a >= 12 ? '' : 'немного ') + (v > 0 ? 'за' : 'против'); };
export const swayT = v => SET.num ? sgn(v) : `<b class="${v > 0 ? 'pos' : v < 0 ? 'neg' : 'zero'}">${SW(v)}</b>`;
export const relWord = v => v > 60 ? 'братская дружба' : v > 25 ? 'дружба' : v > 5 ? 'приязнь' : v > -10 ? 'равнодушие' : v > -35 ? 'холод' : v > -65 ? 'вражда' : 'ненависть';
export const relT = v => SET.num ? `${v > 0 ? '+' : ''}${Math.round(v)}` : relWord(v);
export const trustT = v => SET.num ? Math.round(v) : v > 75 ? 'верят на слово' : v > 55 ? 'верят' : v > 35 ? 'верят с оглядкой' : v > 15 ? 'не верят' : 'считают лжецами';
export const gapT = (v, n = '') => SET.num ? `Не хватает ${Math.round(-v)}.` : v > -9 ? 'Ещё немного, и они согласятся.' : v > -28 ? 'Они колеблются: чего-то в этом договоре им не хватает.' : v > -65 ? 'Им это не по душе. Одними словами тут не обойтись.' : 'Об этом не хотят и слышать.';
const row = f => (L, n = 9) => `<ul class="why">${L.slice(0, n).map(([t, v]) => `<li><span>${esc(t)}</span>${f(v)}</li>`).join('')}${L.length > n ? `<li class="more"><span>и ещё ${L.length - n}</span></li>` : ''}</ul>`;
export const why = row(v => swayT(v)), ledger = row(v => sgn(v));
export const btn = (a, label, o = {}) => `<button class="btn ${o.cls || ''} ${o.no ? 'off' : ''}" data-a="${a}" ${o.no ? `data-no="${esc(o.no)}"` : ''} ${o.tip || o.no ? `data-tip="${esc((o.tip || '') + (o.no ? (o.tip ? '<br>' : '') + '<em class="neg">' + esc(o.no) + '</em>' : ''))}"` : ''}>${o.i ? ic(o.i) : ''}<span>${label}</span>${o.r ? `<small>${o.r}</small>` : ''}</button>`;
export const kv = (k, v, tip) => `<div class="kv" ${tip ? `data-tip="${esc(tip)}"` : ''}><span>${k}</span><b>${v}</b></div>`;
export const tabs = (w, cur, L) => `<nav class="tabs" role="tablist">${L.filter(Boolean).map(([k, t, n]) => `<button role="tab" aria-selected="${k === cur}" data-a="tab:${w}:${k}">${t}${n ? `<sup>${n}</sup>` : ''}</button>`).join('')}</nav>`;
// ---- обновление DOM по месту ----
export function morph(el, html) { if (el._h === html) return; el._h = html; const t = document.createElement('template'); t.innerHTML = html; sync(el, t.content); }
function sync(a, b) {
  let x = a.firstChild, y = b.firstChild;
  while (y) { const ny = y.nextSibling; if (!x) { a.appendChild(y); y = ny; continue; }
    const nx = x.nextSibling; if (x.nodeType !== y.nodeType || x.nodeName !== y.nodeName || (x.nodeType === 1 && x.getAttribute('data-k') !== y.getAttribute('data-k'))) { a.replaceChild(y, x); x = nx; y = ny; continue; }
    if (x.nodeType === 3) { if (x.data !== y.data) x.data = y.data; } else if (x.nodeType === 1 && !x.isEqualNode(y)) {
      for (const t of [...x.attributes]) if (!y.hasAttribute(t.name) && t.name !== 'open') x.removeAttribute(t.name); for (const t of y.attributes) if (x.getAttribute(t.name) !== t.value) x.setAttribute(t.name, t.value);
      if (x.nodeName === 'INPUT') { if (document.activeElement !== x) x.value = y.getAttribute('value') ?? ''; } else if (x.nodeName !== 'TEXTAREA') sync(x, y); }
    x = nx; y = ny; }
  while (x) { const nx = x.nextSibling; a.removeChild(x); x = nx; }
}
export const $ = (s, r = document) => r.querySelector(s);
