/* Ván mới phải được người chơi đồng ý (bấm Sẵn sàng), và người vào giữa ván ngồi thế chỗ máy được. */
const C = require('./lib/chung.js'), { test, expect, ngu, cham } = C;

/* Trình duyệt của người chơi thêm phải đóng sau mỗi bài: để mở thì ván cũ vẫn chạy ngầm, bài sau (xem ván trên iPhone) bị chậm tới quá giờ */
const MO = []; const mo = c => { MO.push(c); return c; };
test.afterEach(async () => { for (const c of MO.splice(0)) await c.close().catch(() => {}); });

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
  const ctx = mo(await browser.newContext({ ...u, baseURL: 'http://localhost:8791' })); await C.chanNgoai(ctx);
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

/* Người thứ ba vào phòng khi ván đang chơi */
async function vaoThem(browser, info, ma, game, ten = 'Khach Hai') {
  const { defaultBrowserType, ...u } = info.project.use; const hai = await C.taoTK(ten);
  const ctx = mo(await browser.newContext({ ...u, baseURL: 'http://localhost:8791' })); await C.chanNgoai(ctx);
  const p = C.nghe(await ctx.newPage());
  await p.goto('/games/' + game + '/#p-' + ma); await C.dienDangNhap(p, hai); await C.daVao(p, hai.uid);
  await ngu(1200); await C.daVao(p, hai.uid); await cham(p, '#j-go'); await expect(p.locator('#tb-sit')).toBeVisible({ timeout: 25000 });
  return p;
}
const ghe = p => p.evaluate(() => __tbDiag().ME);

test('ngồi thế chỗ máy: người vào giữa ván nhận được ghế máy @loi-cu', async ({ page, browser }, info) => {
  const { ma, game } = await moPhong(page, browser, info);
  const p3 = await vaoThem(browser, info, ma, game);
  expect(await ghe(p3)).toBeLessThan(0);
  /* nút nằm gọn trong thanh đầu trang, không đè lên nút hay chữ nào, trang không tràn ngang */
  const dat = await p3.evaluate(() => { const R = e => e.getBoundingClientRect(), b = R(document.querySelector('#tb-sit')), t = R(document.querySelector('.tb-top'));
    const de = [...document.querySelectorAll('.tb-top>*')].filter(e => !e.contains(document.querySelector('#tb-sit')) && R(e).width && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).position !== 'absolute').filter(e => { const r = R(e); return r.left < b.right - 1 && r.right > b.left + 1 && r.top < b.bottom - 1 && r.bottom > b.top + 1; }).map(e => e.id || e.tagName);
    return { trong: b.top >= t.top - 1 && b.bottom <= t.bottom + 1 && b.right <= innerWidth, de, tran: document.documentElement.scrollWidth > innerWidth + 1 }; });
  expect(dat).toEqual({ trong: true, de: [], tran: false });
  await p3.screenshot({ path: info.outputPath('the-cho-nut.png') });
  await cham(p3, p3.locator('#tb-sit button'));
  await expect(p3.locator('#tb-mbox')).toContainText('Ngồi thế chỗ máy', { timeout: 10000 });
  await p3.screenshot({ path: info.outputPath('the-cho-bang.png') });
  await cham(p3, p3.locator('#tb-mbox [data-sit]').first());
  await expect.poll(() => ghe(p3), { timeout: 20000 }).toBeGreaterThanOrEqual(0);
  await expect(p3.locator('#tb-sit')).toHaveCount(0);
  await p3.screenshot({ path: info.outputPath('the-cho-da-ngoi.png') });
  await expect(page.locator('body')).toContainText('Khach Hai', { timeout: 15000 });
  expect(p3.loi).toEqual([]); expect(page.loi).toEqual([]);
});

test('bàn có phỉnh: phải chờ hết ván mới được vào ghế, và vào với phỉnh của mình @loi-cu', async ({ page, browser }, info) => {
  test.setTimeout(300000);
  const { ma, game, k } = await moPhong(page, browser, info, 'poker');
  const p3 = await vaoThem(browser, info, ma, game);
  const giua = () => page.evaluate(() => __tbDiag().phase);
  /* đợi tới lúc bài đang chia để chắc là đang giữa ván */
  await expect.poll(giua, { timeout: 90000 }).toBe('hand');
  await p3.locator('#tb-sit button').click(); await expect(p3.locator('#tb-mbox')).toContainText('Hết ván này'); await p3.locator('#tb-mbox [data-sit]').first().click();
  await expect(p3.locator('#tb-sit')).toContainText('Đang chờ ghế');
  let luc = null;
  for (let i = 0; i < 400 && luc === null; i++) { const d = await p3.evaluate(() => { const d = __tbDiag(); return [d.ME, d.phase]; }); if (d[0] >= 0) luc = d[1]; else { /* hai người thật bấm bài cho ván trôi, không ngồi chờ hết giờ từng lượt */
    for (const x of [page, k]) await x.evaluate(() => { const b = [...document.querySelectorAll('#tb-game button')].find(b => b.offsetParent && !b.disabled && /^(bỏ bài|úp bài|bỏ|xem|fold|check)/i.test(b.textContent.trim())); if (b) b.click(); }).catch(() => {}); await ngu(400); } }
  expect(['result', 'wait']).toContain(luc);
  expect(p3.loi).toEqual([]); expect(page.loi).toEqual([]); expect(k.loi).toEqual([]);
});

