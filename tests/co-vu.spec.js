/* Tin cổ vũ trong ván (core/co-vu.js): nằm đúng chỗ trống trên thanh trên cùng, không đè gì, không làm nhảy bố cục, số liệu đúng, tắt được. */
const C = require('./lib/chung'); const { test, expect, taoTK, dangNhap, cham, ngu, donBang, doc } = C;
const tin = p => p.locator('#pbg-cv');
const san = p => expect.poll(() => p.evaluate(() => !!(window.PBG && PBG.coVu)), { timeout: 20000 }).toBe(true);
/* ván giả đưa vào đúng cửa mà bàn chơi thật dùng: PBG.onState */
const van = (p, pts, them = {}) => p.evaluate(([pts, them]) => PBG.onState({ id: 'da-quy', title: 'Thương Nhân Đá Quý', code: null, link: null, mode: 'local', ME: 0, S: Object.assign({ phase: 'play', winner: -1, seats: pts.map((x, i) => ({ name: i ? 'Ma Kết' : 'Phi Thu', bot: !!i })), P: pts.map(x => ({ pts: x })) }, them) }), [pts, them]);
const DE = () => { const c = document.getElementById('pbg-cv'); if (!c) return ['không có tin']; const a = c.getBoundingClientRect(), ra = [];
  if (a.left < 0 || a.right > innerWidth) ra.push('tràn màn hình');
  document.querySelectorAll('.tb-top>*:not(#dq-nav),#dq-nav>*,#nv-ord>*').forEach(e => { if (e.id === 'nv-ord' || e.id === 'tb-dd') return; const s = getComputedStyle(e), r = e.getBoundingClientRect(); if (s.visibility === 'hidden' || s.display === 'none' || r.width < 2) return;
    let x = r.right; if (!e.children.length && e.textContent) { const g = document.createRange(); g.selectNodeContents(e); x = Math.min(x, g.getBoundingClientRect().right); }
    if (Math.min(a.right, x) - Math.max(a.left, r.left) > 1 && Math.min(a.bottom, r.bottom) - Math.max(a.top, r.top) > 1) ra.push(e.id || e.tagName + '.' + e.className); });
  const b = document.querySelector('.tb-top').getBoundingClientRect(); if (a.bottom > b.bottom + 1) ra.push('thò xuống bàn chơi'); return ra; };
const deLen = p => p.evaluate(DE);
const CAO = () => [document.querySelector('.tb-top').getBoundingClientRect().height, document.querySelector('#tb-game').getBoundingClientRect().top].map(Math.round).join();
/* máy thử chậm: gọi từ ngoài vào mất cả giây, tin chỉ hiện 4 giây. Nên đo NGAY TRONG TRANG, mỗi lần tin hiện ra */
const canhTin = p => p.evaluate(([de, cao]) => { const D = eval('(' + de + ')'), H = eval('(' + cao + ')'); window.__do = []; new MutationObserver(() => { const c = document.getElementById('pbg-cv'); if (!c || c.__do) return; c.__do = 1; requestAnimationFrame(() => { if (c.isConnected) window.__do.push({ de: D(), cao: H(), chu: c.textContent }); }); }).observe(document.body, { childList: true }); }, [DE.toString(), CAO.toString()]);

