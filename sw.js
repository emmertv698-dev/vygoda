// Выгода: работает без интернета. Сначала отдаём сохранённую копию, в фоне подтягиваем новую версию.
var CACHE = 'vygoda-v34';
var REM = 'vygoda-rem'; // расписание напоминаний, его пишет страница
var CORE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE.map(function (u) { return new Request(u, {cache: 'reload'}); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE && k !== REM; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;                                   // синхронизация с таблицей — всегда напрямую
  var own = u.origin === location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (!own && !font) return;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(r, {ignoreSearch: own}).then(function (hit) {
      var net = fetch(r).then(function (res) { if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone()); return res; }).catch(function () { return hit; });
      return hit || net;
    });
  }));
});

// напоминания без открытия приложения: Chrome будит сервис-воркер периодически (обычно раз в несколько часов)
function remToday() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function remCheck() {
  return caches.open(REM).then(function (c) {
    return Promise.all([c.match('rem-schedule.json'), c.match('rem-shown.json')]).then(function (rs) {
      if (!rs[0]) return;
      return Promise.all([rs[0].json(), rs[1] ? rs[1].json() : {}]).then(function (v) {
        var today = remToday(), shown = v[1].day === today ? v[1].ids : {}, due = (v[0].items || []).filter(function (x) { return x.date === today && !shown[x.id]; });
        return Promise.all(due.map(function (x) { shown[x.id] = 1; return self.registration.showNotification(x.t, {body: x.b, icon: 'icon-192.png', badge: 'icon-192.png', tag: x.id}); }))
          .then(function () { return c.put('rem-shown.json', new Response(JSON.stringify({day: today, ids: shown}))); });
      });
    });
  }).catch(function () {});
}
// входящие переводы от партнёра: смотрим в таблицу (не сдвигая отметку синхронизации — страница заберёт данные сама)
function ftrCheck() {
  return caches.open(REM).then(function (c) {
    return Promise.all([c.match('sy.json'), c.match('ftr-seen.json')]).then(function (rs) {
      if (!rs[0]) return;
      return Promise.all([rs[0].json(), rs[1] ? rs[1].json() : {}]).then(function (v) {
        var sy = v[0], seen = v[1], since = Date.now() - 2 * 864e5;
        if (!sy.url || !sy.k || !sy.mid) return;
        return fetch(sy.url, {method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify({a: 'pull', since: sy.since || 0, k: sy.k, mid: sy.mid, dev: sy.dev, name: sy.name}), redirect: 'follow'})
          .then(function (r) { return r.json(); }).then(function (j) {
            if (!j || !j.ok) return;
            var shows = [];
            (j.ops || []).forEach(function (o) {
              if (o.del || o.m === sy.mid || seen[o.id]) return;
              var d; try { d = JSON.parse(o.d); } catch (e) { return; }
              if (!d || !d.ftr || d.toM !== sy.mid || Date.parse(d.date) < since) return;
              seen[o.id] = 1;
              var amt = Math.round(+(d.amtK != null ? d.amtK : d.amt) || 0).toLocaleString('ru-RU').replace(/,/g, ' ');
              shows.push(self.registration.showNotification('Вам перевод: ' + amt + ' ₸', {body: 'Отправитель: ' + (sy.pn || 'партнёр') + (sy.acc ? ' · зачислено на ' + sy.acc : '') + (d.note ? ' · ' + d.note : ''), icon: 'icon-192.png', badge: 'icon-192.png', tag: 'ftr-' + o.id}));
            });
            return Promise.all(shows).then(function () { return c.put('ftr-seen.json', new Response(JSON.stringify(seen))); });
          });
      });
    });
  }).catch(function () {});
}
function bgRun() {
  return Promise.all([remCheck(), ftrCheck()]).then(function () { return caches.open(REM).then(function (c) { return c.put('bg-last.json', new Response(JSON.stringify({at: Date.now()}))); }); }).catch(function () {});
}
self.addEventListener('periodicsync', function (e) { if (e.tag === 'vygoda-rem') e.waitUntil(bgRun()); });
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(function (ws) { for (var i = 0; i < ws.length; i++) if ('focus' in ws[i]) return ws[i].focus(); return self.clients.openWindow('./'); }));
});
