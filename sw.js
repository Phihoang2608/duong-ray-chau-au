/* Service worker 1 Ván Board Game
   - Ưu tiên trang chủ và trang game từ mạng. Tệp đã lưu khác được mở ngay,
     đồng thời tải bản mới ngầm ở nền. Có bản mới thì sw gửi {t:'nv'} xuống client để
     hiện "Đã có bản mới — Nhấn để tải lại" (core/account.js swSetup).
   - VÀO GAME thì hỏi nhanh web đã lên bản mới chưa; có thì lấy bản mới ngay lần mở này (xem hoiBan bên dưới).
   - Mất mạng: dùng bản đã lưu; không có thì trang offline tối thiểu.
   - MỖI LẦN SỬA WEB: tăng số V dưới đây. */
const V = 629;
const C = 'pbg-v' + V;          /* trang + code, đổi theo V */
const A = 'pbg-asset-v1';       /* ảnh, font, âm thanh: giữ qua các bản */
const MAX_ASSETS = 500;         /* giới hạn số ảnh lưu để không đầy máy yếu */
const HOI_MS = 1200;            /* vào game: hỏi web có bản mới chưa, quá mức này thì mở luôn bản đã lưu */
const SLOW_MS = 6000;           /* mạng chậm hơn mức này thì dùng tạm bản đã lưu */

const PRECACHE = [
  './', './index.html', './manifest.json',
  './core/land.js', './core/account.js', './core/prog.js', './core/table.js', './core/caidat.js', './core/lobby-room.js', './core/bots.js', './core/fbconfig.js',
  './brand/logo.webp', './brand/ic/i-coin.webp', './brand/ic/i-fire.webp', './brand/ic/i-exp.webp',
  './pwa/icon-192.png', './pwa/icon-512.png'
];
/* Lên bản mới là kho cũ bị xoá. Nên trước khi nhận bản mới phải lấy ĐỦ các file trang trí (CSS) mà trang chủ dùng:
   lấy hụt thì cài lại sau, máy vẫn chạy bản cũ còn nguyên (26/12: trang Xếp hạng mất hết trang trí vì xephang.css, fonts.css tải hụt).
   File JS của trang chủ thì lấy sẵn được bao nhiêu hay bấy nhiêu. */
const lay = (c, u, cache) => c.add(new Request(u, { cache })).catch(() => new Promise(r => setTimeout(r, 800)).then(() => c.add(new Request(u, { cache }))));
function trangChu(c) {
  return c.match('./index.html').then(r => { if (!r) throw new Error('chưa lấy được trang chủ'); return r.text(); }).then(h => {
    const tim = (re) => [...h.matchAll(re)].map(m => m[1]).filter(u => !/^(https?:)?\/\//.test(u));
    const css = tim(/<link rel="stylesheet" href="([^"]+)"/g), js = tim(/<script[^>]* src="([^"]+)"/g);
    // land.js must be ready under the exact URL used by the home page, including its version query.
    const critical = js.filter(u => /^(?:\.\/)?core\/land\.js(?:\?|$)/.test(u));
    Promise.all(js.filter(u => !critical.includes(u)).map(u => lay(c, u, 'no-cache').catch(() => {})));
    return Promise.all(css.concat(critical).map(u => lay(c, u, 'no-cache')));
  });
}
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => Promise.all(PRECACHE.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {}))).then(() => trangChu(c))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  /* giữ lại kho của ĐÚNG MỘT bản trước làm dự phòng: file nào của bản mới tải trượt thì dùng tạm file cũ, trang không bị mất định dạng (26/12/2026: trang Rank) */
  e.waitUntil(caches.keys().then(ks => { const cu = khoCu(ks); return Promise.all(ks.filter(k => /^pbg-v\d+$/.test(k) && k !== C && k !== cu[0]).map(k => caches.delete(k))); })
    .then(() => caches.open(A)).then(trim).catch(() => {}).then(() => self.clients.claim()));
});

const khoCu = ks => ks.filter(k => /^pbg-v\d+$/.test(k) && k !== C).sort((a, b) => +b.slice(5) - +a.slice(5));
/* tìm trong kho bản trước; số ?v= có thể đã khác nên bỏ qua phần sau dấu ? */
const banCu = q => caches.keys().then(ks => khoCu(ks).reduce((p, k) => p.then(m => m || caches.open(k).then(c => c.match(q, { ignoreVary: true }).then(x => x || c.match(q, { ignoreVary: true, ignoreSearch: true })))), Promise.resolve(null))).catch(() => null);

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

