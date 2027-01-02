/* THUNG LŨNG HÒA SẮC, Bản Gọn: máy chơi trọn ván, không lúc nào có sương, linh thú hay thẻ mùa. */
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm'; import { ROOT } from '../lib/games.mjs';
const src = fs.readFileSync(ROOT + '/games/thung-lung/game.js', 'utf8');
const c = vm.createContext({ console, Table: { opt: () => 'gon' } }); vm.runInContext(src + ';this.TL=TL', c); const TL = c.TL;
for (const n of [1, 2, 3, 4]) test('thung-lung Bản Gọn: trọn ván ' + n + ' người', () => { const S = TL.newGame(Array.from({ length: n }, (_, i) => ({ name: 'M' + i, bot: true, lvl: ['easy', 'med', 'hard'][i % 3] })), 0); let b = 0;
  while (S.phase === 'play' && b++ < 3000) { const a = TL.botAction(S, S.turn, 0); assert.ok(!['dew', 'swap', 'linh'].includes(a.t), a.t); assert.equal(TL.apply(S, S.turn, a, 0), true); assert.ok(S.P.every(P => P.dew === 0 && !P.linh && !P.mua.length)); assert.ok(S.rafts.every(r => !r || r.d === 0)); }
  assert.equal(S.phase, 'over'); assert.equal(S.turns, 12 * n); S.P.forEach(P => { const s = TL.score(P); assert.equal(s.linh + s.mua + s.suong, 0); }); });
