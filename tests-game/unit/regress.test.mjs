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

// 26/12/2026 — Menu ba chấm: mục chỉ hiện theo tình huống mà không ẩn sẵn thì hiện nhầm khoảng 1 giây rồi biến mất, cả menu tụt lên một dòng, chạm "Pet" lại trúng "Luật chơi" (iPhone, iPad).
test('Menu ba chấm: các mục hiện theo tình huống phải ẩn sẵn ngay từ đầu', () => {
  const s = read('core/table.js'), sai = ['tb-manage', 'tb-chatbtn', 'tb-invite', 'tb-xem', 'tb-leave'].filter(id => { const m = s.match(new RegExp(`<button[^>]*id="${id}"[^>]*>`)); return !m || !/style="display:\s*none/.test(m[0]); });
  assert.deepEqual(sai, []);
});
