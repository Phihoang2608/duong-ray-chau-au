/* Service worker 1 Ván Board Game
   - Trang, JS, CSS, JSON: luôn lấy bản mới từ mạng trước; mạng quá chậm hoặc mất mạng thì dùng bản đã lưu.
   - Ảnh, font, âm thanh: hiện ngay bản đã lưu cho nhanh, đồng thời tải bản mới về để lần sau dùng.
   - MỖI LẦN SỬA WEB: tăng số V dưới đây. App đã cài ngoài màn hình chính sẽ tự nhận bản mới
     và hiện "Đã có bản mới" (core/account.js, phần swSetup). */
const V = 251;
const C = 'pbg-v' + V;          /* trang + code, đổi theo V */
const A = 'pbg-asset-v1';       /* ảnh, font, âm thanh: giữ qua các bản */
const MAX_ASSETS = 500;         /* giới hạn số ảnh lưu để không đầy máy yếu */
const SLOW_MS = 6000;           /* mạng chậm hơn mức này thì dùng tạm bản đã lưu */

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll([new Request('./index.html', { cache: 'reload' })])).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && k !== A).map(k => caches.delete(k))))
    .then(() => caches.open(A)).then(trim).catch(() => {}).then(() => self.clients.claim()));
});

self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.t === 'ver' && e.ports && e.ports[0]) e.ports[0].postMessage({ v: V });
  if (d.t === 'skip') self.skipWaiting();
});

function trim(c) {
  return c.keys().then(ks => { const n = ks.length - MAX_ASSETS; return n > 0 ? Promise.all(ks.slice(0, n).map(k => c.delete(k))) : null; });
}

function offline() {
  const ic = self.registration.scope + 'pwa/icon-192.png';
  return new Response('<!DOCTYPE html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>1 Ván Board Game</title>' +
    '<body style="margin:0;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#F2F6FC;color:#1D2A4A;font:16px/1.5 sans-serif;text-align:center">' +
    '<div><img src="' + ic + '" width="96" height="96" alt=""><h2>Mất kết nối mạng</h2><p>Kiểm tra wifi hoặc 4G rồi bấm thử lại.</p>' +
    '<button onclick="location.reload()" style="font:700 16px sans-serif;background:#FF8A1E;color:#fff;border:0;border-radius:999px;padding:10px 22px">Thử lại</button></div></body></html>',
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

/* bản mới trước, chậm/mất mạng thì bản đã lưu */
function netFirst(e, r) {
  const nav = r.mode === 'navigate';
  const net = fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => {
    if (nav && res.redirected) return Response.redirect(res.url, 302);
    if (res && res.ok && res.type === 'basic') { const cp = res.clone(); e.waitUntil(caches.open(C).then(c => c.put(r, cp)).catch(() => {})); }
    return res;
  });
  e.waitUntil(net.catch(() => {}));
  const saved = () => caches.match(r, { ignoreVary: true });
  return new Promise(done => {
    let over = false;
    const finish = x => { if (!over && x) { over = true; done(x); } };
    const t = setTimeout(() => saved().then(finish), SLOW_MS);
    net.then(res => { clearTimeout(t); finish(res); }).catch(() => {
      clearTimeout(t);
      saved().then(m => m || (nav ? caches.match('./index.html').then(i => i || offline()) : Response.error())).then(finish);
    });
  });
}

/* bản đã lưu trước cho nhanh, tải bản mới ở nền */
function savedFirst(e, r) {
  return caches.open(A).then(c => c.match(r).then(m => {
    const net = fetch(r).then(res => {
      if (res && res.ok && res.type === 'basic') { const cp = res.clone(); e.waitUntil(c.put(r, cp).then(() => Math.random() < 0.05 ? trim(c) : 0).catch(() => {})); }
      return res;
    });
    if (m) { e.waitUntil(net.catch(() => {})); return m; }
    return net;
  }));
}

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;                                     /* Firebase, MQTT, CDN: để nguyên */
  if (r.headers.has('range') || /\.(mp4|webm|m4a)$/i.test(u.pathname)) return; /* video phát dần: để trình duyệt tự lo */
  const code = r.mode === 'navigate' || u.pathname.endsWith('/') || /\.(html?|js|mjs|css|json|webmanifest|txt|xml)$/i.test(u.pathname);
  e.respondWith(code ? netFirst(e, r) : savedFirst(e, r));
});
