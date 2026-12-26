/* REGRESSION: mỗi lỗi đã gặp có một bài ở đây. KHÔNG xoá, không tắt. Ghi ngày, triệu chứng, nguyên nhân. */
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { read, loadLogic, seats } from '../lib/games.mjs';

// 25/12/2026 — Xì Dách: máy KHÓ cầm 12–15 điểm đòi dừng, luật bắt đủ 16 mới được dừng nên bàn đứng tới khi hết 20 giây.
test('Xì Dách: máy ở mọi mức không bao giờ đòi dừng khi chưa đủ 16 điểm', () => {
  const { L } = loadLogic('xi-dach', 1), sai = [];
  for (const lvl of ['easy', 'med', 'hard']) for (let d = 0; d < 13; d++) for (let a = 0; a < 13; a++) for (let b = 0; b < 13; b++) for (let k = 0; k < 5; k++) {
    const S = { phase: 'play', turnAt: 0, seats: [{ bot: true, lvl }], hands: [[a << 2, (b << 2) + 1]], dealer: [d << 2] };
    const act = L.botAction(S, 0, 5000); if (act.t === 'stand' && L.val(S.hands[0]) < 16) sai.push(`${lvl} ${L.val(S.hands[0])}`);
  }
  assert.deepEqual([...new Set(sai)], []);
});
// 25/12/2026 — Cờ Gánh hoà (winner = -1): khung bàn chơi tưởng ván chưa hết nên online báo nhầm "Ván đang đứng" và đòi đổi chủ phòng.
test('Khung bàn chơi nhận ra ván HOÀ là đã hết', () => {
  const src = read('core/table.js').match(/function isOver\(S\)\{[\s\S]*?\n[\s\S]*?\n[^\n]*\}/)[0];
  const isOver = vm.runInNewContext('(' + src + ')');
  assert.equal(isOver({ over: true, winner: -1 }), true, 'hoà');
  assert.equal(isOver({ over: true, winner: 1 }), true); assert.equal(isOver({ phase: 'over', winner: -1 }), true);
  assert.equal(isOver({ over: false, winner: null }), false); assert.equal(isOver({ phase: 'play', winner: -1 }), false);
});
// 25/12/2026 — Thiên Nhiên Gọi Mời: tick() tự tăng S.aid mỗi nhịp dù không có việc, máy chủ phòng và máy khách giữ hai trạng thái khác nhau.
test('Mọi game: tick() báo không đổi gì (false) thì ván phải y nguyên', () => {
  const sai = [];
  for (const id of ['duong-mon', 'da-quy', 'side-effects', 'bon-mau', 'lat-7', 'tien-len', 'xi-dach', 'lieng', 'xi-to']) {
    const { L } = loadLogic(id, 7); if (!L.tick || !L.newGame) continue; const t = 1_800_000_000_000, S = L.newGame(seats(4), t);
    for (let k = 0; k < 5; k++) { const truoc = JSON.stringify(S); if (L.tick(S, t + k) === false && JSON.stringify(S) !== truoc) { sai.push(id); break; } }
  }
  assert.deepEqual(sai, []);
});

