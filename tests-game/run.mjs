/* CHẠY CẢ CỔNG KIỂM TRA THEO THỨ TỰ và ghi biên nhận.
   node tests-game/run.mjs fast   — soi mã, cú pháp, unit, integration (khoảng 1–2 phút, chạy sau MỖI lần sửa)
   node tests-game/run.mjs game da-quy,poker — fast + trình duyệt cho đúng các game đó và phần dùng chung
   node tests-game/run.mjs full   — tất cả game, mọi cỡ màn hình, multiplayer, hiệu năng, so ảnh trước/sau (BẮT BUỘC trước khi đưa lên web)
   Đạt full thì ghi biên nhận gắn với đúng nội dung mã nguồn vào .git/1vanbg-pass; .githooks/pre-push đọc biên nhận này. */
import { spawnSync, execFileSync } from 'node:child_process'; import fs from 'node:fs'; import { ROOT } from './lib/games.mjs';
const [mode = 'fast', games] = process.argv.slice(2), T = ROOT + '/tests-game', t0 = Date.now(), rows = [];
const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8' }).trim();
const run = (name, cmd, args, env = {}) => { const s = Date.now(); console.log(`\n===== ${name} =====`); const r = spawnSync(cmd, args, { cwd: T, stdio: 'inherit', env: { ...process.env, ...env } }); rows.push([name, r.status === 0, Math.round((Date.now() - s) / 1000)]); return r.status === 0; };
const list = d => fs.readdirSync(`${T}/${d}`).filter(f => f.endsWith('.test.mjs')).map(f => `${d}/${f}`);
const pw = (...a) => ['playwright', 'test', ...a];
try { git('fetch', '-q', 'origin', '+main:refs/remotes/origin/main'); } catch { console.log('Không tải được bản đang chạy, dùng bản đã có'); }
run('1. Soi mã nguồn và cú pháp', 'node', ['check.mjs']);
run('2. Unit test luật chơi + lỗi cũ', 'node', ['--test', '--test-reporter=dot', ...list('unit')]);
run('3. Integration (xu, phòng, dữ liệu)', 'node', ['--test', '--test-reporter=dot', ...list('integration')]);
if (mode !== 'fast' && rows.every(r => r[1])) {
  const live = T + '/.out/live', env = mode === 'game' ? { GAMES: games } : {};
  try { git('worktree', 'remove', '--force', live); } catch { } try { git('worktree', 'prune'); git('worktree', 'add', '--detach', '-f', live, process.env.LIVE_REF || 'origin/main'); } catch (e) { console.log('Không dựng được bản đang chạy:', e.message); }
  run('4. Trang chủ, tài khoản, bản đã lưu', 'npx', pw('core', 'bo-soi', 'du-lieu', 'dinh-dang', 'gach-bong', 'va-chan-meo', 'van-moi-khong-bu-may'));
  run('5. Bố cục mọi game, mọi cỡ màn hình', 'npx', pw('games'), env);
  run('6. Multiplayer', 'npx', mode === 'game' ? pw('multiplayer', '-g', games.split(',').map(g => g + ':').concat('mạng', 'bấm nút', 'tải lại', 'rời phòng').join('|')) : pw('multiplayer'));
  run('6b. Online: thấy nhau, lời mời, đúng phòng, vào lại', 'npx', pw('online-p0', 'hen-dau', 'vao-lai-phong', 'khai-hoang'));
  run('7. Hiệu năng', 'npx', pw('perf'), env);
  run('8. So ảnh trước – sau', 'npx', pw('visual'), env);
  try { git('worktree', 'remove', '--force', live); } catch { }
}
const pass = rows.every(r => r[1]); console.log('\n================ KẾT QUẢ ================'); rows.forEach(([n, ok, s]) => console.log(`${ok ? 'ĐẠT ' : 'TRƯỢT'}  ${n}  (${s} giây)`));
const tree = (() => { const dirty = git('status', '--porcelain'); return dirty ? null : git('rev-parse', 'HEAD^{tree}'); })();
if (pass && mode === 'full') { if (tree) { fs.appendFileSync(git('rev-parse', '--git-common-dir').replace(/^\.git$/, ROOT + '/.git') + '/1vanbg-pass', `${tree} ${new Date().toISOString()}\n`); console.log('Đã ghi biên nhận: đủ điều kiện kiểm thử để xin phép đưa lên web.'); } else console.log('Còn thay đổi chưa commit nên KHÔNG ghi biên nhận. Hãy commit rồi chạy lại.'); }
console.log(pass ? `=> ĐẠT (${mode}), ${Math.round((Date.now() - t0) / 1000)} giây` : '=> TRƯỢT: không được đưa lên web'); process.exit(pass ? 0 : 1);
