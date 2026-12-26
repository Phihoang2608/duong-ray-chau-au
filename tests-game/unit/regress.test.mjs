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

/* Đối chiếu độc lập: viết lại luật tính điểm theo cách khác hẳn, chơi nhiều ván ngẫu nhiên rồi so từng vòng, từng người với game */
test('Gạch Bông: điểm từng vòng và cuối ván khớp bộ tính độc lập qua 40 ván', async () => {
  const { loadLogic, seats } = await import('../lib/games.mjs'); let vong = 0, thuong = 0;
  const dem = (o, r, k, dr, dk) => { let n = 0; for (r += dr, k += dk; o.has(r + ',' + k); r += dr, k += dk) n++; return n; };
  const tinh = P => P.map(p => { const o = new Set(); p.wall.forEach((x, i) => x && o.add((i / 5 | 0) + ',' + i % 5)); let d = p.pts, line = p.line.map(l => ({ ...l }));
    line.forEach((l, r) => { if (l.n < r + 1) return; const k = [0, 1, 2, 3, 4].find(k => (k - r + 5) % 5 === l.c); assert.ok(!o.has(r + ',' + k), 'lát vào ô đã có gạch'); o.add(r + ',' + k); const h = 1 + dem(o, r, k, 0, 1) + dem(o, r, k, 0, -1), v = 1 + dem(o, r, k, 1, 0) + dem(o, r, k, -1, 0); d += h === 1 && v === 1 ? 1 : (h > 1 ? h : 0) + (v > 1 ? v : 0); line[r] = { c: -1, n: 0 }; });
    d = Math.max(0, d - [0, 1, 2, 4, 6, 8, 11, 14][p.fl.length]); return { d, o, line }; });
  for (let seed = 1; seed <= 40; seed++) { const n = 2 + seed % 3, { L } = loadLogic('gach-bong', seed), S = L.newGame(seats(n, 'mix'), 1), N = x => JSON.parse(JSON.stringify(x)); let t = 1;
    while (S.phase === 'play') { t += 60000; if (S.step === 'pick') { const s = S.turn, a = L.botAction(S, s, t), tr = N(S); assert.deepEqual([...L.whoActs(S)], [s]); assert.ok(L.apply(S, s, a, t));
        /* mỗi hàng một loại, không quá sức chứa, không trùng loại đã lát ở hàng đó; không ai khác bị đổi bàn */
        S.P.forEach((p, i) => { p.line.forEach((l, r) => { assert.ok(l.n <= r + 1); if (l.n) assert.equal(p.wall[r * 5 + L.colOf(r, l.c)], 0); }); assert.ok(p.fl.length <= 7); if (i !== s) assert.deepEqual(N(p), tr.P[i]); }); if (S.step === 'pick') assert.equal(S.turn, (s + 1) % n); continue; }
      const ky = tinh(N(S.P)), dau = S.next, r0 = S.round; vong++; while (S.phase === 'play' && S.step === 'tile') L.tick(S, t += 60000);
      const het = ky.some(q => [0, 1, 2, 3, 4].some(r => [0, 1, 2, 3, 4].every(k => q.o.has(r + ',' + k)))); assert.equal(S.phase === 'over', het, 'hết ván đúng lúc');
      S.P.forEach((p, i) => { const q = ky[i], co = f => [0, 1, 2, 3, 4].filter(a => [0, 1, 2, 3, 4].every(b => q.o.has(f(a, b)))).length, th = 2 * co((a, b) => a + ',' + b) + 7 * co((a, b) => b + ',' + a) + 10 * co((c, r) => r + ',' + (c + r) % 5); if (het && th) thuong++; assert.equal(p.pts, q.d + (het ? th : 0), `hạt ${seed} vòng ${r0} người ${i}`); assert.deepEqual(N(p.line), q.line); assert.equal(p.fl.length, 0); });
      if (!het) { assert.equal(S.turn, dau, 'người giữ Ấn đi trước'); assert.equal(S.round, r0 + 1); assert.equal(S.seal, true); } }
    const cao = Math.max(...S.P.map(p => p.pts)); S.winners.forEach(i => assert.equal(S.P[i].pts, cao)); }
  assert.ok(vong > 150 && thuong > 40, `vòng ${vong}, thưởng ${thuong}`);
});
test('Gạch Bông: gạch vỡ quá 7 ô, Ấn khi hàng vỡ đã đầy, túi hết gạch thì đổ lại, chi tiết điểm để chú thích', async () => {
  const { loadLogic, seats } = await import('../lib/games.mjs'), { L } = loadLogic('gach-bong', 5); const N = x => JSON.parse(JSON.stringify(x));
  let S = L.newGame(seats(2), 1); S.tray = [[4, 4, 4, 4], [1, 1, 1, 1]]; S.mid = [6, 0, 0, 0, 0]; S.seal = false; S.P[0].fl = [1, 1, 1]; const lid = S.lid[0]; assert.ok(L.apply(S, 0, { t: 'take', s: -1, c: 0, r: -1 }, 2)); assert.equal(S.P[0].fl.length, 7); assert.equal(S.lid[0], lid + 2); assert.equal(L.floorPts(S.P[0]), -14);
  S = L.newGame(seats(2), 1); S.mid = [2, 0, 0, 0, 0]; S.P[0].fl = [1, 1, 1, 1, 1, 1, 1]; assert.ok(L.apply(S, 0, { t: 'take', s: -1, c: 0, r: 1 }, 2)); assert.equal(S.next, 0); assert.equal(S.P[0].fl.length, 7);
  S = L.newGame(seats(2), 1); S.tray = [[0]]; S.mid = [0, 0, 0, 0, 0]; S.bag = [1, 0, 0, 0, 0]; S.lid = [0, 10, 10, 5, 0]; assert.ok(L.apply(S, 0, { t: 'take', s: 0, c: 0, r: 4 }, 2)); for (let t = 1e5; S.step === 'tile'; t += 1e5) L.tick(S, t); assert.equal(S.tray.flat().length, 20); assert.equal(S.bag.reduce((a, b) => a + b) + S.lid.reduce((a, b) => a + b), 6);
  S = L.newGame(seats(2), 1); S.tray = [[2]]; S.mid = [0, 0, 0, 0, 0]; [0, 1, 3, 4].forEach(k => { S.P[0].wall[k] = 1; }); [1, 2, 3, 4].forEach(r => { S.P[0].wall[r * 5 + 2] = 1; }); assert.ok(L.apply(S, 0, { t: 'take', s: 0, c: 2, r: 0 }, 2)); L.tick(S, 1e6); const g = N(S.ev.g[0]); assert.equal(g.v, 10); assert.deepEqual([g.h, g.d, g.fr, g.fc, g.fs], [5, 5, true, true, false]);
});