/* 30/12/2026: web đã sửa lỗi mà người chơi vẫn gặp, vì lần mở đầu sau khi phát hành vẫn chạy trang cũ đã lưu.
   Nay mỗi lần vào game thì hỏi sw.js trên web: có V lớn hơn thì từ đó trang và mã đều lấy bản mới (CU = true),
   tới khi sw mới lên thay. Phải lấy cả trang lẫn mã, không để trang mới chạy với mã cũ. */
let CU = null;
const dauCu = () => CU !== null ? Promise.resolve(CU) : caches.open(C).then(c => c.match('./__cu')).then(m => CU !== null ? CU : (CU = !!m)).catch(() => false);
const ghiCu = v => { CU = v; return caches.open(C).then(c => v ? c.put('./__cu', new Response('1')) : c.delete('./__cu')).catch(() => {}).then(() => v); };
function hoiBan() {
  return dauCu().then(cu => {
    if (cu || self.navigator.onLine === false) return cu;
    let het = false;                                                              /* trả lời muộn thì bỏ: trang cũ đã mở rồi, đừng cho nó mã mới */
    return Promise.race([
      fetch('./sw.js', { cache: 'no-cache', credentials: 'same-origin' }).then(x => x.ok ? x.text() : '').then(t => {
        const m = /const V = (\d+)/.exec(t); if (het || !m) return false;
        return +m[1] > V ? ghiCu(true) : false;
      }),
      new Promise(k => setTimeout(() => { het = true; k(CU === true); }, HOI_MS))
    ]).catch(() => false);
  });
}

/* bản đã lưu TRƯỚC (mở ngay), bản mới tải ngầm; đổi version báo client */
function codeFirst(e, r) {
  const dau = Date.now(), nav = r.mode === 'navigate', hoi = nav && /\/games\//.test(new URL(r.url).pathname) ? hoiBan() : dauCu();
  /* Mỗi trang lưu theo ĐÚNG địa chỉ của nó (bỏ phần ?...). Tuyệt đối không trả trang chủ thay cho trang khác:
     mở link phòng giao lưu / link game phải ra đúng trang đó. */
  const url = new URL(r.url);
  const scopePath = new URL(self.registration.scope).pathname;
  const freshPage = nav && (url.pathname.startsWith(scopePath+'games/') || url.pathname===scopePath || url.pathname===scopePath+'index.html');
  const target = nav ? new Request(r.url.split('#')[0].split('?')[0]) : r;
  return caches.open(C).then(c => c.match(target, { ignoreVary: true })).then(cached => (cached ? hoi : Promise.resolve(false)).then(moi => {
    const compare = cached && !moi && !freshPage;
    const oldTag = compare && cached.headers.get('etag');
    const previous = compare && !oldTag ? cached.clone() : null;
    const lay = () => fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => { if (!res.ok && (res.status >= 500 || res.status === 429)) throw 0; return res; });
    /* tải trượt thì đợi một chút rồi thử lại một lần (chỉ khi chưa có gì để hiện) */
    const net = lay().catch(x => { if (cached || self.navigator.onLine === false) throw x; return new Promise(k => setTimeout(k, 700)).then(lay); }).then(res => {
      /* Địa chỉ thiếu dấu / cuối (vd /v, /giao-luu) bị máy chủ chuyển hướng: bảo trình duyệt đi tiếp tới địa chỉ đúng
         (giữ nguyên phần #...), nếu không trình duyệt báo lỗi mạng khi mở link */
      if (res && res.redirected && nav) return Response.redirect(res.url, 302);
      if (res && res.ok && res.type === 'basic') {
        // Sao chép trước cache.put và trước khi trả dữ liệu cho trình duyệt.
        const tag = res.headers.get('etag');
        const changed = !compare ? Promise.resolve(false) : oldTag ?
          Promise.resolve(oldTag !== tag) :
          Promise.all([previous.text(),res.clone().text()]).then(([a,b])=>a!==b).catch(()=>false);
        const copy=res.clone();
        e.waitUntil(Promise.all([caches.open(C).then(c=>c.put(target,copy)),changed])
          .then(([,diff])=>diff ? notifyClients() : undefined).catch(()=>{}));
      }
      return res;
    }).catch(() => null);
    // Trang game có thể chứa mã ngay trong HTML, kể cả khi lần đăng quên tăng V.
    if (cached && freshPage && !moi) {
      e.waitUntil(net.then(()=>undefined));
      return Promise.race([net,new Promise(k=>setTimeout(()=>k(null),Math.max(700,2200-(Date.now()-dau))))  /* tính cả lúc hỏi bản mới: mạng ì thì tối đa 2,2 giây là mở bản đã lưu, không cộng dồn hai lần chờ */]).then(res=>res||cached);
    }
    if (cached && moi) {                                                           /* web có bản mới: chờ bản mới; mạng quá chậm hoặc rớt thì mở bản đã lưu, trọn bộ cũ */
      e.waitUntil(net);
      return Promise.race([net, new Promise(k => setTimeout(k, SLOW_MS, null))]).then(res => res || (nav ? ghiCu(false) : Promise.resolve()).then(() => cached));
    }
    if (cached) { e.waitUntil(net); return cached; }
    /* mất mạng mà trang này chưa lưu: báo mất mạng, KHÔNG trả trang chủ ở địa chỉ của game (mọi file sẽ sai đường dẫn, bấm gì cũng không chạy) */
    const home = target.url === self.registration.scope;
    return net.then(res => hoi.then(() => res)).then(res => res || banCu(target).then(cu => cu || (nav ? (home ? caches.match('./index.html').then(i => i || offline()) : offline()) : Response.error())));
  }));
}

