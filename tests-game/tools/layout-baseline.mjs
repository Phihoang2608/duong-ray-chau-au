/* Gộp kết quả soi bố cục vào tests-game/e2e/layout-baseline.json.
   Dùng sau: UPDATE_LAYOUT=1 npx playwright test games
   Mặc định CHỈ BỚT lỗi cũ đã sửa. Muốn ghi nhận lỗi mới vào danh sách nợ phải thêm --cho-phep-them và nói rõ lý do với chủ web. */
import fs from 'node:fs'; import { ROOT } from '../lib/games.mjs';
const F = ROOT + '/tests-game/e2e/layout-baseline.json', D = ROOT + '/tests-game/.out/layout', add = process.argv.includes('--cho-phep-them');
const base = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : {}; let bot = 0, them = 0;
for (const f of fs.readdirSync(D)) { const k = f.replace('.json', '').replace('@', '|'), now = JSON.parse(fs.readFileSync(`${D}/${f}`, 'utf8')), old = base[k] || {}, out = {};
  for (const v of new Set([...Object.keys(now), ...Object.keys(old)])) { const n = now[v] || [], o = old[v] || []; const keep = add ? n : n.filter(x => o.includes(x)); bot += o.filter(x => !n.includes(x)).length; them += n.filter(x => !o.includes(x)).length; if (keep.length) out[v] = keep; }
  if (Object.keys(out).length) base[k] = out; else delete base[k]; }
fs.writeFileSync(F, JSON.stringify(Object.fromEntries(Object.entries(base).sort()), null, 1) + '\n');
console.log(`bớt ${bot}, ${add ? 'thêm' : 'KHÔNG ghi'} ${them} lỗi mới; còn ${Object.values(base).flatMap(o => Object.values(o).flat()).length} lỗi bố cục cũ ở ${Object.keys(base).length} màn`);
