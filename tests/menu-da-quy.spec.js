/* Menu ba chấm của Thương Nhân Đá Quý: chỉ hiện mục bấm được, và bấm mục nào cũng phải có việc xảy ra. Lỗi cũ 26/12: "Tin nhắn" bấm không mở gì, "Chat trong phòng" hiện cả khi không có chat. */
const C = require('./lib/chung'), fs = require('fs'), path = require('path'); const { test, expect, cham, ngu } = C;
const ANH = path.join(__dirname, 'bao-cao', 'anh-menu'); const anh = async (p, info, ten) => { fs.mkdirSync(ANH, { recursive: true }); await p.screenshot({ type: 'jpeg', quality: 62, path: path.join(ANH, info.project.name + '-' + ten + '.jpg') }).catch(() => {}); };
const DS = '#dq-options>button', chuMuc = p => p.locator(DS).evaluateAll(L => L.map(b => b.lastChild.textContent.trim()));
/* phòng để lâu không ai đi thì web hiện thanh "Đồng bộ lại" đè lên nút ba chấm: bấm nút của nó như người chơi rồi mới mở menu */
const boThanh = async p => { const b = p.locator('#tb-stall button'); if (await b.count()) { await b.click({ timeout: 3000 }).catch(() => {}); await ngu(300); } };
const mo = async p => { await boThanh(p); if (await p.locator('#dq-options').isHidden()) await cham(p, '#dq-more'); await expect(p.locator('#dq-options')).toBeVisible(); };
const bam = async (p, chu) => { await mo(p); await cham(p, p.locator(DS).filter({ hasText: chu })); await expect(p.locator('#dq-options')).toBeHidden(); };
/* vào bàn rồi còn màn tung xúc xắc chọn lượt phủ lên vài giây: đợi nó tự đóng như người chơi */
const vaoBan = async p => { await expect(p.locator('body.ingame #dq .dqwrap')).toHaveCount(1, { timeout: 30_000 }); await ngu(1200); await expect(p.locator('#dice-ov')).toHaveCount(0, { timeout: 25_000 }); };
const nguoiKhac = async (browser, info, ten) => { const { defaultBrowserType, ...u } = info.project.use; const tk = await C.taoTK(ten), ctx = await browser.newContext({ ...u, baseURL: 'http://localhost:8791' }); await C.chanNgoai(ctx); const p = C.nghe(await ctx.newPage()); await C.dangNhap(p, tk, '/index.html'); return { ctx, p }; };
const maXem = p => expect.poll(() => p.evaluate(() => window.PBG && PBG.xemMa || ''), { timeout: 20_000 }).toMatch(/^[A-Z0-9]{4,6}$/).then(() => p.evaluate(() => PBG.xemMa));
const xem = async (p, ma) => { await p.goto('/games/da-quy/#s-' + ma); await vaoBan(p); await expect(p.locator('body')).toHaveClass(/\bxem\b/); await ngu(1500); await C.donBang(p); };
const LAM = {
  'Toàn màn hình': async (p, { nhieuCuaSo }) => { await p.evaluate(() => { window.__fe = 0; document.addEventListener('fullscreenerror', () => __fe++); }); await bam(p, 'Toàn màn hình');
    /* Firefox trong máy thử, khi mở nhiều cửa sổ cùng lúc, từ chối toàn màn hình ("not in the currently focused tab", đo 27/12, bản web cũ cũng vậy). Khi đó phải hiện hướng dẫn chứ không im lặng. Chơi một cửa sổ (M1) vẫn phải bật được thật. */
    if (nhieuCuaSo && await p.evaluate(() => /Firefox/.test(navigator.userAgent))) { await ngu(1500); if (await p.evaluate(() => __fe > 0)) { await expect(p.locator('#tb-modal.show')).toContainText('Chơi toàn màn hình'); await cham(p, '#tb-mbox .tb-grid button'); await expect(p.locator('#tb-modal.show')).toHaveCount(0); return; } }
    await expect.poll(() => p.evaluate(() => !!(document.fullscreenElement || document.webkitFullscreenElement))).toBe(true); await ngu(700); await bam(p, 'Thu nhỏ'); await expect.poll(() => p.evaluate(() => !!(document.fullscreenElement || document.webkitFullscreenElement))).toBe(false); await ngu(700); },
  'Cài đặt': async (p, { xem, chua, anhTen, info }) => { await bam(p, 'Cài đặt'); await expect(p.locator('.cd-ov.show .cd-win')).toBeVisible(); await expect(p.locator('.cd-ov .dq-cd')).toHaveCount(xem ? 0 : 1); await ngu(300); if (anhTen) await anh(p, info, anhTen); const g = p.locator('.cd-ov .dq-cd'), sw = t => g.locator('.cd-sw[aria-label="' + t + '"]'), ls = k => p.evaluate(x => localStorage.getItem(x), k);
    if (!xem) { for (const v of ['0', '1']) { await cham(p, sw('Tin cổ vũ')); expect(await ls('pbg-co-vu')).toBe(v); await expect(sw('Tin cổ vũ')).toHaveAttribute('aria-checked', String(v === '1')); }
      if (!chua) for (const v of ['0', '1']) { await cham(p, sw('Cho người khác xem')); expect(await ls('pbg-xem')).toBe(v); await expect(sw('Cho người khác xem')).toHaveAttribute('aria-checked', String(v === '1')); } }
    /* gạt nút chung thì bảng vẽ lại: phần "Trong ván" phải còn, và chỉ có một */
    await cham(p, p.locator('.cd-ov .cd-sw[aria-label="Âm thanh"]')); expect(await p.evaluate(() => PBGcd.get('am'))).toBe(0); await expect(g).toHaveCount(xem ? 0 : 1); await cham(p, p.locator('.cd-ov .cd-sw[aria-label="Âm thanh"]')); expect(await p.evaluate(() => PBGcd.get('am'))).toBe(1); await expect(g).toHaveCount(xem ? 0 : 1);
    await cham(p, '.cd-ov .cd-x'); await expect(p.locator('.cd-ov.show')).toHaveCount(0); },
  'Lịch sử ván': async p => { await bam(p, 'Lịch sử ván'); await expect(p.locator('#tb-modal.show')).toContainText('Lịch sử ván'); await cham(p, '#tb-mbox .tb-grid button'); await expect(p.locator('#tb-modal.show')).toHaveCount(0); },
  'nut-nhan-tin': async p => { await cham(p, '#dq-nhan'); await expect(p.locator('#tb-chat.show')).toBeVisible(); await cham(p, '#tb-chatx'); await expect(p.locator('#tb-chat.show')).toHaveCount(0); },
  'Quản lý phòng': async p => { await bam(p, 'Quản lý phòng'); await expect(p.locator('#tb-modal.show')).toContainText('Quản lý phòng'); await cham(p, p.locator('#tb-mbox .tb-grid button').last()); await expect(p.locator('#tb-modal.show')).toHaveCount(0); },
  'Bật mic': async p => { await p.evaluate(() => { window.__t = []; new MutationObserver(m => m.forEach(x => x.addedNodes.forEach(n => __t.push(n.textContent)))).observe(document.getElementById('tb-toast'), { childList: true }); }); await bam(p, 'Bật mic'); await expect.poll(() => p.evaluate(() => __t.some(x => /mic/i.test(x))), { message: 'bấm mic phải có lời báo: đang bật, hoặc vì sao không bật được' }).toBe(true); await mo(p); if ((await chuMuc(p)).includes('Tắt mic')) await bam(p, 'Tắt mic'); },
  'Tắt loa': async p => { await bam(p, 'Tắt loa'); expect(await p.evaluate(() => localStorage.getItem('pbgv-listen'))).toBe('0'); await bam(p, 'Bật loa'); expect(await p.evaluate(() => localStorage.getItem('pbgv-listen'))).toBe('1'); },
  'Luật chơi': async p => { await bam(p, 'Luật chơi'); await expect(p.locator('#tb-rpage')).toBeVisible(); await expect(p.locator('#tb-rpage .dq-hoi')).toHaveCount(1); await cham(p, '#tb-rpage .dq-hoi button'); await expect(p.locator('.hp-w.show')).toBeVisible(); await expect(p.locator('#tb-rpage')).toBeHidden(); await ngu(300); await cham(p, '.hp-w [data-x]'); await expect(p.locator('.hp-w.show')).toHaveCount(0); await bam(p, 'Luật chơi'); await expect(p.locator('#tb-rpage .dq-hoi')).toHaveCount(1); await cham(p, '#tb-rpage .x'); await expect(p.locator('#tb-rpage')).toBeHidden(); }
};
/* Hiệu ứng: 3 mức bấm thẳng trong menu, và nút Giảm lag nằm ngoài. Hai chỗ luôn khớp nhau, nút ngoài không dài ngắn khi đổi */
const LOP = { full: [], lite: ['dqlite'], off: ['dqlite', 'dqoff'] };
const dungMuc = async (p, k) => { expect(await p.evaluate(() => localStorage.getItem('dq-fx'))).toBe(k); expect(await p.evaluate(() => (document.documentElement.className.match(/dqoff|dqlite/g) || []).sort())).toEqual(LOP[k]); await expect(p.locator('#dq-nhe')).toHaveAttribute('aria-pressed', String(k === 'off')); };
const hieuUng = async p => { const co = () => p.locator('#dq-nhe').evaluate(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join(); }); const c0 = await co();
  for (const k of ['full', 'off', 'lite', 'full']) { await mo(p); await cham(p, '#dq-options [data-fx=' + k + ']'); await expect(p.locator('#dq-options')).toBeVisible(); await expect(p.locator('#dq-options [data-fx][aria-pressed=true]')).toHaveCount(1); await expect(p.locator('#dq-options [data-fx=' + k + ']')).toHaveAttribute('aria-pressed', 'true'); await dungMuc(p, k); }
  await cham(p, '#dq-nhe'); await expect(p.locator('#dq-options')).toBeHidden(); await dungMuc(p, 'off'); expect(await co()).toBe(c0); await cham(p, '#dq-nhe'); await dungMuc(p, 'full'); /* về đúng mức trước đó */ await mo(p); await cham(p, '#dq-options [data-fx=lite]'); await cham(p, '#dq-more', { cho: false }); await expect(p.locator('#dq-options')).toBeHidden(); };
