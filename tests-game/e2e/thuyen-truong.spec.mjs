/* 26/12/2026: Hải Tặc Săn Vàng trên điện thoại, tới lượt mình phải cuộn xuống mới thấy hai nút Lật thẻ, Đặt thẻ.
   Tới lượt mình, ở mọi cỡ màn hình và cả 5 bảng: hai nút, tiêu đề cột chọn được và cả bảng đều nằm trọn trong màn hình, trang không cuộn. */
import { test, expect, settle, scanStable, tick, prep, startGame, Broker, PC, PHONE, LONG } from '../lib/fixtures.mjs';
const SHOT = process.env.SHOTS;
for (const [dev, sizes, opt] of [['may-tinh', PC, {}], ['dien-thoai', [[360, 640], [375, 553], [390, 664], [390, 844], [844, 390], [667, 375]], { isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]])
  test(`${dev}: tới lượt mình, hai nút luôn trong màn hình`, async ({ browser }, info) => {
    test.slow(); const found = {}; const ctx = await browser.newContext({ ...opt, viewport: { width: sizes[0][0], height: sizes[0][1] }, serviceWorkers: 'block', locale: 'vi-VN', baseURL: info.project.use.baseURL });
    await prep(ctx, { name: LONG, broker: new Broker(), seed: 20261225 }); const page = await ctx.newPage(); await page.clock.install({ time: new Date('2026-12-25T10:00:00+07:00') });
    await startGame(page, 'thuyen-truong', 'max', { freeze: true }); await settle(page, 300);
    const ve = (bang, cot, luot) => page.evaluate(([bang, cot, luot]) => { const api = Table.API, ME = api.me(), S = JSON.parse(JSON.stringify(window.__TS)), f = window.__TS; S.board = bang; S.bd = null; S.phase = 'play'; S.step = 'hand'; S.turn = luot ? ME : (ME + 1) % S.seats.length; S.flipped = false; S.ev = []; S.evN = 0;
      const B = TT.bdOf(S); S.B = S.seats.map(() => B.cols.map(() => [])); S.cur = S.cur || S.bag[0]; TTUI.render(S, ME, api); if (luot && cot) document.querySelector('.bh.legal')?.click(); window.__TS = f; }, [bang, cot, luot]);
    const cao = () => page.evaluate(() => Math.round(document.querySelector('.tt-grid').getBoundingClientRect().height));
    for (const [w, h] of sizes) { await page.setViewportSize({ width: w, height: h }); await tick(page, 300);
      for (const bang of ['A', 'B', 'C', 'D', 'E']) { await ve(bang, false, false); const cho = await cao(); await ve(bang, false, true); const minh = await cao(); await ve(bang, true, true); await page.waitForTimeout(700);
        const loi = await scanStable(page); const n = await page.evaluate(() => [...document.querySelectorAll('.tt-btns .tt-btn')].filter(b => { const r = b.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth && r.height >= 40; }).length);
        if (n !== 2) loi.push('chỉ thấy ' + n + ' trong 2 nút'); if (Math.abs(cho - minh) > 1) loi.push(`bảng nhảy cỡ khi tới lượt: ${cho} → ${minh}`);
        if (loi.length) found[`${w}x${h} bảng ${bang}`] = loi; if (SHOT) await page.screenshot({ path: `${SHOT}/tt-${w}x${h}-${bang}.jpg`, type: 'jpeg', quality: 70, scale: 'css' }); } }
    await ctx.close(); expect(found).toEqual({});
  });
