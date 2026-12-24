/* UNIT TEST luật chơi: chạy trọn ván máy đấu máy cho MỌI game có game.js, ở số người ÍT NHẤT và NHIỀU NHẤT.
   Bắt các lỗi: ván đứng hình, văng lỗi, trạng thái không gửi được qua mạng, tiền sai, bấm hai lần ăn hai lần,
   nước đi bị từ chối mà vẫn làm đổi ván. Ngẫu nhiên có hạt giống nên lỗi nào cũng chạy lại được. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gameIds, loadLogic, seats, isOver } from '../lib/games.mjs';

const KNOWN = JSON.parse(fs.readFileSync(new URL('../known-issues.json', import.meta.url)));
const SLOW = { chess: 14, 'chess-3d': 6, 'co-tuong': 10, 'co-vay': 8 };        // cờ nghĩ lâu: chỉ đánh thử vài nước đầu
const ENDLESS = new Set(['ba-cay', 'bau-cua', 'xoc-dia', 'xi-dach', 'poker', 'lieng', 'xi-to', 'phom']); // chơi nhiều ván liên tiếp, không có điểm kết
const SEEDS = process.env.SEEDS ? +process.env.SEEDS : 3;

const snap = S => JSON.stringify(S, (k, v) => k === 'aid' ? undefined : v);        // aid: bộ đếm nội bộ của Thiên Nhiên Gọi Mời
function finite(S, where) {                                                     // JSON biến NaN/Infinity thành null nên phải dò trên bản gốc
  const st = [[S, 'S']];
  while (st.length) { const [o, p] = st.pop();
    if (typeof o === 'number') assert.ok(Number.isFinite(o), `${where}: ${p} = ${o}`);
    else if (o && typeof o === 'object') for (const k in o) st.push([o[k], p + '.' + k]); }
}
const gameOver = S => isOver(S) || S.over === true;
function step(L, S, t, onAct) {
  let did = L.tick ? !!L.tick(S, t) : false;
  for (const s of L.whoActs(S) || []) {
    const a = L.botAction ? L.botAction(S, s, t) : null;
    if (a && L.apply(S, s, a, t)) { did = true; onAct && onAct(s, a); break; }
  }
  return did;
}
function play(id, n, seed, { lvl = 'mix', onAct, each } = {}) {
  const { L } = loadLogic(id, seed);
  let t = 1e6, steps = 0, still = 0; const S = L.newGame(seats(n, SLOW[id] ? 'easy' : lvl), t);
  const max = SLOW[id] || (ENDLESS.has(id) ? 500 : 8000), t0 = Date.now();
  while (!gameOver(S) && steps < max) {
    t += 1000; steps++;
    still = step(L, S, t, (s, a) => onAct && onAct(L, S, s, a, t)) ? 0 : still + 1;
    if (S.phase === 'result' && still > 20 && L.apply(S, 0, { t: 'next' }, t)) still = 0;    // game chờ người bấm "ván tiếp"
    assert.ok(still < 120, `${id} (${n} người, hạt ${seed}) đứng hình ở bước ${steps}, phase=${S.phase} step=${S.step}`);
    each && each(L, S, steps, t);
    if (Date.now() - t0 > 60000) break;
  }
  return { L, S, steps };
}

for (const id of gameIds()) {
  let g; try { g = loadLogic(id, 1); } catch (e) { test(`${id}: nạp luật`, () => { throw e; }); continue; }
  if (!g) continue;                                                             // Đường Ray, Rừng Tranh Bá: luật nằm trong trang, thử bằng trình duyệt (e2e)
  const { meta } = g, sizes = [...new Set([Math.max(2, meta.min), meta.max])];
  test.describe(id, () => {
    for (const n of sizes) test(`chơi trọn ván ${n} người, trạng thái luôn sạch`, () => {
      for (let seed = 1; seed <= (SLOW[id] ? 1 : SEEDS); seed++) {
        const { S, steps } = play(id, n, seed, { each: (L, S, i) => { if (i % 25 === 0) finite(S, `${id} hạt ${seed} bước ${i}`); } });
        finite(S, id);
        if (!SLOW[id] && !ENDLESS.has(id)) assert.ok(gameOver(S), `${id} hạt ${seed}: ${steps} bước vẫn chưa hết ván`);
        assert.deepEqual(JSON.parse(snap(S)), JSON.parse(snap(JSON.parse(snap(S)))), 'trạng thái phải là JSON thuần');
        assert.equal(S.seats.length, n, 'không được mất ghế');
      }
    });

    test('trạng thái gửi qua mạng rồi chơi tiếp được (đổi chủ phòng / tải lại trang)', () => {
      const { L } = loadLogic(id, 7); let t = 1e6, S = L.newGame(seats(sizes.at(-1), 'easy'), t);
      let still = 0; const max = SLOW[id] || 150;
      for (let i = 0; i < max && !gameOver(S); i++) { t += 1000; S = JSON.parse(snap(S)); still = step(L, S, t) ? 0 : still + 1;
        if (S.phase === 'result') { if (still > 20) L.apply(S, 0, { t: 'next' }, t); } assert.ok(still < 120, 'đứng hình sau khi khôi phục trạng thái'); }
    });

    test('nước đi bị từ chối không được làm đổi ván', { todo: KNOWN[`${id}:reject`] }, () => {
      const bad = [];
      play(id, sizes.at(-1), 5, { lvl: 'med', each: (L, S, i, t) => {
        if (i % 9 || i > 700 || bad.length) return;
        for (let s = 0; s < S.seats.length; s++) for (const a of [{ t: 'khong-co-that' }, {}, { t: 'move', f: -1, to: 999 }, { t: 'buy', i: 1e9 }, { t: 'play', c: [999], i: -5 }]) {
          const c = JSON.parse(snap(S)), b = snap(c); let r;
          try { r = L.apply(c, s, a, t); } catch (e) { bad.push(`ghế ${s} ${snap(a)} văng lỗi: ${e.message}`); break; }
          if (!r && snap(c) !== b) { bad.push(`ghế ${s} ${snap(a)} bị từ chối nhưng ván vẫn đổi`); break; }
        }
      } });
      assert.deepEqual(bad, []);
    });

    test('bấm liên tiếp / tin mạng gửi trùng: không văng lỗi, trạng thái vẫn sạch', () => {
      const { L } = loadLogic(id, 9); let t = 1e6, n = 0; const S = L.newGame(seats(sizes.at(-1), 'easy'), t);
      for (let i = 0; i < (SLOW[id] || 300) && !gameOver(S); i++) { t += 1000; let last = null;
        step(L, S, t, (s, a) => { last = [s, JSON.parse(snap(a))]; });
        if (last) { const c = JSON.parse(snap(S)), b = snap(c); const r = L.apply(c, last[0], last[1], t); n++;
          finite(c, id); if (!r) assert.equal(snap(c), b, `lần bấm thứ hai ${snap(last[1])} bị từ chối nhưng ván vẫn đổi`); } }
      assert.ok(n > 0);
    });

    if (g.L.timeoutAction && meta.turnLimit) test('hết giờ: máy tự đi hộ được, ván không kẹt', () => {
      const { L } = loadLogic(id, 4); let t = 1e6, still = 0; const S = L.newGame(seats(sizes.at(-1), 'easy').map(s => ({ ...s, bot: false })), t);
      for (let i = 0; i < 400 && !gameOver(S); i++) { t += (meta.turnLimit || 60) * 1000 + 500; let did = L.tick ? !!L.tick(S, t) : false;
        for (const s of L.whoActs(S) || []) { const a = L.timeoutAction(S, s, t); if (a && L.apply(S, s, a, t)) { did = true; break; } }
        still = did ? 0 : still + 1; if (S.phase === 'result' && still > 5) L.apply(S, 0, { t: 'next' }, t);
        if (ENDLESS.has(id) && S.phase !== 'play' && S.phase !== 'hand') still = 0;                         // hết phỉnh, chờ người mua thêm: hợp lệ
        assert.ok(still < 40, `kẹt ở phase=${S.phase} step=${S.step} lượt=${S.turn}`); }
    });
  });
}

/* Tiền trên bàn không tự sinh ra hay biến mất */
for (const [id, key] of [['poker', 'chips'], ['xi-to', 'chips'], ['lieng', 'chips'], ['ba-cay', 'coins']])
  test(`${id}: tổng phỉnh trên bàn được bảo toàn`, () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const { L } = loadLogic(id, seed); let t = 1e6; const S = L.newGame(seats(4, 'med'), t);
      const total = () => S[key].reduce((a, b) => a + b, 0) + (S.contrib && S.phase === 'hand' ? S.contrib.reduce((a, b) => a + b, 0) : 0) + (S.pot && S.phase === 'look' ? S.pot : 0);
      let prev = total();
      for (let i = 0; i < 300; i++) { t += 1000; const broke = S[key].some(c => c < 60); step(L, S, t); const now = total();
        assert.ok(S[key].every(c => c >= 0), 'phỉnh âm');
        if (!broke) assert.equal(now, prev, `hạt ${seed} bước ${i} phase=${S.phase}: ${prev} → ${now}`);          // máy hết phỉnh được mua thêm: bỏ qua bước đó
        prev = now; }
    }
  });
