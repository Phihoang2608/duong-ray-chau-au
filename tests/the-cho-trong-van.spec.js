/* 29/12: Phi muốn thế chỗ TRONG ván (bấm Xem rồi mới thế chỗ), không có nút Thế chỗ ở danh sách phòng ngoài trang chủ,
   và hỏi: khi có người thế chỗ thì chủ phòng có bị văng ra không. Bài này thử thật với nhiều máy (mỗi máy một trình duyệt riêng). */
const C = require('./lib/chung.js'), { test, expect, ngu, cham } = C, fs = require('fs'), path = require('path');
const RA = process.env.ANH_RA || path.join(__dirname, 'bao-cao', 'the-cho'); fs.mkdirSync(RA, { recursive: true });
const anh = (p, info, ten) => p.screenshot({ path: path.join(RA, info.project.name + '-' + ten + '.png') }).catch(() => {});
const MO = []; test.afterEach(async () => { for (const c of MO.splice(0)) await c.close().catch(() => {}); });
const may = async (browser, info) => { const { defaultBrowserType, ...u } = info.project.use; const ctx = await browser.newContext({ ...u, baseURL: 'http://localhost:8791' }); MO.push(ctx); await C.chanNgoai(ctx); return { ctx, p: C.nghe(await ctx.newPage()) }; };
const dg = p => p.evaluate(() => { const d = __tbDiag(); return { MODE: d.MODE, ME: d.ME, LOBBY: d.LOBBY, v: (window.__S && __S.v) || 0, ingame: document.body.classList.contains('ingame'), roiRa: /máy khác|mời ra khỏi|Mất kết nối phòng/.test(document.body.innerText) }; });
const maMoi = () => 'T' + Math.random().toString(36).replace(/[^a-z2-9]/g, '').slice(0, 3).toUpperCase().padEnd(3, 'K');

/* ghi hình hai máy cạnh nhau: chụp đều đặn từng máy, ghép thành video ở bước sau */
function quay(info, ten, A, B) { const d = path.join(RA, 'khung-' + info.project.name + '-' + ten); fs.mkdirSync(d, { recursive: true }); let i = 0, chay = true;
  const chup = async (P, n, k) => { const f = path.join(d, n + '-' + k + '.jpg'); try { await P.screenshot({ path: f, type: 'jpeg', quality: 70, timeout: 1200 }); } catch (e) { const t = path.join(d, String(i - 2).padStart(4, '0') + '-' + k + '.jpg'); if (fs.existsSync(t)) fs.copyFileSync(t, f); } };
  const vong = (async () => { while (chay) { const n = String(i++).padStart(4, '0'); await Promise.all([chup(A, n, 'a'), chup(B, n, 'b')]); await ngu(450); } })();
  return async () => { chay = false; await vong; }; }

/* chủ phòng mở phòng Thương Nhân Đá Quý với 2 máy rồi bắt đầu */
async function moPhong(browser, info, ten = 'Chu Phong') {
  const tk = await C.taoTK(ten), A = await may(browser, info), MA = maMoi();
  await C.dangNhap(A.p, tk, '/games/da-quy/'); await A.p.goto('/index.html'); await A.p.goto('/games/da-quy/#mk-' + MA);
  await expect(A.p.locator('.tb-lobby')).toBeVisible({ timeout: 25000 });
  for (let i = 0; i < 2; i++) { await cham(A.p, A.p.locator('[data-wr="add"]').first()); await ngu(500); }
  await cham(A.p, '#l-start'); await expect(A.p.locator('body.ingame')).toHaveCount(1, { timeout: 25000 });
  return { tk, A, MA };
}
async function vaoXem(B, MA) {
  await B.p.goto('/index.html'); await cham(B.p, '.pg-tab[data-tabk="rooms"]');
  const dong = B.p.locator('#roomList .room-item', { hasText: MA }); await expect(dong.locator('.room-act.watch')).toHaveText('Xem', { timeout: 30000 });
  return dong;
}
const ngoi = async p => { await cham(p, p.locator('#tb-sit button')); await expect(p.locator('#tb-mbox')).toContainText('Ngồi thế chỗ máy', { timeout: 30000 }); await cham(p, p.locator('#tb-mbox [data-sit]').first()); };

