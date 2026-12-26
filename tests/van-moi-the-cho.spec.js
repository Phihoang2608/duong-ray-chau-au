/* Ván mới phải được người chơi đồng ý (bấm Sẵn sàng), và người vào giữa ván ngồi thế chỗ máy được. */
const C = require('./lib/chung.js'), { test, expect, ngu, cham } = C;

/* Dựng sẵn một phòng: chủ phòng + 1 khách + 2 máy, đã vào ván. */
async function moPhong(page, browser, info, game = 'da-quy') {
  const { defaultBrowserType, ...u } = info.project.use;
  const chu = await C.taoTK('Chu Phong'), khach = await C.taoTK('Khach Mot');
  await C.dangNhap(page, chu, '/games/' + game + '/');
  const back = page.locator('#br-back'); if (await back.count()) await cham(page, back);
  await cham(page, '#m-create');
  await expect(page.locator('.tb-lobby')).toBeVisible({ timeout: 25000 });
  const ma = await page.evaluate(() => { const k = Object.keys(localStorage).find(k => /-last$/.test(k) && /"role":"host"/.test(localStorage.getItem(k))); return JSON.parse(localStorage.getItem(k)).code; });
  /* khách vào từ cổng 8791 để có localStorage riêng */
  const ctx = await browser.newContext({ ...u, baseURL: 'http://localhost:8791' }); await C.chanNgoai(ctx);
  const k = C.nghe(await ctx.newPage());
  await k.goto('/games/' + game + '/#p-' + ma); await C.dienDangNhap(k, khach); await C.daVao(k, khach.uid);
  await ngu(1200); await C.daVao(k, khach.uid); await cham(k, '#j-go');
  await expect(k.locator('body')).toContainText(ma, { timeout: 20000 });
  /* chủ phòng thêm 2 máy rồi bắt đầu */
  for (let i = 0; i < 2; i++) { await cham(page, page.locator('button', { hasText: /Thêm máy/ }).first()); await ngu(500); }
  await cham(page, '#l-start'); await ngu(2500);
  await expect(page.locator('body')).toHaveClass(/ingame/, { timeout: 20000 });
  await expect(k.locator('body')).toHaveClass(/ingame/, { timeout: 20000 });
  return { ma, k, ctx, game };
}

test('ván mới: khách KHÔNG bị kéo vào, phải tự bấm Sẵn sàng @loi-cu', async ({ page, browser }, info) => {
  const { k } = await moPhong(page, browser, info);
  await page.evaluate(() => Table.API.rematch()); await ngu(2500);
  /* cả hai về phòng chờ, KHÔNG ai bị đẩy thẳng vào ván mới */
  await expect(page.locator('body')).not.toHaveClass(/ingame/);
  await expect(k.locator('body')).not.toHaveClass(/ingame/);
  expect((await page.evaluate(() => __tbDiag())).choVanMoi).toBe(true);
  /* khách thấy nút Sẵn sàng và CHƯA sẵn sàng */
  await expect(k.locator('#l-ready')).toBeVisible({ timeout: 15000 });
  expect((await k.evaluate(() => __tbDiag())).toiSanSang).toBe(false);
  /* chủ phòng bấm Bắt đầu: bị chặn, ván KHÔNG chạy */
  await cham(page, '#l-start'); await ngu(1500);
  await expect(page.locator('body')).not.toHaveClass(/ingame/);
  expect((await page.evaluate(() => __tbDiag())).daSanSang).toBe(0);
  /* khách bấm Sẵn sàng rồi chủ phòng mới bắt đầu được */
  await cham(k, '#l-ready'); await ngu(1500);
  expect((await page.evaluate(() => __tbDiag())).daSanSang).toBe(1);
  await cham(page, '#l-start'); await ngu(2500);
  await expect(page.locator('body')).toHaveClass(/ingame/, { timeout: 20000 });
  await expect(k.locator('body')).toHaveClass(/ingame/, { timeout: 20000 });
  expect(page.loi).toEqual([]); expect(k.loi).toEqual([]);
});

test('ngồi thế chỗ máy: người vào giữa ván nhận được ghế máy @loi-cu', async ({ page, browser }, info) => {
  const { ma, game } = await moPhong(page, browser, info);
  const { defaultBrowserType, ...u } = info.project.use;
  const hai = await C.taoTK('Khach Hai');
  const ctx2 = await browser.newContext({ ...u, baseURL: 'http://localhost:8791' }); await C.chanNgoai(ctx2);
  const p3 = C.nghe(await ctx2.newPage());
  await p3.goto('/games/' + game + '/#p-' + ma); await C.dienDangNhap(p3, hai); await C.daVao(p3, hai.uid);
  await ngu(1200); await C.daVao(p3, hai.uid); await cham(p3, '#j-go'); await ngu(3000);
  /* chưa có ghế, nhưng được mời ngồi thế chỗ máy */
  expect((await p3.evaluate(() => __tbDiag())).ME).toBeLessThan(0);
  await expect(p3.locator('#tb-sit')).toBeVisible({ timeout: 20000 });
  await cham(p3, p3.locator('#tb-sit button'));
  await expect(p3.locator('#tb-mbox')).toContainText('Ngồi thế chỗ máy', { timeout: 10000 });
  await cham(p3, p3.locator('#tb-mbox [data-sit]').first()); await ngu(4000);
  /* đã có ghế thật, thanh mời ngồi biến mất */
  expect((await p3.evaluate(() => __tbDiag())).ME).toBeGreaterThanOrEqual(0);
  await expect(p3.locator('#tb-sit')).toHaveCount(0);
  await expect(page.locator('body')).toContainText('Khach Hai', { timeout: 15000 });
  expect(p3.loi).toEqual([]);
});
