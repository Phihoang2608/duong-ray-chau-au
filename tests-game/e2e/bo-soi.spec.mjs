/* TỰ KIỂM TRA BỘ SOI: cài lỗi giả vào bàn chơi thật, bộ soi (lib/fixtures.mjs scan) PHẢI bắt được.
   Lỗi đã từng lọt (25/12/2026): màn che kín trang không có nút nào, và lớp ::after của chính bàn chơi phủ lên nút. */
import { test, expect, scan, settle } from '../lib/fixtures.mjs';
const LOI = {
  'khối che đáy bàn': [`<div style="position:fixed;left:0;right:0;bottom:0;height:30%;z-index:9999;background:#000"></div>`, /^bi-che/],
  'màn che kín trang, không có nút': [`<div style="position:fixed;inset:0;z-index:9999;background:#000"></div>`, /^man-che/],
  'lớp ::after của bàn chơi phủ lên nút': [`<style>#tb-game::after{content:"";position:fixed;left:0;right:0;bottom:0;height:45%;z-index:9999;background:#000}</style>`, /^bi-che/],
};
for (const ten in LOI) test(`bộ soi bắt được: ${ten}`, async ({ game, page }) => {
  await page.setViewportSize({ width: 1366, height: 650 }); await game.start('da-quy', 'max'); await settle(page, 1200);
  const [html, mong] = LOI[ten], co = async () => (await scan(page)).filter(s => mong.test(s));
  expect(await co(), 'bàn bình thường không được báo nhầm').toEqual([]);
  await page.evaluate(h => document.body.insertAdjacentHTML('beforeend', h), html); await page.waitForTimeout(200);
  expect((await co()).length, 'lỗi giả phải bị bắt').toBeGreaterThan(0);
});
