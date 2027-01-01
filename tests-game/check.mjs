/* BƯỚC 1–2 của cổng kiểm tra: soi mã nguồn, cú pháp, file thiếu, danh sách game lệch nhau, số bản V.
   Chạy: node tests-game/check.mjs   (thoát khác 0 nếu có LỖI) */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync, spawnSync } from 'node:child_process';
import { ROOT, read, has, gameIds, homeGames, meta, betaGames } from './lib/games.mjs';

const err = [], warn = [];
const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });
const files = git('ls-files', '-co', '--exclude-standard').split('\n').filter(f => f && has(f));
const isVendor = f => /(^|\/)(vendor|node_modules)\/|\.min\.js$/.test(f);

/* 1. Dấu xung đột Git còn sót, khoá bí mật lộ trong mã */
for (const f of files.filter(f => /\.(m?js|css|html|json|py|ya?ml|toml|rules|md)$/.test(f) && !isVendor(f))) {
  const t = read(f);
  if (/^(<{7} |>{7} )/m.test(t)) err.push(`${f}: còn dấu xung đột Git`);
  if (/-----BEGIN (RSA |EC )?PRIVATE KEY-----|\bghp_[A-Za-z0-9]{36}\b|\bsk_[a-f0-9]{48}\b/.test(t)) err.push(`${f}: có khoá bí mật trong mã nguồn`);
}
/* 2. Cú pháp JS và JSON, kể cả script viết thẳng trong HTML */
const esm = f => f.endsWith('.mjs') || /^(server|push-server|tests-game)\//.test(f) || /^\s*(import\s[\w*{]|export\s)/m.test(read(f));
for (const f of files.filter(f => /\.m?js$/.test(f) && !isVendor(f))) {
  const r = esm(f)
    ? spawnSync(process.execPath, ['--input-type=module', '--check'], { input: read(f), encoding: 'utf8' })
    : (() => { try { new vm.Script(read(f), { filename: f }); return { status: 0 }; } catch (e) { return { status: 1, stderr: e.stack.split('\n').slice(0, 5).join('\n') }; } })();
  if (r.status) err.push(`${f}: sai cú pháp\n${String(r.stderr).split('\n').slice(0, 5).join('\n')}`);
}
for (const f of files.filter(f => /\.(json|webmanifest)$/.test(f))) { try { JSON.parse(read(f)); } catch (e) { err.push(`${f}: JSON hỏng — ${e.message}`); } }
for (const f of files.filter(f => f.endsWith('.html'))) {
  const t = read(f).replace(/<!--(?!\[)[\s\S]*?-->/g, m => m.replace(/[^\n]/g, ' '));
  for (const m of t.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const type = (m[1].match(/type="([^"]*)"/) || [])[1] || ''; if (/\bsrc=/.test(m[1]) || !m[2].trim()) continue;
    const at = `${f}:${t.slice(0, m.index).split('\n').length}`;
    if (/json|importmap/.test(type)) { try { JSON.parse(m[2]); } catch (e) { err.push(`${at}: ${type} hỏng — ${e.message}`); } continue; }
    if (type === 'module') { const r = spawnSync(process.execPath, ['--input-type=module', '--check'], { input: m[2], encoding: 'utf8' }); if (r.status) err.push(`${at}: script module sai cú pháp\n${r.stderr.split('\n').slice(0, 5).join('\n')}`); continue; }
    if (type && !/javascript/.test(type)) continue;
    try { new vm.Script(m[2], { filename: at }); } catch (e) { err.push(`${at}: script sai cú pháp — ${e.message}`); }
  }
}
/* 3. File được trang gọi tới phải tồn tại (thiếu ảnh/JS là màn hình trắng) */
for (const f of ['index.html', ...gameIds().map(i => `games/${i}/index.html`), 'giao-luu/index.html', 'v/index.html'].filter(has)) {
  const t = read(f).replace(/<!--[\s\S]*?-->/g, '').replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, '$1');
  for (const m of t.matchAll(/<(?:script|link|img|source|video)\b[^>]*?\b(?:src|href|poster)="([^"#]+)"/gi)) {
    const u = m[1]; if (/^(https?:|data:|blob:|\/\/|\$|mailto:)/.test(u) || u.includes('${')) continue;
    const p = path.posix.normalize(path.posix.join(u.startsWith('/') ? '' : path.posix.dirname(f), decodeURI(u.split('?')[0]))).replace(/^\//, '');
    if (p.startsWith('..')) continue; if (!has(p)) err.push(`${f}: thiếu file ${u}`);
  }
}
/* 4. Danh sách game phải khớp nhau ở mọi nơi */
const ids = gameIds(), home = homeGames(), homeIds = home.map(g => g.id), beta = betaGames();
for (const g of home) {
  if (!ids.includes(g.id)) { err.push(`Trang chủ có game "${g.id}" nhưng không có thư mục games/${g.id}`); continue; }
  for (const x of ['luat.html', 'assets/thumb.jpg']) if (!has(`games/${g.id}/${x}`)) err.push(`games/${g.id}: thiếu ${x}`);
  const m = meta(g.id); if (!m.table || !m.max) continue;
  const [a, b = a] = g.players.split('–').map(Number);
  if (b !== m.max || a < m.min) warn.push(`${g.title}: trang chủ ghi ${g.players} người, trong game là ${m.min}–${m.max}`);
}
for (const id of ids) if (!homeIds.includes(id)) warn.push(`games/${id} có trong mã nguồn nhưng không có trên trang chủ`);
if (new Set(homeIds).size !== homeIds.length) err.push('Trang chủ có game bị trùng mã');
const matrix = JSON.parse(read('tests-game/game-matrix.json')).games;
for (const id of ids) if (!matrix[id]) err.push(`tests-game/game-matrix.json chưa có game "${id}" — chạy: node tests-game/tools/matrix.mjs`);
for (const id in matrix) if (matrix[id].home && !homeIds.includes(id)) err.push(`Game "${matrix[id].title}" đã MẤT khỏi trang chủ (nếu gỡ có chủ ý: chạy node tests-game/tools/matrix.mjs)`);
for (const id in matrix) if (!ids.includes(id)) err.push(`Game "${id}" có trong ma trận kiểm thử nhưng đã mất khỏi mã nguồn`);
/* 5. Service worker: mọi file lưu trước phải có thật; sửa web thì phải tăng V để người chơi không bị lẫn bản cũ và mới */
const sw = read('sw.js'), V = +(sw.match(/const V = (\d+);/) || [])[1];
if (!V) err.push('sw.js: không đọc được "const V"');
// PRECACHE dùng URL (có thể có ?v=...); kiểm tra file trên đĩa theo pathname,
// không đổi URL được cache. File không tồn tại vẫn là lỗi, dù có query/hash.
function missingPrecacheFiles(source, exists) {
  const missing = [];
  for (const m of (source.match(/PRECACHE = \[([\s\S]*?)\]/) || ['', ''])[1].matchAll(/'\.\/([^']*)'/g)) {
    const pathname = m[1].split(/[?#]/, 1)[0];
    if (pathname && !exists(pathname)) missing.push(m[1]);
  }
  return missing;
}
for (const u of missingPrecacheFiles(sw, has)) err.push(`sw.js: PRECACHE có file không tồn tại ${u}`);
const base = process.env.LIVE_REF || 'origin/main';
try {
  const old = +(git('show', `${base}:sw.js`).match(/const V = (\d+);/) || [])[1];
  const ch = git('diff', '--name-only', base).split('\n').filter(f => /\.(m?js|css|html|json)$/.test(f) && !/^(tests|tests-game|tools|server|push-server|firebase|\.github|\.claude|\.githooks)\//.test(f));
  if (V < old) err.push(`sw.js: V=${V} THẤP hơn bản đang chạy (${old})`);
  else if (ch.length && V === old) err.push(`Đã sửa ${ch.length} file web (${ch.slice(0, 4).join(', ')}…) nhưng chưa tăng V trong sw.js (đang là ${V})`);
} catch { warn.push(`Không so được với bản đang chạy (${base}) — hãy "git fetch origin main"`); }

console.log(`Đã soi ${files.length} file, ${ids.length} game (${home.length} trên trang chủ, ${beta.length} BETA), V=${V}`);
warn.forEach(w => console.log('  CẢNH BÁO', w)); err.forEach(e => console.log('  LỖI', e));
console.log(err.length ? `=> ${err.length} LỖI` : '=> ĐẠT'); process.exit(err.length ? 1 : 0);
