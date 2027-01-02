/* REGRESSION: mỗi lỗi đã gặp có một bài ở đây. KHÔNG xoá, không tắt. Ghi ngày, triệu chứng, nguyên nhân. */
import test from 'node:test';
import fs from 'node:fs';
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

// 26/12/2026 — Menu ba chấm: mục chỉ hiện theo tình huống mà không ẩn sẵn thì hiện nhầm khoảng 1 giây rồi biến mất, cả menu tụt lên một dòng, chạm "Pet" lại trúng "Luật chơi" (iPhone, iPad).
test('Menu ba chấm: các mục hiện theo tình huống phải ẩn sẵn ngay từ đầu', () => {
  const s = read('core/table.js'), sai = ['tb-manage', 'tb-chatbtn', 'tb-invite', 'tb-xem', 'tb-leave'].filter(id => { const m = s.match(new RegExp(`<button[^>]*id="${id}"[^>]*>`)); return !m || !/style="display:\s*none/.test(m[0]); });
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

test('Gạch Bông: xem trước nước đi khớp đúng kết quả thật, không đụng tới ván', async () => {
  const { loadLogic, seats } = await import('../lib/games.mjs'); const N = x => JSON.parse(JSON.stringify(x)); let so = 0, day = 0, an = 0;
  for (let seed = 1; seed <= 12; seed++) { const n = 2 + seed % 3, { L } = loadLogic('gach-bong', seed), S = L.newGame(seats(n, 'easy'), 1); for (let t = 1, i = 0; S.phase === 'play' && i < 2000; i++, t += 60000) { L.tick(S, t); const p = L.whoActs(S)[0]; if (p == null) continue;
    if (i % 3 === 0) for (const vo of [null, 4, 6, 7]) { const S0 = S, S1 = N(S); if (vo != null) S1.P[p].fl = Array(vo).fill(1); (S => { for (let s = -1; s < S.tray.length; s++) for (let c = 0; c < 5; c++) if (L.count(S, s, c)) for (let r = -1; r < 5; r++) { const goc = JSON.stringify(S), q = N(L.preview(S, p, { s, c, r })); assert.equal(JSON.stringify(S), goc, 'xem trước làm đổi ván'); const T = N(S), ok = L.apply(T, p, { t: 'take', s, c, r }, t); assert.equal(q.ok, !!ok); if (!ok) { assert.ok(q.why); continue; } so++;
      assert.equal(q.pen0, L.floorPts(S.P[p])); assert.equal(q.pen1, L.floorPts(T.P[p])); assert.equal(q.add, q.pen1 - q.pen0); assert.equal(q.put, T.ev.put); assert.equal(q.broken, T.ev.broken); assert.equal(q.seal, T.ev.seal); if (r >= 0) assert.equal(q.left, r + 1 - T.P[p].line[r].n); assert.equal(q.kind, q.broken || r < 0 ? 'vo' : q.left ? 'thieu' : 'du'); if (S.P[p].fl.length > 5) day++; if (q.seal) an++; } })(vo == null ? S0 : S1); }
    L.apply(S, p, L.botAction(S, p, t), t); } }
  assert.ok(so > 3000 && day > 50 && an > 300, `${so}/${day}/${an}`);
  /* đúng ví dụ: 2 Sóng ở giữa bàn kèm Ấn, hàng vỡ đang trống */
  const { L } = loadLogic('gach-bong', 1), S = L.newGame(seats(2), 1); S.mid = [0, 0, 0, 2, 0]; S.P[0].line[3] = { c: 3, n: 2 }; let q = L.preview(S, 0, { s: -1, c: 3, r: 0 }); assert.deepEqual([q.put, q.broken, q.seal, q.add, q.pen1], [1, 1, true, -2, -2]); q = L.preview(S, 0, { s: -1, c: 3, r: 3 }); assert.deepEqual([q.put, q.broken, q.seal, q.add, q.kind], [2, 0, true, -1, 'du']);
  S.P[0].fl = [1, 1, 1, 1, 1, 1, 1]; q = L.preview(S, 0, { s: -1, c: 3, r: 0 }); assert.deepEqual([q.broken, q.add, q.pen0, q.pen1], [1, 0, -14, -14]);
});
test('Gạch Bông: cỡ ô luôn dương và hợp lệ ở mọi cỡ màn hình (lỗi co về 0 ở 667×375, 640×360)', async () => {
  const { readFileSync } = await import('node:fs'), vm = await import('node:vm'), { ROOT } = await import('../lib/games.mjs'); const sb = { addEventListener() { }, document: { addEventListener() { } }, setTimeout }; sb.window = sb; vm.createContext(sb); for (const f of ['game', 'ui']) vm.runInContext(readFileSync(`${ROOT}/games/gach-bong/${f}.js`, 'utf8') + (f === 'ui' ? ';globalThis.U=GBUI;' : ''), sb);
  for (let W = 200; W <= 2600; W += 37) for (let H = 150; H <= 1500; H += 53) for (const n of [1, 2, 3, 4]) { const side = W > H * 1.12, low = side && H < 420, b = sb.U._tinh({ W, H, n: Math.min(n, 3), T: [5, 7, 9, 9][n - 1], me: n < 4, side, low });
    for (const k of ['t', 'm', 'tc', 'nt', 'g']) assert.ok(Number.isFinite(b[k]) && b[k] > 0, `${W}×${H} ${n}: ${k}=${b[k]}`); if (n < 4) assert.ok(b.u >= 6 && Number.isFinite(b.u)); assert.ok(Number.isFinite(b.op) && b.op >= 0);
    /* từ cỡ điện thoại nhỏ trở lên: ô bàn mình ≥ 20, cả khay luôn đủ to để chạm (≥ 44) */
    if (n < 4 && ((side && W >= 610 && H >= 300) || (!side && W >= 340 && H >= 540))) { assert.ok(b.u >= 20, `${W}×${H} ${n}: ô ${b.u}`); assert.ok(b.t * 3.14 >= 44, `${W}×${H} ${n}: khay ${b.t}`); } }
});

test('Nghệ Nhân Gạch Bông: hết sạch gạch để chọn thì tính điểm, ván không đứng', async () => {
  const { loadLogic, seats } = await import('../lib/games.mjs'); const { L } = loadLogic('gach-bong', 2), S = L.newGame(seats(2), 1); S.tray = S.tray.map(() => []); S.mid = [0, 0, 0, 0, 0]; S.bag = [0, 0, 0, 0, 0]; S.lid = [0, 0, 0, 0, 0]; S.step = 'tile'; S.row = 5; S.at = 1; L.tick(S, 5); assert.equal(S.phase, 'over'); assert.ok(S.winners.length);
});

// 27/12/2026 — Cờ Tỷ Phú: Phi báo xúc xắc ra 10, 11, 12 dồn dập và lặp số nhiều. Trước đây mỗi lần tung ngẫu nhiên riêng, nay cả bàn rút chung túi 36 cách như Đảo Khai Hoang.
test('Cờ Tỷ Phú: xúc xắc rút từ túi 36 cách, mỗi túi không ra lại cách đã ra', () => {
  for (let seed = 1; seed <= 6; seed++) {
    const { L } = loadLogic('co-ty-phu', seed); let S = L.newGame(seats(4, 'mix'), 1), tung = 0, day = 0;
    for (let i = 0, t = 1; S.phase === 'play' && i < 4000; i++) {
      t += 60000; const p = L.whoActs(S)[0], rn = S.rn || 0, cu = S.tx && S.tx.length >= 7 ? [...S.tx] : [...Array(36).keys()], moi = !S.tx || S.tx.length < 7;
      if (!L.apply(S, p, L.botAction(S, p, t), t)) L.apply(S, p, L.timeoutAction(S, p, t), t);
      if ((S.rn || 0) !== rn) { tung++; if (moi) day++; const x = (S.dice[0] - 1) * 6 + S.dice[1] - 1; assert.ok(cu.includes(x), 'số vừa ra phải là một cách còn trong túi');
        if (S.tx.length < cu.length) { assert.ok(!S.tx.includes(x), 'cách vừa ra không còn trong túi'); assert.ok(cu.length - S.tx.length <= 2 && S.tx.every(v => cu.includes(v)), 'mỗi lần tung chỉ rút một cách, thêm một cách khi tính tiền điện nước'); }
        else assert.deepEqual([cu.length, S.tx.length], [7, 35], 'chỉ đầy lại túi khi còn dưới 7 cách'); }
      if (i % 50 === 0) S = JSON.parse(JSON.stringify(S)); /* đổi chủ phòng, tải lại trang: túi đi theo ván */
    }
    assert.ok(tung > 60 && day >= 2, `${tung} lần tung, ${day} túi`);
  }
});
test('Cờ Tỷ Phú: ván đang chơi dở từ bản cũ (chưa có túi) vẫn tung tiếp được, nước đi sai không rút túi', () => {
  const { L } = loadLogic('co-ty-phu', 3), S = L.newGame(seats(3), 1); delete S.tx; S.turns = 9; S.rolled = 0;
  assert.equal(L.apply(S, 1, { t: 'roll' }, 2), false); assert.equal(S.tx, undefined, 'chưa tới lượt thì không đụng túi');
  assert.ok(L.apply(S, 0, { t: 'roll' }, 2)); assert.ok(S.tx.length >= 34); assert.ok(S.dice.every(v => v >= 1 && v <= 6));
});
test('Cờ Tỷ Phú: tung đôi, ba lần đôi, ra tù, ở tù ba lượt vẫn đúng luật với túi xúc xắc', () => {
  const { L } = loadLogic('co-ty-phu', 4), moi = () => { const S = L.newGame(seats(2), 1); S.turns = 5; return S; }, ep = (S, a, b) => { S.tx = Array(7).fill((a - 1) * 6 + b - 1); };
  let S = moi(); ep(S, 5, 5); assert.ok(L.apply(S, 0, { t: 'roll' }, 2)); assert.equal(S.pos[0], 10); assert.equal(S.step, 'roll', 'ra đôi được tung thêm'); assert.equal(S.turn, 0);
  S = moi(); S.doubles = 2; S.dbl = true; ep(S, 3, 3); assert.ok(L.apply(S, 0, { t: 'roll' }, 2)); assert.equal(S.jail[0], 0, 'đôi lần thứ ba vào tù'); assert.equal(S.pos[0], 10); assert.equal(S.step, 'end');
  S = moi(); S.pos[0] = 10; S.jail[0] = 0; ep(S, 5, 5); assert.ok(L.apply(S, 0, { t: 'roll' }, 2)); assert.equal(S.jail[0], -1, 'ra đôi thì ra tù'); assert.equal(S.pos[0], 20); assert.equal(S.step, 'end', 'ra tù bằng đôi thì không tung thêm');
  S = moi(); S.pos[0] = 10; S.jail[0] = 0; ep(S, 4, 6); assert.ok(L.apply(S, 0, { t: 'roll' }, 2)); assert.equal(S.jail[0], 1); assert.equal(S.pos[0], 10);
  S = moi(); S.pos[0] = 10; S.jail[0] = 2; ep(S, 4, 6); assert.ok(L.apply(S, 0, { t: 'roll' }, 2)); assert.equal(S.jail[0], -1); assert.equal(S.cash[0], 1450); assert.equal(S.pos[0], 20);
});
// 28/12/2026 — Cờ Tỷ Phú: Phi báo vừa rắc xúc xắc đã hiện hiệu ứng ô cuối. Luật nay ghi lại từng chặng (S.way) để giao diện diễn đúng thứ tự; bài thử giao diện ở tests/co-ty-phu-dung-luc.spec.js.
test('Cờ Tỷ Phú: đường đi của quân ghi đủ từng chặng, chặng cuối luôn đúng ô đang đứng', () => {
  const { L } = loadLogic('co-ty-phu', 5); let S = L.newGame(seats(3), 1); S.turns = 5; S.pos[0] = 29; S.tx = Array(7).fill(15); S.dk.chance = [9, ...S.dk.chance.filter(x => x !== 9)]; S.dk.chest = [5, ...S.dk.chest.filter(x => x !== 5)];
  assert.ok(L.apply(S, 0, { t: 'roll' }, 2)); assert.deepEqual(Array.from(S.way.st, x => [x.q, x.h, x.c ? x.c.t : '']), [[36, 'di', 'Lùi lại 3 ô.'], [33, 'lui', 'Vào tù. Đi thẳng vào tù, không qua XUẤT PHÁT, không nhận 200D.'], [10, 'tu', '']]); assert.deepEqual([S.pos[0], S.jail[0], S.cash[0]], [10, 0, 1500]);
  let di = 0, tu = 0, hai = 0;
  for (let seed = 1; seed <= 8; seed++) { const { L } = loadLogic('co-ty-phu', seed); S = L.newGame(seats(2 + seed % 5, 'mix'), 1);
    for (let i = 0, t = 1; S.phase === 'play' && i < 2500; i++) { t += 60000; const p = L.whoActs(S)[0], n = S.way ? S.way.n : 0, cu = S.pos.slice(), dong = S.lgn || 0, dau = S.log[0]; if (!L.apply(S, p, L.botAction(S, p, t), t)) L.apply(S, p, L.timeoutAction(S, p, t), t);
      if (S.log.length < 60) assert.equal(S.log.length, S.lgn + 1, 'đếm đúng số dòng nhật ký'); if (S.lgn > dong && S.lgn - dong < 60) assert.equal(S.log[S.lgn - dong], dau);
      if (!S.way || S.way.n === n) { assert.deepEqual(Array.from(S.pos), Array.from(cu), 'quân đổi ô mà không ghi đường đi'); continue; }
      const w = S.way, c = w.st.at(-1); assert.equal(w.n, n + 1); assert.equal(w.k, p); if (!c) { assert.equal(S.pos[p], cu[p]); continue; } di++; assert.equal(c.q, S.pos[p], 'chặng cuối là ô đang đứng'); if (c.h === 'tu') { tu++; assert.equal(S.jail[p], 0); } if (w.st.filter(x => x.c).length > 1) hai++;
      w.st.forEach((x, j) => { if (x.c) { assert.equal(x.c.sq, x.q); assert.ok(['chance', 'chest'].includes(L.SQ[x.q].k)); } if (j < w.st.length - 1) assert.ok(x.l > dong && x.l <= S.lgn); }); if (i % 40 === 0) S = JSON.parse(JSON.stringify(S)); } }
  assert.ok(di > 300 && tu > 5, `${di} lần đi, ${tu} lần vào tù, ${hai} lần hai lá bài`);
});
// 28/12/2026 — Miền Viễn Tây: người chơi báo thuốc nổ nổ mất 3 máu rồi còn chuyền sang người khác. Luật: rút ♠ 2–9 thì nổ, mất 3 máu, BỎ lá; không thì chuyền sang người kế; xét trước Nhà tù.
test('Miền Viễn Tây: thuốc nổ nổ là bỏ, không chuyền; không nổ thì chuyền đúng người kế', () => {
  for (const ch of ['vet', 'lucky', 'gambler', 'bart', 'pedro', 'jesse', 'kit', 'sid']) for (const tu of [0, 1]) for (const s of 'shdc') for (let r = 2; r <= 14; r++) {
    const { L } = loadLogic('bang', 3), t = 1e6, S = L.newGame(seats(5), t), C = L.CARDS, K = k => C.find(c => c.k === k).id, la = C.find(c => c.s === s && c.r === r && c.k !== 'dyn' && c.k !== 'jail'); if (!la) continue;
    S.phase = 'play'; S.step = 'play'; S.turn = 0; S.first = 0; S.diceUntil = 0; S.P.forEach((p, i) => { p.role = ['sher', 'out', 'out', 'ren', 'dep'][i]; p.ch = i === 1 ? ch : 'vet'; p.max = p.life = 5; p.eq = []; p.hand = []; });
    const bo = [K('dyn'), K('jail'), la.id]; S.deck = C.filter(c => !c.x && !bo.includes(c.id) && !L.TYPE[c.k].x).map(c => c.id); S.disc = []; S.P[1].eq = tu ? [K('jail'), K('dyn')] : [K('dyn')]; S.deck.push(la.id); if (ch === 'lucky') S.deck.splice(-1, 0, la.id); /* Chàng May Mắn lật hai lá: cho cả hai như nhau */
    const n0 = S.evN; assert.ok(L.apply(S, 0, { t: 'end' }, t)); const no = s === 's' && r <= 9, e = S.evs.filter(x => x.q > n0), ten = `${ch} ${s}${r} tù ${tu}`;
    assert.equal(e.some(x => x.k === 'boom' && x.seat === 1), no, ten); const giu = S.P.findIndex(p => p.eq.includes(K('dyn')));
    if (no) { assert.equal(giu, -1, ten + ': nổ rồi không ai giữ'); assert.ok(S.disc.includes(K('dyn')) || S.P[1].hand.includes(K('dyn')), ten); assert.equal(e.some(x => x.k === 'dynpass'), false, ten); assert.equal(S.P[1].life, ch === 'sid' ? S.P[1].life : 2, ten); }
    else { const c = e.find(x => x.k === 'dynpass'); assert.deepEqual([c.from, c.to], [1, 2], ten + ': chuyền sang người kế'); assert.equal(S.P[1].life, 5, ten); if (!tu) assert.equal(giu, 2, ten); /* ngồi tù thì người kế rút thử luôn trong cùng nước đi */ const b = e.findIndex(x => x.k === 'boom'); if (b >= 0) { assert.equal(giu, -1, ten); assert.equal([...e].slice(b).some(x => x.k === 'dynpass'), false, ten); } }
    const q = [...S.evs].map(x => x.q); assert.equal(q.join(), [...q].sort((a, b) => a - b).join()); assert.equal(new Set(q).size, q.length, 'số thứ tự sự kiện không trùng'); }
});

test('game bon-mau hiện tên Uno ở mọi nơi, game meo-no tên Mèo Nổ (chủ web chốt 28/12)', () => {
  const doc = read;
  for (const f of ['index.html', 'core/goi-y.js', 'core/msgr.js', 'core/pet-games.json', 'giao-luu/index.html', 'tin-tuc.json', 'games/bon-mau/index.html', 'games/bon-mau/luat.html', 'games/bon-mau/ui.js'])
    assert.ok(!/Bốn Màu|BỐN MÀU/.test(doc(f)), f + ' còn tên cũ');
  assert.match(doc('index.html'), /id:'bon-mau',[^}]*title:'Uno'/); assert.match(doc('index.html'), /id:'meo-no',[^}]*title:'Mèo Nổ'/);
});

test('Uno: nút, bảng chữ và luật đều gọi là hô Uno, không còn "hô Còn 1" (chủ web chốt 29/12)', () => {
  for (const f of ['index.html', 'core/helper.js', 'core/pet-games.json', 'games/bon-mau/game.js', 'games/bon-mau/ui.js', 'games/bon-mau/index.html', 'games/bon-mau/luat.html'])
    assert.ok(!/hô còn 1|CÒN 1/i.test(read(f).replace(/chỉ còn 1 lá/g, '')), f + ' còn chữ cũ');
  assert.match(read('games/bon-mau/ui.js'), /data-a="uno">UNO!</); assert.ok(fs.existsSync(new URL('../../assets/sfx/bm-uno.mp3', import.meta.url)));
});

// 28/12/2026 — Rừng Tranh Bá: tiếng kèn của token cảm thông đi thẳng ra loa nên tắt âm thanh vẫn kêu. Và cảnh Hỗn loạn mới của Chim: mọi khung vẽ được, tiếng và ảnh có đủ.
test('Rừng Tranh Bá: tắt âm thanh là tắt hết, file tiếng có đủ, cảnh Hỗn loạn vẽ được ở mọi lúc', async () => {
  const fs = await import('node:fs'), { ROOT } = await import('../lib/games.mjs'), G = ROOT + '/games/rung-tranh-ba/', h = read('games/rung-tranh-ba/index.html');
  assert.deepEqual([...h.matchAll(/(\w+(?:\.\w+)?)\.connect\(ac\.destination\)/g)].map(m => m[1]), ['AU.mg'], 'chỉ nút âm lượng chung được nối ra loa');
  const bang = vm.runInNewContext('(' + h.match(/const SFXF = (\{[^}]*\})/)[1] + ')'); for (const k in bang) assert.ok(fs.existsSync(G + 'am-thanh/' + bang[k] + '.mp3'), k + ' thiếu file ' + bang[k]);
  const m = await import('data:text/javascript;base64,' + Buffer.from(read('games/rung-tranh-ba/do-choi/hon-loan.js')).toString('base64')); assert.ok(fs.existsSync(G + m.ANH.replace(/\?.*/, ''))); assert.ok(fs.existsSync(G + m.ANHVM.replace(/\?.*/, ''))); assert.ok(m.DAI < 5 && m.MIEN.every(x => x < m.DAI));
  let sau = 0, ve = 0; const so = a => a.forEach(x => { if (typeof x === 'number') assert.ok(Number.isFinite(x)); }), c = new Proxy({}, { get: (o, k) => k in o ? o[k] : (...a) => { so(a); if (k === 'save') sau++; if (k === 'restore') sau--; if (k === 'drawImage') ve++; if (k === 'measureText') return { width: 50 }; if (/Gradient/.test(k)) return { addColorStop(v) { so([v]); assert.ok(v >= 0 && v <= 1); } }; } });
  for (const nhe of [false, true]) for (let t = 0; t <= m.DAI + .4; t += .05) { ve = 0; m.ve(c, {}, t, { nhe, vm: { width: 1209 } }); assert.equal(sau, 0, 'save và restore phải khớp'); assert.ok(ve > 20); }
  // cảnh đổi thủ lĩnh nối tiếp: cùng ngai và vương miện, đủ bốn thủ lĩnh, kể cả lúc không có thủ lĩnh cũ
  const tam = fs.mkdtempSync((await import('node:os')).tmpdir() + '/rtb-'); fs.writeFileSync(tam + '/package.json', '{"type":"module"}'); for (const f of ['hon-loan.js', 'len-ngoi.js']) fs.writeFileSync(tam + '/' + f, read('games/rung-tranh-ba/do-choi/' + f).replace(/hon-loan\.js\?v=\d+/, 'hon-loan.js'));
  const l = await import('file://' + tam + '/len-ngoi.js'), im = { width: 460, height: 330 }; fs.rmSync(tam, { recursive: true }); assert.ok(l.KHEP < l.DOI && l.DOI < l.DUNG && l.DUNG < l.DAI && l.DAI < 5); [0, 1, 2, 3].forEach(i => assert.ok(fs.existsSync(G + `img/vs-bird-${i}.webp`)));
  for (const k of [0, 1, 2, 3]) for (const nhe of [false, true]) for (let t = 0, bong = l.bong(im, k, () => ({ getContext: () => c })); t <= l.DAI + .4; t += .05) { ve = 0; l.ve(c, {}, t, { nhe, vm: { width: 1209 }, bong, moi: im, k, cu: k ? im : null, toi: k ? im : null, kc: (k + 1) % 4, ten: 'Nhà Hiệu Triệu', viec: [im, im] }); assert.equal(sau, 0, 'save và restore phải khớp'); assert.ok(ve > 12); }
});

// 28/12/2026 — Đảo Khai Hoang: nghe tiếng mời trao đổi mà không có bảng để trả lời; và cả bàn đọc được ai thiếu tài nguyên.
// Nguyên nhân: người thiếu tài nguyên bị loại ngay lúc gửi lời mời (vẫn nghe tiếng), hoặc máy khác nhận mất sau chưa đầy 1 giây.
const KHV = (lv = 'hard', bots = [2, 3]) => { const { L } = loadLogic('dao-khai-hoang', 5), t = 1_800_000_000_000, S = L.newGame(seats(4).map((s, i) => ({ ...s, name: 'Người ' + i, bot: bots.includes(i), lvl: lv })), t); let k = 0;
  while (S.phase === 'setup' && k++ < 99) L.apply(S, S.turn, L.botAction(S, S.turn, Infinity), t); S.turn = 0; S.step = 'main'; S.rolled = true; S.dice = [2, 3]; S.P.forEach(p => { p.res = [0, 0, 0, 0, 0]; }); return { L, S, t }; };
const MOI = { t: 'offer', give: [1, 0, 0, 0, 0], get: [0, 1, 0, 0, 0], to: -1 };
test('Đảo Khai Hoang: ai được mời cũng nhận lời mời, kể cả người thiếu; không câu nào nói ai thiếu', () => {
  for (let ca = 0; ca < 8; ca++) { const { L, S, t } = KHV('hard', []); S.P[0].res = [2, 0, 0, 0, 0]; [1, 2, 3].forEach(i => { S.P[i].res[1] = ca >> (i - 1) & 1; }); const log0 = S.log.length;
    assert.ok(L.apply(S, 0, MOI, t)); assert.ok(S.offer, 'không tự huỷ dù cả bàn đều thiếu'); assert.deepEqual([...S.offer.no], [], 'không loại ai trước'); assert.deepEqual([...L.whoActs(S)], [1, 2, 3], 'thanh lượt không để lộ ai bị bỏ qua');
    let u = t; while (S.offer && u < t + 40000) { u += 400; L.tick(S, u); if (S.offer && u < t + 5000) assert.equal(S.offer.no.length, 0, 'không từ chối ngay tức khắc'); }
    const chu = S.log.slice(0, S.log.length - log0).join(' '); assert.doesNotMatch(chu, /đủ|thiếu/); if (ca === 0) { assert.match(chu, /Không ai muốn trao đổi với Người 0/); assert.ok(u - t <= 11600); } else assert.match(chu, /hết hạn/); } });
test('Đảo Khai Hoang: mời đúng một người, người đó thiếu thì chỉ báo là không muốn; không nhận được khi thiếu', () => {
  const { L, S, t } = KHV('hard', []); S.P[0].res = [1, 0, 0, 0, 0]; assert.ok(L.apply(S, 0, { ...MOI, to: 2 }, t)); assert.deepEqual([...L.whoActs(S)], [2]); assert.equal(L.apply(S, 2, { t: 'answer', ok: true }, t + 1), false); assert.equal(L.apply(S, 1, { t: 'answer', ok: true }, t + 1), false);
  assert.ok(L.apply(S, 2, { t: 'answer', ok: false }, t + 2)); assert.equal(S.offer, null); assert.equal(S.log[0], 'Người 2 không muốn trao đổi với Người 0.'); assert.deepEqual([S.ev.k, S.ev.seat, S.ev.to], ['nodeal', 0, 2]); });
test('Đảo Khai Hoang: máy nhường người thật 10 giây, có đủ hay thiếu đều trả lời cùng lúc; chỉ có máy thì trả lời ngay', () => {
  for (const du of [0, 1]) { const { L, S, t } = KHV(); S.P[0].res[0] = 1; S.P[1].res[1] = 1; S.P[2].res = [5, 5 * du, 5, 5, 5]; assert.ok(L.apply(S, 0, MOI, t));
    for (let u = t; u < t + 10000; u += 400) assert.equal(L.botAction(S, 2, u), null, 'máy chưa được giành khi người thật còn đang đọc'); assert.equal(L.botAction(S, 2, t + 10000)?.t, 'answer');
    assert.ok(L.apply(S, 1, { t: 'answer', ok: false }, t + 900)); assert.equal(L.botAction(S, 2, t + 1000)?.t, 'answer', 'người thật trả lời xong thì máy trả lời luôn'); }
  const { L, S, t } = KHV('hard', [1, 2, 3]); S.P[0].res[0] = 1; assert.ok(L.apply(S, 0, MOI, t)); assert.equal(L.botAction(S, 1, t + 700)?.t, 'answer'); });
test('Đảo Khai Hoang: đổi xong tài nguyên sang đúng người, đúng số; hai người cùng nhận thì chỉ một người được', () => {
  const { L, S, t } = KHV('hard', []); S.P[0].res = [2, 0, 1, 0, 0]; S.P[1].res = [0, 3, 0, 1, 0]; S.P[2].res = [0, 2, 0, 0, 0]; assert.ok(L.apply(S, 0, { t: 'offer', give: [2, 0, 1, 0, 0], get: [0, 2, 0, 0, 0], to: -1 }, t));
  assert.ok(L.apply(S, 1, { t: 'answer', ok: true }, t + 1)); assert.equal(L.apply(S, 2, { t: 'answer', ok: true }, t + 1), false); assert.deepEqual(S.P.slice(0, 3).map(p => [...p.res]), [[0, 2, 0, 0, 0], [2, 1, 1, 1, 0], [0, 2, 0, 0, 0]]); assert.equal(S.offer, null); assert.deepEqual([...L.whoActs(S)], [0], 'ván đi tiếp'); });
// 28/12/2026 — Đảo Khai Hoang: trong lượt đã ra 7, dùng thẻ Hiệp sĩ thì thanh thông báo lại hiện "Ra số 7!".
test('Đảo Khai Hoang: thẻ Hiệp sĩ được ghi riêng, không ai phải bỏ bài, dời xong thì hết', () => {
  const { L, S, t } = KHV('hard', [0]); S.dice = [3, 4]; S.P[0].dev = ['knight']; S.P[1].res = [3, 3, 3, 3, 0]; S.robber = S.hex.findIndex(h => h.res >= 5); assert.ok(L.apply(S, 0, { t: 'knight' }, t)); assert.equal(S.kn, 1); assert.equal(S.step, 'robber'); assert.equal(S.disc ?? null, null); assert.equal(L.tot(S.P[1].res), 12);
  assert.equal(L.botAction(S, 0, t + 1000), null, 'máy chờ lá thẻ hiện xong'); const a = L.botAction(S, 0, t + 2000); assert.equal(a.t, 'robber'); assert.ok(L.apply(S, 0, a, t + 2000)); assert.equal(S.kn, undefined); assert.equal(S.step, 'main'); });
// 30/12/2026 — Cờ Tỷ Phú: Phi báo nút Trao đổi không dùng được. Nguyên nhân chính: đồng hồ lượt 90 giây vẫn chạy trong lúc soạn đề nghị (chọn người, chọn đất, gõ tiền), hết giờ là tự kết thúc lượt và bảng đóng mất.
// Nay mở bảng hay chọn người thì đặt lại đồng hồ (tối đa 3 lần mỗi lượt); kết quả trao đổi ghi ở S.trKq để hai bên đều được báo.
test('Cờ Tỷ Phú: soạn đề nghị trao đổi giữ được đồng hồ lượt, có giới hạn; đồng ý/từ chối/rút lại đều có kết quả', () => {
  const { L } = loadLogic('co-ty-phu', 6), S = L.newGame(seats(3), 1); S.turns = 4; S.step = 'end'; S.rolled = 1; S.pk = S.pk.map(() => 1); S.pkUntil = 0; S.ow[1] = 0; S.ow[3] = 1; S.turnAt = 5;
  assert.equal(L.apply(S, 1, { t: 'soan' }, 100), false, 'không phải lượt mình thì không giữ giờ được');
  for (let k = 1; k <= 3; k++) { assert.ok(L.apply(S, 0, { t: 'soan' }, 1000 * k)); assert.equal(S.turnAt, 1000 * k); }
  assert.equal(L.apply(S, 0, { t: 'soan' }, 9000), false, 'quá 3 lần thì thôi'); assert.equal(S.turnAt, 3000);
  const off = { t: 'offer', to: 1, gp: [1], wp: [3], gc: 50, wc: 0 };
  assert.ok(L.apply(S, 0, off, 10000)); assert.deepEqual([...L.whoActs(S)], [1]); assert.equal(L.apply(S, 0, { t: 'soan' }, 10001), false, 'đang chờ trả lời thì không giữ giờ');
  assert.ok(L.apply(S, 1, { t: 'accept' }, 10002)); assert.equal(S.ow[1], 1); assert.equal(S.ow[3], 0); assert.equal(S.cash[0], 1450); assert.deepEqual([S.trKq.n, S.trKq.from, S.trKq.to, S.trKq.kq], [1, 0, 1, 'ok']);
  assert.ok(L.apply(S, 0, { t: 'offer', to: 2, gp: [3], wp: [], gc: 0, wc: 0 }, 10003)); assert.ok(L.apply(S, 2, { t: 'reject' }, 10004)); assert.deepEqual([S.trKq.n, S.trKq.kq, S.trade], [2, 'no', null]);
  assert.ok(L.apply(S, 0, { t: 'offer', to: 2, gp: [3], wp: [], gc: 0, wc: 0 }, 10005)); assert.equal(L.apply(S, 1, { t: 'cancel' }, 10006), false, 'người ngoài không rút được'); assert.ok(L.apply(S, 0, { t: 'cancel' }, 10007)); assert.equal(S.trKq.kq, 'huy');
  assert.ok(L.apply(S, 0, { t: 'end' }, 10008)); assert.equal(S.turn, 1); S.ow[5] = 1; assert.ok(L.apply(S, 1, { t: 'soan' }, 10009), 'lượt mới lại được giữ giờ');
  JSON.parse(JSON.stringify(S));
});
