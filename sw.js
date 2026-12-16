/* Service worker 1 Ván Board Game
   - MỞ CỰC NHANH: trang, JS, CSS, ảnh đều hiện NGAY bản đã lưu (stale-while-revalidate),
     đồng thời tải bản mới ngầm ở nền. Có bản mới thì sw gửi {t:'nv'} xuống client để
     hiện "Đã có bản mới — Nhấn để tải lại" (core/account.js swSetup).
   - Mất mạng: dùng bản đã lưu; không có thì trang offline tối thiểu.
   - MỖI LẦN SỬA WEB: tăng số V dưới đây. */
<<<<<<< HEAD
const V = 266;
=======
const V = 263;
>>>>>>> 758427db (Ninja: nền, bàn, thanh thông báo vẽ bằng Gemini (giấy cắt))
const C = 'pbg-v' + V;          /* trang + code, đổi theo V */
const A = 'pbg-asset-v1';       /* ảnh, font, âm thanh: giữ qua các bản */
const MAX_ASSETS = 500;         /* giới hạn số ảnh lưu để không đầy máy yếu */
const SLOW_MS = 6000;           /* mạng chậm hơn mức này thì dùng tạm bản đã lưu */

const PRECACHE = [
  './', './index.html', './manifest.json',
  './core/account.js', './core/prog.js', './core/table.js', './core/sfx.js', './core/fbconfig.js',
  './brand/logo.webp', './brand/ic/i-coin.webp', './brand/ic/i-fire.webp', './brand/ic/i-exp.webp',
  './pwa/icon-192.png', './pwa/icon-512.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => Promise.all(PRECACHE.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting()));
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

/* bản đã lưu TRƯỚC (mở ngay), bản mới tải ngầm; đổi version báo client */
function codeFirst(e, r) {
  const nav = r.mode === 'navigate';
  /* Mỗi trang lưu theo ĐÚNG địa chỉ của nó (bỏ phần ?...). Tuyệt đối không trả trang chủ thay cho trang khác:
     mở link phòng giao lưu / link game phải ra đúng trang đó. */
  const target = nav ? new Request(r.url.split('#')[0].split('?')[0]) : r;
  return caches.match(target, { ignoreVary: true }).then(cached => {
    const net = fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => {
      /* Địa chỉ thiếu dấu / cuối (vd /v, /giao-luu) bị máy chủ chuyển hướng: bảo trình duyệt đi tiếp tới địa chỉ đúng
         (giữ nguyên phần #...), nếu không trình duyệt báo lỗi mạng khi mở link */
      if (res && res.redirected && nav) return Response.redirect(res.url, 302);
      if (res && res.ok && res.type === 'basic') {
        const cp = res.clone();
        e.waitUntil(caches.open(C).then(c => c.put(target, cp)).then(() => {
          /* So sánh với cached để báo có bản mới */
          if (cached) return cp.clone().text().then(nText => cached.clone().text().then(oText => {
            if (nText !== oText) return notifyClients();
          }).catch(() => {}));
        }).catch(() => {}));
      }
      return res;
    }).catch(() => null);
    if (cached) { e.waitUntil(net); return cached; }
    return net.then(res => res || (nav ? caches.match('./index.html').then(i => i || offline()) : Response.error()));
  });
}

function notifyClients() {
  return self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    cs.forEach(c => { try { c.postMessage({ t: 'nv', v: V }); } catch (e) {} });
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
  e.respondWith(code ? codeFirst(e, r) : savedFirst(e, r));
});
