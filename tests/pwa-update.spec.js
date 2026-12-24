/* Cập nhật web khi người chơi đang đăng nhập; bộ nhớ đệm; mất mạng. Dùng máy chủ thử số 3 (đổi được phiên bản giữa chừng). */
const C = require('./lib/chung'); const { test, expect, cham, ngu } = C; const MC = 'http://localhost:8793';
test.describe.configure({ mode: 'serial' });
test.afterEach(async () => { await fetch(MC + '/__ctl/ngat?v=0'); });
const V = p => p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); const w = r && r.active; if (!w) return 0; return new Promise(ok => { const c = new MessageChannel(); c.port1.onmessage = e => ok(e.data.v); w.postMessage({ t: 'ver' }, [c.port2]); setTimeout(() => ok(-1), 3000); }); });
const coSW = p => expect.poll(() => V(p).catch(() => 0), { timeout: 25000, message: 'service worker chạy' }).toBeGreaterThan(400);

test('09 đang đăng nhập ở bản cũ (507), web lên bản mới: không mất phiên, không mất dữ liệu', async ({ page }, info) => {
  test.skip(!process.env.WEB_CU || info.config.workers > 3, 'cần thư mục bản cũ'); test.skip(!/iphone|android|may-tinh/.test(info.project.name)); await fetch(MC + '/__ctl/goc?v=cu'); try { const tk = await C.taoTK('Nang Cap'); await C.dangNhap(page, tk, MC + '/index.html'); await coSW(page); const v0 = await V(page); const truoc = await C.mocDuLieu(page, tk.uid);
    await fetch(MC + '/__ctl/goc?v=moi'); for (const u of ['/index.html', '/games/da-quy/', '/games/tien-len/', '/index.html', '/games/da-quy/']) { await page.goto(MC + u); await page.waitForFunction(x => window.PBG && PBG.user && PBG.user.uid === x, tk.uid, { timeout: 25000 }); await ngu(1500); expect(await page.locator('#pbg-login.open').count(), u).toBe(0); }
    await expect.poll(() => V(page), { timeout: 20000 }).toBeGreaterThan(v0); expect(await page.evaluate(async () => (await (await fetch('/core/account.js')).text()).includes('profUid'))).toBe(true); const sau = await C.mocDuLieu(page, tk.uid); expect(sau).toEqual(truoc); } finally { await fetch(MC + '/__ctl/goc?v=moi'); } });

test('09b phát hành bản mới lúc đang chơi: không tự tải lại, phiên và kho đăng nhập còn nguyên', async ({ page }) => {
  const tk = await C.taoTK('Dang Choi'); await C.dangNhap(page, tk, MC + '/games/tien-len/'); await coSW(page); await cham(page, '#br-go'); await expect.poll(() => page.evaluate(() => document.body.classList.contains('ingame'))).toBe(true); await page.evaluate(() => { window.__dau = 'con'; }); const v0 = await V(page); await fetch(MC + '/__ctl/tang'); await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update()); await expect.poll(() => V(page), { timeout: 20000 }).toBeGreaterThan(v0); await ngu(3000);
  expect(await page.evaluate(() => window.__dau)).toBe('con'); expect(await page.evaluate(() => document.body.classList.contains('ingame'))).toBe(true); await page.goto(MC + '/games/tien-len/'); await C.daVao(page, tk.uid); });

test('bộ nhớ đệm không chứa trả lời đăng nhập hay hồ sơ; chỉ giữ một bản trang + mã', async ({ page }) => {
  const tk = await C.taoTK('Bo Nho Dem'); await C.dangNhap(page, tk, MC + '/index.html'); await coSW(page); await page.reload(); await ngu(3000); const r = await page.evaluate(async () => { const o = { kho: await caches.keys(), la: [] }; for (const k of o.kho) for (const q of await (await caches.open(k)).keys()) if (!/\/__sdk\//.test(q.url) && (new URL(q.url).origin !== location.origin || /identitytoolkit|securetoken|firestore|users\//.test(q.url))) o.la.push(q.url); return o; }); expect(r.la).toEqual([]); expect(r.kho.filter(k => /^pbg-v/.test(k)).length).toBe(1); });

test('mất mạng, mở game chưa từng mở: báo mất mạng có nút Thử lại, không hiện trang chủ hỏng @loi-cu', async ({ page, context }, info) => {
  /* Firefox của Playwright: setOffline chặn luôn cả service worker, nên ngắt ở phía máy chủ */ const matMang = v => info.project.name === 'firefox' ? fetch(MC + '/__ctl/ngat?v=' + +v) : context.setOffline(v);
  await page.goto(MC + '/index.html'); await coSW(page); await page.reload(); await ngu(1500); await matMang(true); await page.goto(MC + '/games/chess/', { waitUntil: 'domcontentloaded' }).catch(() => {}); await expect(page.locator('body')).toContainText('Mất kết nối mạng', { timeout: 10000 }); await matMang(false); await cham(page, page.locator('button', { hasText: 'Thử lại' })); await expect(page.locator('#pbg-gate,#pbg-login,.tb-top').first()).toBeAttached({ timeout: 20000 }); });
