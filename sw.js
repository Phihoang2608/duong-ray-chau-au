/* Service worker 1 Ván Board Game: trang và code luôn lấy bản mới từ mạng, mất mạng thì dùng bản đã lưu.
   Ảnh có số phiên bản (?v=) và font: đã tải một lần thì lần sau lấy ngay từ máy, không tải lại.
   Đổi ảnh thì tăng ?v= như với JS/CSS; ảnh không có ?v= vẫn lấy từ mạng như cũ. */
const C='pbg-v205';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('pbg-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{ const r=e.request; if(r.method!=='GET'||new URL(r.url).origin!==location.origin||/\.mp4(\?|$)/.test(r.url)) return;
  const path=new URL(r.url).pathname;
  const put=res=>{ if(res&&res.ok&&res.status===200){ const cp=res.clone(); caches.open(C).then(c=>c.put(r,cp)); } return res; };
  const u=new URL(r.url);
  if(/\.woff2?$/i.test(path)||(/\.(webp|jpe?g|png|gif|svg|ico)$/i.test(path)&&u.searchParams.has('v'))){
    e.respondWith(caches.match(r).then(m=>{ return m||fetch(r).then(put); }));
    return;
  }
  const fresh=(r.mode==='navigate'||/\.(html|js|css|json)$/.test(path));
  e.respondWith((fresh?fetch(r.url,{cache:'no-cache',credentials:'same-origin'}):fetch(r)).then(put).catch(()=>caches.match(r).then(m=>m||caches.match('./index.html')))); });