for (const g of ['da-quy', 'co-ty-phu', 'ganh-xiec', 'lat-7']) test('đầu ván ' + g + ': tin hiện gọn trên thanh, không đè, thanh không đổi cỡ, tự mất và trả lại tên trò', async ({ page }) => {
  test.setTimeout(g === 'co-ty-phu' ? 300_000 : 150_000); /* vẽ 3D, máy thử không có card đồ họa nên rất chậm (overlay-blocking cũng vậy) */
  const tk = await taoTK(); await dangNhap(page, tk, '/games/' + g + '/'); await san(page); await canhTin(page); await donBang(page); const b = page.locator('#br-go'); if (await b.count()) await cham(page, b); await page.waitForSelector('body.ingame'); let kq = []; await page.evaluate(() => { const t0 = Date.now(); window.__nk = []; let cu = ''; setInterval(() => { const x = ['#pickov', '#pj-ov.open', '#sk-ov.open', '#pbg-login.open', '#pbg-gate', '#pbg-cv'].filter(q => document.querySelector(q)).join(' ') + ' tb=' + (document.querySelector('#pbg-toasts')?.children.length || 0) + (document.hidden ? ' AN' : ''); if (x !== cu) { cu = x; __nk.push(Math.round((Date.now() - t0) / 100) / 10 + 's ' + x); } }, 100); });
  /* Cờ Tỷ Phú: đang chọn nhân vật thì tin chờ, chọn xong mới hiện (máy nhanh thì tin hiện trước bảng chọn) */
  for (const het = Date.now() + (g === 'co-ty-phu' ? 150_000 : 60_000); Date.now() < het;) { kq = await page.evaluate(() => window.__do); if (kq.length) break; await donBang(page); /* bảng quà mở chậm thì đóng như người chơi, tin chờ bảng đóng mới hiện */ const o = page.locator('#pickov button').filter({ hasText: 'Chơi với' }); if (await o.count()) await cham(page, o); await ngu(300); }
  console.log('NK| ' + g + ' tin=' + kq.length + ' ' + JSON.stringify(await page.evaluate(() => __nk)));
  expect(kq.length, 'có tin đầu ván').toBeGreaterThan(0); for (const k of kq) expect(k.de, k.chu).toEqual([]);
  await expect(tin(page)).toHaveCount(0, { timeout: 30000 }); expect(await page.evaluate(CAO)).toBe(kq[0].cao); expect(await page.locator('.cv-an').count()).toBe(0); expect(page.loi).toEqual([]); });

test('giữa ván: sắp thắng thì báo đúng số điểm; tin cách nhau, không dồn', async ({ page }) => {
  const tk = await taoTK(); await dangNhap(page, tk); await san(page); await donBang(page); await van(page, [0, 0]); await page.evaluate(() => { PBG.coVu._van().giuaLuc = 0; }); await van(page, [13, 3]);
  await expect(tin(page).filter({ hasText: 'Bạn còn 2 điểm nữa là thắng!' })).toBeVisible({ timeout: 9000 }); const n = await page.evaluate(() => PBG.coVu._van().dem);
  await van(page, [13, 14]); await van(page, [14, 14]); expect(await page.evaluate(() => PBG.coVu._van().dem), 'chưa đủ 20 giây thì không thêm tin').toBe(n); });

test('giữa ván: bị vượt thì báo tên người vừa vượt', async ({ page }) => {
  const tk = await taoTK(); await dangNhap(page, tk); await san(page); await donBang(page); await van(page, [0, 0]); await van(page, [4, 1]); await page.evaluate(() => { PBG.coVu._van().giuaLuc = 0; }); await van(page, [4, 6]);
  await expect(tin(page).filter({ hasText: 'Ma Kết vừa vượt bạn' })).toBeVisible({ timeout: 9000 }); });

test('cuối ván: thua sát nút báo đúng khoảng cách', async ({ page }) => {
  const tk = await taoTK(); await dangNhap(page, tk); await san(page); await donBang(page); await van(page, [0, 0]); await van(page, [14, 14]); await van(page, [14, 15], { phase: 'over', winner: 1 });
  for (let i = 0; i < 40 && !(await tin(page).filter({ hasText: 'Suýt thắng! Chỉ kém 1 điểm' }).count()); i++) { await donBang(page); await page.evaluate(() => { const o = document.querySelector('#sk-ov.open [data-x]'); o && o.click(); }); await ngu(500); }
  await expect(tin(page)).toContainText('Suýt thắng! Chỉ kém 1 điểm'); });

