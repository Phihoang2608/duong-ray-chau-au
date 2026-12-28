/* Sao nguyên, tinh túy, xếp loại trò (core/sao.js + core/prog.js) và tin riêng (core/tin.js). */
const C = require('./lib/chung'); const { test, expect, taoTK, dangNhap, cham, ngu, donBang, doc, ghi } = C;
const san = p => expect.poll(() => p.evaluate(() => !!(window.PBG && PBG.prog && PBG.prog.G && window.PBG_SAO && window.PBG_TIN && PBG.own())), { timeout: 20000 }).toBe(true);
/* đặt trạng thái rồi chơi một loạt ván qua đúng cửa thật PBG.prog.onGame */
const choi = (p, dat, van) => p.evaluate(([dat, van]) => { const g = PBG.prog.G(); Object.assign(g, dat); g.rk = Object.assign({ w: 0, l: 0, pl: 0, sh: 0, ws: 0, t: 0 }, dat.rk); g.q1 = g.q2 = g.q3 = 1; g.qd = PBG.prog.today(); g.pd = g.qd; g.bc = null; const ra = [];
  van.forEach(v => { const a = g.rp, e = g.rk.es || 0, w = g.wes || 0; PBG.prog.onGame(Object.assign({ title: 'x', n: 2, mins: 10, online: true, place: 2 }, v)); ra.push({ sao: g.rp - a, es: (g.rk.es || 0) - e, tuan: g.wes - w, rp: g.rp }); }); return ra; }, [dat, van]);
const T = { win: true, place: 1 }, t = k => Array.from({ length: k }, () => ({ game: 'phom', win: false }));

test('ba loại trò: sao + tinh túy, chỉ sao, chỉ tinh túy; bàn đông thắng vẫn đúng 1 sao', async ({ page }) => {
  const tk = await taoTK(); await dangNhap(page, tk); await san(page);
  const [a, b, c, d] = await choi(page, { rp: 20, rk: { es: 5 } }, [{ game: 'da-quy', ...T }, { game: 'phom', ...T }, { game: 'bon-mau', ...T }, { game: 'ma-soi', n: 8, ...T }]);
  expect(a.sao).toBe(1); expect(a.es).toBeGreaterThan(0); expect(b).toMatchObject({ sao: 1, es: 0 }); expect(c.sao).toBe(0); expect(c.es).toBeGreaterThan(0); expect(d.sao).toBe(1);
  const [x] = await choi(page, { rp: 20, rk: { es: 95 } }, [{ game: 'da-quy', ...T }]); expect(x.sao, 'thắng +1 và đủ 100 tinh túy +1').toBe(2); expect(page.loi).toEqual([]); });

test('thua: mất đúng sao nguyên theo bậc, bàn đông chậm hơn, trò dễ và ván máy không mất', async ({ page }) => {
  const tk = await taoTK(); await dangNhap(page, tk); await san(page); const tong = r => r.reduce((s, x) => s + x.sao, 0);
  const D = async (rp, van) => { const r = await choi(page, { rp, frz: 0, rk: { es: 0 } }, van); expect(r.every(x => Number.isInteger(x.rp))).toBe(true); return tong(r); };
  expect(await D(10, t(8)), 'Đồng').toBe(0); expect(await D(25, t(4)), 'Bạc').toBe(-1); expect(await D(40, t(4)), 'Vàng').toBe(-2); expect(await D(60, t(4)), 'Bạch Kim').toBe(-3); expect(await D(80, t(3)), 'Ngọc Trai').toBe(-3);
  expect(await D(80, t(3).map(v => ({ ...v, n: 4 }))), 'bàn 4 người').toBe(-1); expect(await D(80, t(5).map(v => ({ ...v, game: 'lat-7' }))), 'trò dễ').toBe(0); expect(await D(80, t(5).map(v => ({ ...v, online: false }))), 'thua máy').toBe(0);
  expect(await D(80, [{ game: 'chess', draw: true, win: false }, { game: 'chess', ...T, mins: 1 }]), 'hòa và ván quá ngắn').toBe(0); expect(await D(68, t(3)), 'khiên giữ bậc 3 lần').toBe(0); expect(await D(68, t(4)), 'lần thứ 4 mới rớt').toBe(-1); });

