/* Menu ba chấm trong ván gọn như Thương Nhân Đá Quý ở mọi game (Phi 30/12/2026: "sửa hết game thanh menu cũng thế"), và màn người xem Vịnh Gom Sò không cắt lá giữa bàn.
   Lỗi cũ 30/12: Vịnh Gom Sò có 15 dòng, hai dòng "Thu nhỏ" (thu nhỏ bàn và thoát toàn màn hình); người xem thấy lá giữa bàn bị cắt mất nửa dưới khi tên người đang đi dài. */
const C = require('./lib/chung'); const { test, expect, cham, ngu } = C;
const BO = /^(Bạn bè|Tài khoản|Tải app|Báo lỗi|Pet|Hỏi đáp|Mời bạn bè|Tin cổ vũ|Cho người khác xem|\d+ người đang xem)/;
const batDau = async p => { const n = p.locator('#br-go,[data-go].tbtn.pri').first(); await n.waitFor({ timeout: 25_000 }); await cham(p, n); };
const maXem = p => expect.poll(() => p.evaluate(() => window.PBG && PBG.xemMa || ''), { timeout: 25_000 }).toMatch(/^[A-Z0-9]{4,6}$/).then(() => p.evaluate(() => PBG.xemMa));
const dong = p => p.evaluate(() => [...document.querySelectorAll('#tb-dd>button,#tb-dd>a,#tb-dd #nv-xt>button,#tb-dd>.nv-zm')].filter(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.height > 4 && s.display !== 'none' && s.visibility !== 'hidden'; }).map(e => ((e.querySelector('.nv-lb') || e).textContent || '').replace(/\s+/g, ' ').trim()));
const moMenu = async p => { await cham(p, '#tb-menubtn'); await expect(p.locator('#tb-dd.open')).toBeVisible(); await ngu(200); };
const kiem = (g, L) => { const sai = []; const seen = {}; for (const t of L) { const k = t.replace(/^\W+\s*/u, '').toLowerCase(); if (seen[k]) sai.push(g + ': hai dòng "' + t + '"'); seen[k] = 1; if (BO.test(t.replace(/^[^\p{L}\d]+/u, ''))) sai.push(g + ': còn dòng "' + t + '"'); } if (L.length > 11) sai.push(g + ': ' + L.length + ' dòng'); return sai; };

test('M1 menu ba chấm trong ván: không dòng trùng, không còn Bạn bè/Tải app/Báo lỗi/Pet/Hỏi đáp; ra ván các nút về như cũ', async ({ page }, info) => {
  test.skip(!['android', 'may-tinh'].includes(info.project.name), 'chạy trên điện thoại và máy tính'); test.setTimeout(240_000);
  const a = await C.taoTK('Menu Gon'), sai = []; await C.dangNhap(page, a, '/index.html');
  for (const g of ['bien-muoi', 'tiec-sushi', 'tien-len', 'chess', 'thung-lung']) { await page.goto(`/games/${g}/`); await batDau(page); await expect(page.locator('body.ingame')).toHaveCount(1, { timeout: 25_000 }); await ngu(2500); await C.donBang(page); await expect(page.locator('#tsintro')).toHaveCount(0, { timeout: 20_000 }).catch(async () => { await page.locator('#tsintro').click({ timeout: 2000 }).catch(() => {}); });
    await moMenu(page); const L = await dong(page); sai.push(...kiem(g, L)); expect(L, g + ': còn Cài đặt').toContain('Cài đặt'); expect(L.some(t => /Luật chơi/.test(t)), g + ': còn Luật chơi').toBe(true);
    if (g === 'bien-muoi') { expect(L).toContain('Cỡ bàn'); const z0 = await page.evaluate(() => getComputedStyle(document.getElementById('bm')).getPropertyValue('--hw')); await cham(page, '#nv-zm [data-z="1"]'); await ngu(500); /* phóng to bàn vẫn chạy */ expect(await page.evaluate(() => document.querySelectorAll('#tb-dd .nv-an').length)).toBeGreaterThan(0); }
    await page.keyboard.press('Escape'); await page.mouse.click(5, 300); await ngu(300); }
  /* Cài đặt có phần Trong ván (Tin cổ vũ); trang luật có nút Hỏi đáp */
  await moMenu(page); await cham(page, '#tb-sound'); await expect(page.locator('.cd-ov.show .nv-cd')).toHaveCount(1, { timeout: 8000 }); await expect(page.locator('.cd-ov .nv-cd .cd-sw[aria-label="Tin cổ vũ"]')).toHaveCount(1); await cham(page, '.cd-ov .cd-x');
  await moMenu(page); await cham(page, '#tb-rules'); await expect(page.locator('#tb-rpage .nv-hoi button')).toBeVisible(); await cham(page, '#tb-rpage .nv-hoi button'); await expect(page.locator('#tb-rpage')).toBeHidden();
  expect(sai).toEqual([]); expect(page.loi).toEqual([]); });