test('T1 danh sách phòng: không còn nút Thế chỗ, ảnh nhỏ đúng ảnh game; vào Xem rồi thế chỗ, chủ phòng KHÔNG bị văng', async ({ browser }, info) => {
  test.setTimeout(240000);
  const { A, MA } = await moPhong(browser, info); const d0 = await dg(A.p); expect(d0.MODE).toBe('host');
  const B = await may(browser, info), tkB = await C.taoTK('Nguoi The Cho'); await C.dangNhap(B.p, tkB, '/index.html');
  const dong = await vaoXem(B, MA);
  await expect(dong.locator('.room-act.sit')).toHaveCount(0); await expect(dong).not.toContainText('Thế chỗ');
  /* ảnh nhỏ: là ảnh thật của game, phủ kín khung */
  const tb = await dong.locator('.room-thumb').evaluate(e => { const m = e.querySelector('img,video'), r = m.getBoundingClientRect(), k = e.getBoundingClientRect(); return { the: m.tagName, nap: m.tagName === 'IMG' ? m.complete && m.naturalWidth > 0 : true, kin: Math.abs(r.width - k.width) < 1.5 && Math.abs(r.height - k.height) < 1.5, src: m.getAttribute('src') }; });
  expect(tb).toMatchObject({ the: 'IMG', kin: true }); await expect.poll(() => dong.locator('.room-thumb img').evaluate(m => m.complete && m.naturalWidth > 0), { timeout: 15000 }).toBe(true);
  /* mọi game: ảnh nhỏ ở danh sách phòng không còn là video (video nhỏ chỉ hiện một góc tối) */
  expect(await B.p.evaluate(() => GAMES.filter(g => g.ready && THUMBS[g.id] && /^\s*<video/.test(roomThumb(g.id))).map(g => g.id))).toEqual([]);
  /* chèn thêm mấy phòng mẫu (ba game có ảnh động + một phòng tắt cho xem) để soát bằng mắt */
  await B.p.evaluate(() => { const t = Date.now(); [['ganh-xiec', 'GXAA', 1], ['duong-ray-chau-au', 'DRAA', 1], ['da-quy', 'DQAA', 0], ['dao-khai-hoang', 'DKAA', 1]].forEach(([g, code, w]) => { ROOMS['mau-' + code] = Object.assign({ g, code, host: 'Mau', n: 1, max: 4, open: false, names: ['Mau'], _ts: t + 600000 }, w ? { w: 1 } : {}); }); renderRooms(); });
  await expect(B.p.locator('#roomList .room-item', { hasText: 'DQAA' })).toContainText('Không cho xem');
  await expect.poll(() => B.p.evaluate(() => [...document.querySelectorAll('#roomList .room-thumb img')].every(m => m.complete && m.naturalWidth > 0)), { timeout: 20000 }).toBe(true);
  await B.p.locator('#khoRoomsPanel').evaluate(e => scrollTo(0, e.getBoundingClientRect().top + scrollY - 70)); await ngu(800); await anh(B.p, info, '1-danh-sach-phong');
  await B.p.evaluate(() => { Object.keys(ROOMS).filter(k => /^mau-/.test(k)).forEach(k => delete ROOMS[k]); renderRooms(); });
  const dung = quay(info, 'the-cho', A.p, B.p);
  try {
    await cham(B.p, dong.locator('.room-act.watch')); await expect(B.p.locator('body.ingame #tb-code')).toHaveText('Đang xem', { timeout: 25000 });
    await expect(B.p.locator('#tb-sit button')).toHaveText('Thế chỗ', { timeout: 15000 }); await ngu(1500); await anh(B.p, info, '2-dang-xem-co-nut-the-cho');
    await cham(B.p, B.p.locator('#tb-sit button')); await expect(B.p.locator('#tb-mbox')).toContainText('Ngồi thế chỗ máy', { timeout: 30000 }); await ngu(500); await anh(B.p, info, '3-chon-ghe');
    await cham(B.p, B.p.locator('#tb-mbox [data-sit]').first());
    await expect.poll(async () => (await dg(B.p)).ME, { timeout: 25000 }).toBeGreaterThanOrEqual(0); await ngu(1500); await anh(B.p, info, '4-da-ngoi'); await anh(A.p, info, '5-chu-phong-sau-khi-the-cho');
    /* chủ phòng: vẫn là chủ phòng, vẫn đúng ghế, vẫn trong ván; ván vẫn chạy tiếp */
    const d1 = await dg(A.p); expect(d1).toMatchObject({ MODE: 'host', ME: d0.ME, ingame: true, roiRa: false });
    await expect(A.p.locator('#tb-game')).toContainText('Nguoi The Cho', { timeout: 15000 });
    await ngu(15000); const d2 = await dg(A.p), b2 = await dg(B.p);
    expect(d2).toMatchObject({ MODE: 'host', ME: d0.ME, ingame: true, roiRa: false }); expect(b2).toMatchObject({ MODE: 'client', ingame: true, roiRa: false });
  } finally { await dung(); }
  expect(A.p.loi).toEqual([]); expect(B.p.loi).toEqual([]);
});

