/* 29/12/2026 — Uno: lúc hô, dòng "Bạn chỉ còn 1 lá" hiện cả khi còn 2 lá, và bị thanh "Tới bạn" đè ở cửa sổ thấp. */
import { test, expect, prep, startGame, settle, Broker } from '../lib/fixtures.mjs';
const CO = [[1366, 500, false], [1366, 600, false], [1366, 650, false], [1366, 768, false], [1920, 1080, false], [390, 844, true], [360, 640, true], [844, 390, true]];
for (const [w, h, m] of CO) test(`bon-mau: chữ báo lúc hô Uno đúng số lá, nằm gọn trong bàn (${w}x${h})`, async ({ browser }) => {
  test.setTimeout(120_000); const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m, serviceWorkers: 'block', locale: 'vi-VN', baseURL: 'http://localhost:' + (process.env.PORT || 8791) });
  await prep(ctx, { broker: new Broker(), seed: 7 }); const page = await ctx.newPage(); await page.clock.install({ time: new Date('2026-12-25T10:00:00+07:00') });
  await startGame(page, 'bon-mau', 'max', { freeze: true }); await settle(page, 0); await page.clock.runFor(6000);
  for (const la of [2, 1]) {
    await page.evaluate(la => { const S = window.__S || window.__van, me = Table.API.me(); S.hand[me] = S.hand[me].slice(0, la); S.said[me] = false; S.turn = me; S.turnAt = Date.now(); BMUI.render(S, me, Table.API); }, la); await page.clock.runFor(2500);
    const b = page.locator('[data-a="uno"]'); await expect(b).toHaveText('UNO!'); if (m) await b.tap(); else await b.click(); await page.clock.runFor(450);
    await expect(page.locator('.banner.uno .sub')).toHaveText(new RegExp(`còn ${la} lá$`));
    if (process.env.ANH) await page.screenshot({ path: `${process.env.ANH}/${w}x${h}-${la}.png` });
    const r = await page.evaluate(() => { const q = s => { const x = document.querySelector(s).getBoundingClientRect(); return { t: x.top, b: x.bottom, l: x.left, r: x.right }; }; return { ban: q('.bmtable'), chu: q('.banner.uno .bt'), dong: q('.banner.uno .sub'), rong: innerWidth }; });
    expect(r.chu.t, 'chữ lớn không tràn lên trên bàn').toBeGreaterThanOrEqual(r.ban.t - 1); expect(r.dong.t, 'hai dòng không đè nhau').toBeGreaterThanOrEqual(r.chu.b - 1);
    expect(r.dong.b, 'dòng nhỏ không chạm thanh Tới bạn').toBeLessThanOrEqual(r.ban.b + 1); expect(Math.min(r.chu.l, r.dong.l)).toBeGreaterThanOrEqual(0); expect(Math.max(r.chu.r, r.dong.r)).toBeLessThanOrEqual(r.rong);
    await page.clock.runFor(2000); await expect(page.locator('.banner')).toHaveCount(0); }
  await ctx.close(); });