const soat = async (p, info, cho, o = {}) => {
  await p.bringToFront(); /* Firefox chỉ cho cửa sổ đang ở trước bật toàn màn hình */
  await C.donBang(p); await mo(p); await ngu(200); if (o.anhMenu) await anh(p, info, o.anhMenu); const co = await p.evaluate(() => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled)), L = await chuMuc(p);
  expect(L, 'đúng các mục cần trong tình huống này').toEqual(co ? ['Toàn màn hình', ...cho] : cho);
  const tran = await p.locator('#dq-options').evaluate(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && e.scrollHeight <= e.clientHeight + 1; }); expect(tran, 'menu nằm gọn trong màn hình, không phải cuộn').toBe(true);
  await test.step('hiệu ứng và nút Giảm lag', () => hieuUng(p));
  for (const m of L) { expect(LAM[m], 'mục "' + m + '" có bài thử').toBeTruthy(); await test.step(m, () => LAM[m](p, { info, ...o })); }
  expect(p.loi).toEqual([]); };

test('M1 đang chơi với máy: mục nào cũng bấm được', async ({ page }, info) => { test.setTimeout(240_000);
  await C.dangNhap(page, await C.taoTK('Choi May'), '/games/da-quy/');
  await cham(page, '#br-go'); await vaoBan(page); await ngu(2500); await soat(page, info, ['Cài đặt', 'Lịch sử ván', 'Luật chơi'], { anhMenu: '1-choi-voi-may', anhTen: '5-cai-dat' }); });