test('cuối ván: nhiệm vụ xong có nút Nhận, chạm là nhận đúng một lần', async ({ page }) => {
  const tk = await taoTK(); await dangNhap(page, tk); await san(page); await donBang(page);
  await page.evaluate(() => { const g = PBG.prog.G(); PBG.prog.missions(); Object.assign(g.mq.p, { play: 9, win: 9, onl: 9, onw: 9, gms: 9, long: 9 }); PBG.prog.onGame({ win: false, game: 'poker', title: 'Poker', place: 2, n: 2, online: false, mins: 5 }); });
  const nut = page.locator('#pbg-cv button').filter({ hasText: /^Nhận \d+ xu$/ });
  for (let i = 0; i < 60 && !(await nut.count()); i++) { await donBang(page); await page.evaluate(() => { const o = document.querySelector('#sk-ov.open [data-x]'); o && o.click(); }); await ngu(400); }
  const xu = +(await nut.textContent()).match(/\d+/)[0]; const dem = () => page.evaluate(() => { const M = PBG.prog.missions(); return [PBG.prog.G().xu, M.d.concat(M.w).filter(x => x.got).length]; });
  const a = await dem(); expect(await deLen(page)).toEqual([]); await cham(page, nut, { lan: 2 }); await ngu(300); const b = await dem(); expect(b[1]).toBe(a[1] + 1); expect(b[0] - a[0]).toBeGreaterThanOrEqual(xu); expect(b[0] - a[0]).toBeLessThan(xu * 2 + 30); expect(page.loi).toEqual([]); });

test('tắt trong menu ba chấm thì không còn tin nào, tải lại vẫn tắt', async ({ page }) => {
  const tk = await taoTK(); await dangNhap(page, tk, '/games/ganh-xiec/'); await san(page); await donBang(page); await cham(page, '#tb-menubtn'); await cham(page, '#tb-cv'); await expect(page.locator('#tb-cv')).toContainText('tắt');
  await page.reload(); await san(page); await donBang(page); const b = page.locator('#br-go'); if (await b.count()) await cham(page, b); await page.waitForSelector('body.ingame'); await ngu(7000); await expect(tin(page)).toHaveCount(0); });

/* Đá Quý: công tắc nằm trong Cài đặt (menu gọn 26/12), bấm thử ở menu-da-quy.spec.js */
for (const [g, menu, dong] of [['co-ty-phu', '#tb-more', '#tb-menu .mrow']]) test('công tắc có trong menu riêng của ' + g, async ({ page }) => {
  test.setTimeout(300_000);
  const tk = await taoTK(); await dangNhap(page, tk, '/games/' + g + '/'); await san(page); await donBang(page); const b = page.locator('#br-go'); if (await b.count()) await cham(page, b); await page.waitForSelector('body.ingame'); await ngu(7000);
  if (await page.locator('#pickov').count()) { await cham(page, page.locator('#pickov button').filter({ hasText: 'Chơi với' })); await expect(page.locator('#pickov')).toHaveCount(0); }
  await cham(page, menu); await cham(page, page.locator(dong).filter({ hasText: 'Tin cổ vũ: bật' })); expect(await page.evaluate(() => localStorage.getItem('pbg-co-vu'))).toBe('0'); expect(page.loi).toEqual([]); });

/* 25/12: đo trên WebKit, máy khựng 8–9 giây không vẽ thì tin hết giờ trước khi kịp hiện, người chơi không thấy gì */
test('máy khựng 7 giây không vẽ: tin vẫn chờ tới lúc hiện được rồi mới đếm giờ', async ({ page }) => { test.setTimeout(150_000); const tk = await taoTK(); await dangNhap(page, tk, '/games/da-quy/'); await san(page); await donBang(page);
  await page.evaluate(() => { const that = window.requestAnimationFrame.bind(window), mo = Date.now() + 9500; window.requestAnimationFrame = f => Date.now() > mo ? that(f) : setTimeout(() => that(f), mo - Date.now()); window.__ro = 0; setInterval(() => { const c = document.querySelector('#pbg-cv.on'); if (c) window.__ro++; }, 100); });
  await van(page, [0, 0]); await expect.poll(() => page.evaluate(() => window.__ro), { timeout: 40000, message: 'tin phải hiện ra cho người chơi thấy' }).toBeGreaterThan(20); await expect(tin(page)).toHaveCount(0, { timeout: 20000 }); });
