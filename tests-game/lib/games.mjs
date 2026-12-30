/* Danh sách game lấy từ MÃ NGUỒN THẬT (không gõ tay), dùng chung cho mọi bài kiểm thử.
   - gameIds(): mọi thư mục games/<id> có index.html
   - homeGames(): mảng GAMES trên trang chủ
   - meta(id): số người, thời gian lượt... đọc từ lời gọi Table.init của game
   - loadLogic(id): nạp game.js vào hộp cát (vm), trả về bộ luật {newGame, apply, whoActs, ...} */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
export const has = p => fs.existsSync(path.join(ROOT, p));

export function gameIds() {
  return fs.readdirSync(path.join(ROOT, 'games')).filter(d => has(`games/${d}/index.html`)).sort();
}
export function homeGames() {
  const h = read('index.html');
  const m = h.match(/const GAMES = (\[[\s\S]*?\n\]);/);
  if (!m) throw new Error('Không đọc được mảng GAMES trong index.html');
  return JSON.parse(JSON.stringify(vm.runInNewContext(m[1])));
}
export function betaGames() {
  const m = read('core/beta.js').match(/games:(\[[^\]]*\])/);
  return m ? JSON.parse(m[1].replace(/'/g, '"')) : [];
}
export function meta(id) {
  const h = read(`games/${id}/index.html`);
  const num = k => { const m = h.match(new RegExp(`\\b${k}\\s*:\\s*(\\d+)`)); return m ? +m[1] : null; };
  const ns = h.match(/newGame\s*:\s*(\w+)\.newGame/);
  return {
    id, table: /Table\.init\s*\(/.test(h), ns: ns ? ns[1] : null,
    min: num('minPlayers'), max: num('maxPlayers'), turnLimit: num('turnLimit'),
    gamejs: (h.match(/src="([^"]*game\.js)[^"]*"/) || [])[1] || null
  };
}
/* Số ngẫu nhiên có hạt giống: lỗi xảy ra ở hạt nào thì chạy lại đúng hạt đó là tái hiện được */
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export function loadLogic(id, seed = 1) {
  const m = meta(id), ns = m.ns || (id === 'rung-tranh-ba' ? 'RT' : null);
  if (!ns || !m.gamejs) return null;
  const file = path.join(ROOT, 'games', id, m.gamejs);
  const store = {};
  const sb = { console, setTimeout, clearTimeout, setInterval: () => 0, clearInterval() {},
    localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } } };
  sb.window = sb; sb.self = sb; sb.globalThis = sb;
  sb.document = { addEventListener() {}, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], createElement: () => ({ style: {}, classList: { add() {} } }), head: { appendChild() {} }, body: null };
  sb.addEventListener = () => {};
  sb.Table = { opt: () => null, init() {} };
  vm.createContext(sb);
  sb.__rnd = rng(seed); vm.runInContext('Math.random=__rnd', sb); // ngẫu nhiên có hạt giống
  // các thư viện luật dùng chung mà game này thật sự nạp
  const page = read(`games/${id}/index.html`);
  for (const c of ['core/cards.js', 'core/baiviet.js', 'core/nghi.js']) if (page.includes(c)) vm.runInContext(read(c), sb, { filename: c });
  vm.runInContext(fs.readFileSync(file, 'utf8') + `\n;globalThis.__L=${ns};`, sb, { filename: path.relative(ROOT, file) });
  return { L: sb.__L, meta: m, sandbox: sb };
}
export function seats(n, lvl = 'med') {
  const lv = ['easy', 'med', 'hard'];
  return Array.from({ length: n }, (_, i) => ({ name: 'Người chơi ' + (i + 1), bot: true, lvl: lvl === 'mix' ? lv[i % 3] : lvl, pid: 'p' + i, color: '#' + (111111 * (i + 1)) }));
}
/* Hết ván theo đúng cách khung bàn chơi (core/table.js isOver) nhận biết */
export function isOver(S) {
  if (!S) return false;
  if (S.phase === 'over' || S.step === 'over' || S.over === true) return true;
  const w = S.winner;
  if (w == null || w === false || w === -1) return false;
  return typeof w === 'number' ? w >= 0 : true;
}
