/* Phòng Pet: vào phòng, cho ăn, mua đồ ăn, bánh miễn phí mỗi ngày, vuốt ve, giường ngủ, biểu cảm, chế độ nhẹ, công tắc tắt, bố cục nhiều cỡ màn hình. */
const C = require('./lib/chung'); const { test, expect, cham, ngu } = C;
const T = p => p.evaluate(() => { const t = PBG.pet._thu(); return { an: t.an, vv: t.vv, tt: t.tt, vui: t.vui, banh: t.banh, sp: t.sp, xu: PBG.prog.G().xu }; });
const PP = p => p.evaluate(() => { const t = PETPHONG._thu(); return { nen: t.nen, bc: t.bc, kieu: t.kieu, dangAn: t.dangAn }; });
const sanPet = p => expect.poll(() => p.evaluate(() => !!(window.PBG && PBG.pet && PBG.pet._thu().san)).catch(() => false), { timeout: 30000, message: 'Pet đã sẵn sàng' }).toBe(true);
const trenMay = async uid => ((await C.doc('users/' + uid)).prog || {}).pet || {};
const vaoPhong = async p => { await cham(p, '#petRow [data-pt=phong].pet-b'); await expect(p.locator('.pp')).toBeVisible(); };
async function vao(p, ten, sp = 'soi') { const tk = await C.taoTK(ten); await C.dangNhap(p, tk, '/index.html'); await sanPet(p); await p.evaluate(s => { if (!PBG.pet.daChon()) PBG.pet._thu().chonPet(s); }, sp); return tk; }
const anXong = p => expect.poll(async () => (await PP(p)).dangAn, { timeout: 15000, message: 'ăn xong' }).toBe(0);

test('PP1 vào phòng từ trang chủ, cho ăn tại chỗ, trừ đồ, no 5 bữa thì thôi, tải lại vẫn đúng', async ({ page }) => {
  test.setTimeout(150_000); const tk = await vao(page, 'Phong Mot'); await page.evaluate(() => { for (let i = 0; i < 7; i++) PBG.pet._thu().them('f-banh-quy'); }); await vaoPhong(page);
  expect((await PP(page)).nen, 'chưa ăn thì đói').toBe('doi'); const sl = page.locator('[data-an=f-banh-quy] .pp-sl'), dau = +(await sl.textContent());
  await cham(page, '[data-an=f-banh-quy]'); await expect.poll(async () => (await T(page)).an).toBe(1); await expect(page.locator('.pp-do2 .no')).toHaveText('1/5'); expect(+(await sl.textContent())).toBe(dau - 1); await anXong(page); expect((await PP(page)).nen, 'ăn rồi hết đói').not.toBe('doi');
  for (let i = 2; i <= 5; i++) { await cham(page, '[data-an=f-banh-quy]'); await expect.poll(async () => (await T(page)).an).toBe(i); await anXong(page); }
  await cham(page, '[data-an=f-banh-quy]'); await ngu(600); expect((await T(page)).an, 'quá 5 bữa không ăn nữa').toBe(5); expect(+(await sl.textContent()), 'không mất đồ khi đã no').toBe(dau - 5);
  await expect.poll(async () => Object.values((await trenMay(tk.uid)).fo || {}).reduce((a, x) => a + (typeof x === 'number' ? x : Object.values(x || {}).reduce((m, n) => m + n, 0)), 0), { timeout: 20000, message: 'máy chủ nhận đủ 5 món đã ăn' }).toBe(5);
  await page.reload(); await C.daVao(page, tk.uid); await sanPet(page); expect((await T(page)).an).toBe(5); expect(page.loi).toEqual([]);
});