test('T2 chủ phòng đang tắt màn hình lúc có người thế chỗ, rồi quay lại: chủ phòng không bị văng', async ({ browser }, info) => {
  test.skip(!/android|may-tinh/.test(info.project.name), 'cần Chromium để giả lập tắt màn hình'); test.setTimeout(260000);
  const { A, MA } = await moPhong(browser, info); const d0 = await dg(A.p);
  const B = await may(browser, info), tkB = await C.taoTK('Nguoi The Cho'); await C.dangNhap(B.p, tkB, '/index.html');
  const dong = await vaoXem(B, MA); await cham(B.p, dong.locator('.room-act.watch')); await expect(B.p.locator('#tb-sit button')).toHaveText('Thế chỗ', { timeout: 25000 });
  /* như điện thoại khoá màn hình: trang của chủ phòng đứng hẳn (không chạy gì, không gửi gì) trong ms mili giây */
  const dungHinh = ms => A.p.evaluate(ms => new Promise(r => setTimeout(() => { const t = Date.now() + ms; while (Date.now() < t); r(); }, 50)), ms).catch(() => {});
  const dung = quay(info, 'tat-man-hinh', A.p, B.p);
  try {
    let khoa = dungHinh(20000); await ngu(400);
    await ngoi(B.p); await ngu(8000); expect((await dg(B.p)).ME).toBe(-1);   /* chủ phòng vắng thì chưa ai cấp ghế */
    await anh(B.p, info, '6-cho-chu-phong'); await khoa;
    await expect.poll(async () => (await dg(B.p)).ME, { timeout: 40000 }).toBeGreaterThanOrEqual(0);
    await ngu(6000); const d1 = await dg(A.p); expect(d1).toMatchObject({ MODE: 'host', ME: d0.ME, ingame: true, roiRa: false }); await anh(A.p, info, '7-chu-phong-quay-lai');
    /* đã có người thật ngồi: chủ phòng khoá máy 30 giây (lâu hơn hạn chờ) rồi mở lại */
    khoa = dungHinh(30000); await ngu(28000);
    const bGiua = await dg(B.p); console.log('trong lúc chủ phòng khoá máy, người thế chỗ:', JSON.stringify(bGiua)); await khoa; await ngu(15000);
    const d2 = await dg(A.p), b2 = await dg(B.p); console.log('chủ phòng mở lại máy:', JSON.stringify(d2), 'người thế chỗ:', JSON.stringify(b2)); await anh(A.p, info, '8-chu-phong-mo-lai-sau-30s');
    expect(d2).toMatchObject({ ME: d0.ME, ingame: true, roiRa: false }); expect(b2.ME).toBeGreaterThanOrEqual(0); expect(b2.ingame).toBe(true);
    expect([d2.MODE, b2.MODE].filter(m => m === 'host').length).toBe(1);
  } finally { await dung(); }
  expect(A.p.loi).toEqual([]); expect(B.p.loi).toEqual([]);
});

