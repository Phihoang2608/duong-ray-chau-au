/* BẢNG TỔNG KẾT (core/van-dau.js): chơi trọn ván mọi game rồi đọc kết quả.
   Bắt các lỗi: game mới chưa khai bảng tổng kết, đọc sai người thắng, chuỗi lưu quá dài, lộ mã người chơi. */
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { gameIds, loadLogic, seats, isOver, read } from '../lib/games.mjs';

const MA = read('core/van-dau.js'), TU_BAO = ['duong-ray-chau-au', 'duong-ray-bac-my'], CHUA_NOI = ['rung-tranh-ba']; // Đường Ray tự gửi bảng qua PBG.ghiVan; Rừng Tranh Bá chưa nối tài khoản
const LUOT = new Set(['poker', 'xi-dach', 'ba-cay', 'bau-cua', 'lieng', 'xi-to', 'xoc-dia']), CO = new Set(['chess', 'chess-3d', 'co-tuong', 'co-vay']);
const xong = (id, S, i) => isOver(S) || S.over === true || (S.phase === 'result' || S.phase === 'show') && i > 40 && (LUOT.has(id) || id === 'phom');
function chay(id, n, seed) {
  const g = loadLogic(id, seed); vm.runInContext(MA, g.sandbox); const L = g.L; let t = 1e6, i = 0; const t0 = Date.now(), S = L.newGame(seats(n, 'easy').map((p, k) => ({ ...p, pid: 'MABIMAT' + k, peer: 'PEERBIMAT' + k })), t);
  while (!xong(id, S, i) && i < 9000 && Date.now() - t0 < 20000) { t += 1000; i++; if (L.tick) L.tick(S, t); for (const s of L.whoActs(S) || []) { const a = L.botAction && L.botAction(S, s, t); if (a && L.apply(S, s, a, t)) break; } if (S.phase === 'result' && i % 15 === 0) L.apply(S, 0, { t: 'next' }, t); }
  return { S, V: g.sandbox.PBG_VAN, sb: g.sandbox, het: xong(id, S, i) };
}
/* cách tính thắng chung của web (core/account.js onState) trước khi hỏi bảng tổng kết */
const thangChung = (S, me) => { const rw = S.res && Array.isArray(S.res.rows) && S.res.rows[me]; return S.winner === me || Array.isArray(S.winners) && S.winners.includes(me) || S.winner == null && Array.isArray(S.order) && S.order[0] === me || !!rw && rw.place === 1 || !!S.res && S.res.u === me; };
const sach = x => JSON.parse(JSON.stringify(x));

test('mọi game nối tài khoản đều có bảng tổng kết', () => {
  const { sandbox } = loadLogic('da-quy', 1); vm.runInContext(MA, sandbox); const co = new Set(sandbox.PBG_VAN.ds());
  assert.deepEqual(gameIds().filter(id => !co.has(id) && !TU_BAO.includes(id) && !CHUA_NOI.includes(id)), []);
  for (const id of TU_BAO) assert.match(read(`games/${id}/index.html`), /PBG\.ghiVan\(\{id:GAME_ID/);
});
for (const id of gameIds()) { let g; try { g = loadLogic(id, 1); } catch { continue; } if (!g) continue;
  test(`${id}: đọc đúng kết quả sau khi chơi trọn ván`, () => { let coThang = 0;
    for (const [n, seed] of [[Math.max(2, g.meta.min), 3], [g.meta.max, 4]]) { const { S, V, het } = chay(id, n, seed); assert.ok(het || CO.has(id), 'ván chưa kết thúc'); if (!het) continue;
      const K = V.doc(id, S); assert.ok(K, 'không đọc được kết quả'); const W = sach(K.w); assert.ok(W.every(i => Number.isInteger(i) && i >= 0 && i < n));
      for (const r of sach(K.r || [])) assert.equal(r[1].length, n, `dòng "${r[0]}" thiếu người`); if (K.d) assert.equal(K.d.length, n);
      if (!LUOT.has(id) && !['bang', 'the-gang'].includes(id)) for (let i = 0; i < n; i++) assert.equal(W.includes(i), thangChung(S, i), `ghế ${i}: bảng tổng kết và cách tính chung lệch nhau`);
      coThang += W.length;
      const b = V.goi({ id, S, ME: 0, kq: 1, phut: 12.4, toi: { name: 'Tên <b>lạ</b>', av: 'a:gau' } }); assert.ok(b && b.length <= 3600, 'chuỗi quá dài'); assert.ok(!/BIMAT/.test(b), 'lộ mã người chơi'); assert.ok(!/undefined|NaN|null|\[object/.test(b), b);
      const v = sach(V.mo(b)); assert.equal(v.p.length, n); assert.equal(v.p[0].name, 'Tên <b>lạ</b>'); assert.deepEqual(v.w, W); assert.equal(v.m, 12); assert.equal(v.r.length, (K.r || []).length); }
    if (!LUOT.has(id) && id !== 'the-gang') assert.ok(coThang > 0 || CO.has(id), 'không ván nào có người thắng'); }); }

test('Miền Viễn Tây thắng theo phe, Băng Cướp thắng cả băng: tính đúng người thắng', () => {
  const { S, V, sb } = chay('bang', 7, 5); assert.equal(typeof S.winner, 'string'); assert.deepEqual(sach(V.thangAi('bang', S)), sach(vm.runInContext('BG', sb).winners(S)));
  const b = chay('the-gang', 4, 2); b.S.vault = 3; assert.deepEqual(sach(b.V.thangAi('the-gang', b.S)), [0, 1, 2, 3]); b.S.vault = 2; assert.deepEqual(sach(b.V.thangAi('the-gang', b.S)), []); });
test('dữ liệu lạ do máy khác ghi không làm hỏng trang', () => {
  const { sandbox } = loadLogic('da-quy', 1); vm.runInContext(MA, sandbox); const V = sandbox.PBG_VAN;
  for (const b of ['', '{', 'null', '[]', '{"p":[]}', '{"p":5}', JSON.stringify({ p: Array(40).fill(['a', '']) })]) assert.equal(V.mo(b), null);
  const v = sach(V.mo(JSON.stringify({ k: 9, i: 77, w: [0, 5, 'x'], p: [null, ['b'.repeat(99), {}]], d: [1], x: [0, 0], r: [['t', [1]], 5, ['ok', [1, { a: 1 }]]], g: 7 })));
  assert.deepEqual([v.k, v.i, v.w, v.d, v.x, v.r.length, v.p[0].name, v.p[1].name.length], [-1, -1, [0], null, null, 1, '?', 24]); });
