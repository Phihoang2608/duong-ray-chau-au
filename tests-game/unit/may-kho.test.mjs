/* Mức Khó phải thật sự hơn mức Vừa (lỗi 30/12/2026: chọn Khó ở Phòng Khám Tâm Trí chỉ thắng ngang hên xui, Gánh Xiếc, Bài Tấn, Ô Ăn Quan thì Khó đánh y như Vừa).
   Một máy Khó ngồi luân phiên các ghế, còn lại là máy Vừa; tỉ lệ thắng phải vượt mức hên xui. Ngẫu nhiên có hạt giống. */
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadLogic, seats, isOver, rng } from '../lib/games.mjs';

const BAI = [['side-effects', 4, 120, .29], ['ganh-xiec', 4, 16, .36], ['bai-tan', 4, 48, .31], ['o-an-quan', 2, 40, .62]];
for (const [id, n, van, san] of BAI) test(`${id}: máy Khó thắng máy Vừa nhiều hơn hên xui`, () => {
  const { L, sandbox } = loadLogic(id, 1); let w = 0;
  for (let k = 0; k < van; k++) { sandbox.__rnd = rng(500 + k); vm.runInContext('Math.random=__rnd', sandbox); if (sandbox.Nghi) sandbox.Nghi.ms = 1e9; /* bỏ trần thời gian để máy chậm cũng ra đúng kết quả */
    const st = seats(n, 'med'), me = k % n; st[me].lvl = 'hard'; let t = 1e6; const S = L.newGame(st, t);
    for (let i = 0; i < 6000 && !isOver(S); i++) { t += 1500; if (L.tick) L.tick(S, t); for (const s of L.whoActs(S)) { const a = L.botAction(S, s, t); if (a && L.apply(S, s, a, t)) break; } }
    assert.ok(isOver(S), 'ván phải kết thúc'); if (S.winner === me) w++; }
  assert.ok(w / van > san, `Khó thắng ${w}/${van}`);
});
test('máy nghĩ trước không làm đổi ván thật và không nhìn trộm bài', () => {
  const { L } = loadLogic('side-effects', 3); const st = seats(4, 'hard'), S = L.newGame(st, 1e6), truoc = JSON.stringify(S);
  L.botAction(S, S.cur, 1e6); assert.equal(JSON.stringify(S), truoc);
  const { sandbox } = loadLogic('side-effects', 4); const C = JSON.parse(truoc), cu = C.hand.map(h => h.slice());
  sandbox.Nghi.xaoTay(C.hand, 0, C.deck); assert.deepEqual([...C.hand[0]], cu[0], 'bài của mình giữ nguyên');
  assert.deepEqual(C.hand.map(h => h.length), cu.map(h => h.length)); assert.notDeepEqual(C.hand.slice(1), cu.slice(1), 'bài người khác phải được xáo lại');
});