test('PP2 hết đồ thì mua bằng xu ảo: chạm một lần chỉ hỏi, chạm lần hai mới trừ đúng giá', async ({ page }) => {
  await vao(page, 'Phong Hai'); await page.evaluate(() => { const g = PBG.prog.G(); g.xu = Math.max(g.xu || 0, 60); }); await vaoPhong(page); const x0 = (await T(page)).xu, gia = await page.evaluate(() => PETDATA.giaShop('f-ca-rot'));
  await cham(page, '[data-an=f-ca-rot]'); await expect(page.locator('[data-an=f-ca-rot] .g')).toHaveText('Mua nhé?'); expect((await T(page)).xu, 'mới hỏi thì chưa trừ').toBe(x0);
  await cham(page, '[data-an=f-ca-rot]'); await expect.poll(async () => (await T(page)).xu).toBe(x0 - gia); await expect(page.locator('[data-an=f-ca-rot] .pp-sl')).toHaveText('1'); expect((await T(page)).an, 'mua chưa phải là ăn').toBe(0);
  await page.evaluate(() => { PBG.prog.G().xu = 3; PETPHONG.ve(); }); await cham(page, '[data-an=f-banh-kem]'); await cham(page, '[data-an=f-banh-kem]'); await ngu(500); expect((await T(page)).xu, 'thiếu xu thì không mua được').toBe(3); await expect(page.locator('[data-an=f-banh-kem] .pp-sl')).toBeHidden(); expect(page.loi).toEqual([]);
});

test('PP3 bánh miễn phí mỗi ngày một lần, tải lại không nhận thêm được', async ({ page }) => {
  const tk = await vao(page, 'Phong Ba'); await vaoPhong(page); const n = () => page.evaluate(() => +document.querySelector('[data-an=f-banh-quy] .pp-sl').textContent || 0), a = await n();
  await cham(page, '.pp .banh'); await expect(page.locator('.pp .banh')).toBeHidden(); expect(await n()).toBe(a + 1); await expect.poll(async () => (await trenMay(tk.uid)).bq || '', { timeout: 20000 }).not.toBe('');
  await page.reload(); await C.daVao(page, tk.uid); await sanPet(page); expect((await T(page)).banh).toBe(false); await vaoPhong(page); await expect(page.locator('.pp .banh')).toBeHidden(); expect(await n()).toBe(a + 1);
});

test('PP4 vuốt ve, giường ngủ, đánh thức, đủ 12 biểu cảm, đóng phòng không để lại lớp che', async ({ page }) => {
  await vao(page, 'Phong Bon'); await vaoPhong(page); await ngu(3500);
  await cham(page, '.pp-cham'); await expect.poll(async () => (await PP(page)).bc).toBe('thich'); expect((await T(page)).vv).toBe(1); await ngu(3000);
  await cham(page, '.pp .giuong'); await expect.poll(async () => (await PP(page)).nen, { timeout: 8000 }).toBe('ngu'); await expect(page.locator('.pp.ngu')).toBeVisible(); await cham(page, '.pp-cham'); await expect.poll(async () => (await PP(page)).nen).not.toBe('ngu');
  for (const [k, t] of Object.entries({ vui: 'Đang vui', thich: 'Thích lắm', an: 'Đang ăn', doi: 'Đang đói', buonngu: 'Buồn ngủ', ngu: 'Đang ngủ', mung: 'Ăn mừng', buon: 'Buồn thiu', lencap: 'Lên cấp', gian: 'Đang dỗi', metit: 'Mê tít', giatminh: 'Giật mình' })) { await page.evaluate(k => PETPHONG._thu().bcGoi(k, 4000), k); await expect(page.locator('.pp-do2 .vui')).toHaveText(t); }
  await cham(page, '.pp-lui'); await expect(page.locator('.pp')).toBeHidden(); await ngu(300); expect(await C.lopVoHinh(page)).toEqual([]); expect(await page.locator('#petRow .pet-san').evaluate(e => e.childElementCount), 'thẻ trang chủ lại có hình Pet').toBeGreaterThan(0); expect(page.loi).toEqual([]);
});

