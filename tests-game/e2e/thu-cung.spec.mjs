/* 25/12/2026: máy không có card đồ họa vẽ thú cưng bằng CPU 25 hình/giây, Bốn Màu chậm gấp 4 lần mà chốt "máy yếu thì đứng yên" không chạy. */
import { test, expect, settle } from '../lib/fixtures.mjs';
for (const [ten, card, yen] of [['máy không có card đồ họa: thú đứng yên', 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device), SwiftShader driver)', true], ['điện thoại bình thường: thú vẫn cử động', 'Adreno (TM) 650', false]])
  test('thú cưng – ' + ten, async ({ game, page }) => {
    await page.addInitScript(c => { const g = WebGL2RenderingContext.prototype.getParameter; WebGL2RenderingContext.prototype.getParameter = function (k) { return k === 37446 || k === 7937 ? c : g.call(this, k); }; }, card);
    await game.start('bon-mau'); await settle(page, 500); await expect.poll(() => page.evaluate(() => ThuCung._thu().chay), { timeout: 20000 }).toBe(true);
    expect(await page.evaluate(() => ThuCung._thu().tinh)).toBe(yen); expect([...new Set(game.errors)]).toEqual([]);
  });
