/* TẤT CẢ game (đọc từ thư mục games/): vào được, không lớp vô hình, bắt đầu ván được, luôn thoát về được trang chủ. */
const C = require('./lib/chung'); const { test: goc, expect, cham, ngu, GAMES } = C;
/* mỗi luồng đăng nhập một lần rồi đi qua nhiều game, giống người chơi thật */
const test = goc.extend({ da: [async ({ browser }, use, info) => { const { defaultBrowserType, ...u } = info.project.use; const ctx = await browser.newContext({ ...u, baseURL: 'http://localhost:8791' }); await C.chanNgoai(ctx); const p = C.nghe(await ctx.newPage()); const tk = await C.taoTK('Di Het Game'); await C.dangNhap(p, tk); await p.close(); await use({ ctx, tk }); await ctx.close(); }, { scope: 'worker', timeout: 90_000 }] });
const khong3D = async page => { await expect.poll(() => page.evaluate(() => { const l = document.getElementById('loading'); return !l ? 'xong' : /chưa hỗ trợ/.test(l.textContent) ? 'khong' : ''; }), { timeout: 120000 }).not.toBe(''); return (await page.locator('#loading').count()) > 0; };
const nhin = (page, ...L) => page.locator(L.join(',')).locator('visible=true').first();
/* màn "xoay ngang điện thoại": người chơi xoay máy */
async function xoay(page) { const r = page.locator('.dm-rot').locator('visible=true'); if (await r.count()) { expect(await r.locator('a,button').count(), 'màn nhắc xoay phải có lối thoát').toBeGreaterThan(0); const v = page.viewportSize(); await page.evaluate(() => document.fullscreenElement && document.exitFullscreen()).catch(() => {}); await ngu(400); await page.setViewportSize({ width: Math.max(v.width, v.height), height: Math.min(v.width, v.height) }); await ngu(900); } }
/* phần mở đầu ván của từng game: bấm đúng nút người chơi phải bấm */
async function moDau(page) { for (let i = 0; i < 12; i++) { const n = nhin(page, '#tsintro [data-skip]', '#bgintro [data-pickch]:not([disabled])', '#pickov [data-c]:not([disabled])', '#modal:not(.hidden) button:not([disabled])'); if (await n.count()) { await cham(page, n, { cho: false }); await ngu(700); continue; } if (await page.locator('#tsintro,#bgintro').locator('visible=true').count()) { await ngu(1500); continue; } return; } }
async function ve(page, home, co) { await cham(page, home); await ngu(500); if (/\/games\//.test(page.url())) await cham(page, co); await ngu(1500);
  if (/\/games\//.test(page.url()) && (await home.count())) { /* Đá Quý về màn chọn cách chơi trước, bấm Trang chủ lần nữa mới ra */ await cham(page, home); await ngu(700); if (/\/games\//.test(page.url()) && (await co.count())) await cham(page, co); }
  await page.waitForURL(u => !/\/games\//.test(u.pathname), { timeout: 15000 }); }

for (const g of GAMES) test(`game ${g}: vào, bắt đầu ván, bấm được, thoát về trang chủ`, async ({ da }, info) => {
  test.setTimeout(180_000); const page = C.nghe(await da.ctx.newPage()); const ghiNut = async () => { const k = await C.nutBiChe(page); info.annotations.push({ type: 'nut', description: JSON.stringify({ g, ...k }) }); return k; };
  try {
    await page.goto(`/games/${g}/`);
    if (g === 'rung-tranh-ba') { /* game thử nghiệm, chưa gắn đăng nhập và khung chung */
      if (await khong3D(page)) { info.annotations.push({ type: 'ghi-chu', description: 'trình duyệt thử không có đồ họa 3D: chỉ thử màn báo lỗi và lối về, KHÔNG thử được ván' }); await cham(page, '#loading a'); await page.waitForURL(u => !/\/games\//.test(u.pathname), { timeout: 15000 }); return; } await expect(page.locator('#loading')).toHaveCount(0, { timeout: 90000 }); await expect(page.locator('#menu [data-m=bot]')).toBeVisible(); expect(await C.lopVoHinh(page)).toEqual([]); const k = await ghiNut(); expect(k.tong - k.che.length).toBeGreaterThan(3); await cham(page, '#menu [data-m=web]'); await page.waitForURL(u => !/\/games\//.test(u.pathname), { timeout: 15000 }); return; }
    await C.daVao(page, da.tk.uid); await ngu(1200); expect(await C.lopVoHinh(page), 'lớp vô hình').toEqual([]);
    if (/^duong-ray/.test(g)) {
      const di = page.locator('#brr-ov [data-go]'); if (!(await di.locator('visible=true').count())) await cham(page, page.locator('#menu button', { hasText: 'máy' }).first()); await cham(page, di); await ngu(4000); expect(await C.lopVoHinh(page), 'lớp vô hình trong ván').toEqual([]); const k = await ghiNut(); expect(k.tong - k.che.length, 'có nút bấm được').toBeGreaterThan(0);
      const nhac = page.locator('#rotateOk').locator('visible=true'); if (await nhac.count()) await cham(page, nhac); await moDau(page); await ve(page, nhin(page, '#nvHome'), page.locator('button', { hasText: 'Có, rời đi' }).locator('visible=true').first());
    } else {
      if (!(await page.locator('#br-go').count())) await cham(page, '#m-local');
      await cham(page, '#br-go'); await expect.poll(() => page.evaluate(() => document.body.classList.contains('ingame')), { timeout: 20000, message: 'vào ván' }).toBe(true); await ngu(3000); await xoay(page); if (g === 'co-ty-phu') await page.locator('#pickov').waitFor({ timeout: 8000 }).catch(() => {}); await moDau(page); await C.donBang(page);
      expect(await C.lopVoHinh(page), 'lớp vô hình trong ván').toEqual([]); const k = await ghiNut(); expect(k.tong, 'có nút để bấm').toBeGreaterThan(1);
      const menu = nhin(page, '#tb-menubtn', '#tb-more', '#dq-more'); await cham(page, menu); await expect(nhin(page, '#tb-dd.open', '#dq-options:not([hidden])', '#tb-menu:not([hidden])', '#tb-menu-pop:not([hidden])', '.tp-menu:not([hidden])')).toBeVisible(); await cham(page, menu, { cho: false }); await ngu(300);
      const home = nhin(page, '#tb-home', '#dq-home'), modal = page.locator('#tb-modal.show button'); await cham(page, home); await cham(page, modal.filter({ hasText: /^Không/ }).first()); await expect(page.locator('#tb-modal.show')).toHaveCount(0); await ve(page, home, modal.filter({ hasText: /^Có, rời/ }).first());
    }
    await page.waitForFunction(() => window.PBG && PBG.user, null, { timeout: 20000 }); expect(page.loi, 'lỗi JavaScript').toEqual([]);
  } finally { await page.close(); } });

test('Hải Tặc Săn Vàng: bảng "Chín nhân vật" mở ra đóng lại được @loi-cu', async ({ da }) => { const page = C.nghe(await da.ctx.newPage()); await page.goto('/games/thuyen-truong/'); await C.daVao(page, da.tk.uid); await cham(page, '#br-go'); await ngu(3000); await cham(page, page.locator('[data-a=guide]').first()); await expect(page.locator('#tb-modal')).toHaveClass(/show/); await cham(page, page.locator('#tb-modal button').first()); await expect(page.locator('#tb-modal.show')).toHaveCount(0); await page.close(); });

test('Rừng Tranh Bá cầm dọc điện thoại trong ván: màn nhắc xoay ngang có nút chơi tiếp và về trang chủ @loi-cu', async ({ da }, info) => { test.skip(!/iphone|android/.test(info.project.name)); const page = C.nghe(await da.ctx.newPage()); await page.goto('/games/rung-tranh-ba/'); test.setTimeout(240_000); test.skip(await khong3D(page), 'trình duyệt thử không có đồ họa 3D'); await cham(page, '#menu [data-m=bot]'); await cham(page, '#menu [data-m=botgo]'); const r = page.locator('#rot'); await expect(r).toBeVisible({ timeout: 20000 }); await expect(r.locator('a')).toBeVisible({ timeout: 4000 }); await cham(page, r.locator('button')); await expect(r).toBeHidden(); await page.close(); });