test('T3 chủ phòng thoát hẳn rồi vào lại: người thế chỗ giữ ván, chủ phòng về đúng ghế', async ({ browser }, info) => {
  test.skip(!/android|may-tinh/.test(info.project.name), 'đủ trên một máy'); test.setTimeout(260000);
  const { A, MA, tk } = await moPhong(browser, info); const d0 = await dg(A.p);
  const B = await may(browser, info), tkB = await C.taoTK('Nguoi The Cho'); await C.dangNhap(B.p, tkB, '/index.html');
  const dong = await vaoXem(B, MA); await cham(B.p, dong.locator('.room-act.watch')); await expect(B.p.locator('#tb-sit button')).toHaveText('Thế chỗ', { timeout: 25000 });
  await ngoi(B.p); await expect.poll(async () => (await dg(B.p)).ME, { timeout: 25000 }).toBeGreaterThanOrEqual(0);
  await A.p.goto('about:blank'); await ngu(30000);
  const b1 = await dg(B.p); console.log('chủ phòng đã thoát 30 giây, người thế chỗ:', JSON.stringify(b1)); await anh(B.p, info, '9-chu-phong-thoat');
  await A.p.goto('/games/da-quy/#p-' + MA); const j = A.p.locator('#j-go'); if (await j.count().catch(() => 0)) await cham(A.p, j).catch(() => {});
  await expect.poll(async () => (await dg(A.p).catch(() => ({}))).ME, { timeout: 40000 }).toBe(d0.ME); await ngu(5000);
  const d2 = await dg(A.p), b2 = await dg(B.p); console.log('chủ phòng vào lại:', JSON.stringify(d2), 'người thế chỗ:', JSON.stringify(b2)); await anh(A.p, info, '10-chu-phong-vao-lai');
  expect(d2).toMatchObject({ ME: d0.ME, ingame: true, roiRa: false }); expect(b2.ME).toBeGreaterThanOrEqual(0); expect([d2.MODE, b2.MODE].filter(m => m === 'host').length).toBe(1);
  expect(B.p.loi).toEqual([]);
});

test('T4 cùng một tài khoản xem ván mình đang làm chủ ở máy khác: không có nút Thế chỗ, máy chủ phòng không bị đẩy ra', async ({ browser }, info) => {
  test.skip(!/android|may-tinh/.test(info.project.name), 'đủ trên một máy'); test.setTimeout(200000);
  const { A, MA, tk } = await moPhong(browser, info); const d0 = await dg(A.p);
  const B = await may(browser, info); await C.dangNhap(B.p, tk, '/index.html');
  const dong = await vaoXem(B, MA); await cham(B.p, dong.locator('.room-act.watch')); await expect(B.p.locator('body.ingame #tb-code')).toHaveText('Đang xem', { timeout: 25000 });
  await ngu(6000); await expect(B.p.locator('#tb-sit')).toHaveCount(0); await anh(B.p, info, '11-cung-tai-khoan-dang-xem');
  expect(await dg(A.p)).toMatchObject({ MODE: 'host', ME: d0.ME, ingame: true, roiRa: false });
  expect(A.p.loi).toEqual([]); expect(B.p.loi).toEqual([]);
});

test('T5 phòng riêng tư: vẫn hiện ở trang chủ nhưng không lộ mã, không Xem, không Vào, không thế chỗ; có mã thì vào được', async ({ browser }, info) => {
  test.skip(!/android|may-tinh/.test(info.project.name), 'đủ trên một máy'); test.setTimeout(240000);
  const tk = await C.taoTK('Chu Rieng'), A = await may(browser, info), MA = maMoi();
  await C.dangNhap(A.p, tk, '/games/da-quy/'); await A.p.goto('/index.html'); await A.p.goto('/games/da-quy/#mk-' + MA);
  await expect(A.p.locator('.tb-lobby')).toBeVisible({ timeout: 25000 });
  await expect(A.p.locator('#l-rieng')).toContainText('Phòng riêng tư: Tắt'); await cham(A.p, '#l-rieng'); await expect(A.p.locator('#l-rieng')).toContainText('Phòng riêng tư: Bật');
  for (let i = 0; i < 2; i++) { await cham(A.p, A.p.locator('[data-wr="add"]').first()); await ngu(500); }
  await ngu(800); await anh(A.p, info, '12-phong-cho-rieng-tu');
  const B = await may(browser, info), tkB = await C.taoTK('Nguoi La'); await C.dangNhap(B.p, tkB, '/index.html'); await cham(B.p, '.pg-tab[data-tabk="rooms"]');
  const dong = B.p.locator('#roomList .room-item', { hasText: 'Chu Rieng' });
  await expect(dong).toContainText('Riêng tư', { timeout: 30000 }); await expect(dong).toContainText('Cần mã phòng'); await expect(dong).not.toContainText(MA); await expect(dong.locator('a')).toHaveCount(0);
  await cham(A.p, '#l-start'); await expect(A.p.locator('body.ingame')).toHaveCount(1, { timeout: 25000 });
  await expect(dong).toContainText('Đang chơi', { timeout: 30000 }); await expect(dong.locator('a')).toHaveCount(0); await expect(dong).not.toContainText(MA);
  await B.p.locator('#khoRoomsPanel').evaluate(e => scrollTo(0, e.getBoundingClientRect().top + scrollY - 70)); await ngu(600); await anh(B.p, info, '13-trang-chu-phong-rieng-tu');
  /* gõ thẳng đường xem: không xem được */
  await B.p.goto('/games/da-quy/#s-' + MA); await expect(B.p.locator('#tb-box')).toContainText('Không thấy ván này', { timeout: 40000 });
  /* có mã thì vào được, nhưng không có nút Thế chỗ; máy chủ phòng cũng không cấp ghế dù có người xin */
  await B.p.goto('/index.html'); await B.p.goto('/games/da-quy/#p-' + MA); const j = B.p.locator('#j-go'); await j.waitFor({ timeout: 25000 }); await cham(B.p, j);
  await expect(B.p.locator('body.ingame')).toHaveCount(1, { timeout: 25000 }); await ngu(4000); await expect(B.p.locator('#tb-sit')).toHaveCount(0); expect((await dg(B.p)).ME).toBe(-1);
  await anh(B.p, info, '14-vao-bang-ma-khong-the-cho');
  expect(await dg(A.p)).toMatchObject({ MODE: 'host', ingame: true, roiRa: false });
  expect(A.p.loi).toEqual([]); expect(B.p.loi).toEqual([]);
});

