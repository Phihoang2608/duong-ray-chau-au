/* Chạm thật vào trang chủ: ảnh game, tên game, Tạo phòng, menu ba chấm, đăng nhập… Mỗi lần chạm chỉ làm một việc. */
const C = require('./lib/chung'); const { test, expect, cham, ngu, GAMES } = C;
const the = (p, g) => p.locator(`.g-card[data-gid="${g}"]`).first();
async function veNha(page) { await page.goto('/index.html'); await page.waitForFunction(() => window.PBG && PBG.authKnown, null, { timeout: 25000 }); await page.locator('.g-card').first().waitFor(); }

test('chưa đăng nhập: chạm ảnh game, đăng nhập xong vào ĐÚNG game đó dù danh sách đã vẽ lại @loi-cu', async ({ page }) => {
  const tk = await C.taoTK('Cham Anh'); await veNha(page); await cham(page, the(page, 'da-quy').locator('.g-cover')); await expect(page.locator('#pbg-login.open [data-f]')).toBeVisible();
  await page.evaluate(() => renderGames('')); /* phòng mở mới làm danh sách vẽ lại trong lúc đang gõ mật khẩu */ await C.dienDangNhap(page, tk); await page.waitForURL(/games\/da-quy\//, { timeout: 20000 }); await C.daVao(page, tk.uid); });

test('đóng khung đăng nhập, sau đó tự đăng nhập: không bị đẩy vào game đã bỏ ý định', async ({ page }) => {
  const tk = await C.taoTK('Doi Y'); await veNha(page); await cham(page, the(page, 'da-quy').locator('.g-cover')); await cham(page, '#pbg-login .close'); await expect(page.locator('#pbg-login.open')).toHaveCount(0); await page.evaluate(() => PBG.login()); await C.dienDangNhap(page, tk); await C.daVao(page, tk.uid); await ngu(1500); expect(page.url()).toContain('index.html'); });

test('đã đăng nhập: chạm ảnh, tên, Tạo phòng, Chơi với máy, Luật đều chạy đúng một lần @loi-cu', async ({ page }) => {
  const tk = await C.taoTK('Cham Nut'); await C.dangNhap(page, tk, '/index.html'); let n = 0; page.on('domcontentloaded', () => { if (/games\//.test(page.url())) n++; });
  for (const [chon, dich] of [[c => c.locator('.g-cover'), 'ảnh'], [c => c.locator('h3'), 'tên'], [c => c.locator('[data-do=create]'), 'Tạo phòng']]) { await veNha(page); n = 0; await cham(page, chon(the(page, 'tien-len'))); await expect.poll(() => page.url(), { timeout: 20000, message: 'chạm vào ' + dich + ' phải mở game' }).toMatch(/games\/tien-len\//); await C.daVao(page, tk.uid); expect(n, 'trang game chỉ mở một lần').toBe(1); }
  await veNha(page); await cham(page, the(page, 'tien-len').locator('.g-more')); await cham(page, '#gMenu [data-do=local]'); await page.waitForURL(/games\/tien-len\//); await C.daVao(page, tk.uid);
  await veNha(page); const tim = the(page, 'tien-len').locator('.g-heart'); await cham(page, tim); await ngu(500); expect(page.url()).toContain('index.html'); });

test('menu ba chấm của thẻ game: thanh địa chỉ co giãn, trang nhích nhẹ thì không tự tắt; cuộn đi thật thì tắt @loi-cu', async ({ page }) => {
  await veNha(page); await cham(page, the(page, 'tien-len').locator('.g-more')); const m = page.locator('#gMenu [data-do=local]'); await expect(m).toBeVisible(); await ngu(600); await page.evaluate(() => { window.__sk = []; for (const t of ['resize', 'scroll']) addEventListener(t, () => __sk.push(t)); }); const v = page.viewportSize(); await page.setViewportSize({ width: v.width, height: v.height - 80 }); await expect.poll(() => page.evaluate(() => __sk.includes('resize'))).toBe(true); const y0 = await page.evaluate(() => { const y = scrollY; scrollBy({ top: 15, behavior: 'instant' }); if (scrollY === y) scrollBy({ top: -15, behavior: 'instant' }); return y; }); expect(await page.evaluate(() => scrollY)).not.toBe(y0); await expect.poll(() => page.evaluate(() => __sk.includes('scroll'))).toBe(true); /* sự kiện phải thật sự tới trang rồi mới kết luận */ await ngu(200); await expect(m).toBeVisible(); await page.evaluate(() => scrollBy({ top: 400, behavior: 'instant' })); await expect(m).toBeHidden(); });

test('15 chạm dồn 6 lần vào một game: vào một lần, không lỗi', async ({ page }) => { const tk = await C.taoTK('Cham Don'); await C.dangNhap(page, tk, '/index.html'); let n = 0; page.on('request', r => { if (r.isNavigationRequest() && /games\/poker/.test(r.url())) n++; }); await cham(page, the(page, 'poker').locator('.g-cover'), { lan: 6 }); await page.waitForURL(/games\/poker\//); await C.daVao(page, tk.uid); await ngu(1500); expect(n, 'chỉ mở trang game một lần').toBe(1); expect(page.loi).toEqual([]); });

/* Chốt chống chạm dồn trước đây chỉ giữ 1,5 giây: mạng chậm hơn thế, người chơi sốt ruột chạm lại là trang game tải lại từ đầu */
test.describe(() => { test.use({ serviceWorkers: 'block' });
test('15b mạng chậm, 2 giây sau chạm lại đúng game đó: trang game không tải lại từ đầu @loi-cu', async ({ page }) => { const tk = await C.taoTK('Cham Lai'); await C.dangNhap(page, tk, '/index.html'); let n = 0; await page.route(/games\/poker\/(index\.html)?(#.*)?$/, async r => { if (r.request().isNavigationRequest()) { n++; await ngu(6000); } await r.continue().catch(() => {}); });
  const k = await cham(page, the(page, 'poker').locator('.g-cover')); await expect.poll(() => n, { message: 'chạm lần đầu phải mở game' }).toBe(1); await ngu(2000); await page.touchscreen.tap(k.x, k.y).catch(async () => page.mouse.click(k.x, k.y)); await page.waitForURL(/games\/poker\//); await C.daVao(page, tk.uid); expect(n, 'chỉ mở trang game một lần').toBe(1); });
});

test('mọi thẻ game trên trang chủ: giữa ảnh không bị lớp nào che, là nút HTML thật', async ({ page }) => {
  await page.goto('/index.html'); await page.locator('.g-card').first().waitFor(); const ds = await page.evaluate(() => GAMES.filter(g => g.ready).map(g => g.id)); expect(ds.length).toBeGreaterThan(30); const loi = [];
  for (const g of ds) { const o = the(page, g); if (!(await o.count())) { loi.push(g + ': không có thẻ'); continue; } await C.cuon(o.locator('.g-cover')); const k = await o.locator('.g-cover').evaluate(e => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { trong: e.contains(t), nut: !!(t && t.closest('button,a')) }; }); if (!k.trong || !k.nut) loi.push(g + ' ' + JSON.stringify(k)); } expect(loi).toEqual([]);
  for (const g of GAMES) expect(ds.includes(g) || (await page.evaluate(x => GAMES.some(y => y.id === x), g)), 'game chưa có trên trang chủ: ' + g).toBe(true); });

test('trang chủ: không lớp vô hình, nút trên màn hình đầu bấm được, thanh dưới chuyển được', async ({ page }) => {
  const tk = await C.taoTK('Nut Trang Chu'); await C.dangNhap(page, tk, '/index.html'); await ngu(2500); await C.donBang(page); await ngu(600); expect(await C.lopVoHinh(page)).toEqual([]); const k = await C.nutBiChe(page); test.info().annotations.push({ type: 'nut', description: JSON.stringify(k) }); expect(k.tong).toBeGreaterThan(5); expect(await C.cheSauCuon(page), 'cuộn tới vẫn bị che').toEqual([]); });

test.describe(() => { test.use({ serviceWorkers: 'block' });
test('khung đăng nhập: Đăng ký, Quên mật khẩu, quay lại, hiện mật khẩu, đóng đều chạm được', async ({ page }) => {
  await page.route(/sendOobCode/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '{"email":"a@vi-du.test"}' })); await veNha(page); await page.evaluate(() => PBG.login()); const L = '#pbg-login ';
  await cham(page, L + '[data-m=up]'); await expect(page.locator(L + '[data-p2]')).toBeVisible(); await cham(page, L + '[data-m=in]'); await page.locator(L + '[data-p]').fill('abc'); await cham(page, page.locator(L + '.show').first()); await expect(page.locator(L + '[data-p]')).toHaveAttribute('type', 'text');
  await cham(page, L + '[data-m=fg]'); await page.locator(L + '[data-e]').fill('a@vi-du.test'); await cham(page, L + 'button.main[type=submit]'); await expect(page.locator(L + '.err')).toContainText('Đã gửi link'); await cham(page, L + '[data-m=in]'); await cham(page, L + '.close'); await expect(page.locator('#pbg-login.open')).toHaveCount(0); });
});

/* 25/12: bảng hỏi vừa mở còn đang phóng to, nút xê dịch giữa lúc nhấn và lúc thả nên cú chạm trượt, bảng không đóng */
test('bảng hỏi rời ván: nút đứng yên ngay từ lúc bảng hiện, chạm liền là đóng', async ({ page }) => { const tk = await C.taoTK('Cham Nhanh'); await C.dangNhap(page, tk, '/games/co-ganh/'); await ngu(1200); await cham(page, '#br-go'); await expect.poll(() => page.evaluate(() => document.body.classList.contains('ingame')), { timeout: 20000 }).toBe(true); await ngu(2500); await C.donBang(page);
  const lech = await page.evaluate(async () => { document.querySelector('#tb-home').click(); const b = [...document.querySelectorAll('#tb-modal.show button')].find(x => /^Không/.test(x.textContent)), ds = []; for (const t = performance.now(); performance.now() - t < 450;) { const r = b.getBoundingClientRect(); ds.push([r.left, r.top, r.width]); await new Promise(requestAnimationFrame); } b.click(); return Math.max(...[0, 1, 2].map(i => Math.max(...ds.map(d => d[i])) - Math.min(...ds.map(d => d[i])))); }); expect(lech, 'nút xê dịch bao nhiêu điểm ảnh').toBeLessThan(1);
  const nut = page.locator('#tb-modal.show button').filter({ hasText: /^Không/ }).first(); for (let i = 0; i < 5; i++) { await cham(page, '#tb-home'); await cham(page, nut); await expect(page.locator('#tb-modal.show')).toHaveCount(0); } expect(page.loi).toEqual([]); });

/* 25/12: lúc trang vừa mở, danh sách trò bị vẽ lại dù không đổi gì; chạm đúng lúc đó là hụt */
test('trang chủ: danh sách trò không bị vẽ lại khi nội dung không đổi; tìm, lọc và yêu thích vẫn chạy', async ({ page }) => { await page.goto('/index.html'); await page.locator('.g-card[data-gid="da-quy"]').first().waitFor(); await page.evaluate(() => { window.__the = document.querySelector('.g-card[data-gid="phom"]'); }); await ngu(2500); expect(await page.evaluate(() => { renderGames(''); return window.__the.isConnected; }), 'vẫn là thẻ cũ').toBe(true);
  expect(await page.evaluate(() => { const dem = () => document.querySelectorAll('#gameList .g-card').length, a = dem(); renderGames('phỏm'); const b = dem(); renderGames('khongcotronay'); const c = dem(); renderGames(''); return [a > 30, b >= 1 && b < 5, c, dem() === a]; })).toEqual([true, true, 0, true]); });

/* 26/12: mở menu ba chấm ngay lúc vừa vào game, có hàng bị giấu hay chèn thêm sau đó, cả menu nhảy một hàng: ấn Pet lại trúng Luật chơi (iPhone, iPad) */
test('menu ba chấm đang mở: các hàng đứng yên, không thêm bớt; đóng lại rồi mở ra mới có đủ nút', async ({ page }) => {
  test.setTimeout(150_000); const tk = await C.taoTK('Menu Yen'); await C.dangNhap(page, tk, '/games/tien-len/');
  for (const g of ['tien-len', 'da-quy', 'bon-mau']) { await page.goto('/games/' + g + '/', { waitUntil: 'commit' }); await page.waitForSelector('#tb-menubtn'); await page.evaluate(() => new Promise(ok => { const m = () => { const b = document.querySelector('#tb-menubtn'); if (!b.onclick) return setTimeout(m, 20); b.click(); ok(); }; m(); })); /* đợi menu trượt mở xong rồi mới đo */ await page.evaluate(() => Promise.all(document.querySelector('#tb-dd').getAnimations().map(x => x.finished))); await ngu(150);
    const vt = () => page.evaluate(() => [...document.querySelectorAll('#tb-dd>*')].filter(e => getComputedStyle(e).display !== 'none').map(e => (e.id || e.className) + '@' + Math.round(e.getBoundingClientRect().top)).join(' ')); const dau = await vt(); for (let i = 0; i < 8; i++) { await ngu(400); expect(await vt(), g).toBe(dau); }
    await page.evaluate(() => document.querySelector('#tb-dd').classList.remove('open')); await expect(page.locator('#tb-dd #tb-pet')).toHaveCount(1, { timeout: 15000 }); await expect(page.locator('#tb-dd #tb-cv')).toHaveCount(1, { timeout: 15000 }); await expect(page.locator('#tb-dd #pbg-topfr')).toHaveCount(1); } });
