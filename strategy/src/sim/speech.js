// Живая речь: склонение названий держав, предлоги, род говорящего, подстановки.
const INDECL = /^(Мали|Чеди|Моси|Кути|Рашти|Соланки|Редди|Гао|Кано|Оркни|Ани|Вале|Мевар-и|Франш-Конте|Гёталанд-и|Суоми|Дели|Римини|Цилли|Чалукья)$/, MSOFT = /^(Базель|Неаполь|Тироль|Верль|Туль|Адаль|Ярославль|Израиль|Марсель|Кассель|Брюссель)$/;
const ADJ = /(ая|яя|ий|ый|ой|ое|ее|ие|ые)$/;
function noun(w, c) {   // c: 1 винительный, 2 родительный, 3 дательный, 4 творительный
  if (!c || INDECL.test(w)) return w; const b = w.slice(0, -1), b2 = w.slice(0, -2), p = b.slice(-1);
  if (w === 'Афины') return ['', 'Афины', 'Афин', 'Афинам', 'Афинами'][c]; if (/города$/.test(w)) return w.slice(0, -1) + ['', 'а', 'ов', 'ам', 'ами'][c]; if (/[^в]о$/.test(w)) return w;
  if (/ия$/.test(w)) return b + ['', 'ю', 'и', 'и', 'ей'][c];
  if (/а$/.test(w)) return b + ['', 'у', /[гкхжшщч]/.test(p) ? 'и' : 'ы', 'е', /[жшщчц]/.test(p) ? 'ей' : 'ой'][c];
  if (/я$/.test(w)) return b + ['', 'ю', 'и', 'е', 'ей'][c];
  if (/(яне|ане)$/.test(w)) return b + ['', '', '', 'ам', 'ами'][c];
  if (/ы$/.test(w)) return b + ['', 'ов', 'ов', 'ам', 'ами'][c].replace(/^ов$/, p === 'ц' ? 'ев' : 'ов');
  if (/ии$/.test(w)) return b + ['', 'ев', 'ев', 'ям', 'ями'][c];
  if (/[гкх]и$/.test(w)) return b + ['', 'ов', 'ов', 'ам', 'ами'][c];
  if (/[жшщч]и$/.test(w)) return b + ['', 'ей', 'ей', 'ам', 'ами'][c];
  if (/[нлрт]и$/.test(w)) return b + ['', 'ей', 'ей', 'ям', 'ями'][c];
  if (/ье$|ие$/.test(w)) return b + ['', 'е', 'я', 'ю', 'ем'][c]; if (/о$/.test(w)) return b + ['', 'о', 'а', 'у', 'ом'][c];
  if (/ь$/.test(w)) return MSOFT.test(w) ? b + ['', 'ь', 'я', 'ю', 'ем'][c] : b + ['', 'ь', 'и', 'и', 'ью'][c];
  if (/й$/.test(w)) return b + ['', 'й', 'я', 'ю', 'ем'][c]; if (/[бвгджзклмнпрстфхцчшщ]$/.test(w)) return w + ['', '', 'а', 'у', /[жшщчц]$/.test(w) ? 'ем' : 'ом'][c];
  return w; }
function adj(w, c, anim) { const s = w.slice(0, -2), soft = /(нижн|верхн|средн|дальн|ближн|син)$/i.test(s), k = /[гкх]$/.test(s); if (!c) return w; if (/ая$/.test(w)) return s + ['', 'ую', 'ой', 'ой', 'ой'][c]; if (/яя$/.test(w)) return s + ['', 'юю', 'ей', 'ей', 'ей'][c]; if (/(ие|ые)$/.test(w)) { const q = /ие$/.test(w) ? 'и' : 'ы'; return s + q + ['', 'х', 'х', 'м', 'ми'][c]; } if (/(ое|ее)$/.test(w)) return s + (soft ? ['', 'ее', 'его', 'ему', 'им'] : ['', 'ое', 'ого', 'ому', k ? 'им' : 'ым'])[c]; return c === 1 ? w : s + (soft ? ['', '', 'его', 'ему', 'им'] : ['', '', 'ого', 'ому', k ? 'им' : 'ым'])[c]; }
export function dec(name, c) {
  if (!c) return name; const W = name.split(' '); if (W.length === 1) { const h = name.match(/^(.+ия)-(.+)$/); return h ? noun(h[1], c) + '-' + h[2] : noun(name, c); }
  if (ADJ.test(W[0]) && W.length > 1) { const i = W.findIndex(x => !ADJ.test(x)); if (i < 0) return name; return W.map((x, k) => k < i ? adj(x, c) : k === i ? noun(x, c) : x).join(' '); }
  if (/(ия|во|ца|ь|ты|ние|ва|ика)$/.test(W[0]) || W[1] === 'и' || /^Дом$/.test(W[0])) return [noun(W[0], c), ...W.slice(1)].join(' '); return name; }
// предлог с беглой гласной: «со Швецией», «во Франции»
export const pre = (p, w) => p + (/^(с)$/i.test(p) && /^[сзшщж][бвгджзклмнпрстфхцчшщ]/i.test(w) || /^в$/i.test(p) && /^[вф][бвгджзклмнпрстфхцчшщ]/i.test(w) || /^к$/i.test(p) && /^(вс|мн)/i.test(w) ? 'о ' : ' ') + w;
export const cap1 = s => s ? s[0].toUpperCase() + s.slice(1) : s;
// «{приехал|приехала}» — по роду говорящего, «{имя}» — из словаря, «{Имя}» — с большой буквы
export const fill = (s, o = {}, f = 0) => s.replace(/\{([^{}]*)\|([^{}]*)\}/g, (_, a, b) => f ? b : a).replace(/\{(\w+)\}/g, (m, k) => { if (o[k] !== undefined) return o[k]; const l = k[0].toLowerCase() + k.slice(1); return o[l] !== undefined ? cap1(String(o[l])) : m; });