test('thắng máy 2 ván là 1 sao, không tính vào giải tuần, quá 10 ván trong ngày thì thôi', async ({ page }) => {
  const tk = await taoTK(); await dangNhap(page, tk); await san(page); const v = { game: 'phom', online: false, ...T };
  const r = await choi(page, { rp: 20, rk: { es: 0 } }, Array.from({ length: 12 }, () => v)); expect(r.slice(0, 4).map(x => x.sao)).toEqual([0, 1, 0, 1]); expect(r[9].rp).toBe(25); expect(r[11].rp).toBe(25); expect(r.every(x => x.tuan === 0)).toBe(true); });

test('sao lẻ của cách tính cũ: làm tròn lên một lần, lưu lên máy chủ, không cộng dồn khi tải lại', async ({ page }) => {
  const tk = await taoTK(); const h = await doc('users/' + tk.uid); h.prog.rp = 26.25; await ghi('users/' + tk.uid, h); await dangNhap(page, tk, '/index.html'); await san(page); expect(await page.evaluate(() => PBG.prog.G().rp)).toBe(27);
  await expect.poll(async () => (await doc('users/' + tk.uid)).prog.rp, { timeout: 15000 }).toBe(27); await page.reload(); await san(page); await ngu(2000); expect((await doc('users/' + tk.uid)).prog.rp).toBe(27); });

test('ký hiệu trên thẻ trò khớp cách tính; mọi trò đều đã xếp loại; không đè nút', async ({ page }) => {
  await page.goto('/index.html'); await page.waitForSelector('.g-card[data-gid="phom"] .sg-tag'); const r = await page.evaluate(() => { const S = PBG_SAO, co = new Set(Object.values(S.L).flat()); return { thieu: GAMES.filter(g => g.ready && !co.has(g.id)).map(g => g.id), trung: Object.values(S.L).flat().length - co.size, sai: [...document.querySelectorAll('.g-card[data-gid]')].filter(c => { const t = c.querySelector('.sg-tag'); return t && (S.of(c.dataset.gid) === 'tt') !== t.classList.contains('tt'); }).length,
    de: [...document.querySelectorAll('.g-card')].filter(c => { const t = c.querySelector('.sg-tag'); if (!t) return false; const a = t.getBoundingClientRect(), k = c.querySelector('.g-cover').getBoundingClientRect(); return a.right > k.right || a.left < k.left || [...c.querySelectorAll('.g-heart,.g-tag,.g-live')].some(e => { const b = e.getBoundingClientRect(); return b.width && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1; }); }).map(c => c.dataset.gid) }; });
  expect(r).toEqual({ thieu: [], trung: 0, sai: 0, de: [] }); });

test('ký hiệu thưởng dùng hình ngôi sao, không còn chữ "sao"; máy đọc màn hình vẫn nghe đủ', async ({ page }) => {
  await page.goto('/index.html'); await page.waitForSelector('.g-card[data-gid="phom"] .sg-tag'); const r = await page.evaluate(() => { const o = h => { const d = document.createElement('div'); d.innerHTML = h; return { chu: d.textContent.trim(), sao: d.querySelectorAll('img.sg-i').length, ngoc: d.querySelectorAll('svg.sg-ng').length, nhan: (d.querySelector('[aria-label]') || { getAttribute: () => '' }).getAttribute('aria-label') }; }; return ['da-quy', 'phom', 'bon-mau'].map(g => [o(PBG_SAO.tag(g)), o(PBG_SAO.van(g, false))]); });
  expect(r[0][0]).toEqual({ chu: '+1', sao: 1, ngoc: 1, nhan: 'Thắng người thật: +1 sao và tinh túy' }); expect(r[1][0]).toEqual({ chu: '+1', sao: 1, ngoc: 0, nhan: 'Thắng người thật: +1 sao' }); expect(r[2][0]).toEqual({ chu: '+', sao: 0, ngoc: 1, nhan: 'Thắng được tinh túy' });
  expect(r.map(x => x[1].chu)).toEqual(['Thắng ván này: +1', 'Thắng ván này: +1', 'Thắng ván này: +']); expect(r.map(x => x[1].sao)).toEqual([1, 1, 0]); });

