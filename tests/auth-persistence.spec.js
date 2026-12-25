/* Giữ đăng nhập: đóng mở trình duyệt, đăng xuất / đổi tài khoản, kho lưu bị treo, nhiều tab, không ghi đè hồ sơ. */
const os = require('os'), fs = require('fs'), path = require('path');
const C = require('./lib/chung'); const { test, expect, cham, ngu } = C;

async function trinhDuyetBen(info, thuMuc) { /* hồ sơ trình duyệt nằm trên đĩa: đóng hẳn rồi mở lại như người dùng thật */
  const u = info.project.use, B = { chromium: C.chromium, webkit: C.webkit, firefox: C.firefox }[u.browserName || u.defaultBrowserType];
  const ctx = await B.launchPersistentContext(thuMuc, { baseURL: 'http://localhost:8791', viewport: u.viewport, userAgent: u.userAgent, hasTouch: u.hasTouch, isMobile: u.isMobile, deviceScaleFactor: u.deviceScaleFactor, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
  await C.chanNgoai(ctx); return ctx; }

test('02 đăng nhập, đóng hẳn trình duyệt, mở lại 5 lần: vẫn đúng tài khoản, dữ liệu nguyên vẹn', async ({}, info) => {
  const tk = await C.taoTK('Mo Lai'); const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pbg-')); let ctx = await trinhDuyetBen(info, dir); let p = C.nghe(await ctx.newPage()); await C.dangNhap(p, tk);
  const truoc = await C.mocDuLieu(p, tk.uid); await ctx.close();
  for (let i = 0; i < 5; i++) { ctx = await trinhDuyetBen(info, dir); p = C.nghe(await ctx.newPage()); await p.goto(i % 2 ? '/games/tien-len/' : '/games/da-quy/'); await C.daVao(p, tk.uid); expect(await p.locator('#pbg-login.open').count()).toBe(0); await C.coHoSo(p, tk.ten); await ngu(800); await ctx.close(); }
  expect(await C.chup(tk.uid)).toEqual(truoc); fs.rmSync(dir, { recursive: true, force: true });
});

test('08 tự đăng xuất rồi đăng nhập tài khoản khác: không lẫn dữ liệu hai người @doi-chung', async ({ page }) => {
  const a = await C.taoTK('Nguoi A', { x: 4000 }), b = await C.taoTK('Nguoi B'); await C.dangNhap(page, a, '/index.html'); const a0 = await C.mocDuLieu(page, a.uid), b0 = await C.chup(b.uid);
  await C.dangXuat(page);
  await page.goto('/games/da-quy/'); await expect(page.locator('#pbg-login.open [data-f]')).toBeVisible();
  await C.dienDangNhap(page, b); await C.daVao(page, b.uid); await C.coHoSo(page, b.ten); await ngu(3000);
  const g = await page.evaluate(() => PBG.prog.G()); expect(g.xu).toBe(b0.xu); expect(g.rp).toBe(b0.rank);
  const b1 = await C.mocDuLieu(page, b.uid); for (const k of ['ten', 'avatar', 'xu', 'rank', 'xp', 'vatPham', 'ban', 'lichSu']) expect(b1[k], k).toEqual(b0[k]); expect(await C.chup(a.uid)).toEqual(a0);
});

test('đổi thẳng tài khoản A sang B ngay trên trang đang mở (tab khác vừa đổi): không ghi số của A vào B @loi-cu', async ({ page }) => {
  const a = await C.taoTK('Nguoi A', { x: 3000 }), b = await C.taoTK('Nguoi B'); await C.dangNhap(page, a, '/index.html'); const b0 = await C.chup(b.uid);
  await page.evaluate(t => PBG.auth.signInWithEmailAndPassword(t.email, t.pass).then(() => { try { PBG.prog.wallet(5, 'thu'); PBG.prog.G(); PBG.setGame('thử'); PBG.saveProf && PBG.prog.checkAch && PBG.prog.checkAch(); } catch (e) {} }).catch(() => {}), b);
  await expect.poll(() => page.evaluate(() => window.PBG && PBG.user && PBG.prof && PBG.prof.name).catch(() => null), { timeout: 20000 }).toBe('Nguoi B'); await ngu(16000);
  const b1 = await C.chup(b.uid); for (const k of ['ten', 'avatar', 'rank', 'xp', 'vatPham', 'ban', 'lichSu']) expect(b1[k], k).toEqual(b0[k]); expect(b1.xu).toBeGreaterThanOrEqual(b0.xu); expect(b1.xu).toBeLessThan(b0.xu + 50);
});

test('12 kho lưu của trình duyệt bị treo (lỗi iPhone đã gặp): vẫn vào được, mở lại 5 lần không phải đăng nhập lại @loi-cu', async ({ page, context }, info) => {
  test.skip(!/iphone|ipad/.test(info.project.name), 'chỉ iPhone/iPad cất phiên ở localStorage; máy khác có bài Thử lại riêng');
  const tk = await C.taoTK('Kho Treo'); await C.dangNhap(page, tk); await page.close(); await context.addInitScript(C.KHO_TREO);
  for (let i = 0; i < 5; i++) { const p = C.nghe(await context.newPage()); const t = Date.now(); await p.goto('/games/' + ['da-quy', 'tien-len', 'chess', 'ma-soi', 'duong-ray-chau-au'][i] + '/'); await C.daVao(p, tk.uid); expect(Date.now() - t).toBeLessThan(12000); await p.close(); }
});

test('12b máy khác mà kho bị treo: 12 giây có nút, bấm Thử lại là dùng được @loi-cu', async ({ page, context }, info) => {
  test.skip(/iphone|ipad/.test(info.project.name)); const tk = await C.taoTK('Kho Treo'); await context.addInitScript(C.KHO_TREO); await page.goto('/games/da-quy/');
  await expect(page.locator('#pbg-gate button')).toBeVisible({ timeout: 16000 }); await cham(page, '#pbg-gate button'); await C.dienDangNhap(page, tk); await C.daVao(page, tk.uid);
});

test('10 vá kho treo không chặn kho của phần khác và không sao chép mật khẩu', async ({ page }) => {
  const tk = await C.taoTK('Kho'); await C.dangNhap(page, tk);
  const r = await page.evaluate(async mk => { const khac = await new Promise(ok => { const q = indexedDB.open('kho-khac-thu', 1); q.onsuccess = () => { q.result.close(); ok(true); }; q.onerror = () => ok(false); }); let co = false; for (let i = 0; i < localStorage.length; i++) if (String(localStorage.getItem(localStorage.key(i))).includes(mk)) co = true; for (let i = 0; i < sessionStorage.length; i++) if (String(sessionStorage.getItem(sessionStorage.key(i))).includes(mk)) co = true; return { khac, co }; }, tk.pass);
  expect(r).toEqual({ khac: true, co: false });
});

test('UID để sẵn trên máy không thay được đăng nhập thật', async ({ page, context }) => {
  const tk = await C.taoTK('Gia Mao'); await context.addInitScript(u => { try { localStorage.setItem('pbg-uid', u); localStorage.setItem('pbg-rem', '1'); } catch (e) {} }, tk.uid);
  await page.goto('/games/da-quy/'); await expect(page.locator('#pbg-login.open [data-f]')).toBeVisible(); expect(await page.evaluate(() => PBG.user)).toBeNull(); expect(await page.locator('body.pbg-locked, #pbg-login.open').count()).toBeGreaterThan(0);
});

/* đợi ĐÚNG số cần thấy trên máy chủ (tối đa 60 giây) rồi đợi số đứng yên: máy thử chậm có lúc trang đứng 9 giây, lượt ghi tới sau 9,4 giây dù web không mất gì. Chỉ đổi cách đợi, không đổi điều phải đúng */
const doiDiem = async (uid, a) => { await expect.poll(async () => { const c = await C.chup(uid); return c.rank > a.rank && c.xp > a.xp; }, { timeout: 60000, message: 'rank và EXP của tab 2 lên máy chủ' }).toBe(true); let t = await C.chup(uid); for (let i = 0; i < 12; i++) { await ngu(1500); const n = await C.chup(uid); if (JSON.stringify(n) === JSON.stringify(t)) return n; t = n; } return t; };
test('13 hai tab cùng tài khoản: tab cũ không ghi đè tiến độ của tab mới @loi-cu', async ({ page, context }) => { test.setTimeout(240000);
  const tk = await C.taoTK('Hai Tab'); await C.dangNhap(page, tk, '/index.html'); await C.mocDuLieu(page, tk.uid); const t2 = C.nghe(await context.newPage()); await t2.goto('/index.html'); await C.daVao(t2, tk.uid); await C.coHoSo(t2, tk.ten); await ngu(3500); const a = await C.chup(tk.uid);
  /* tab 2 chơi xong một ván online thắng: rank, chuỗi, nhiệm vụ đổi */
  await t2.evaluate(() => PBG.prog.onGame({ win: true, online: true, n: 4, mins: 12, game: 'tien-len', title: 'Tiến Lên' })); const b = await doiDiem(tk.uid, a); expect(b.rank).toBeGreaterThan(a.rank); expect(b.xp).toBeGreaterThan(a.xp);
  /* tab 1 (mở từ trước, số cũ) làm một việc nhỏ rồi lưu */
  await page.bringToFront(); await page.evaluate(() => PBG.prog.onRound({ win: false, online: false, title: 'thử', game: 'poker' })); await ngu(16000); const c = await C.chup(tk.uid);
  expect(c.rank).toBeGreaterThanOrEqual(b.rank); expect(c.xp).toBeGreaterThanOrEqual(b.xp); expect(c.xu).toBeGreaterThanOrEqual(b.xu); expect(c.nhiemVu).toEqual(b.nhiemVu); expect(c.vatPham).toEqual(b.vatPham);
});

/* dựng đúng lúc hai tab ghi xen nhau: tab 1 đã đọc số cũ, lệnh ghi của nó tới máy chủ SAU khi tab 2 lưu xong EXP */
for (const [ten, viec] of [['tab cũ chỉ đổi một mục khác', () => { PBG.prog.G().thu13 = 1; }], ['cả hai tab cùng được cộng EXP', () => { PBG.prog.onRound({ win: true, online: true, title: 'thử', game: 'poker' }); }]]) test('13b hai tab ghi xen nhau (' + ten + '): không mất EXP, xu, rank của tab nào', async ({ page, context }) => { test.setTimeout(240000);
  const tk = await C.taoTK('Hai Tab Xen'); await C.dangNhap(page, tk, '/index.html'); await C.mocDuLieu(page, tk.uid); const t2 = C.nghe(await context.newPage()); await t2.goto('/index.html'); await C.daVao(t2, tk.uid); await C.coHoSo(t2, tk.ten); await ngu(3500); const a = await C.chup(tk.uid);
  const them = await page.evaluate(v => { const D = firebase.firestore.DocumentReference.prototype, o = D.set; let mo; window.__cho = new Promise(ok => { mo = ok; }); window.__mo = mo; window.__giu = 0; D.set = function (...x) { if (!x[0] || !x[0].prog) return o.apply(this, x); window.__giu++; return window.__cho.then(() => o.apply(this, x)); }; const x0 = PBG.prog.G().xp; (0, eval)('(' + v + ')')(); return PBG.prog.G().xp - x0; }, viec.toString());
  await t2.evaluate(() => PBG.prog.onGame({ win: true, online: true, n: 4, mins: 12, game: 'tien-len', title: 'Tiến Lên' }));
  await doiDiem(tk.uid, a); await expect.poll(() => page.evaluate(() => window.__giu), { timeout: 60000, message: 'tab 1 đang giữ một lệnh ghi' }).toBeGreaterThan(0); await ngu(2500);
  const b = await C.chup(tk.uid); expect(b.rank).toBeGreaterThan(a.rank); await page.evaluate(() => window.__mo());
  await ngu(16000); await expect.poll(async () => (await C.chup(tk.uid)).xp, { timeout: 45000, message: 'EXP của cả hai tab' }).toBe(b.xp + them); await ngu(3000); const c = await C.chup(tk.uid); expect(c.xp).toBe(b.xp + them); expect(c.rank).toBeGreaterThanOrEqual(b.rank); expect(c.xu).toBeGreaterThanOrEqual(b.xu); expect(c.nhiemVu).toEqual(b.nhiemVu);
  for (const p of [page, t2]) await expect.poll(() => p.evaluate(() => PBG.prog.G().xp), { timeout: 45000 }).toBe(c.xp);
});

test.describe(() => { test.use({ serviceWorkers: 'block' }); /* WebKit chỉ cho chặn mạng khi không có service worker */
/* đang thắng ván mà đường ĐỌC máy chủ nghẽn (bài 13 thỉnh thoảng hỏng trên ipad): có mạng lại là điểm tự lên, không phải đợi ván sau */
test('13c tab khác vừa lưu, đọc máy chủ bị nghẽn đúng lúc thắng ván: có mạng lại thì rank, EXP tự lên máy chủ', async ({ page, context }) => { test.setTimeout(240000);
  const tk = await C.taoTK('Doc Nghen'); await C.dangNhap(page, tk, '/index.html'); const a = await C.mocDuLieu(page, tk.uid); let chan = true;
  await context.route(/127\.0\.0\.1:8080/, r => chan && /Listen|batchGet|runQuery/i.test(r.request().url()) ? r.abort() : r.continue());
  await page.evaluate(u => { localStorage.setItem('pbg-pv:' + u, 'tab-khac'); PBG.prog.onGame({ win: true, online: true, n: 4, mins: 12, game: 'tien-len', title: 'Tiến Lên' }); }, tk.uid);
  await ngu(15000); const g = await page.evaluate(() => ({ rp: PBG.prog.G().rp, xp: PBG.prog.G().xp })); expect(g.rp).toBeGreaterThan(a.rank); chan = false;
  await expect.poll(async () => { const c = await C.chup(tk.uid); return [c.rank, c.xp]; }, { timeout: 90000, message: 'rank và EXP tự lên máy chủ' }).toEqual([g.rp, g.xp]);
});
test('máy chủ hồ sơ không trả lời: không tạo tài khoản mới, không ghi tên trống, có mạng lại là đúng như cũ @loi-cu', async ({ page, context }) => {
  const tk = await C.taoTK('Giu Ten'); const a = await C.chup(tk.uid); await page.clock.install(); let chan = true;
  await context.route(/127\.0\.0\.1:8080/, r => chan && /Listen|batchGet|runQuery/i.test(r.request().url()) ? r.abort() : r.continue());
  await page.goto('/games/da-quy/'); await C.dienDangNhap(page, tk); await C.daVao(page, tk.uid); for (let i = 0; i < 10; i++) { await page.clock.runFor(20_000); await ngu(200); }
  chan = false; for (let i = 0; i < 6; i++) { await page.clock.runFor(20_000); await ngu(700); }
  const b = await C.chup(tk.uid); for (const k of ['ten', 'avatar', 'xu', 'rank', 'xp', 'vatPham', 'ban', 'lichSu', 'van']) expect(b[k], k).toEqual(a[k]);
});
});

test('tài khoản mới tinh: tạo hồ sơ đúng một lần, đúng tên đã đặt', async ({ page }) => {
  await page.goto('/games/da-quy/'); await cham(page, '#pbg-login [data-m=up]'); const email = 'moi' + Date.now() + '@vi-du.test';
  for (const [k, v] of [['[data-n]', 'Ten Toi Chon'], ['[data-e]', email], ['[data-p]', 'mat-khau-gia-1'], ['[data-p2]', 'mat-khau-gia-1']]) { await cham(page, '#pbg-login ' + k); await page.locator('#pbg-login ' + k).fill(v); }
  await cham(page, '#pbg-login button.main[type=submit]'); await C.coHoSo(page, 'Ten Toi Chon'); await ngu(2500); const uid = await page.evaluate(() => PBG.user.uid); const d = await C.doc('users/' + uid); expect(d.name).toBe('Ten Toi Chon'); expect(d.avatar).toMatch(/^a:/); expect(d.createdAt).toBeGreaterThan(1e12);
});

test('08b đăng xuất rồi mở lại web: vẫn là đã đăng xuất', async ({ page }) => {
  const tk = await C.taoTK('Ra Han'); await C.dangNhap(page, tk, '/index.html'); await C.dangXuat(page);
  await page.goto('/games/da-quy/'); await expect(page.locator('#pbg-login.open [data-f]')).toBeVisible(); await page.reload(); await expect(page.locator('#pbg-login.open [data-f]')).toBeVisible();
});
