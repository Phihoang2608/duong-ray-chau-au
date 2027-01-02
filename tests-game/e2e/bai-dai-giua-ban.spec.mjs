/* 02/01/2027: Sâm Lốc, Tiến Lên ở cửa sổ máy tính thấp: sảnh dài bị ô người chơi che mất lá đầu lá cuối, chữ giữa bàn bị nhãn của mình đè; hết ván bài lật của đối thủ đè lên nhau.
   Dựng sẵn thế khó nhất (bàn đông nhất, sảnh dài nhất, mọi người đều bỏ lượt; rồi hết ván lật hết bài) ở mọi cỡ màn hình. */
import { test, expect, prep, watch, startGame, settle, Broker, PC } from '../lib/fixtures.mjs';
const CO = [...PC, [844, 390], [1280, 560]];
for (const [id, dai] of [['sam-loc', 10], ['tien-len', 12], ['tlmb', 12]]) test(`${id}: sảnh ${dai} lá và bài lật cuối ván không đè, không bị che`, async ({ browser }, info) => {
  test.slow(); const ctx = await browser.newContext({ viewport: { width: 1366, height: 600 }, serviceWorkers: 'block', locale: 'vi-VN', baseURL: info.project.use.baseURL }); await prep(ctx, { broker: new Broker(), seed: 7 }); const page = await ctx.newPage(), loi = watch(page), sai = {};
  await startGame(page, id, 'max'); await settle(page, 300);
  await page.waitForFunction(() => window.__S || document.querySelector('.ov-tbl .ov-seat'), null, { timeout: 20000 });
  /* vẽ bản chụp của ván bằng đúng hàm vẽ của game, chờ hai nhịp cho bàn tự xếp rồi đo ngay (ván thật phía sau có thể vẽ đè, khi đó làm lại) */
  for (const the of ['sanh', 'het']) for (const [w, h] of CO) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(400); let r = null;
    for (let lan = 0; lan < 8 && !r; lan++) r = await page.evaluate(async ([the, dai]) => { const S = JSON.parse(JSON.stringify(window.__S)), ME = S.seats.findIndex(p => !p.bot), n = S.seats.length, by = (ME + 1) % n, V = typeof TLUI !== 'undefined' ? TLUI : UI;
      Object.assign(S, { phase: 'play', over: false, winner: -1, turn: by, turnAt: Date.now(), last: null, pay: S.seats.map(() => 0), result: S.seats.map((_, i) => ({ i, left: 10, pen: 0, pay: 0, notes: [] })) }); S.hands = S.hands.map((_, i) => Array.from({ length: 10 }, (_, k) => (k * 4 + i * 7) % 52)); S.pile = { by, cards: Array.from({ length: dai }, (_, k) => k * 4 + (k % 4)), type: 'straight', n: dai, len: dai, top: (dai - 1) * 4 }; S.passed = S.seats.map((_, i) => i !== by);
      if (the === 'het') { S.over = true; S.phase = 'over'; S.winner = by; S.hands[by] = []; } const that = window.__S; V.render(S, ME, Table.API); window.__S = that; for (let k = 0; k < 4; k++) await new Promise(f => requestAnimationFrame(f));
      const o = [], R = e => e.getBoundingClientRect(), I = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2, hien = e => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden', P = [...document.querySelectorAll('.bv-pile .pc,.pile .pc')]; if (P.length !== dai) return null;
      const giua = [...document.querySelectorAll('#tb-game .ov-mid>:not(.bv-pile):not(.pile)')].filter(hien).concat(P), ghe = [...document.querySelectorAll('.bv-seat,.ov-tbl>.ov-seat')].map(g => [...g.children].filter(hien));
      giua.forEach(m => ghe.forEach((g, i) => g.forEach(e => { if (I(R(m), R(e))) o.push(`${m.className} đè ${e.className} của ghế ${i}`); }))); for (let i = 0; i < ghe.length; i++) for (let j = i + 1; j < ghe.length; j++) if (ghe[i].some(a => ghe[j].some(b => I(R(a), R(b))))) o.push(`ghế ${i} đè ghế ${j}`);
      for (let i = 1; i < P.length; i++) if (R(P[i]).left - R(P[i - 1]).left < R(P[i]).width * .3) o.push('lá ' + i + ' che hết lá trước'); return [...new Set(o)]; }, [the, dai]);
    if (!r || r.length) sai[`${the} ${w}x${h}`] = r || 'không vẽ được'; if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/dai-${id}-${the}-${w}x${h}.png` }); }
  await ctx.close(); expect(loi).toEqual([]); expect(sai).toEqual({}); });