test('chữ "sao" sau con số thành hình ở dải tin, chuông, tin trong ván và dòng cuối ván; chữ thường và tên lạ vẫn an toàn', async ({ page }) => {
  const tk = await taoTK(); await dangNhap(page, tk, '/index.html'); await san(page); await donBang(page);
  const r = await page.evaluate(() => { const h = s => { const d = document.createElement('div'); d.innerHTML = PBG_SAO.chu(s); return [d.textContent === s, d.querySelectorAll('.sg-s').length, d.querySelectorAll('*').length]; };
    PBG_TIN._doc().ds = [{ ma: 'x', at: Date.now(), t: 'Bạn đang hơn <img src=x onerror=1> 12 sao', b: 'Đồng II · 2/4 sao', i: 'brand/rank/star-on.webp', a: 'rank', n: 'Xem' }]; const d = document.createElement('div'); d.innerHTML = PBG_TIN.html();
    return { mot: h('+1 sao! Bạc IV · 2/4 sao'), khong: h('Vì sao lên sao, 3 saola'), la: h('<b>5 sao</b>'), chuong: [d.querySelectorAll('.nt .sg-s').length, d.querySelectorAll('.nt img').length] }; });
  expect(r).toEqual({ mot: [true, 2, 4], khong: [true, 0, 0], la: [true, 1, 2], chuong: [2, 0] });
  const f = await page.evaluate(() => new Promise(ok => { const o = new MutationObserver(m => m.forEach(x => x.addedNodes.forEach(n => { if (n.className === 'pj-fly' && / sao/.test(n.textContent)) { o.disconnect(); ok([n.textContent.slice(0, 6), n.querySelectorAll('.sg-s').length]); } }))); o.observe(document.body, { childList: true }); Object.assign(PBG.prog.G(), { rp: 20 }); PBG.prog.onGame({ title: 'x', game: 'phom', n: 2, mins: 10, online: true, win: true, place: 1 }); setTimeout(() => ok(null), 8000); }));
  expect(f).toEqual(['+1 sao', 1]); expect(page.loi).toEqual([]); });