/* Phi 29/12: "hay hiện dòng chủ phòng mất kết nối" dù mọi người vẫn chơi bình thường. Tái hiện: người chơi suy nghĩ lâu, đồng hồ điện thoại lệch vài giây */
test('T6 người chơi suy nghĩ lâu, đồng hồ máy lệch 8 giây: không báo chủ phòng mất kết nối, không tự chuyển chủ phòng', async ({ browser }, info) => {
  test.skip(!/android|may-tinh/.test(info.project.name), 'đủ trên một máy'); test.setTimeout(240000);
  const tk = await C.taoTK('Chu Phong'), tkB = await C.taoTK('Khach Lech Gio'), A = await may(browser, info), MA = maMoi();
  const B = await may(browser, info); await B.ctx.addInitScript(() => { const o = Date.now.bind(Date); Date.now = () => o() + 8000; });
  await C.dangNhap(A.p, tk, '/games/da-quy/'); await A.p.goto('/index.html'); await A.p.goto('/games/da-quy/#mk-' + MA);
  await expect(A.p.locator('.tb-lobby')).toBeVisible({ timeout: 25000 });
  await B.p.goto('/games/da-quy/#p-' + MA); await C.dienDangNhap(B.p, tkB); await C.daVao(B.p, tkB.uid); await ngu(1200); await cham(B.p, '#j-go');
  await expect(B.p.locator('body')).toContainText(MA, { timeout: 25000 });
  await cham(A.p, A.p.locator('[data-wr="add"]').first()); await ngu(800); await cham(A.p, '#l-start');
  await expect(A.p.locator('body.ingame')).toHaveCount(1, { timeout: 25000 }); await expect(B.p.locator('body.ingame')).toHaveCount(1, { timeout: 25000 });
  const co = { A: 0, B: 0 }, chuyen = [], t0 = Date.now(); const kichThuoc = await A.p.evaluate(() => JSON.stringify(__S).length); console.log('cỡ ván gửi đi mỗi lần (ký tự):', kichThuoc);
  while (Date.now() - t0 < 55000) {   /* không ai bấm gì: hai người thật đều đang "suy nghĩ" */
    for (const [k, p] of [['A', A.p], ['B', B.p]]) if (await p.locator('#tb-stall').count()) co[k]++;
    const a = await dg(A.p), b = await dg(B.p); if (a.MODE !== 'host' || b.MODE !== 'client') chuyen.push([Math.round((Date.now() - t0) / 1000), a.MODE, b.MODE]);
    await ngu(1000);
  }
  console.log('số giây thấy dòng mất kết nối:', JSON.stringify(co), 'lần chủ phòng bị đổi:', JSON.stringify(chuyen.slice(0, 5)));
  await anh(B.p, info, '15-nghi-lau-khong-bao-mat-ket-noi');
  expect(co).toEqual({ A: 0, B: 0 }); expect(chuyen).toEqual([]);
  expect(A.p.loi).toEqual([]); expect(B.p.loi).toEqual([]);
});
