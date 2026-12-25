/* Máy chủ thử cho BẢN PHỤ (tools/dia-chi-phu/dung.py): dựng bản phụ rồi phát ở http://localhost:8794/1van/, giống GitHub Pages của một repo khác.
   Dùng chung tài khoản (emulator) và máy chủ phòng của bản chính ở 8791, như ngoài thật hai địa chỉ dùng chung Firebase và MQTT. */
const http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { doi } = require('./may-chu');
const PORT = 8794, CHINH = 8791, DUONG = '/1van', GOC = path.join(__dirname, '..', '..'), RA = path.join(__dirname, '..', '.tam', 'ban-phu');
fs.rmSync(RA, { recursive: true, force: true }); fs.mkdirSync(path.dirname(RA), { recursive: true });
execFileSync('python3', [path.join(GOC, 'tools', 'dia-chi-phu', 'dung.py'), GOC, RA, process.env.DIA_CHI || 'https://phihoang2608.github.io/1van/', 'thu'], { stdio: 'inherit' });
const MIME = { html: 'text/html; charset=utf-8', js: 'application/javascript; charset=utf-8', mjs: 'application/javascript', css: 'text/css; charset=utf-8', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', mp4: 'video/mp4', woff2: 'font/woff2', ico: 'image/x-icon', glb: 'model/gltf-binary', mp3: 'audio/mpeg', m4a: 'audio/mp4', wasm: 'application/wasm' };
http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x'), p = decodeURIComponent(u.pathname), gui = (c, t, b) => { r.writeHead(c, { 'content-type': t, 'cache-control': 'max-age=0' }); r.end(b); };
  if (p.startsWith('/__sdk/')) return http.get({ port: CHINH, path: q.url }, x => { r.writeHead(x.statusCode, x.headers); x.pipe(r); }).on('error', () => gui(502, 'text/plain', ''));
  if (p === DUONG) { r.writeHead(301, { location: DUONG + '/' }); return r.end(); }
  if (!p.startsWith(DUONG + '/')) return gui(404, 'text/plain', 'ngoai ban phu');   /* đường dẫn tuyệt đối "/..." là hỏng ở bản phụ: phải lộ ra */
  let f = path.join(RA, p.slice(DUONG.length)); if (!f.startsWith(RA)) return gui(403, 'text/plain', '');
  try { if (fs.statSync(f).isDirectory()) { if (!p.endsWith('/')) { r.writeHead(301, { location: p + '/' + u.search }); return r.end(); } f = path.join(f, 'index.html'); } } catch (e) { return gui(404, 'text/html', 'khong co'); }
  let b; try { b = fs.readFileSync(f); } catch (e) { return gui(404, 'text/plain', 'khong co'); }
  const x = f.split('.').pop().toLowerCase(); if (/^(html|js|mjs)$/.test(x)) b = Buffer.from(doi(b.toString('utf8'), CHINH));
  const g = q.headers.range && /bytes=(\d+)-(\d*)/.exec(q.headers.range);
  if (g) { const a = +g[1], z = g[2] ? Math.min(+g[2], b.length - 1) : b.length - 1; r.writeHead(206, { 'content-type': MIME[x] || 'application/octet-stream', 'content-range': `bytes ${a}-${z}/${b.length}`, 'accept-ranges': 'bytes', 'content-length': z - a + 1 }); return r.end(b.subarray(a, z + 1)); }
  gui(200, MIME[x] || 'application/octet-stream', b);
}).listen(PORT, () => console.log('ban phu', PORT, RA));