function notifyClients() {
  return self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    cs.forEach(c => { try { c.postMessage({ t: 'nv', v: V }); } catch (e) {} });
  });
}

/* tin về trò chơi: luôn lấy bản mới, mất mạng mới dùng bản đã lưu; đăng tin không tính là "có bản mới" của web */
function freshFirst(e, r) {
  return caches.open(C).then(c => fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => {
    if (res && res.ok) e.waitUntil(c.put(r.url, res.clone()).catch(() => {}));
    return res;
  }).catch(() => c.match(r.url).then(m => m || Response.error())));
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
  if (/\/assets\/music\//.test(u.pathname)) return;   /* nhạc nền nặng: để trình duyệt tự lưu, không đẩy ảnh game ra khỏi kho */
  if (u.pathname.endsWith('/tin-tuc.json')) return e.respondWith(freshFirst(e, r));
  const code = r.mode === 'navigate' || u.pathname.endsWith('/') || /\.(html?|js|mjs|css|json|webmanifest|txt|xml)$/i.test(u.pathname);
  e.respondWith(code ? codeFirst(e, r) : savedFirst(e, r));
});

/* ---------- THÔNG BÁO ĐẨY (máy chủ push-server gửi xuống, kể cả khi app đang đóng) ----------
   Nội dung: {t: tiêu đề, b: nội dung, u: đường dẫn trong web, k: loại, g: nhãn gộp, im: mã game để lấy ảnh}.
   Đang mở app và nhìn thấy màn hình thì không hiện "đến lượt" / "tin nhắn" nữa (trong app đã báo rồi). */
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { try { d = { t: '1 Ván Board Game', b: e.data.text() }; } catch (y) {} }
  const scope = self.registration.scope;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const seeing = cs.some(c => c.visibilityState === 'visible' && c.focused);
    if (seeing && (d.k === 'turn' || d.k === 'msg')) return null;
    return self.registration.showNotification(d.t || '1 Ván Board Game', {
      body: d.b || '', icon: scope + 'pwa/icon-192.png', badge: scope + 'pwa/badge-96.png', tag: d.g || d.k || 'pbg', renotify: true,
      image: /^[\w-]{1,40}$/.test(d.im || '') ? scope + 'games/' + d.im + '/assets/thumb.jpg' : undefined,
      data: { u: d.u || '', k: d.k || '' }, vibrate: d.k === 'turn' || d.k === 'invite' ? [120, 60, 120] : [80]
    });
  }));
});
/* App đang mở giữa ván với người khác thì KHÔNG tự chuyển trang (người chơi sẽ văng khỏi ván): hỏi trang trước, để trang tự hỏi lại người chơi (core/hen.js) */
const dangVan = c => new Promise(ok => { const k = new MessageChannel(), h = setTimeout(() => ok(false), 700);
  k.port1.onmessage = m => { clearTimeout(h); ok(!!(m.data && m.data.van)); }; try { c.postMessage({ t: 'van?' }, [k.port2]); } catch (x) { clearTimeout(h); ok(false); } });
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const d = e.notification.data || {}, scope = self.registration.scope;
  const u = /^(games\/|giao-luu\/|v\/?#|#|\?|$)/.test(d.u || '') ? d.u || '' : '';
  const u2 = u.replace(/^v#/, 'v/#');
  const url = scope + (u.charAt(0) === '#' || u.charAt(0) === '?' ? 'index.html' + u : u2);
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const c = cs.find(x => x.url.indexOf(scope) === 0);
    if (c && 'focus' in c) return dangVan(c).then(van => c.focus().then(w => { try { if (van || new URL(w.url).pathname.includes('/games/')) { if (u) w.postMessage({ t: 'di', u: url }); } else if (u && w.navigate && w.url.split('#')[0] !== url.split('#')[0]) return w.navigate(url); w.postMessage({ t: 'po', k: d.k, u: u }); } catch (x) {} }));
    return self.clients.openWindow(url);
  }));
});
