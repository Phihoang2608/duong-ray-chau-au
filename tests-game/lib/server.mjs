/* Máy chủ tĩnh nhỏ cho kiểm thử, giống GitHub Pages (thư mục → index.html). node lib/server.mjs [cổng] [thư mục]
   serve(port, {root, override}) : override(đường dẫn) trả về chuỗi để giả bản mới (dùng thử service worker). */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { ROOT } from './games.mjs';
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.glb': 'model/gltf-binary', '.ico': 'image/x-icon' };
export function serve(port, { root = ROOT, override = () => null, hong = () => false } = {}) {
  const s = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]); let f = path.join(root, path.normalize(u));
    if (!f.startsWith(root)) return r.writeHead(403).end();
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) { if (!u.endsWith('/')) return r.writeHead(301, { location: u + '/' }).end(); f = path.join(f, 'index.html'); }
    if (hong(path.relative(root, f).replaceAll('\\', '/'))) return r.writeHead(503).end('hong'); /* giả file tải trượt */
    if (!fs.existsSync(f)) return r.writeHead(404).end('404');
    const h = { 'content-type': T[path.extname(f).toLowerCase()] || 'application/octet-stream', 'cache-control': 'max-age=600' }, o = override(path.relative(root, f));
    r.writeHead(200, h); o != null ? r.end(o) : fs.createReadStream(f).pipe(r);
  });
  return new Promise(res => s.listen(port, () => res(s)));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const p = +(process.argv[2] || 8790); await serve(p, process.argv[3] ? { root: path.resolve(process.argv[3]) } : {}); console.log('http://localhost:' + p); }
