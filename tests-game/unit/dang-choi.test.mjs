/* CỜ "ĐANG CHƠI" (core/account.js, hàm vanTu): suốt ván với người thật phải báo 2 (chỉ hẹn được, không mời), hết ván phải về 0 để lời hẹn hiện ra.
   Chạy trên ván thật của mọi game. Báo nhầm 0 giữa ván là người đang chơi bị mời rời phòng; báo nhầm 2 sau ván là lời hẹn không bao giờ hiện. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { gameIds, loadLogic, seats, isOver, read } from '../lib/games.mjs';

const src = read('core/account.js'), i = src.indexOf('function vanTu(o){'); assert.ok(i > 0, 'không thấy hàm vanTu trong core/account.js');
const vanTu = new Function(src.slice(i, src.indexOf('\n  function presence()', i)) + '; return vanTu;')();
const LUOT = new Set(['ba-cay', 'bau-cua', 'xoc-dia', 'xi-dach', 'poker', 'lieng', 'xi-to']), CO = new Set(['chess', 'chess-3d', 'co-tuong', 'co-vay']);
const cu = (S, bot) => ({ ...S, seats: S.seats.map((s, k) => ({ ...s, bot: k ? bot : false })) });

for (const id of gameIds()) { const g = loadLogic(id, 7); if (!g) continue;
  test(`${id}: báo đang chơi suốt ván, hết ván thì thôi`, () => { const { L, meta } = g, n = Math.max(2, meta.min || 2); let t = 1e6; const S = L.newGame(seats(n, 'easy'), t), xem = () => vanTu({ id, mode: 'host', ME: 0, S: cu(S, false) });
    assert.equal(vanTu({ id, mode: 'local', ME: 0, S: cu(S, true) }), 1, 'chơi với máy'); assert.equal(vanTu({ id, mode: 'host', ME: 0, S: cu(S, true) }), 1, 'phòng online nhưng chỉ có máy');
    assert.equal(vanTu({ id, mode: 'watcher', ME: -1, S: null }), 0, 'đang xem'); assert.equal(vanTu({ id, mode: 'client', ME: -1, S: cu(S, false) }), 0, 'không có ghế');
    for (let b = 0, t0 = Date.now(); b < (CO.has(id) ? 3 : LUOT.has(id) ? 150 : 1500) && Date.now() - t0 < 4000; b++) { t += 1000; if (L.tick) L.tick(S, t);
      for (const s of L.whoActs(S) || []) { const a = L.botAction && L.botAction(S, s, t); if (a && L.apply(S, s, a, t)) break; }
      const het = LUOT.has(id) ? false : isOver(S) || (id === 'phom' && S.phase === 'result'); assert.equal(xem(), het ? 0 : 2, `bước ${b}, phase=${S.phase} step=${S.step} winner=${S.winner}`); if (het) return; }
  }); }
