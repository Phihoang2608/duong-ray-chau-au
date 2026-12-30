/* Cập nhật tests-game/game-matrix.json từ mã nguồn thật. Giữ nguyên ghi chú viết tay (note). */
import fs from 'node:fs';
import { ROOT, read, has, gameIds, homeGames, betaGames, meta } from '../lib/games.mjs';
const f = ROOT + '/tests-game/game-matrix.json', old = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).games : {};
const home = Object.fromEntries(homeGames().map(g => [g.id, g.title])), beta = betaGames(), games = {};
for (const id of gameIds()) { const h = read(`games/${id}/index.html`), m = meta(id);
  games[id] = { title: home[id] || (h.match(/<title>([^<–|]*)/) || [])[1]?.trim() || id, frame: m.table ? 'table' : (/three/.test(h) ? 'rieng-3d' : 'rieng'),
    players: m.max ? [m.min, m.max] : null, home: !!home[id], beta: beta.includes(id), oval: h.includes('core/oval.js'), note: old[id]?.note || '' }; }
fs.writeFileSync(f, JSON.stringify({ _: 'Sinh bởi tests-game/tools/matrix.mjs — chỉ sửa tay phần note', games }, null, 1) + '\n');
console.log('Đã ghi', Object.keys(games).length, 'game');
