/* Service worker 1 Ván Board Game: luôn lấy bản mới từ mạng, mất mạng thì dùng bản đã lưu */
<<<<<<< HEAD
const C='pbg-v220';
=======
const C='pbg-v220';
>>>>>>> 5b3bc6bd (Trang chủ: thiết kế lại mobile <768px — 4 tầng (top bar + mã phòng + hero gọn + games), dock dưới 5 nút Trang chủ/Trò chơi/Giao lưu/Bạn bè/Tôi; bỏ app strip, chat FAB, rank hub, menu trái trên mobile; tab Tôi chứa rank/BXH/shop/hỏi luật/cài app)
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{ const r=e.request; if(r.method!=='GET'||new URL(r.url).origin!==location.origin||/\.mp4(\?|$)/.test(r.url)) return;
  const fresh=(r.mode==='navigate'||/\.(html|js|css|json)(\?|$)/.test(new URL(r.url).pathname)); 
  e.respondWith((fresh?fetch(r.url,{cache:'no-cache',credentials:'same-origin'}):fetch(r)).then(res=>{ if(res&&res.ok){ const cp=res.clone(); caches.open(C).then(c=>c.put(r,cp)); } return res; }).catch(()=>caches.match(r).then(m=>m||caches.match('./index.html')))); });
