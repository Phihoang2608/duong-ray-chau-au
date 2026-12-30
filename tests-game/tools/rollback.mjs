/* KHÔI PHỤC BẢN ỔN ĐỊNH: node tests-game/tools/rollback.mjs <tag hoặc commit> [--that]
   Tạo một commit MỚI có nội dung của bản cũ (không xoá lịch sử Git) và TĂNG V để điện thoại người chơi bỏ bản lỗi trong bộ nhớ.
   Không đụng tới tài khoản, xu, rank, lịch sử (nằm ở Firebase và máy chủ). Không có --that thì chỉ xem trước. */
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { ROOT } from '../lib/games.mjs';
const [ref, real] = process.argv.slice(2), git = (a, o = {}) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28, ...o }).trim(); if (!ref) { console.log('Cách dùng: node tests-game/tools/rollback.mjs <tag hoặc commit> [--that]'); process.exit(1); }
git(['fetch', '-q', 'origin', '+main:refs/remotes/origin/main']); const good = git(['rev-parse', ref + '^{commit}']), live = git(['rev-parse', 'origin/main']);
const v = r => +git(['show', r + ':sw.js']).match(/const V = (\d+);/)[1], nv = Math.max(v(live), v(good)) + 1;
const idx = path.join(os.tmpdir(), 'rb-' + process.pid), env = { ...process.env, GIT_INDEX_FILE: idx }; git(['read-tree', good], { env });
const blob = git(['hash-object', '-w', '--stdin'], { input: execFileSync('git', ['show', good + ':sw.js'], { cwd: ROOT, encoding: 'utf8' }).replace(/const V = \d+;/, `const V = ${nv};`) }); git(['update-index', '--cacheinfo', `100644,${blob},sw.js`], { env });
const c = git(['commit-tree', git(['write-tree'], { env }), '-p', live, '-m', `Khôi phục web về bản ${ref} (V${v(good)} → V${nv})`]); fs.rmSync(idx, { force: true });
console.log(`Đang chạy: ${live.slice(0, 8)} (V${v(live)})\nKhôi phục nội dung: ${good.slice(0, 8)} (V${v(good)}), phát hành thành V${nv}\nSố file đổi: ${git(['diff', '--name-only', live, c]).split('\n').filter(Boolean).length}`);
if (real === '--that') { execFileSync('git', ['push', 'origin', `${c}:refs/heads/main`, `+${c}:refs/heads/gh-pages`], { cwd: ROOT, stdio: 'inherit', env: { ...process.env, KHOI_PHUC: c } }); console.log('Đã khôi phục. Bản lỗi vẫn còn trong lịch sử Git để sửa tiếp trên nhánh riêng.'); } else console.log('Mới xem trước, CHƯA đổi gì trên web. Thêm --that để làm thật (cần chủ web đồng ý).');
