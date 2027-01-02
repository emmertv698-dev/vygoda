// Мелочи экрана: элементы, лица, настройки.
import { url } from '../view/load.js'; import { ATLAS } from '../data/atlas.js';
export const $ = (s, r = document) => r.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const el = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
const IX = Object.fromEntries(ATLAS.map((k, i) => [k, i])), ROWS = Math.ceil(ATLAS.length / 12);
export const mini = (k, cls = '') => { const i = IX[k] ?? IX.m01; return `<i class="f ${cls}" style="background-position:${(i % 12 / 11 * 100).toFixed(3)}% ${((i / 12 | 0) / (ROWS - 1) * 100).toFixed(3)}%"></i>`; };
export const face = k => url(`face/${IX[k] === undefined ? 'm01' : k}.webp`), art = k => url(`scene/${k}.webp`);
const got = new Map(); export const load = u => { let p = got.get(u); if (!p) { p = new Promise(r => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => r(u)); i.onerror = () => r(u); i.src = u; }); got.set(u, p); } return p; };
export const X = { mode: 'title', paused: false, fast: false, v: null, trip: null, busy: 0 };   // общее состояние экрана
const D = { mus: .45, sfx: .7, hint: {} }; export const SET = { ...D }; try { Object.assign(SET, JSON.parse(localStorage.getItem('zb-set2') || '{}')); } catch { /* закрытое хранилище */ }
export const saveSet = () => { try { localStorage.setItem('zb-set2', JSON.stringify(SET)); } catch { /* закрытое хранилище */ } };
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, wide = () => innerWidth >= 900;
export const wait = ms => new Promise(r => setTimeout(r, ms));
document.documentElement.style.setProperty('--atlas', `url(${url('face/_all.webp')})`); document.documentElement.style.setProperty('--rows', ROWS);