test('PP5 chế độ nhẹ vẫn cho ăn và vuốt được; tắt công tắc PHONG thì nút mở bảng cũ', async ({ page }) => {
  await page.addInitScript(() => { try { localStorage.setItem('pbg-pet-nhe', '1'); } catch (e) { } }); const tk = await vao(page, 'Phong Nam'); await page.evaluate(() => PBG.pet._thu().them('f-banh-quy')); await vaoPhong(page);
  await cham(page, '[data-an=f-banh-quy]'); await expect.poll(async () => (await T(page)).an).toBe(1); await anXong(page); await cham(page, '.pp-cham'); await expect.poll(async () => (await PP(page)).bc).toBe('thich'); expect(await page.evaluate(() => document.querySelector('.pp-fx').getAnimations({ subtree: true }).length), 'chế độ nhẹ không có gì chuyển động').toBe(0);
  await page.route('**/core/petdata.js*', async r => { const g = await r.fetch(); await r.fulfill({ response: g, body: (await g.text()).replace(/PHONG:\s*true/, 'PHONG: false') }); }); await page.reload(); await C.daVao(page, tk.uid); await sanPet(page);
  if (await page.evaluate(() => PETDATA.PHONG === false)) { await cham(page, '#petRow .pet-nut .pet-b'); await expect(page.locator('.pet-2 button')).toHaveCount(3); expect(await page.locator('.pp').count()).toBe(0); } else test.info().annotations.push({ type: 'chưa thử', description: 'trình duyệt lấy petdata.js từ bộ nhớ đệm nên không thay được công tắc' }); expect(page.loi).toEqual([]);
});

test('PP6 mọi nút trong phòng nằm gọn trong màn hình, không đè nhau, Pet không bị khay che', async ({ page }, info) => {
  test.skip(info.project.name === 'firefox'); test.setTimeout(150_000); await vao(page, 'Phong Sau'); await vaoPhong(page);
  for (const [w, h] of [[320, 568], [360, 640], [390, 844], [430, 932], [844, 390], [667, 375], [768, 1024], [1366, 600], [1600, 900]]) { await page.setViewportSize({ width: w, height: h }); await ngu(500); const t0 = Date.now();
    /* máy chậm (WebKit không có card đồ họa) có khi hơn nửa giây mới xếp lại xong sau khi đổi cỡ: chờ xếp xong rồi mới chấm, sai thật thì vẫn trượt */
    await expect.poll(() => page.evaluate(() => { const sai = innerWidth > document.documentElement.clientWidth + 1 ? ['trang bị kéo rộng ' + innerWidth] : [], hop = e => e.getBoundingClientRect(), khay = hop(document.querySelector('.pp-khay')), tren = hop(document.querySelector('.pp-tren')), pet = hop(document.querySelector('.pp-pet'));
      for (const b of document.querySelectorAll('.pp-khay button:not([hidden]),.pp-lui')) { const q = hop(b), t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); if (q.left < -1 || q.right > innerWidth + 1 || q.top < -1 || q.bottom > innerHeight + 1) sai.push('tràn ' + b.className + b.textContent.slice(0, 12)); else if (!t || !b.contains(t)) sai.push('bị che ' + b.className + b.textContent.slice(0, 12)); }
      const de = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 24 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 12; if (de(khay, tren)) sai.push('khay đè thanh trên'); if (de(khay, pet)) sai.push('khay đè Pet'); if (pet.height < 88) sai.push('Pet quá bé ' + pet.height); return sai; }), { message: `${w}x${h}`, timeout: 8000 }).toEqual([]); if (Date.now() - t0 > 700) info.annotations.push({ type: 'xếp chậm', description: `${w}x${h}: ${Date.now() - t0} ms` }), console.log(`PP6 ${w}x${h} xếp chậm ${Date.now() - t0} ms`); }
});

test('PP7 đủ ảnh mắt cho cả 9 dạng và ảnh phòng', async ({ }, info) => {
  test.skip(info.project.name !== 'may-tinh'); const fs = require('fs'), path = require('path'), G = path.join(__dirname, '..'), thieu = [];
  for (const c of 'srl') for (const g of [1, 2, 3]) for (const m of ['cuoi', 'nham', 'lodo', 'buon', 'gian', 'sao', 'tim']) thieu.push(`assets/thu-cung/${c}${g}-m-${m}.webp`);
  for (const k of ['doc', 'ngang']) for (const d of ['', '-bat-day', '-bat-trong']) thieu.push(`assets/pet/phong/${k}${d}.webp`); expect(thieu.filter(f => !fs.existsSync(path.join(G, f)))).toEqual([]);
});
