/* Máy chủ thử: phát web đúng như GitHub Pages, chỉ đổi ĐỊA CHỈ các dịch vụ ngoài sang bản chạy tại máy:
   - thư viện Firebase, mqtt: lấy từ node_modules (đúng phiên bản web đang dùng)
   - Firebase Auth + Firestore: Firebase Emulator (dự án giả demo-1van)
   - MQTT: máy chủ aedes chạy ngay trong tiến trình này
   Mã của web không bị sửa gì khác. Đổi bản web lúc đang chạy (để thử nâng cấp): /__ctl/goc?v=cu | moi */
const http = require('http'), fs = require('fs'), path = require('path');
const { WebSocketServer, createWebSocketStream } = require('ws');
const NM = path.join(__dirname, '..', 'node_modules');
const MOI = path.resolve(process.env.WEB_MOI || path.join(__dirname, '..', '..')), CU = process.env.WEB_CU ? path.resolve(process.env.WEB_CU) : null;
const FV = '12.19.0';
const MIME = { html: 'text/html; charset=utf-8', js: 'application/javascript; charset=utf-8', mjs: 'application/javascript', css: 'text/css; charset=utf-8', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', mp4: 'video/mp4', woff2: 'font/woff2', ico: 'image/x-icon', glb: 'model/gltf-binary', txt: 'text/plain; charset=utf-8', xml: 'text/xml', webmanifest: 'application/manifest+json', mp3: 'audio/mpeg', m4a: 'audio/mp4', wasm: 'application/wasm' };
const SDK = { 'firebase-app-compat.js': 'firebase/firebase-app-compat.js', 'firebase-auth-compat.js': 'firebase/firebase-auth-compat.js', 'firebase-firestore-compat.js': 'firebase/firebase-firestore-compat.js', 'mqtt.min.js': 'mqtt/dist/mqtt.min.js' };
function doi(txt, port) {
  return txt.split("'https://www.gstatic.com/firebasejs/'+FBV+'/'").join("'/__sdk/'").split('https://www.gstatic.com/firebasejs/' + FV + '/').join('/__sdk/')
    .replace(/https:\/\/(unpkg\.com|cdn\.jsdelivr\.net\/npm)\/mqtt(@[\d.]+)?\/dist\/mqtt\.min\.js/g, '/__sdk/mqtt.min.js')
    .replace(/wss:\/\/(broker\.emqx\.io:8084|broker\.hivemq\.com:8884|test\.mosquitto\.org:8081)\/mqtt/g, 'ws://localhost:' + port + '/mqtt')
    .split('https://1van-server.phialeister.workers.dev').join('http://localhost:' + port + '/__khong-co')
    .replace(/apiKey:"AIza[^"]+"/, 'apiKey:"khoa-gia"').replace('projectId:"phiboardgames"', 'projectId:"demo-1van"').replace('authDomain:"phiboardgames.firebaseapp.com"', 'authDomain:"localhost:9099"');
}
function tao(port, macDinh) {
  const aedes = require('aedes')(); let goc = macDinh === 'cu' && CU ? CU : MOI; let vTang = 0, dau = 0, cham = 0, ngat = 0, hut = 0, hutF = ''; const dem = {};
  const srv = http.createServer((q, r) => {
    const u = new URL(q.url, 'http://x'); let p = decodeURIComponent(u.pathname);
    const gui = (c, t, b) => { r.writeHead(c, { 'content-type': t, 'cache-control': 'max-age=0', 'service-worker-allowed': '/' }); r.end(b); };
    if (p.startsWith('/__ctl/')) {
      if (p === '/__ctl/goc') { const v = u.searchParams.get('v'); if (v === 'cu' && !CU) return gui(500, 'text/plain', 'khong co ban cu'); goc = v === 'cu' ? CU : MOI; return gui(200, 'text/plain', goc); }
      if (p === '/__ctl/tang') { vTang++; if (u.searchParams.get('dau')) dau = vTang; return gui(200, 'text/plain', String(vTang)); }      /* giả lập vừa phát hành bản mới: tăng V trong sw.js */
      if (p === '/__ctl/cat') { Object.values(aedes.clients).forEach(c => c.close()); return gui(200, 'text/plain', 'da cat'); }       /* giả lập đổi Wi-Fi sang 4G: mọi kết nối phòng đứt */
      if (p === '/__ctl/ngat') { ngat = +u.searchParams.get('v'); return gui(200, 'text/plain', String(ngat)); }       /* giả lập có sóng mà không ra được mạng */
      if (p === '/__ctl/hut') { hut = +u.searchParams.get('n'); hutF = u.searchParams.get('f') || ''; return gui(200, 'text/plain', hut + hutF); }       /* giả lập mạng chập chờn: n lần gọi tới đúng một file thì hụt */
      if (p === '/__ctl/cham') { cham = +u.searchParams.get('ms'); return gui(200, 'text/plain', String(cham)); }       /* giả lập mạng ì: mọi file tới muộn */
      if (p === '/__ctl/noi') return gui(200, 'application/json', JSON.stringify(Object.keys(aedes.clients)));
      return gui(404, 'text/plain', '');
    }
    if (ngat) return q.socket.destroy();
    if (hut > 0 && hutF && p.endsWith(hutF)) { hut--; return q.socket.destroy(); }
    if (p.startsWith('/__sdk/')) { const n = p.slice(7), f = SDK[n]; if (!f) return gui(404, 'text/plain', ''); let b = fs.readFileSync(path.join(NM, f)); if (n === 'firebase-firestore-compat.js') b = b + NOI_FS; if (n === 'firebase-auth-compat.js') b = b + NOI_AUTH; return gui(200, MIME.js, b); }
    if (p.startsWith('/__khong-co')) return gui(404, 'text/plain', '');
    let f = path.join(goc, p); if (!f.startsWith(goc)) return gui(403, 'text/plain', '');
    try { const st = fs.statSync(f); if (st.isDirectory()) { if (!p.endsWith('/')) { r.writeHead(301, { location: p + '/' + u.search }); return r.end(); } f = path.join(f, 'index.html'); } } catch (e) { return gui(404, 'text/html', 'khong co'); }
    let b; try { b = fs.readFileSync(f); } catch (e) { return gui(404, 'text/plain', 'khong co'); }
    const x = f.split('.').pop().toLowerCase(); if (/^(html|js|mjs)$/.test(x)) { b = doi(b.toString('utf8'), port); if (vTang && f.endsWith('/sw.js')) b = b.replace(/const V = (\d+)/, (m, n) => 'const V = ' + (+n + vTang)); if (dau && /\.html$|core\/table\.js$/.test(f)) b += x === 'html' ? `<script>window.__trang=${dau}</script>` : `;window.__ma=${dau};`; }
    dem[p] = (dem[p] || 0) + 1; const g = q.headers.range && /bytes=(\d+)-(\d*)/.exec(q.headers.range);
    if (g && Buffer.isBuffer(b)) { const a = +g[1], z = g[2] ? Math.min(+g[2], b.length - 1) : b.length - 1; r.writeHead(206, { 'content-type': MIME[x] || 'application/octet-stream', 'content-range': `bytes ${a}-${z}/${b.length}`, 'accept-ranges': 'bytes', 'content-length': z - a + 1 }); return r.end(b.subarray(a, z + 1)); }
    const xong = () => gui(200, MIME[x] || 'application/octet-stream', b); if (cham) setTimeout(xong, cham); else xong();
  });
  const wss = new WebSocketServer({ server: srv, path: '/mqtt', handleProtocols: s => s.has('mqtt') ? 'mqtt' : [...s][0] });
  wss.on('connection', (ws, req) => { const d = createWebSocketStream(ws); d.on('error', () => {}); aedes.handle(d, req); });
  aedes.on('clientError', () => {}); aedes.on('connectionError', () => {});
  srv.listen(port, () => console.log('may chu thu', port, goc));
}
/* Auth phải gọi useEmulator trước mọi yêu cầu mạng: gài vào firebase.auth() lần đầu. Firestore cũng vậy. */
const NOI_AUTH = `;(function(){ const F=window.firebase, o=F.auth; let xong=0; const n=function(){ const a=o.apply(F,arguments); if(!xong){ xong=1; a.useEmulator('http://127.0.0.1:9099',{disableWarnings:true}); } return a; }; for(const k of Object.getOwnPropertyNames(o)) if(!(k in n)||k==='Auth') try{ n[k]=o[k]; }catch(e){} F.auth=n; })();`;
const NOI_FS = `;(function(){ const F=window.firebase, o=F.firestore; let xong=0; const n=function(){ const a=o.apply(F,arguments); if(!xong){ xong=1; a.settings({experimentalForceLongPolling:true,experimentalAutoDetectLongPolling:false,merge:true}); a.useEmulator('127.0.0.1',8080); } return a; }; for(const k of Object.getOwnPropertyNames(o)) try{ if(!(k in n)) n[k]=o[k]; }catch(e){} F.firestore=n; })();`;
module.exports = { tao, doi };
if (require.main === module) { const v = process.env.WEB || 'moi'; tao(8791, v); tao(8792, v); tao(8793, v); tao(8794, v); }   /* 8791: chính · 8792: thử cắt mạng phòng · 8793: thử nâng cấp phiên bản */
