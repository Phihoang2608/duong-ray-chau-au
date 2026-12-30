/* Pet chung: EXP chỉ vào khi ván kết thúc hợp lệ và không cộng trùng, đồng bộ hai máy, mất mạng, chuyển dữ liệu cũ, vòng quay, bảng trợ lý. */
const C = require('./lib/chung'); const { test, expect, cham, ngu } = C;
const T = p => p.evaluate(() => PBG.pet._thu());
const sanPet = p => expect.poll(() => p.evaluate(() => !!(window.PBG && PBG.pet && PBG.pet._thu().san)).catch(() => false), { timeout: 30000, message: 'Pet đã sẵn sàng' }).toBe(true);
/* một ván đi đúng đường thật: core/table.js gọi PBG.onState lúc đang chơi rồi lúc hết ván */
const van = (p, { win = true, may = false, giay = 200, id = 'tien-len', code = 'ABCD', so = 1, lap = 1 } = {}) => p.evaluate(o => {
  const s = ph => ({ id: o.id, title: 'Thử', code: o.may ? null : o.code, mode: o.may ? 'local' : 'host', ME: 0, S: { phase: ph, winner: ph === 'over' ? (o.win ? 0 : 1) : -1, seats: [{ name: 'Tôi' }, { name: 'Bạn', bot: o.may }], log: [{ t: 'ván ' + o.so }] } });
  PBG.onState(s('play')); PBG.gStart = Date.now() - o.giay * 1000; for (let i = 0; i < o.lap; i++) PBG.onState(s('over'));
}, { win, may, giay, id, code, so, lap });
const trenMay = async uid => ((await C.doc('users/' + uid)).prog || {}).pet || {};
const tong = m => Object.values(m || {}).reduce((a, b) => a + b, 0);
const chonSoi = p => p.evaluate(() => { if (!PBG.pet.daChon()) PBG.pet._thu().chonPet('soi'); });
/* từ bản 571 nút ở trang chủ mở phòng Pet, bảng Pet mở từ ba nút Tủ đồ, Nhiệm vụ, Thông tin trong phòng */
async function moBang(p) { await cham(p, '#petRow [data-pt=phong].pet-b'); await expect(p.locator('.pp')).toBeVisible(); await cham(p, '.pp [data-mo=pet]'); await expect(p.locator('.pet-ov')).toBeVisible(); }
const roiPhong = async p => { await cham(p, '.pet-x'); await expect(p.locator('.pet-ov')).toBeHidden(); await cham(p, '.pp-lui'); await expect(p.locator('.pp')).toBeHidden(); };
async function vao(p, tk) { await C.dangNhap(p, tk, '/index.html'); await sanPet(p); await chonSoi(p); }
async function mayKhac(browser, info) { const u = info.project.use, c = await browser.newContext({ baseURL: 'http://localhost:8791', viewport: u.viewport, userAgent: u.userAgent, hasTouch: u.hasTouch, isMobile: u.isMobile, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' }); await C.chanNgoai(c); return c; }

test('P1 EXP chỉ vào khi ván kết thúc hợp lệ, một lần duy nhất', async ({ page }) => {
  const tk = await C.taoTK('Pet Mot'); await vao(page, tk);
  await van(page, { lap: 4 }); expect((await T(page)).exp.soi, 'báo hết ván 4 lần vẫn cộng 1 lần').toBe(60);
  await van(page, { giay: 20, so: 2 }); expect((await T(page)).exp.soi, 'ván 20 giây không tính').toBe(60);
  await page.evaluate(() => PBG.onState({ id: 'tien-len', title: 'x', code: 'QQQQ', mode: 'host', ME: 0, S: { phase: 'play', seats: [{}, {}], winner: -1 } })); await page.reload(); await C.daVao(page, tk.uid); await sanPet(page);
  await page.evaluate(() => PBG.onState({ id: 'tien-len', title: 'x', code: 'QQQQ', mode: 'host', ME: 0, S: { phase: 'over', seats: [{}, {}], winner: 0 } })); expect((await T(page)).exp.soi, 'tải lại rồi vào lại ván đã xong không cộng').toBe(60);
  await ngu(3000); expect(tong((await trenMay(tk.uid)).x.soi)).toBe(60); expect(page.loi).toEqual([]);
});

test('P2 cày với máy bị chặn trần mỗi ngày, chơi với người thật vẫn được', async ({ page }) => {
  const tk = await C.taoTK('Pet Hai'); await vao(page, tk);
  for (let i = 0; i < 12; i++) await van(page, { may: true, so: i, giay: 200 + i * 3 }); const a = (await T(page)).exp.soi; expect(a).toBe(150);
  await van(page, { so: 99 }); expect((await T(page)).exp.soi).toBe(210);
});

test('P3 hai tab cùng thấy một ván kết thúc: chỉ một lần EXP', async ({ page, context }) => {
  const tk = await C.taoTK('Pet Ba'); await vao(page, tk); const t2 = C.nghe(await context.newPage()); await t2.goto('/index.html'); await C.daVao(t2, tk.uid); await sanPet(t2);
  await van(page, { code: 'HAIT' }); await ngu(1500); await van(t2, { code: 'HAIT' }); const luc = Date.now();
  await expect.poll(async () => tong(((await trenMay(tk.uid)).x || {}).soi), { timeout: 30000, message: 'EXP phải lên máy chủ' }).toBe(60); console.log('P3 lên máy chủ sau', Date.now() - luc, 'ms');
  await ngu(5000); expect((await T(t2)).exp.soi).toBe(60); expect((await T(page)).exp.soi).toBe(60); expect(tong((await trenMay(tk.uid)).x.soi), 'chờ thêm vẫn không cộng hai lần').toBe(60);
});

test('P4 hai máy cùng chơi, một máy mất mạng giữa chừng: gộp đủ, không mất, không nhân đôi', async ({ page, browser, context }, info) => {
  const tk = await C.taoTK('Pet Bon'); await vao(page, tk); const c2 = await mayKhac(browser, info), p2 = C.nghe(await c2.newPage()); await vao(p2, tk);
  await van(page, { code: 'MAYA' }); await van(p2, { code: 'MAYB' });                               // cùng lúc trên hai máy
  await context.setOffline(true); await van(page, { code: 'MATM', so: 3 }); await ngu(1500);       // máy 1 xong một ván lúc mất mạng rồi tắt trang
  await page.close(); await context.setOffline(false); const p1 = C.nghe(await context.newPage()); await p1.goto('/index.html'); await C.daVao(p1, tk.uid); await sanPet(p1);
  /* máy chủ chưa kịp ghi thì chưa có x: coi là 0 và hỏi lại, không văng lỗi */ await expect.poll(async () => { const x = (await trenMay(tk.uid) || {}).x; return x && x.soi ? tong(x.soi) : 0; }, { timeout: 30000 }).toBe(180);
  await p2.reload(); await C.daVao(p2, tk.uid); await sanPet(p2); expect((await T(p2)).exp.soi).toBe(180); expect((await T(p2)).cap).toBe(4); await c2.close();
});

test('P5 chuyển Pet lưu trên máy sang tài khoản: đủ cấp, đồ, dạng; mở lại nhiều lần không nhân đôi; máy khác thấy đủ', async ({ page, browser }, info) => {
  const tk = await C.taoTK('Pet Nam'); await page.addInitScript(u => { try { localStorage.setItem('thu-cung:' + u, JSON.stringify({ pet: 1, an: 0, gid: 'x', ds: [{ gd: 0, cap: 2, xp: 30, mac: { non: 1, khan: 0, ao: 0 } }, { gd: 1, cap: 7, xp: 15, mac: { non: 0, khan: 1, ao: 1 } }, { gd: 0, cap: 1, xp: 0, mac: { non: 0, khan: 0, ao: 0 } }] })); } catch (e) { } }, tk.uid);
  await vao(page, tk); for (let i = 0; i < 3; i++) { await page.reload(); await C.daVao(page, tk.uid); await sanPet(page); } await ngu(3000);
  const a = await T(page); expect(a.sp).toBe('rong'); expect(a.exp).toEqual({ soi: 90, rong: 375, saola: 0 }); expect(a.cap).toBe(7); expect(await page.evaluate(() => localStorage.getItem('thu-cung:' + PBG.user.uid))).toBeTruthy();
  await expect.poll(async () => { const x = (await trenMay(tk.uid)).x || {}; return [tong(x.soi), tong(x.rong)]; }, { timeout: 20000, message: 'máy chủ đã nhận' }).toEqual([90, 375]);
  const c2 = await mayKhac(browser, info), p2 = C.nghe(await c2.newPage()); await vao(p2, tk); const b = await T(p2); expect(b.exp).toEqual(a.exp); expect(b.sp).toBe('rong'); expect(b.ds.ev.rong).toBe(1); expect(b.ds.own['k-khan-do']).toBe(1); expect(b.ds.own['k-ao-choang']).toBe(1); await c2.close();
});

test('P6 vòng quay: trừ lượt và trao quà cùng lúc, tắt trang ngay vẫn đủ, tải lại không quay lại được', async ({ page, browser }, info) => {
  const tk = await C.taoTK('Pet Sau'); await vao(page, tk); expect((await T(page)).mien).toBe(1);
  const xu0 = await page.evaluate(() => PBG.prog.G().xu), q = await page.evaluate(() => { const r = PBG.pet._thu().quay(); return Object.assign(r, PETDATA.WHEEL[r.i], { xu: PBG.prog.G().xu, hist: PBG.pet._thu().ds.h.length }); });
  if (q.kind === 'xu') expect(q.xu).toBe(xu0 + q.n); expect(q.hist).toBe(1); await ngu(700); await page.reload(); await C.daVao(page, tk.uid); await sanPet(page); await ngu(2500);
  const a = await T(page); expect(a.mien).toBe(0); expect(a.ds.h.length).toBe(1); expect(a.ve).toBe(q.kind === 've' ? 1 : 0); if (q.kind !== 've') expect(await page.evaluate(() => { try { PBG.pet._thu().quay(); return 'quay được'; } catch (e) { return e.msg; } })).toBe('Hết lượt quay rồi.');
  for (let i = 0; i < 2; i++) { await page.reload(); await C.daVao(page, tk.uid); await sanPet(page); } expect(JSON.stringify((await T(page)).ds.h)).toBe(JSON.stringify(a.ds.h));
  const c2 = await mayKhac(browser, info), p2 = await c2.newPage(); await vao(p2, tk); expect((await T(p2)).mien, 'máy khác cũng hết lượt').toBe(0); await c2.close();
});

test('P7 vật phẩm vào tủ đồ chung, mặc được cho Pet hợp loài, máy khác thấy đúng', async ({ page, browser }, info) => {
  const tk = await C.taoTK('Pet Bay'); await vao(page, tk); await page.evaluate(() => { PBG.pet._thu().them('k-khan-do'); PBG.pet._thu().them('h-non-la'); });
  await moBang(page); await cham(page, '[data-mu=do]');
  await cham(page, '[data-ld=scarf]'); await cham(page, '[data-do=k-khan-do]'); await expect(page.locator('[data-do=k-khan-do]')).toHaveAttribute('aria-pressed', 'true'); await cham(page, '[data-ld=hat]'); await cham(page, '[data-do=h-non-la]'); await expect(page.locator('[data-do=h-non-la]')).toHaveAttribute('aria-pressed', 'true');
  await cham(page, '.pet-x'); await expect(page.locator('.pet-ov')).toBeHidden(); await ngu(3000);
  const c2 = await mayKhac(browser, info), p2 = await c2.newPage(); await vao(p2, tk); const b = await T(p2); expect(b.sp).toBe('soi'); expect(b.ds.s.e.soi.scarf.slice(10)).toBe('k-khan-do'); await c2.close(); expect(page.loi).toEqual([]);
});

test('P8 bảng Pet gọn: chỉ Thông tin, Nhiệm vụ và Tủ đồ, chạm được, vòng quay mở từ trang chủ, đóng xong không để lại lớp che', async ({ page }) => {
  const tk = await C.taoTK('Pet Tam'); await vao(page, tk); await moBang(page); await expect(page.locator('.pet-2 button')).toHaveCount(3);
  for (const m of ['do', 'nv', 'pet']) { await cham(page, `[data-mu=${m}]`); await expect(page.locator(`[data-mu=${m}]`)).toHaveAttribute('aria-pressed', 'true'); await expect(page.locator('.pet-nd > *').first()).toBeVisible(); }
  expect(await page.locator('.pet-ov').textContent(), 'menu gọn: không còn vòng quay, gợi ý, hướng dẫn').not.toMatch(/vòng quay may mắn|gợi ý trò|hướng dẫn chơi/i); await roiPhong(page); await cham(page, '#petRow [data-pt=quay]'); await expect(page.locator('.pet-ve h3')).toHaveText('Vòng quay may mắn'); await cham(page, '.pet-x'); await expect(page.locator('.pet-ov')).toBeHidden();
  await ngu(400); expect(await C.lopVoHinh(page)).toEqual([]); expect(page.loi).toEqual([]);
});

test('P19 mục Nhiệm vụ trong phòng Pet: đúng nhiệm vụ của trang chủ, nhận một lần được xu và 1 vé quay, tải lại không nhận thêm', async ({ page }) => {
  const tk = await C.taoTK('Pet Mchin'); await vao(page, tk); await page.evaluate(() => { const g = PBG.prog.G(); PBG.prog.missions(); Object.assign(g.mq.p, { play: 9, win: 9, onl: 9, onw: 9, gms: 9, long: 9 }); PBG.prog.save(); });
  const M = () => page.evaluate(() => { const m = PBG.prog.missions(), n = m.d[0]; return { id: n.id, n: n.n, got: m.d.filter(x => x.got).length, xu: PBG.prog.G().xu, thuong: n.xu, ve: PBG.pet._thu().ve }; });
  await cham(page, '#petRow [data-pt=phong].pet-b'); await expect(page.locator('.pp')).toBeVisible(); const a = await M(); await expect(page.locator('.pp [data-mo=nv] em')).toBeVisible(); await cham(page, '.pp [data-mo=nv]'); await expect(page.locator('.pet-nd')).toContainText(a.n); await expect(page.locator('.pet-nd')).toContainText('Tuần này');
  await cham(page, `.pet-nd [data-nh="${a.id}"]`); await expect(page.locator(`.pet-nd [data-nh="${a.id}"]`)).toHaveCount(0); const b = await M(); expect(b.got).toBe(a.got + 1); expect(b.xu).toBe(a.xu + a.thuong); expect(b.ve, 'thêm đúng 1 vé').toBe(a.ve + 1);
  await ngu(3000); await page.reload(); await C.daVao(page, tk.uid); await sanPet(page); await ngu(1500); const c = await M(); expect(c.got).toBe(b.got); expect(c.xu).toBe(b.xu); expect(c.ve).toBe(b.ve); expect(page.loi).toEqual([]);
});

test('P9 ẩn Pet: nhớ sau khi tải lại, hiện lại được', async ({ page }) => {
  const tk = await C.taoTK('Pet Chin'); await vao(page, tk); await moBang(page); await cham(page, '[data-mu=pet]'); await cham(page, '.pet-ov [data-an]'); await expect(page.locator('#petRow.thu')).toBeVisible();
  await page.reload(); await C.daVao(page, tk.uid); await sanPet(page); await expect(page.locator('#petRow.thu')).toBeVisible(); expect(await page.locator('#petRow canvas').count()).toBe(0); await cham(page, '[data-pt=hien]'); await expect(page.locator('.pet-the')).toBeVisible();
});

test('P10 trong ván: mở Pet từ menu ba chấm ở nhiều game rồi đóng, bàn chơi vẫn chạm được', async ({ page }) => {
  const tk = await C.taoTK('Pet Muoi'); await C.dangNhap(page, tk, '/games/tien-len/');
  for (const g of ['tien-len', 'da-quy', 'meo-no', 'bon-mau']) { await page.goto('/games/' + g + '/'); await C.daVao(page, tk.uid); await sanPet(page); await chonSoi(page); await cham(page, '#tb-menubtn'); await cham(page, '#tb-pet'); await expect(page.locator('.pet-2 button')).toHaveCount(3); await cham(page, '.pet-x'); await expect(page.locator('.pet-ov')).toBeHidden(); expect(page.loi, g).toEqual([]); }
});

test('P11 nhiệm vụ hôm trước không còn sót sang hôm nay @loi-cu', async ({ page }) => {
  const tk = await C.taoTK('Pet Mmot'), h = await C.doc('users/' + tk.uid), qua = new Date(Date.now() + 7 * 3600e3 - 864e5).toISOString().slice(0, 10);
  h.prog.mq = { d: qua, p: { play: 5, win: 3, gms: 3, onl: 3, onw: 2, long: 1 }, c: { d_p3: 1, d_w2: 1, d_p5: 1, d_g2: 1, d_o2: 1, d_ow1: 1, d_g3: 1, d_l1: 1 }, gs: ['a', 'b', 'c'] }; await C.ghi('users/' + tk.uid, h);
  await C.dangNhap(page, tk, '/index.html'); await ngu(2500); await page.evaluate(() => PBG.prog.onGame({ win: false, online: false, n: 3, mins: 5, game: 'tien-len', title: 'x' })); await ngu(4000);
  await page.reload(); await C.daVao(page, tk.uid); await expect.poll(() => page.evaluate(() => !!PBG.prog)).toBe(true); await ngu(2500);
  const p = (await C.doc('users/' + tk.uid)).prog.mq; expect(p.p).toMatchObject({ play: 1, win: 0, onl: 0, onw: 0, long: 0, gms: 1 }); expect(Object.values(p.c).filter(Boolean)).toEqual([]);
  expect(await page.evaluate(() => PBG.prog.missions().d.filter(m => m.got).length)).toBe(0);
});

/* ---------- online thật: hai tài khoản, hai trình duyệt, máy chủ phòng thật (aedes) ---------- */
const MC = 'http://localhost:8794';   // cổng riêng: 8793 bị bài thử nâng cấp đổi phiên bản và ngắt mạng
async function choiHet(ps, nua) { /* cho cả hai bên tự đi bằng nước của máy tính tới hết ván; giữa ván thì cắt mạng một lần */
  for (let i = 0, cat = false; i < 1500; i++) { let xong = 0; for (const p of ps) xong += await p.evaluate(() => { const S = window.__S, A = Table.API, M = A.me(); if (!S) return 0; if (S.phase === 'over') return 1; if (BM.whoActs(S).includes(M)) { const x = BM.botAction(S, M, Date.now()); if (x) A.act(x); } return 0; }).catch(() => 0);
    if (xong === ps.length) return i; if (i === 25 && !cat) { cat = true; await nua(); } await ngu(130); } throw new Error('ván không kết thúc'); }
test('P12 ván online hai tài khoản, đứt mạng giữa ván: mỗi người nhận EXP đúng một lần', async ({ page, browser }, info) => {
  test.setTimeout(300_000); const a = await C.taoTK('Pet Chu'), b = await C.taoTK('Pet Khach'); await C.dangNhap(page, a, MC + '/games/bon-mau/'); await sanPet(page);
  const ma = 'P' + Math.random().toString(36).slice(2, 5).toUpperCase().replace(/[01IO]/g, 'X'); await page.goto(MC + '/games/bon-mau/#mk-' + ma); await page.reload(); await expect(page.locator('.tb-lobby')).toContainText('Pet Chu', { timeout: 30000 }); const phong = await page.evaluate(() => __tbDiag().CODE || document.getElementById('tb-code').textContent);
  const c2 = await mayKhac(browser, info), k = C.nghe(await c2.newPage()); await C.dangNhap(k, b, MC + '/games/bon-mau/#p-' + (/[A-Z0-9]{4}/.exec(phong) || [ma])[0]); if (await k.locator('#j-go').isVisible().catch(() => false)) await cham(k, '#j-go');
  await expect(page.locator('.tb-lobby')).toContainText('Pet Khach', { timeout: 30000 }); await sanPet(k); await sanPet(page); await chonSoi(k); await chonSoi(page); await page.evaluate(() => { const n = document.querySelector('#l-go,#tb-start,[data-start]') || [...document.querySelectorAll('.tb-lobby button')].find(x => /bắt đầu/i.test(x.textContent)); n.click(); });
  for (const p of [page, k]) { await expect.poll(() => p.evaluate(() => !!window.__S && __S.phase !== 'over'), { timeout: 30000 }).toBe(true); await p.evaluate(() => { PBG.gStart = Date.now() - 300000; }); }
  await choiHet([page, k], () => fetch(MC + '/__ctl/cat')); await ngu(4000);
  const [x, y] = [(await T(page)).exp.soi, (await T(k)).exp.soi]; expect([x, y].sort((m, n) => m - n)).toEqual([10, 60]);
  for (const [p, t] of [[page, a], [k, b]]) { await p.goto(MC + '/index.html'); await C.daVao(p, t.uid); await sanPet(p); } expect([(await T(page)).exp.soi, (await T(k)).exp.soi]).toEqual([x, y]); await expect.poll(async () => tong((await trenMay(b.uid)).x.soi), { timeout: 15000 }).toBe(y); await c2.close();
});

test('P13 lần đầu chọn 1 con; chưa tới cấp 10 thì không đổi được, đủ cấp 10 thì đổi được và con mới lại bị khóa', async ({ page, browser }, info) => {
  test.setTimeout(150_000);
  const tk = await C.taoTK('Pet Mba'); await C.dangNhap(page, tk, '/index.html'); await sanPet(page); expect((await T(page)).daChon).toBe(false);
  await van(page, { may: true, so: 1 }); expect((await T(page)).cho, 'chưa chọn Pet thì EXP được để dành').toBe(30);
  await cham(page, '#petRow .pet-nut .pet-b'); await expect(page.locator('.pet-cn [data-sp]')).toHaveCount(3); await expect(page.locator('[data-nuoi]')).toBeDisabled(); await cham(page, '.pet-cn [data-sp=rong]'); await cham(page, '[data-nuoi]'); await expect(page.locator('.pp')).toBeVisible(); await cham(page, '.pp [data-mo=pet]'); await expect(page.locator('.pet-2 button')).toHaveCount(3);
  let a = await T(page); expect(a.sp).toBe('rong'); expect(a.duocDoi).toBe(false); await expect(page.locator('[data-doi]')).toHaveCount(0); expect(await page.evaluate(() => PBG.pet._thu().chonPet('soi'))).toBe(false); expect((await T(page)).sp).toBe('rong');
  await roiPhong(page); for (let i = 2; i < 11; i++) await van(page, { so: i }); a = await T(page); expect(a.cap).toBeGreaterThanOrEqual(10); expect(a.exp.rong).toBe(570); expect(a.duocDoi).toBe(true);
  await expect(async () => { await page.evaluate(() => { const b = document.querySelector('#pj-ov.open .x, #pj-ov.open button'); if (b) b.click(); }); await ngu(700); expect(await page.locator('#pj-ov.open').count()).toBe(0); expect(await page.locator('.pbg-t').count()).toBe(0); }).toPass({ timeout: 45000 });   // bảng Lên cấp và các dòng thông báo dồn lại vì giả lập 9 ván liền
  await moBang(page); await cham(page, '[data-doi]'); await expect(page.locator('.pet-cn [data-sp=rong]')).toBeDisabled(); await cham(page, '.pet-cn [data-sp=saola]'); await cham(page, '[data-nuoi]'); a = await T(page); expect(a.sp).toBe('saola'); expect(a.duocDoi).toBe(false); expect(a.exp.rong, 'con cũ giữ nguyên EXP').toBe(570);
  await expect.poll(async () => ((await trenMay(tk.uid)).s || {}).a || '', { timeout: 15000 }).toContain('saola'); const c2 = await mayKhac(browser, info), p2 = await c2.newPage(); await C.dangNhap(p2, tk, '/index.html'); await sanPet(p2); const b = await T(p2); expect([b.sp, b.duocDoi, b.exp.rong]).toEqual(['saola', false, 570]); await c2.close(); expect(page.loi).toEqual([]);
});

test('P14 đặt tên riêng cho Pet: lúc chọn, đổi lại bằng nút bút, máy khác thấy đúng tên, không chạy được mã lạ', async ({ page, browser }, info) => {
  const tk = await C.taoTK('Pet Mbon'); await C.dangNhap(page, tk, '/index.html'); await sanPet(page); await cham(page, '#petRow .pet-nut .pet-b'); await cham(page, '.pet-cn [data-sp=soi]'); await page.locator('[data-ten]').fill('Bé Bự'); await cham(page, '[data-nuoi]'); await expect(page.locator('.pp-ten b')).toHaveText('Bé Bự'); await cham(page, '.pp [data-mo=pet]');
  await expect(page.locator('.pet-dau h2')).toHaveText('Bé Bự'); await cham(page, '.pet-but'); await expect(page.locator('.pet-nd .pet-in')).toHaveValue('Bé Bự'); await page.locator('.pet-nd .pet-in').fill('<img src=x>Lu'); await page.evaluate(() => PBG.pet.refresh()); await ngu(200); await expect(page.locator('.pet-nd .pet-in'), 'đang gõ không bị xóa').not.toHaveValue('Bé Bự');
  await page.locator('.pet-nd .pet-in').fill('<b>Sét Con</b>'); await cham(page, '[data-tn]'); const ten = await page.locator('.pet-dau h2').textContent(); expect(ten).not.toMatch(/[<>]/); expect(await page.locator('.pet-dau h2 b').count()).toBe(0);
  await page.locator('.pet-nd .pet-in').fill('Sét Con'); await cham(page, '[data-tn]'); await cham(page, '.pet-x'); await expect(page.locator('.pp-ten b')).toHaveText('Sét Con'); await cham(page, '.pp-lui'); await expect(page.locator('#petRow .n1 b')).toHaveText('Sét Con'); expect(await page.locator('#petRow .pet-san').evaluate(e => e.childElementCount), 'đóng bảng xong thẻ trang chủ vẫn có hình').toBeGreaterThan(0);
  await expect.poll(async () => (((await trenMay(tk.uid)).s || {}).n || {}).soi || '', { timeout: 15000 }).toContain('Sét Con'); const c2 = await mayKhac(browser, info), p2 = await c2.newPage(); await C.dangNhap(p2, tk, '/index.html'); await sanPet(p2); await expect(p2.locator('#petRow .n1 b')).toHaveText('Sét Con'); await c2.close(); expect(page.loi).toEqual([]);
});

test('P15 mỗi Pet có ít nhất 20 món mặc được và đủ ảnh cho cả 3 dạng', async ({}, info) => {
  test.skip(info.project.name !== 'may-tinh'); const fs = require('fs'), path = require('path'), G = path.join(__dirname, '..'), w = {}; new Function('window', fs.readFileSync(path.join(G, 'core/petdata.js'), 'utf8'))(w); const D = w.PETDATA, thieu = [];
  for (const [sp, c] of [['soi', 's'], ['rong', 'r'], ['saola', 'l']]) { const L = Object.values(D.ITEMS).filter(i => i.k !== 'food' && (!i.hop || i.hop.includes(sp))); expect(L.length, sp).toBeGreaterThanOrEqual(20);
    for (const i of L) for (const g of [1, 2, 3]) { const f = `assets/thu-cung/${c}${g}-${i.lop}.webp`; if (!fs.existsSync(path.join(G, f))) thieu.push(f); } }
  const X = JSON.parse(fs.readFileSync(path.join(G, 'core/pet-hinh.js'), 'utf8').match(/const XOA=new Set\((\[[^\]]*\])\)/)[1].replace(/'/g, '"')); for (const x of X) if (!fs.existsSync(path.join(G, `assets/thu-cung/${x}-x.webp`))) thieu.push(x + '-x'); for (const i of Object.values(D.ITEMS)) if (i.imgR && !fs.existsSync(path.join(G, i.imgR))) thieu.push(i.imgR);
  for (const i of Object.values(D.ITEMS).concat(D.WHEEL.filter(x => x.img))) if (!fs.existsSync(path.join(G, i.img))) thieu.push(i.img); expect(thieu).toEqual([]);
  expect(D.WHEEL.reduce((a, x) => a + x.w, 0), 'tổng tỷ lệ').toBe(1000); for (const q of Object.values(D.QUA_CAP)) if (q[0] === 'it') expect(D.ITEMS[q[1]], q[1]).toBeTruthy();
});

test('P16 vòng quay ra trang phục: đúng loài đang nuôi, không trùng khi còn món chưa có, mặc đủ 4 chỗ', async ({ page }) => {
  const tk = await C.taoTK('Pet Mbay'); await vao(page, tk); const r = await page.evaluate(() => { const t = PBG.pet._thu(), sp = t.sp, ti = t.ds.ti = t.ds.ti || {}; ti[t.dev] = (ti[t.dev] || 0) + 150; const L = []; for (let i = 0; i < 150; i++) L.push(PBG.pet._thu().quay().it); const D = PETDATA.ITEMS, mac = L.filter(x => x && D[x].k !== 'food'); return { sai: mac.filter(x => D[x].hop && !D[x].hop.includes(sp)), mac, moi: new Set(mac).size, ti: PBG.pet._thu().ve }; });
  expect(r.sai).toEqual([]); expect(r.mac.length).toBeGreaterThan(5); const dem = await page.evaluate(L => { const D = PETDATA.ITEMS, o = {}; for (const x of L) { const k = D[x].k; (o[k] = o[k] || []).push(x); } return Object.entries(o).filter(([k, l]) => { const tong = Object.values(D).filter(i => i.k === k && (!i.hop || i.hop.includes(PBG.pet._thu().sp))).length; return new Set(l).size < Math.min(l.length, tong); }).map(x => x[0]); }, r.mac); expect(dem, 'loại bị trùng khi còn món mới').toEqual([]);
  await page.evaluate(() => ['h-vuong-mien', 'k-chuong', 'a-gam', 'c-buom'].forEach(i => PBG.pet._thu().them(i))); await moBang(page); await cham(page, '[data-mu=do]');
  const cao = []; for (const l of ['hat', 'suit', 'wing', 'hat']) { await cham(page, `[data-ld=${l}]`); await ngu(150); cao.push(await page.locator('.pet-bx').evaluate(e => { const r = e.getBoundingClientRect(); return Math.round(r.top) + ':' + Math.round(r.height); })); } expect(new Set(cao).size, 'đổi nhóm đồ bảng không nhảy').toBe(1);
  /* cuộn hết danh sách đồ mà nút chia nhóm vẫn phải nằm trên cùng, bấm được (lỗi iPhone: nút trôi ra sau hình Pet) */
  const troi = () => page.evaluate(() => { const th = document.querySelector('.pet-bx .pet-th'); th.scrollTop = 1e5; const xa = th.scrollTop; return { xa, che: [...document.querySelectorAll('[data-ld]')].filter(e => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !(t && e.contains(t)); }).map(e => e.dataset.ld) }; });
  const co = page.viewportSize(); await page.setViewportSize({ width: co.width, height: 560 }); await ngu(200); const tr = await troi(); expect(tr.xa, 'danh sách phải cuộn được').toBeGreaterThan(20); expect(tr.che, 'nút chia nhóm bị che khi cuộn').toEqual([]);
  await cham(page, '[data-ld=suit]'); await expect(page.locator('[data-ld=suit]')).toHaveAttribute('aria-pressed', 'true'); expect(await page.evaluate(() => document.querySelector('.pet-bx .pet-th').scrollTop), 'đổi nhóm thì về đầu danh sách').toBe(0); await page.setViewportSize(co);
  for (const [l, i] of [['hat', 'h-vuong-mien'], ['scarf', 'k-chuong'], ['suit', 'a-gam'], ['wing', 'c-buom']]) { await cham(page, `[data-ld=${l}]`); await cham(page, `[data-do=${i}]`); await expect(page.locator(`[data-do=${i}]`)).toHaveAttribute('aria-pressed', 'true'); }
  if (await page.evaluate(() => !!window.PETHINH && PETHINH.ok())) await expect.poll(() => page.evaluate(() => JSON.stringify(PETHINH._thu().mac)), { timeout: 15000 }).toBe('{"hat":"vm","scarf":"chuong","suit":"ao-gam","wing":"buom"}'); expect(page.loi).toEqual([]);
});

test('P17 Shop bán đồ Pet: trừ đúng xu, mặc luôn, không mua trùng, lưu lên máy chủ; hình xu trong vòng quay là hình xu của web', async ({ page }) => {
  const tk = await C.taoTK('Pet Shop'); await vao(page, tk); await ngu(800); const xu = () => page.evaluate(() => PBG.prog.G().xu), dau = await xu();
  expect(await page.evaluate(() => PETDATA.WHEEL.filter(w => w.kind === 'xu').map(w => w.img))).toEqual(Array(3).fill('brand/ic/i-coin.webp'));
  await page.evaluate(() => shopOpen()); await cham(page, '.sp-tabs [data-tab=pet]'); await expect(page.locator('.sp-card')).toHaveCount(26); expect(await page.evaluate(() => [...document.querySelectorAll('.sp-card img')].filter(i => i.complete && !i.naturalWidth).length)).toBe(0);
  const mon = page.locator('.sp-card', { hasText: 'Mũ Noel' }), gia = await page.evaluate(() => PETDATA.giaShop('h-noel')); await cham(page, mon); await page.locator('#pj-ov [data-y]').click(); await ngu(600);
  expect(await xu()).toBe(dau - gia); await expect(mon).toContainText('Đang dùng'); await cham(page, mon); await expect(page.locator('#pj-ov [data-y]')).toHaveCount(0); await page.locator('#pj-ov [data-n]').click();
  const ca = page.locator('.sp-card', { hasText: 'Cà rốt giòn' }); await cham(page, ca); await page.locator('#pj-ov [data-y]').click(); await ngu(600); expect(await xu()).toBe(dau - gia - 20);
  await expect.poll(async () => { const p = await trenMay(tk.uid) || {}; return !!(p.own || {})['h-noel'] && tong((p.fi || {})['f-ca-rot']) === 1; }, { timeout: 20000, message: 'món mua phải lên máy chủ' }).toBe(true);
  await page.reload(); await C.daVao(page, tk.uid); await sanPet(page); await ngu(1500); expect(await xu()).toBe(dau - gia - 20); expect(page.loi).toEqual([]); });

test('P18 mở khung đăng nhập trước khi trang dựng xong: không báo lỗi, khung vẫn hiện', async ({ page }) => {
  await page.goto('/index.html'); await page.waitForFunction(() => window.PBG && PBG.authKnown && document.querySelector('#pbg-login'));
  await page.evaluate(() => { const e = document.querySelector('#pbg-login'), c = e.parentNode; e.remove(); PBG.login(); setTimeout(() => c.appendChild(e), 500); }); await expect(page.locator('#pbg-login.open')).toBeVisible({ timeout: 5000 }); expect(page.loi).toEqual([]); });