test('M2 xem ván với máy: không còn "Tin nhắn", không có "Chat trong phòng" bấm không ăn', async ({ page, browser }, info) => { test.setTimeout(240_000);
  await C.dangNhap(page, await C.taoTK('Nguoi Choi'), '/games/da-quy/'); await cham(page, '#br-go'); await vaoBan(page); const ma = await maXem(page), k = await nguoiKhac(browser, info, 'Nguoi Xem'); await xem(k.p, ma);
  await soat(k.p, info, ['Cài đặt', 'Lịch sử ván', 'Luật chơi'], { nhieuCuaSo: true, xem: true, anhMenu: '2-xem-van-voi-may', anhTen: '6-cai-dat-nguoi-xem' }); await k.ctx.close(); });

test('M3 phòng online: chủ phòng, khách và người xem đều có đúng mục của mình', async ({ page, browser }, info) => { test.setTimeout(420_000);
  const MA = 'M' + Math.random().toString(36).replace(/[^a-z2-9]/g, '').slice(0, 3).toUpperCase().padEnd(3, 'K'); await C.dangNhap(page, await C.taoTK('Chu Phong'), '/games/da-quy/'); await page.goto('/index.html'); await page.goto('/games/da-quy/#mk-' + MA); await expect(page.locator('.tb-lobby')).toBeVisible({ timeout: 25_000 });
  const k = await nguoiKhac(browser, info, 'Khach'); await k.p.goto('/games/da-quy/#p-' + MA); await cham(k.p, '#j-go'); await expect(page.locator('.tb-lobby')).toContainText('Khach', { timeout: 20_000 }); await cham(page, '#l-start'); await vaoBan(page); await vaoBan(k.p); await ngu(3500);
  const x = await nguoiKhac(browser, info, 'Khan Gia'); await xem(x.p, MA);
  await test.step('người xem', () => soat(x.p, info, ['Cài đặt', 'Lịch sử ván', 'Luật chơi'], { nhieuCuaSo: true, xem: true, anhMenu: '4-xem-phong-online' }));
  /* trước bước chủ phòng: bước đó tắt thử "Cho người khác xem" nên người xem bị ngắt đúng như thiết kế */
  await test.step('nút nhắn tin trên thanh đầu: ai cũng có', async () => { for (const p of [page, k.p, x.p]) await LAM['nut-nhan-tin'](p); });
  await test.step('chủ phòng', () => soat(page, info, ['Cài đặt', 'Lịch sử ván', 'Quản lý phòng', 'Bật mic', 'Tắt loa', 'Luật chơi'], { nhieuCuaSo: true, anhMenu: '3-choi-online' }));
  await test.step('khách', () => soat(k.p, info, ['Cài đặt', 'Lịch sử ván', 'Bật mic', 'Tắt loa', 'Luật chơi'], { nhieuCuaSo: true, chua: true }));
  await x.ctx.close(); await k.ctx.close(); });