test('ván mới cùng đúng nhóm người: số ván và điểm cộng dồn nối tiếp ván cũ @loi-cu', async ({ page, browser }, info) => {
  const { k } = await moPhong(page, browser, info, 'tien-len');
  const so = p => p.evaluate(() => __tbDiag().van);
  expect(await so(page)).toBe(1);
  await page.evaluate(() => Table.API.rematch());
  await expect(k.locator('#l-ready')).toBeVisible({ timeout: 15000 }); await cham(k, '#l-ready');
  await expect.poll(() => page.evaluate(() => __tbDiag().daSanSang), { timeout: 15000 }).toBe(1);
  await cham(page, '#l-start');
  await expect.poll(() => so(k), { timeout: 20000 }).toBe(2);
  expect(await so(page)).toBe(2); expect(page.loi).toEqual([]); expect(k.loi).toEqual([]);
});

/* 27/12: chủ web không thấy chức năng vì trang chủ chỉ có nút Xem, vào bằng Xem thì không có đường ngồi vào ghế máy */
test('từ trang chủ: phòng đang chơi có nút Thế chỗ; đang xem cũng bấm Vào chơi được @loi-cu', async ({ page, browser }, info) => {
  test.setTimeout(240000);
  const { ma } = await moPhong(page, browser, info);
  const { defaultBrowserType, ...u } = info.project.use, ctx = mo(await browser.newContext({ ...u, baseURL: 'http://localhost:8791' })); await C.chanNgoai(ctx);
  const p = C.nghe(await ctx.newPage()), tk = await C.taoTK('Tu Trang Chu'); await C.dangNhap(p, tk, '/index.html');
  await cham(p, '.pg-tab[data-tabk="rooms"]'); const dong = p.locator('#roomList .room-item', { hasText: ma });
  await expect(dong.locator('.room-act.sit')).toHaveText('Thế chỗ', { timeout: 30000 }); await expect(dong.locator('.room-act.watch')).toHaveText('Xem');
  await p.locator('#khoRoomsPanel').evaluate(e => scrollTo(0, e.getBoundingClientRect().top + scrollY - 130)); await ngu(500); await p.screenshot({ path: info.outputPath('tc-trang-chu.png') });
  /* đường 1: bấm Xem rồi bấm Vào chơi */
  await cham(p, dong.locator('.room-act.watch')); await expect(p.locator('body.ingame #tb-code')).toHaveText('Đang xem', { timeout: 25000 });
  await expect(p.locator('#tb-sit')).toBeVisible({ timeout: 10000 }); await ngu(800); await p.screenshot({ path: info.outputPath('tc-dang-xem.png') });
  await cham(p, p.locator('#tb-sit button')); await expect(p.locator('#tb-mbox')).toContainText('Ngồi thế chỗ máy', { timeout: 30000 }); await ngu(400); await p.screenshot({ path: info.outputPath('tc-chon-ghe.png') });
  await p.evaluate(() => [...document.querySelectorAll('#tb-mbox .tbtn')].pop().click());
  /* đường 2: về trang chủ, bấm Thế chỗ là tới thẳng bảng chọn ghế */
  await p.goto('/index.html'); await cham(p, '.pg-tab[data-tabk="rooms"]'); await cham(p, dong.locator('.room-act.sit'));
  await expect(p.locator('#tb-mbox')).toContainText('Ngồi thế chỗ máy', { timeout: 40000 }); await cham(p, p.locator('#tb-mbox [data-sit]').first());
  await expect.poll(() => ghe(p), { timeout: 20000 }).toBeGreaterThanOrEqual(0); await p.screenshot({ path: info.outputPath('tc-da-ngoi.png') });
  expect(p.loi).toEqual([]); expect(page.loi).toEqual([]);
});