test('khách chưa đăng nhập chạm dải tin là thấy hướng dẫn lên rank đủ ba loại trò, chạm tên trò là vào', async ({ page }) => {
  await page.goto('/index.html'); await expect.poll(() => page.evaluate(() => !!window.PBG_SAO && !!window.openRkPage)).toBe(true); await ngu(1500); await cham(page, '#tinStrip'); const sg = page.locator('#rkPage .sg'); await expect(sg).toBeVisible(); await ngu(1500); expect((await sg.boundingBox()).y).toBeLessThan(page.viewportSize().height * .5);
  await expect(sg.locator('.sg-n')).toHaveCount(3); expect(await sg.evaluate(e => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0); await cham(page, sg.locator('.sg-c a').filter({ hasText: /^Phỏm$/ })); await page.waitForURL(/\/games\/phom\//); });

test('tin riêng: từng tin một, không lặp loại, nhắc chuỗi bạn bè, có trong chuông và bấm được', async ({ page }) => {
  const tk = await taoTK(); await dangNhap(page, tk, '/index.html'); await san(page); await donBang(page);
  /* có loại tin cần bảng xếp hạng: chờ tải xong rồi mới đếm (sáng Chủ nhật 27/12: đếm trước thì chỉ có 13 loại) */ await expect.poll(() => page.evaluate(() => (window.PBG_TOP || []).length), { timeout: 20000, message: 'bảng xếp hạng tải xong' }).toBeGreaterThan(0);
  /* số loại tin hợp lệ đổi theo giờ (rương tối chỉ nhắc từ 16 giờ, rạng sáng thứ Ba 29/12 chỉ có 13 loại): đặt đồng hồ trang về 17:10 giờ Việt Nam của chính hôm nay để bài thử không phụ thuộc lúc chạy */
  await page.evaluate(() => { const goc = Date.now, nay = goc() + 7 * 36e5, lech = Math.floor(nay / 864e5) * 864e5 + (17 * 60 + 10) * 6e4 - nay; Date.now = () => goc() + lech; });
  const r = await page.evaluate(() => { const g = PBG.prog.G(), y = new Date(Date.now() + 7 * 36e5 - 864e5).toISOString().slice(0, 10), id = Object.keys(PBG.friends)[0]; g.fs = { [id]: { n: 5, l: y, m: 5 } }; g.pd = y; g.pst = 6; const ra = []; for (let i = 0; i < 60; i++) { const o = PBG_TIN.ra(); if (!o) break; ra.push([o.ma, o.t, o.b]); } return ra; });
  expect(r.length, 'đủ nhiều loại').toBeGreaterThanOrEqual(14); expect(new Set(r.map(x => x[0])).size).toBe(r.length); expect(r.some(x => /Bạn Thân/.test(x[1] + x[2]))).toBe(true); for (const x of r) expect(x.join(' ')).not.toMatch(/undefined|NaN|null|\[object/);
  expect(await page.evaluate(() => PBG_TIN._doc().ds.length)).toBe(8); await expect(page.locator('#tinStrip b')).toHaveText(r[r.length - 1][1]); await cham(page, page.locator('#mbBell:visible,#topBellBtn:visible').first()); await expect(page.locator('#pbg-notes [data-tin]')).toHaveCount(8); expect(await page.evaluate(() => PBG_TIN.unread())).toBe(0);
  expect(await page.evaluate(() => PBG_TIN.LOAI.length)).toBeGreaterThanOrEqual(30); expect(page.loi).toEqual([]); });

test('mọi loại tin đều ra được câu đúng ở tình huống của nó, chữ không quá dài', async ({ page }, info) => {
  test.skip(info.project.name !== 'may-tinh'); const tk = await taoTK(); await dangNhap(page, tk, '/index.html'); await san(page);
  const r = await page.evaluate(() => { const c0 = PBG_TIN._boCanh(), P = PBG.prog, now = Date.now(), B = o => Object.assign({ id: 'b1', name: 'Minh', av: '', n: 5, xong: false, hen: true, ho: false, rp: 30 }, o); const g0 = c0.g, G = o => Object.assign({}, g0, o), at = (rp, them) => Object.assign({}, c0, { rp, T: P.rtier({ rp }) }, them), M0 = { d: [], w: [] }, q = o => ({ n: 'Chơi 3 ván', p: 2, t: 3, xu: 20, es: 8, done: false, got: false, ...o });
    const tops = [20, 18, 17, 16, 15, 14, 13, 12, 11, 10].map((x, i) => ({ id: 'u' + i, name: 'Người ' + i, rp: x + 20 })), st = o => Object.assign({}, c0.st, { st: 6, best: 6, frz: 0, next: [7, 40] }, o), hb = o => Object.assign({}, c0.habit, o), cho = (list, them) => Object.assign({}, c0, { chuoi: list, no: list.filter(b => !b.xong), bb: list, daChoi: false }, them);
    const ca = { ganday: at(20, { es: 90 }), khongmat: at(5), backe: at(20), thangtoi: at(3), ngoichoi: at(230, { rk: { t: now - 11 * 864e5 } }), banhon: at(20, { bb: [B()] }), bankem: at(40, { bb: [B()] }), banbang: at(30, { bb: [B()] }), nhatnhom: at(50, { bb: [B(), B({ id: 'b2' })] }), trongtop: at(38, { top: tops, toi: 'u1' }), nhatbang: at(40, { top: tops, toi: 'u0' }), cuatop: at(25, { top: tops, toi: 'khac' }), tuanmoi: at(20, { thu: 1 }), tuancuoi: at(20, { thu: 0, h: 20 }), tuangiua: at(20, { thu: 4, habit: hb({ wes: 50 }) }),
      luamoi: at(20, { st: st({ st: 0 }), daChoi: false }), luagiu: at(20, { st: st(), daChoi: false, h: 10 }), luatoi: at(20, { st: st(), daChoi: false, h: 20 }), luagap: at(20, { st: st(), daChoi: false, h: 23, m: 10 }), luamoc: at(20, { st: st() }), luabang: at(20, { st: st(), g: G({ xu: 500 }) }), luakyluc: at(20, { st: st(), daChoi: true }),
      bansang: cho([B()], { h: 9 }), bancho: cho([B({ ho: true }), B({ ho: true, id: 'b3' })]), banru: cho([B()], { daChoi: true }), banchieu: cho([B()], { h: 15 }), bantoi: cho([B()], { h: 20 }), bangap: cho([B()], { h: 23, m: 30 }), banmoc: cho([B({ n: 6 })]), banxong: cho([B({ xong: true })]), banmoi: cho([], { bb: [B({ n: 0 })] }), chuaban: cho([]),
      nvxong: at(20, { M: { d: [q({ done: true })], w: [] } }), nvgan: at(20, { M: { d: [q()], w: [] } }), quangay: at(20, { pg: Object.assign({}, P, { dailyState: () => ({ claimed: false }) }) }), ruong: at(20, { habit: hb({ chest: { ready: true } }) }), ruongcho: at(20, { h: 17, habit: hb({ chest: { ready: false, claimed: false, hh: '20:15' } }) }), xunay: at(20, { g: G({ xl: [{ t: now, n: 50, w: 'x' }] }) }), gancap: at(20, { L: { lv: 5, cur: 100, need: 140 } }), thanglien: at(20, { g: G({ ws: 3 }) }), tromoi: at(20, { byGame: {} }) };
    return PBG_TIN.LOAI.map(L => { let o = null; try { o = L[4](ca[L[0]] || at(20)); } catch (e) { o = { t: 'LỖI ' + e.message, b: '' }; } return [L[0], o && o.t, o && o.b, o && o.i, o && o.a, o && o.n]; }); });
  for (const [ma, t, b, i, a, n] of r) { expect(t, ma + ' ra được tin').toBeTruthy(); expect(t + ' ' + b, ma).not.toMatch(/LỖI|undefined|NaN|null|\[object/); expect(t.length, ma + ': ' + t).toBeLessThanOrEqual(46); expect(b.length, ma + ': ' + b).toBeLessThanOrEqual(62); expect(i && a && n, ma).toBeTruthy(); } console.log(r.map(x => x.slice(0, 3).join(' | ')).join('\n')); });

test('cùng một câu chỉ hiện tối đa 3 lần, nhắc chuỗi hằng ngày thì vẫn còn', async ({ page }) => {
  const tk = await taoTK(); await dangNhap(page, tk, '/index.html'); await san(page); await donBang(page);
  const r = await page.evaluate(() => { const D = PBG_TIN._doc(), goc = Date.now, dem = {}; let them = 0; Date.now = () => goc() + them; for (let n = 0; n < 40; n++) { them = n * 5 * 864e5; for (let i = 0; i < 40; i++) { const o = PBG_TIN.ra(); if (!o) break; const k = o.ma + '|' + o.t + '|' + o.b; (dem[k] = dem[k] || { ma: o.ma, n: 0 }).n++; } } Date.now = goc; return Object.values(dem); });
  for (const x of r.filter(x => /^(cach|daumay|tinhtuy|khongmat|backe|trogon|trotot)$/.test(x.ma))) expect(x.n, x.ma).toBeLessThanOrEqual(3); expect(r.find(x => x.ma === 'cach').n).toBe(3); expect(r.filter(x => /^(luamoi|quangay|luagiu|luatoi|luagap)$/.test(x.ma)).some(x => x.n > 3), 'nhắc hằng ngày vẫn chạy').toBe(true); });

test('việc vừa xảy ra được báo trước: lên hạng, vượt bạn, bị vượt', async ({ page }) => {
  const tk = await taoTK(); await dangNhap(page, tk, '/index.html'); await san(page); await donBang(page);
  const r = await page.evaluate(() => { const D = PBG_TIN._doc(), P = PBG.prog; Object.defineProperty(window, 'PBG_TOP', { get: () => [], set() {} }); P.banBe = () => [{ id: 'z1', name: 'Minh', n: 0, rp: 21 }]; const g = P.G(); g.rp = 19; PBG_TIN.ra(); const ra = []; g.rp = 22; PBG_TIN.sauVan({ T0: P.rtier({ rp: 19 }), T1: P.rtier({ rp: 20 }), lp: 1, game: 'da-quy' }); ra.push(PBG_TIN.ra().t, PBG_TIN.ra().t); P.banBe = () => [{ id: 'z1', name: 'Minh', n: 0, rp: 25 }]; ra.push(PBG_TIN.ra().t); return ra; });
  expect(r).toEqual(['Bạn đã lên Bạc III!', 'Bạn vừa vượt Minh!', 'Minh vừa vượt bạn']); });

test('nhóm Suy luận và Đồng đội: đủ trò, số trên nút đúng số thẻ hiện ra, mỗi trò chỉ có một nhóm chính', async ({ page }) => {
  await page.goto('/index.html'); await page.waitForSelector('.g-card[data-gid="ma-soi"]'); const r = await page.evaluate(() => { const d = {}; CATS.forEach(c => c.ids.forEach(i => { d[i] = (d[i] || 0) + 1; })); const o = { trung: Object.keys(d).filter(i => d[i] > 1), thieu: GAMES.filter(g => g.ready && !d[g.id]).map(g => g.id), nhom: {}, lech: [] };
    for (const c of CATS) { document.querySelector(`#gCats [data-cat="${c.k}"]`).click(); { const n = document.querySelector('#gCats .on').getBoundingClientRect(), h = document.querySelector('#gCats').getBoundingClientRect(); if (n.left < h.left - 1 || n.right > h.right + 1) o.lech.push('nút khuất ' + c.k); } const t = [...document.querySelectorAll('#gameList .g-card')].map(e => e.dataset.gid); o.nhom[c.k] = t; if (+document.querySelector(`#gCats [data-cat="${c.k}"] i`).textContent !== t.length) o.lech.push(c.k); } document.querySelector('#gCats [data-cat="all"]').click(); return o; });
  expect([r.trung, r.thieu, r.lech]).toEqual([[], [], []]); expect(r.nhom.suyluan).toEqual(expect.arrayContaining(['ma-soi', 'nha-doc-tai', 'avalon', 'dem-ninja'])); expect(r.nhom.dongdoi).toContain('the-gang'); expect(r.nhom.baitay).toContain('the-gang'); });

test('vòng tròn cấp đứng riêng, không ghi chung dòng với tên hạng; số và phần viền đúng EXP', async ({ page }) => {
  const tk = await taoTK(); await dangNhap(page, tk, '/index.html#me'); await expect(page.locator('#meRkCard .pj-cap')).toBeVisible({ timeout: 15000 });
  const r = await page.evaluate(() => { const c = document.querySelector('#meRkCard .pj-card'), v = c.querySelector('.pj-cap'), a = v.getBoundingClientRect(), i = c.querySelector('.i').getBoundingClientRect(), k = c.getBoundingClientRect(), L = PBG.prog.lvl(PBG.prog.G().xp); return { so: v.querySelector('b').textContent === String(L.lv), vien: +v.querySelector('.c').getAttribute('stroke-dasharray').split(' ')[0] === Math.round(L.cur * 100 / L.need), tron: Math.abs(a.width - a.height) < 1, de: i.right > a.left + 1 || a.right > k.right, chu: /Cấp/.test(c.querySelector('.lv').textContent) }; });
  expect(r).toEqual({ so: true, vien: true, tron: true, de: false, chu: false }); });