test('M5 giảm lag nhớ qua lần mở sau, bàn chơi không còn hoạt ảnh nào chạy', async ({ page }, info) => { test.setTimeout(120_000);
  await C.dangNhap(page, await C.taoTK('May Yeu'), '/games/da-quy/'); await cham(page, '#br-go'); await vaoBan(page); await ngu(2500); await C.donBang(page); await cham(page, '#dq-nhe'); await dungMuc(page, 'off'); await ngu(400); await anh(page, info, '8-giam-lag-dang-bat');
  await ngu(2500); expect(await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && a.effect && a.effect.target && a.effect.target.closest('#dq')).length), 'hoạt ảnh còn chạy trên bàn').toBe(0);
  await page.reload(); await page.waitForFunction(() => window.DQfx); expect(await page.evaluate(() => DQfx.get())).toBe('off'); await expect(page.locator('#dq-nhe')).toHaveAttribute('aria-pressed', 'true'); expect(page.loi).toEqual([]); });

test('M4 menu và bảng Cài đặt vừa mọi cỡ màn hình', async ({ page }, info) => { test.skip(info.project.name !== 'may-tinh', 'tự đổi cỡ màn hình, chạy một lần là đủ'); test.setTimeout(150_000);
  await C.dangNhap(page, await C.taoTK('Do Man Hinh'), '/games/da-quy/'); await cham(page, '#br-go'); await vaoBan(page); await ngu(2500); const loi = [];
  for (const [w, h] of [[1280, 500], [1366, 600], [1366, 650], [1366, 768], [1920, 1080], [360, 640], [390, 844], [844, 390], [740, 360]]) { await page.setViewportSize({ width: w, height: h }); await ngu(500); await C.donBang(page); await mo(page); for (const b of await page.locator('#dq-options button').all()) { const k = await C.trung(b); if (!k.ok) loi.push(`${w}x${h}: ${await b.textContent()} bị che bởi ${k.che}`); }
    const r = await page.locator('#dq-options').evaluate(e => { const q = e.getBoundingClientRect(); return q.left < 0 || q.right > innerWidth || q.bottom > innerHeight || e.scrollHeight > e.clientHeight + 1; }); if (r) loi.push(`${w}x${h}: menu tràn`); for (const q of ['#dq-nhe', '#dq-home', '#dq-more']) { const k = await C.trung(page.locator(q)); if (!k.ok) loi.push(`${w}x${h}: ${q} bị che bởi ${k.che}`); } const ten = await page.locator('#dq-nav>span').evaluate(e => e.scrollWidth - e.clientWidth); if (ten > 1) console.log(`tên trò bị cắt ${ten}px ở ${w}x${h}`); if (w === 1366 && h === 768 || w === 844 || w === 360) await anh(page, info, `7-menu-${w}x${h}`);
    await bam(page, 'Cài đặt'); await expect(page.locator('.cd-ov.show .dq-cd')).toBeVisible(); for (const q of ['.cd-ov .cd-x', '.cd-ov .cd-ft .pri']) { const k = await C.trung(page.locator(q)); if (!k.ok) loi.push(`${w}x${h}: ${q} bị che bởi ${k.che}`); } const t = await page.locator('.cd-ov .cd-bd').evaluate(e => e.scrollWidth - e.clientWidth); if (t > 1) loi.push(`${w}x${h}: Cài đặt tràn ngang ${t}px`); await cham(page, '.cd-ov .cd-x'); }
  expect(loi).toEqual([]); expect(page.loi).toEqual([]); });
