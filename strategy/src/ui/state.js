// Состояние интерфейса (в сохранение не входит, кроме настроек).
export const UI = { win: null, prov: 0, nat: null, crisis: 0, union: null, deal: null, draft: null, target: null, mode: 'political', tab: {}, tech: null, elector: null, reform: null, pick: null, sort: 'pop', speed: 0, last: 2, modal: null, hist: [], log: 1, vw: null, dirty: true, tl: 0 };
export const SET = { q: null, sfx: .6, mus: .45, pause: true, ring: true, ...JSON.parse((() => { try { return localStorage.getItem('zb-set') || '{}'; } catch { return '{}'; } })()) };
export const saveSet = () => { try { localStorage.setItem('zb-set', JSON.stringify(SET)); } catch { /* хранилище недоступно */ } };
export const mark = () => { UI.dirty = true; };
