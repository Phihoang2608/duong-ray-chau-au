/* 26/12/2026: thư viện Firestore tự chết ("INTERNAL ASSERTION FAILED: Unexpected state", firebase-js-sdk #8250). Trước đây mọi lần lưu sau đó đều mất cho tới khi tải lại trang.
   Làm chết ĐÚNG hàng đợi bên trong thư viện thật rồi xem web có tự thay kết nối, lưu tiếp, không mất và không cộng hai lần. */
const C = require('./lib/chung'); const { test, expect, ngu } = C;
const giet = page => page.evaluate(() => { const q = PBG.db._delegate._queue; window.__dbCu = PBG.db; q.enqueueAndForget(() => Promise.reject(new Error('gia lap thu vien hong'))); });
const daNoi = page => expect.poll(() => page.evaluate(() => PBG.db !== window.__dbCu), { timeout: 15000, message: 'đã thay kết nối mới' }).toBe(true);
const thuong = (page, xp) => page.evaluate(x => { const g = PBG.prog.G(); g.xp += x; PBG.prog.save(); return g.xp; }, xp);
const saiThat = page => page.loi.filter(x => !/INTERNAL (ASSERTION|UNHANDLED)|gia lap/.test(x));

test('kết nối dữ liệu chết giữa chừng: tự thay, vẫn lưu được, không tải lại trang @loi-cu', async ({ page }) => {
  test.setTimeout(120000); const tk = await C.taoTK('Noi Lai'); await C.dangNhap(page, tk, '/index.html'); const a = await C.mocDuLieu(page, tk.uid); await page.evaluate(() => { window.__nguyen = 1; });
  await giet(page); await ngu(300); await thuong(page, 25);
  await expect.poll(async () => (await C.chup(tk.uid)).xp, { timeout: 25000, message: 'EXP lên tới máy chủ' }).toBe(a.xp + 25);
  await daNoi(page); expect(await page.evaluate(() => window.__nguyen), 'không tải lại trang').toBe(1);
  /* chết lần nữa vẫn tự nối */
  await giet(page); await daNoi(page); await thuong(page, 10); await expect.poll(async () => (await C.chup(tk.uid)).xp, { timeout: 25000 }).toBe(a.xp + 35); await ngu(4000);
  const b = await C.chup(tk.uid); expect(b.xp, 'không cộng hai lần').toBe(a.xp + 35); for (const k of ['ten', 'avatar', 'xu', 'rank', 'vatPham', 'thanhTich', 'ban', 'van', 'lichSu']) expect(b[k], k).toEqual(a[k]); expect(saiThat(page)).toEqual([]);
});
test('đang gửi thì kết nối chết: phần đã tới không cộng lại, phần chưa tới được gửi nốt @loi-cu', async ({ page }) => {
  test.setTimeout(120000); const tk = await C.taoTK('Gui Do'); await C.dangNhap(page, tk, '/index.html'); const a = await C.mocDuLieu(page, tk.uid);
  /* 1: gửi rồi chết ngay trong cùng một nhịp, máy chủ có thể nhận hoặc chưa */
  await page.evaluate(() => { const g = PBG.prog.G(); g.xp += 40; PBG.prog.save(); const q = PBG.db._delegate._queue; window.__dbCu = PBG.db; q.enqueueAndForget(() => Promise.reject(new Error('gia lap'))); });
  await daNoi(page); await expect.poll(async () => (await C.chup(tk.uid)).xp, { timeout: 25000 }).toBe(a.xp + 40); await ngu(4000); expect((await C.chup(tk.uid)).xp).toBe(a.xp + 40);
  /* 2: máy chủ ĐÃ nhận nhưng tin báo nhận chưa về thì chết */
  await page.evaluate(() => { const g = PBG.prog.G(); g.xp += 7; PBG.prog.save(); }); await expect.poll(async () => (await C.chup(tk.uid)).xp, { timeout: 15000, intervals: [30] }).toBe(a.xp + 47); await giet(page); await daNoi(page); await ngu(5000);
  await thuong(page, 3); await expect.poll(async () => (await C.chup(tk.uid)).xp, { timeout: 25000 }).toBe(a.xp + 50); await ngu(3000); const b = await C.chup(tk.uid); expect(b.xp).toBe(a.xp + 50); expect(b.xu).toBe(a.xu); expect(b.rank).toBe(a.rank); expect(saiThat(page)).toEqual([]);
});
test('sau khi thay kết nối: danh sách bạn bè vẫn cập nhật, vào game vẫn chơi được', async ({ page }) => {
  test.setTimeout(120000); const tk = await C.taoTK('Ban Be'); await C.dangNhap(page, tk, '/games/da-quy/'); await C.mocDuLieu(page, tk.uid); await giet(page); await daNoi(page); await ngu(1500);
  await C.ghi(`users/${tk.uid}/friends/ban-moi`, { status: 'friend', name: 'Bạn Mới', av: 'a:gau', at: 2 });
  await expect.poll(() => page.evaluate(() => Object.keys(PBG.friends).length), { timeout: 15000 }).toBe(2); await expect(page.locator('#pbg-gate')).toHaveCount(0); await expect(page.locator('#pbg-login.open')).toHaveCount(0); expect(saiThat(page)).toEqual([]);
});