/* NGHỆ NHÂN GẠCH BÔNG: đúng luật chọn gạch, lát nền, tính điểm */
test('Gạch Bông: điểm lát, gạch vỡ, Ấn Thợ Cả, thưởng cuối ván, đủ 100 viên', async () => {
  const { loadLogic, seats } = await import('../lib/games.mjs'); const { L } = loadLogic('gach-bong', 3); const plain = x => JSON.parse(JSON.stringify(x));
  for (const [n, k] of [[2, 5], [3, 7], [4, 9]]) assert.equal(L.newGame(seats(n), 1).tray.length, k);
  for (let r = 0; r < 5; r++) assert.equal(new Set([0, 1, 2, 3, 4].map(c => L.colOf(r, c))).size, 5);
  const w = on => { const a = Array(25).fill(0); on.forEach(([r, k]) => { a[r * 5 + k] = 1; }); return a; };
  assert.equal(L.gain(w([[1, 2], [4, 0]]), 1, 2), 1); assert.equal(L.gain(w([[1, 2], [1, 1]]), 1, 2), 2); assert.equal(L.gain(w([[1, 1], [1, 2], [1, 3], [2, 2], [3, 2]]), 1, 2), 6); assert.equal(L.gain(w([[1, 0], [1, 2]]), 1, 2), 1);
  /* lấy ở khay: gạch khác loại dồn giữa bàn; dư thì vỡ */
  let S = L.newGame(seats(2), 1); S.tray = [[0, 0, 0, 1], [2, 2, 3, 3]]; assert.ok(L.apply(S, 0, { t: 'take', s: 0, c: 0, r: 1 }, 2)); assert.deepEqual(plain(S.mid), [0, 1, 0, 0, 0]); assert.deepEqual(plain(S.P[0].line[1]), { c: 0, n: 2 }); assert.deepEqual(plain(S.P[0].fl), [0]); assert.equal(S.turn, 1);
  /* lấy giữa bàn đầu tiên: nhận Ấn vào ô trống đầu, đi đầu vòng sau */
  assert.ok(L.apply(S, 1, { t: 'take', s: -1, c: 1, r: 0 }, 3)); assert.deepEqual(plain(S.P[1].fl), [L.SEAL]); assert.equal(S.next, 1); assert.equal(S.seal, false);
  /* hàng đang có loại khác, hoặc nền đã có loại đó: không được đặt */
  assert.equal(L.apply(S, 0, { t: 'take', s: 1, c: 2, r: 1 }, 4), false); S.P[0].wall[3 * 5 + L.colOf(3, 2)] = 1; assert.equal(L.apply(S, 0, { t: 'take', s: 1, c: 2, r: 3 }, 4), false);
  /* lát nền: hàng đầy lát 1 viên, trừ gạch vỡ, không xuống dưới 0, người giữ Ấn đi trước */
  S.P[0].wall = Array(25).fill(0); assert.ok(L.apply(S, 0, { t: 'take', s: 1, c: 2, r: 3 }, 4)); assert.ok(L.apply(S, 1, { t: 'take', s: -1, c: 3, r: 1 }, 5)); assert.equal(S.step, 'tile'); for (let t = 1e4; S.step === 'tile'; t += 1e4) L.tick(S, t);
  assert.equal(S.P[0].wall[5 + L.colOf(1, 0)], 1); assert.equal(S.P[0].pts, 0); assert.equal(S.P[1].pts, 1); assert.deepEqual(plain(S.P[0].line[3]), { c: 2, n: 2 }); assert.equal(S.turn, 1); assert.equal(S.round, 2);
  /* thưởng cuối ván 2 / 7 / 10 và phân định khi bằng điểm */
  const full = w([0, 1, 2, 3, 4].flatMap(i => [[0, i], [i, 0], [i, L.colOf(i, 2)]])); assert.deepEqual(plain(L.bonus(full)), { row: 1, col: 1, set: 1 });
  S = L.newGame(seats(2), 1); S.P[0].pts = 12; S.P[1].pts = 10; S.P[1].wall = w([[2, 0], [2, 1], [2, 2], [2, 3], [2, 4]]); L.finish(S, 9); assert.deepEqual(plain(S.winners), [1]);
  /* túi, gạch bỏ ra và gạch trên bàn luôn đủ mỗi loại 20 viên */
  for (let seed = 1; seed < 6; seed++) { const { L } = loadLogic('gach-bong', seed), S = L.newGame(seats(4, 'mix'), 1); for (let t = 1, i = 0; S.phase === 'play' && i < 3000; i++, t += 1000) { L.tick(S, t); for (const s of L.whoActs(S)) assert.ok(L.apply(S, s, L.botAction(S, s, t), t));
    for (let c = 0; c < 5; c++) { let k = S.bag[c] + S.lid[c] + S.mid[c]; S.tray.forEach(a => a.forEach(x => { k += x === c; })); S.P.forEach(p => { p.line.forEach(l => { if (l.n && l.c === c) k += l.n; }); p.fl.forEach(x => { k += x === c; }); for (let r = 0; r < 5; r++) k += p.wall[r * 5 + L.colOf(r, c)]; }); assert.equal(k, 20, `hạt ${seed} loại ${c}`); } } assert.equal(S.phase, 'over'); }
});
