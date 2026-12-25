/* Link tạo phòng khi core/account.js tải chậm: trước đây trang bấm Tạo phòng và xóa link trước khi biết là chưa đăng nhập, đăng nhập xong mất mã phòng. */
const C = require('./lib/chung'); const { test, expect, ngu } = C;

test('link tạo phòng (#mk-) khi phần tài khoản tải chậm: đăng nhập xong vẫn tạo đúng mã phòng', async ({ page }) => {
  const ma = 'C' + Math.random().toString(36).slice(2, 7).toUpperCase().padEnd(5, '7'); /* mã riêng: các bài chạy song song dùng chung máy chủ phòng */
  const tk = await C.taoTK('Mang Cham'); await page.route(/core\/account\.js/, async r => { await ngu(1500); await r.continue(); });
  await page.goto('/games/tien-len/#mk-' + ma); await C.dienDangNhap(page, tk); await C.daVao(page, tk.uid); await ngu(5000);
  await expect(page.locator('.tb-lobby')).toBeVisible({ timeout: 15000 }); await expect(page.locator('.tb-lobby')).toContainText(ma);
  const d = await page.evaluate(() => __tbDiag()); expect(d.MODE).toBe('host'); });
