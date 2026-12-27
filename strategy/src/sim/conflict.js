/* ============================================================================
 *  МОДУЛЬ СТОЛКНОВЕНИЙ — ТОЧКА РАСШИРЕНИЯ ДЛЯ БОЕВОЙ СИСТЕМЫ
 *  По замыслу боевая механика (армии, полководцы, сражения, осады) делается отдельным этапом.
 *  Здесь — только отвлечённый расчёт: война существует как дипломатическое состояние со счётом −100…+100,
 *  а ход её определяется соотношением мощи сторон. Мир, цели войны и последствия решает дипломатия (crisis.js).
 *
 *  Как подключить настоящие бои:
 *     import { installCombat } from './sim/conflict.js';
 *     installCombat({
 *       start(w) {},              // война началась: расставить армии. w.sa / w.sd — теги сторон, w.g — цель, w.p — очаг
 *       month(w) { return { d: +3, note: 'Битва при …', p: 123 }; },   // d — сдвиг счёта в пользу зачинщика, p — провинция события
 *       end(w, result) {}         // война кончилась: распустить войска
 *     });
 *  Вход для баланса: nPower(tag) из realm.js, mods(n).power и mods(n).fort, постройки walls / foundry, W.prov[i].t (местность).
 *  Всё своё состояние модуль может хранить в w.ext — оно попадёт в сохранение.
 * ========================================================================== */
import { G, N, P, W, rnd, clamp, sum, log, isP, pname, pick, chance } from './core.js';
import { nPower, mods, circles } from './realm.js';
const rd = t => { const n = N(t); if (!n || n.mp === undefined) return 1; let f = 0; for (const a of G.armies || []) if (a.n === t) f += a.s; return .4 + .6 * clamp((n.mp + f) / Math.max(1, nPower(t)), 0, 1); };
export const sidePower = (s, lead) => circles(lead) + sum(s, t => nPower(t) * rd(t) * (t === lead ? 1 : N(t)?.liege === lead ? .75 : .5));
const abstract = {
  start() {}, end() {},
  month(w) {
    const a = sidePower(w.sa, w.a), fort = 1.12 + mods(N(w.d)).fort / 160, d = sidePower(w.sd, w.d) * fort; const r = Math.log2(a / Math.max(1, d));
    const v = r * 3.4 + (rnd() + rnd() - 1) * 7; const out = { d: clamp(v, -11, 11) };
    if (Math.abs(v) > 6.5 && chance(.5)) { const land = [...N(v > 0 ? w.d : w.a).provs]; out.p = w.g.ps?.length && chance(.5) ? pick(w.g.ps) : pick(land); out.note = `${v > 0 ? N(w.a).n : N(w.d).n} берёт верх у города ${pname(out.p)}`; } return out;
  } };
export let combat = abstract; export function installCombat(m) { combat = { ...abstract, ...m }; } export const isAbstract = () => combat === abstract;