test('M2 người xem Vịnh Gom Sò (điện thoại dọc): lá giữa bàn hiện đủ, không bị cắt; menu người xem gọn', async ({ page, browser }, info) => {
  test.skip(info.project.name !== 'android', 'điện thoại dọc'); test.setTimeout(200_000);
  const a = await C.taoTK('Datey Babey Nguyễn'), b = await C.taoTK('Khan Gia Xem'); await C.dangNhap(page, a, '/games/bien-muoi/'); await batDau(page); const ma = await maXem(page);
  for (let i = 0; i < 16; i++) { await page.evaluate(() => { const S = window.__S, A = Table.API, me = A.me(); if (!S || S.phase !== 'play' || S.turn !== me) return; const st = S.step; if (st === 'draw') A.act({ t: 'deck' }); else if (st === 'keep') A.act({ t: 'keep', i: 0, pile: 0 }); else if (st === 'play') A.act({ t: 'end' }); else A.act({ t: 'skip' }); }); await ngu(1300); }
  const { defaultBrowserType, ...u } = info.project.use; const ctx = await browser.newContext({ ...u, viewport: { width: 360, height: 723 }, baseURL: 'http://localhost:8791' }); await C.chanNgoai(ctx); const k = C.nghe(await ctx.newPage()); await C.dangNhap(k, b, '/index.html');
  await k.goto(`/games/bien-muoi/#s-${ma}`); await k.waitForFunction(() => document.body.classList.contains('xem') && document.body.classList.contains('ingame'), null, { timeout: 30_000 }); await ngu(5000); await C.donBang(k);
  /* hai người đang có bài trên tay (giống lỗi Phi gặp) rồi mới đo */
  const cat = await k.evaluate(() => [...document.querySelectorAll('.bm-oval .bmpiles .pile')].map(p => { const c = p.querySelector('.bmc') || p, r = c.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * .88, t = document.elementFromPoint(x, y); return t && (c === t || c.contains(t) || p.contains(t)) ? '' : 'chồng ' + (p.dataset.pile || 'bài') + ' bị che/cắt ở đáy (' + (t ? t.className : '?') + ')'; }).filter(Boolean));
  expect(cat).toEqual([]); const body = await k.evaluate(() => { const b = document.querySelector('.bm-oval .bmbody'); return b.scrollHeight - b.clientHeight; }); expect(body, 'khung giữa bàn không tràn').toBeLessThan(3);
  /* hàng nút (Đôi Cua, Kết thúc lượt...) và ô tên ở đáy bàn không đè nhau, cả người chơi lẫn người xem */
  const de = q => q.evaluate(() => { const o = [], a = [...document.querySelectorAll('.bmacts .tbtn,.bmacts .bmstat')].map(e => e.getBoundingClientRect()).filter(r => r.width > 4), b = [...document.querySelectorAll('.bm-oval .ov-plate')].map(e => e.getBoundingClientRect());
    a.forEach(x => b.forEach(y => { if (x.left < y.right - 2 && y.left < x.right - 2 && x.top < y.bottom - 2 && y.top < x.bottom - 2) o.push(Math.round(y.bottom - x.top) + 'px'); })); return o; });
  for (let i = 0; i < 12; i++) { if (await page.locator('.bmacts .tbtn').count()) break; await page.evaluate(() => { const S = window.__S, A = Table.API; if (S && S.turn === A.me() && S.step === 'draw') A.act({ t: 'deck' }); else if (S && S.turn === A.me() && S.step === 'keep') A.act({ t: 'keep', i: 0, pile: 0 }); }); await ngu(1200); }
  expect(await de(page), 'người chơi: nút đè ô tên').toEqual([]); expect(await de(k), 'người xem: nút đè ô tên').toEqual([]);
  await moMenu(k); const L = await dong(k); expect(kiem('người xem', L)).toEqual([]); expect(L).not.toContain('Rời phòng');
  expect(k.loi).toEqual([]); expect(page.loi).toEqual([]); await ctx.close(); });

test('M3 menu ba chấm: Hiệu ứng 3 mức đổi thật và nhớ, Tin nhắn mở ra bảng tin nhắn (30/12: Phi yêu cầu như Đá Quý)', async ({ page }, info) => {
  test.skip(!['android', 'may-tinh'].includes(info.project.name), 'chạy trên điện thoại và máy tính'); test.setTimeout(200_000); await C.dangNhap(page, await C.taoTK('Chat Luong'), '/index.html');
  for (const g of ['tien-len', 'bon-mau', 'side-effects', 'dao-khai-hoang']) { await page.goto(`/games/${g}/`); await batDau(page); await expect(page.locator('body.ingame')).toHaveCount(1, { timeout: 25_000 }); await ngu(6000); await C.donBang(page);
    for (const m of ['full', 'off', 'lite']) { if (!await page.locator('#tb-dd.open').count()) await moMenu(page); await cham(page, `#nv-hu [data-hu="${m}"]`); await expect(page.locator(`#nv-hu [data-hu="${m}"]`)).toHaveAttribute('aria-pressed', 'true'); expect(await page.evaluate(() => localStorage.getItem('pbg-fx')), g).toBe(m); await expect(page.locator('body')).toHaveClass(new RegExp('fx-' + m)); }
    if (!await page.locator('#tb-dd.open').count()) await moMenu(page); await cham(page, '#nv-tin'); await expect(page.locator('#msr.open'), g + ': bấm Tin nhắn phải mở bảng').toBeVisible(); await expect(page.locator('#tb-dd.open')).toHaveCount(0); }
  expect(page.loi).toEqual([]); });
