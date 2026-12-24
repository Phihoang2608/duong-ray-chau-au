/* TẤT CẢ game (đọc từ thư mục games/): vào được, không lớp vô hình, bắt đầu ván được, nút Home luôn đưa về được trang chủ. */
const C = require('./lib/chung'); const { base, test: goc, expect, cham, ngu, GAMES } = Object.assign({ base: require('@playwright/test') }, C);
const RIENG = ['duong-ray-chau-au', 'duong-ray-bac-my', 'rung-tranh-ba']; /* ba game có khung riêng, không dùng core/table.js */
/* mỗi luồng đăng nhập một lần rồi đi qua nhiều game, giống người chơi thật */
const test = goc.extend({ da: [async ({ browser }, use, info) => { const { defaultBrowserType, ...u } = info.project.use; const ctx = await browser.newContext({ ...u, baseURL: 'http://localhost:8791' }); await C.chanNgoai(ctx); const p = C.nghe(await ctx.newPage()); const tk = await C.taoTK('Di Het Game'); await C.dangNhap(p, tk); await p.close(); await use({ ctx, tk }); await ctx.close(); }, { scope: 'worker', timeout: 90_000 }] });

for (const g of GAMES) test(`game ${g}: vào, bắt đầu ván, bấm được, thoát về trang chủ`, async ({ da }, info) => {
  const page = C.nghe(await da.ctx.newPage()); try {
    await page.goto(`/games/${g}/`); await C.daVao(page, da.tk.uid); await ngu(1200); expect(await C.lopVoHinh(page), 'lớp vô hình').toEqual([]);
    if (!RIENG.includes(g)) {
      const di = page.locator('#br-go,#m-local').first(); await di.waitFor({ state: 'visible', timeout: 15000 }); if (await page.locator('#br-go').count() === 0) { await cham(page, '#m-local'); }
      await cham(page, '#br-go'); await expect.poll(() => page.evaluate(() => document.body.classList.contains('ingame')), { timeout: 20000, message: 'vào ván' }).toBe(true); await ngu(3500);
      expect(await C.lopVoHinh(page), 'lớp vô hình trong ván').toEqual([]); const k = await C.nutBiChe(page); info.annotations.push({ type: 'nut', description: JSON.stringify({ g, ...k }) }); expect(k.tong, 'có nút để bấm').toBeGreaterThan(1);
      await cham(page, '#tb-menubtn'); await expect(page.locator('#tb-dd')).toHaveClass(/open/); await page.keyboard.press('Escape'); await page.evaluate(() => document.getElementById('tb-dd').classList.remove('open'));
      await cham(page, '#tb-home'); await cham(page, page.locator('#tb-modal.show button', { hasText: 'Không' }).first()); await expect(page.locator('#tb-modal.show')).toHaveCount(0); await cham(page, '#tb-home'); await cham(page, page.locator('#tb-modal.show button', { hasText: 'Có, rời đi' }));
    } else {
      const k = await C.nutBiChe(page); info.annotations.push({ type: 'nut', description: JSON.stringify({ g, ...k }) }); expect(k.tong - k.che.length, 'có nút bấm được').toBeGreaterThan(1);
      const nha = page.locator('#nvHome,[id*=home i],a[href*="index.html"],button[title*="rang chủ"]').locator('visible=true').first(); await cham(page, nha); const co = page.locator('button:visible', { hasText: /Có, rời đi|Rời đi|Về trang chủ/ }).first(); await ngu(600); if (!/\/index\.html/.test(page.url()) && await co.count()) await cham(page, co);
    }
    await page.waitForURL(u => !/\/games\//.test(u.pathname), { timeout: 15000 }); await page.waitForFunction(() => window.PBG && PBG.user, null, { timeout: 20000 }); expect(page.loi, 'lỗi JavaScript').toEqual([]);
  } finally { await page.close(); } });

test('Hải Tặc Săn Vàng: bảng "Chín nhân vật" mở ra đóng lại được @loi-cu', async ({ da }) => { const page = C.nghe(await da.ctx.newPage()); await page.goto('/games/thuyen-truong/'); await C.daVao(page, da.tk.uid); await cham(page, '#br-go'); await ngu(3000); await cham(page, page.locator('[data-a=guide]').first()); await expect(page.locator('#tb-modal')).toHaveClass(/show/); await cham(page, page.locator('#tb-modal button').first()); await expect(page.locator('#tb-modal.show')).toHaveCount(0); await page.close(); });

test('Rừng Tranh Bá cầm dọc điện thoại: màn nhắc xoay ngang có nút chơi tiếp và về trang chủ @loi-cu', async ({ da }, info) => { test.skip(!/iphone|android/.test(info.project.name)); const page = C.nghe(await da.ctx.newPage()); await page.goto('/games/rung-tranh-ba/'); await C.daVao(page, da.tk.uid); await ngu(1500); const r = page.locator('#rot'); await page.evaluate(() => { document.body.classList.remove('wroom'); const m = document.getElementById('menu'); if (m) m.querySelectorAll('.lb,.hp').forEach(x => x.classList.remove('lb', 'hp')); }); await expect(r).toBeVisible(); await cham(page, r.locator('button')); await expect(r).toBeHidden(); await page.close(); });
