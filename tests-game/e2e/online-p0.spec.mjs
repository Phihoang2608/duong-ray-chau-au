/* P0 ONLINE (Phi báo 31/12/2026): bạn bè online không thấy nhau, vào Rừng Tranh Bá online lại ra màn chơi với máy,
   tự nhảy phòng, lời mời hỏng. Mỗi người một trình duyệt riêng (bộ nhớ riêng, đồng hồ riêng), nối qua máy chủ tin nhắn giả.
   Đồng hồ điện thoại chạy lệch vài phút là chuyện thường: mọi bài "lệch giờ" đặt lệch thật trong trang, không sửa mã game. */
import { test as base, expect, prep, watch, dismiss, autopilot, Broker } from '../lib/fixtures.mjs';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const ANH = fileURLToPath(new URL('../.out/visual/', import.meta.url)); fs.mkdirSync(ANH, { recursive: true });
const chup = (p, ten) => p.screenshot({ path: ANH + 'p0-' + ten + '.png' });
const UID = { Phi: 'u_phi0001', 'Lương': 'u_luong02', 'Tùng': 'u_tung003', 'Lan': 'u_lan0004' };

const test = base.extend({
  nha: async ({ browser }, use, info) => {
    const broker = new Broker(), L = [];
    const mo = async (name, { lech = 0, may = ['emqx'], cho = 0, co = { width: 844, height: 390 } } = {}) => {
      const uid = UID[name], ctx = await browser.newContext({ viewport: co, serviceWorkers: 'block', locale: 'vi-VN', baseURL: info.project.use.baseURL });
      await ctx.addInitScript(([lech, may]) => { window.__mqAll = may; if (lech) { const R = Date, now = R.now.bind(R); window.Date = class extends R { constructor(...a) { a.length ? super(...a) : super(now() + lech); } static now() { return now() + lech; } }; } }, [lech, may]);
      await prep(ctx, { name, uid, broker, ls: { rtb_lite2: '1', rtb_tip_cat: '1', rtb_tip_vag: '1', rtb_tip_bird: '1', rtb_tip_wood: '1' } });
      /* hồ sơ và danh sách bạn bè như tài khoản thật (Firebase giả không có) */
      await ctx.addInitScript(([name, BAN]) => { const h = setInterval(() => { const P = window.PBG; if (P && P.user) { if (!P.prof) P.prof = { name, avatar: 'a:gau' }; for (const n in BAN) if (n !== name) P.friends[BAN[n]] = { status: 'friend', name: n, av: 'a:cao' }; clearInterval(h); } }, 20); }, [name, UID]);
      /* cho > 0: Firebase trả lời chậm như mạng yếu */
      if (cho) await ctx.route(/firebasejs.*app-compat/, async r => { await new Promise(x => setTimeout(x, cho)); await r.fallback(); });
      const page = await ctx.newPage(), errors = watch(page);
      page.on('request', r => { if (r.isNavigationRequest() && r.frame() === page.mainFrame()) broker.drop(page); });
      const x = { ctx, page, errors, uid, ten: name }; L.push(x); return x; };
    await use({ mo, broker }); for (const x of L) await x.ctx.close();
  }
});
const thay = (X, Y) => X.page.evaluate(u => { const o = window.PBG && PBG.online[u]; return o ? { game: o.game || '', gid: o.gid, code: o.code || '', pl: o.pl } : null; }, Y.uid);
const thayNhau = async (A, B, ms = 12000) => { await expect.poll(() => thay(A, B), { timeout: ms, message: A.ten + ' phải thấy ' + B.ten + ' online' }).not.toBeNull(); await expect.poll(() => thay(B, A), { timeout: ms, message: B.ten + ' phải thấy ' + A.ten + ' online' }).not.toBeNull(); };
const nha = async X => { await X.page.goto('/'); await X.page.waitForFunction(() => window.PBG && PBG.user, null, { timeout: 20000 }); await dismiss(X.page); };
const khongLoi = (...L) => expect([...new Set(L.flatMap(x => x.errors))]).toEqual([]);

/* ---------- Rừng Tranh Bá ---------- */
const RTB = '/games/rung-tranh-ba/';
const sanSang = p => p.waitForFunction(() => window.__game && window.PBG && PBG.user, null, { timeout: 60000 });
const rtbTao = async X => { await X.page.goto(RTB + '#go-create'); await sanSang(X.page); await X.page.waitForFunction(() => __game.NET.room && __game.NET.code, null, { timeout: 60000 }); await dismiss(X.page); return phong(X); };
const phong = X => X.page.evaluate(() => { const N = window.__game && __game.NET; return N && N.room ? { code: N.code, rid: N.room.session, host: !!N.host, n: N.room.peers().length, on: !!N.on, fac: N.fac || null } : null; });
const rtbMa = async (X, ma) => { await X.page.goto(RTB + '#p-' + ma); await sanSang(X.page); await X.page.waitForFunction(ma => window.__game && __game.NET.room && __game.NET.code === ma, ma, { timeout: 60000 }); await dismiss(X.page); return phong(X); };
const so = async (X, n) => expect.poll(async () => (await phong(X))?.n || 0, { timeout: 25000, message: X.ten + ' phải thấy ' + n + ' người trong phòng' }).toBe(n);
const phe = (X, f) => X.page.evaluate(f => __game.NET.room.presence({ fac: f, ft: Date.now() }), f);
const batDau = async (H, ...K) => { await expect(H.page.locator('#lroom')).not.toContainText('Chưa chọn phe', { timeout: 20000 }); await H.page.waitForTimeout(300); await H.page.waitForFunction(() => { const b = document.querySelector('#l-start'); if (b && !b.disabled) { b.click(); return true; } return false; }, null, { timeout: 30000, polling: 300 });
  for (const X of [H, ...K]) { await X.page.waitForFunction(() => document.body.classList.contains('playing') && __game.NET.on, null, { timeout: 60000 }); await X.page.evaluate(() => { let n = 0; const g = __game.renderer; if (g && g.render) { const r = g.render.bind(g); g.render = (...a) => { if (n++ % 8 === 0) r(...a); }; } }); } };
const khongMay = async X => expect(await X.page.evaluate(() => ({ menuMay: !!document.querySelector('[data-m="botgo"]') && document.querySelector('[data-m="botgo"]').offsetWidth > 0 })), 'không được rơi vào màn chơi với máy').toEqual({ menuMay: false });

/* ---------- 1–3. Thấy nhau online ---------- */
test('1-3. thấy nhau ở trang chủ, cùng Rừng Tranh Bá, và ở hai game khác nhau; chuyển game không bị báo offline', async ({ nha: N }) => {
  test.setTimeout(240000); const A = await N.mo('Phi'), B = await N.mo('Lương'); await nha(A); await nha(B); await thayNhau(A, B);
  await A.page.evaluate(() => PBG.open('fr')); await expect(A.page.locator('#pbg-dr')).toContainText('Lương'); await expect(A.page.locator('#pbg-dr')).toContainText('Đang online'); await chup(A.page, 'ban-be-online');
  /* soi liên tục lúc Lương đổi trang: Phi không được thấy Lương biến mất */
  await A.page.evaluate(u => { window.__mat = 0; window.__soi = setInterval(() => { if (!PBG.online[u]) window.__mat++; }, 50); }, B.uid);
  await B.page.goto(RTB); await sanSang(B.page); await expect.poll(async () => (await thay(A, B))?.gid, { timeout: 20000 }).toBe('rung-tranh-ba');
  await B.page.goto('about:blank'); await B.page.waitForTimeout(7000); await B.page.goto('/games/da-quy/'); await B.page.waitForFunction(() => window.PBG && PBG.user); await expect.poll(async () => (await thay(A, B))?.gid, { timeout: 20000 }).toBe('da-quy');
  expect(await A.page.evaluate(() => window.__mat), 'chuyển trang mạng chậm 7 giây không bị báo offline').toBe(0);
  await A.page.goto(RTB); await sanSang(A.page); await thayNhau(A, B); await B.page.goto(RTB); await sanSang(B.page); await thayNhau(A, B); khongLoi(A, B);
});
test('đóng hẳn web thì hết online, không giữ trạng thái giả', async ({ nha: N }) => {
  const A = await N.mo('Phi'), B = await N.mo('Lương'); await nha(A); await nha(B); await thayNhau(A, B); N.broker.drop(B.page); await B.page.close(); await expect.poll(() => thay(A, B), { timeout: 40000 }).toBeNull();
});
for (const [ten, lech] of [['chậm 5 phút', -300000], ['nhanh 5 phút', 300000], ['chậm 50 giây', -50000]]) test(`đồng hồ máy bạn ${ten}: vẫn thấy nhau, vẫn mời và vào đúng phòng`, async ({ nha: N }) => {
  test.setTimeout(240000); const A = await N.mo('Phi'), B = await N.mo('Lương', { lech }); await nha(A); await nha(B); await thayNhau(A, B, 8000);
  /* máy lệch giờ mở phòng: trang chủ máy kia phải thấy phòng */
  const r = await rtbTao(B); await expect.poll(() => A.page.evaluate(c => Object.values(ROOMS).some(x => x.code === c), r.code), { timeout: 20000, message: 'danh sách phòng phải có phòng của máy lệch giờ' }).toBe(true);
  await thayNhau(A, B, 8000); await B.page.evaluate(u => PBG.invite(u), A.uid); const t = A.page.locator('#pbg-toasts .pbg-t', { hasText: 'mời bạn chơi' }); await expect(t).toBeVisible({ timeout: 10000 });
  await t.locator('button', { hasText: 'Vào chơi' }).click(); await A.page.waitForURL(/rung-tranh-ba/); await sanSang(A.page); await A.page.waitForFunction(() => __game.NET.room, null, { timeout: 40000 });
  const a = await phong(A); expect([a.code, a.rid, a.host]).toEqual([r.code, r.rid, false]); await so(A, 2); await so(B, 2); khongLoi(A, B);
});

/* ---------- Lời mời ---------- */
test('4-5. nhận lời mời khi đang ở game khác, Firebase trả lời chậm: vẫn vào đúng game, đúng phòng, đúng phiên', async ({ nha: N }) => {
  test.setTimeout(240000); const A = await N.mo('Phi'), B = await N.mo('Lương', { cho: 6000 }); const r = await rtbTao(A); await B.page.goto('/games/van-dong-vien/'); await B.page.waitForFunction(() => window.PBG && PBG.user, null, { timeout: 30000 }); await dismiss(B.page); await thayNhau(A, B);
  await A.page.evaluate(u => PBG.invite(u), B.uid); const t = B.page.locator('#pbg-toasts .pbg-t', { hasText: 'mời bạn chơi' }); await expect(t).toContainText('Rừng Tranh Bá', { timeout: 10000 }); await chup(B.page, 'loi-moi');
  await t.locator('button', { hasText: 'Vào chơi' }).click(); await B.page.waitForURL(/rung-tranh-ba/); await B.page.waitForFunction(() => window.__game && __game.NET.room, null, { timeout: 60000 }); const b = await phong(B); expect([b.code, b.rid, b.host]).toEqual([r.code, r.rid, false]); await so(A, 2); await chup(A.page, 'phong-rtb'); await khongMay(B); khongLoi(A, B);
});
test('lời mời hỏng không chặn lần vào phòng khác sau đó (mã phòng cũ không ghi đè phòng mới)', async ({ nha: N }) => {
  test.setTimeout(120000); const A = await N.mo('Phi'), B = await N.mo('Lương');
  await A.page.goto('/games/da-quy/#mk-MOI2'); await A.page.waitForSelector('#l-start', { timeout: 25000 }); await dismiss(A.page);
  await B.page.goto(`/games/da-quy/?iv=cu-1&exp=${Date.now() + 90000}&rid=phienDaDong&to=${B.uid}#p-CUU2`); await expect(B.page.locator('#tb-box')).toContainText('Phòng đã đóng', { timeout: 40000 }); await dismiss(B.page);
  await B.page.click('#f-b'); await B.page.click('#m-join'); await B.page.fill('#j-code', 'MOI2'); await B.page.click('#j-go'); await expect(B.page.locator('#tb-box')).toContainText('Phi', { timeout: 25000 }); expect(await B.page.evaluate(() => PBG.room && PBG.room.code)).toBe('MOI2');
});
test('14. lời mời gửi trùng hoặc quá hạn: chỉ hiện một lần, quá hạn thì không hiện', async ({ nha: N }) => {
  const A = await N.mo('Phi'), B = await N.mo('Lương'); await rtbTao(A); await nha(B); await thayNhau(A, B); N.broker.dup = true; await A.page.evaluate(u => PBG.invite(u), B.uid); const t = B.page.locator('#pbg-toasts .pbg-t', { hasText: 'mời bạn chơi' }); await expect(t).toHaveCount(1, { timeout: 10000 }); await B.page.waitForTimeout(1500); await expect(t).toHaveCount(1); N.broker.dup = false;
  const goi = (sent, iid) => A.page.evaluate(([u, sent, iid]) => { const R = PBG.room; PBG.mq.publish('phibg/v1/u/' + u, JSON.stringify({ t: 'inv', title: 'x', gid: R.id, code: R.code, rid: R.rid, to: u, mode: 'online', iid, sent, expires: sent + 120000, from: PBG.myId, fuid: PBG.myId, name: 'Muộn' })); }, [B.uid, sent, iid]);
  await goi(Date.now() - 130000, 'muon-1'); await B.page.waitForTimeout(1500); await expect(B.page.locator('#pbg-toasts')).not.toContainText('Muộn');
});
test('16. hai người đang dựa vào hai máy chủ tin nhắn khác nhau: lời rủ, kết bạn, lời mời vẫn tới, không bị lặp', async ({ nha: N }) => {
  test.setTimeout(120000); const A = await N.mo('Phi', { may: ['emqx', 'hivemq'] }), B = await N.mo('Lương', { may: ['hivemq'] }), C = await N.mo('Tùng', { may: ['emqx', 'hivemq'] }); await nha(A); await nha(B); await nha(C); await thayNhau(A, B); await thayNhau(A, C);
  for (const X of [B, C]) { await A.page.evaluate(u => PBG.send(u, { t: 'poke' }), X.uid); const t = X.page.locator('#pbg-toasts .pbg-t', { hasText: 'rủ bạn chơi 1 ván' }); await expect(t, X.ten + ' phải nhận lời rủ').toHaveCount(1, { timeout: 6000 }); await X.page.waitForTimeout(800); await expect(t).toHaveCount(1); }
});

/* ---------- Phòng: không nhảy phòng, không ra máy ---------- */
test('11. tải lại trang ở phòng chờ Rừng Tranh Bá: khách và chủ phòng đều về đúng phòng, không ra màn chơi với máy', async ({ nha: N }) => {
  test.setTimeout(300000); const A = await N.mo('Phi'), B = await N.mo('Lương'); const r = await rtbTao(A); await rtbMa(B, r.code); await so(A, 2);
  await B.page.reload(); await sanSang(B.page); await expect.poll(async () => (await phong(B))?.code, { timeout: 30000, message: 'khách phải về đúng phòng' }).toBe(r.code); await khongMay(B); await so(A, 2); await chup(B.page, 'rtb-tai-lai-khach');
  await A.page.reload(); await sanSang(A.page); await expect.poll(() => phong(A).then(x => x && [x.code, x.rid, x.host]), { timeout: 30000, message: 'chủ phòng phải giữ đúng phòng, đúng phiên' }).toEqual([r.code, r.rid, true]); await khongMay(A); await so(A, 2); await so(B, 2);
  await phe(A, 'cat'); await phe(B, 'vag'); await batDau(A, B); expect((await phong(B)).fac).toBe('vag'); khongLoi(A, B);
});
test('rời ván rồi sang trang khác, mở lại Rừng Tranh Bá: hỏi bằng nút Quay lại ván, không tự kéo về phòng cũ', async ({ nha: N }) => {
  test.setTimeout(300000); const A = await N.mo('Phi'), B = await N.mo('Lương'); const r = await rtbTao(A); await rtbMa(B, r.code); await so(A, 2); await phe(A, 'cat'); await phe(B, 'vag'); await batDau(A, B);
  await nha(B); await B.page.goto(RTB); await sanSang(B.page); await B.page.waitForTimeout(3000); expect(await phong(B), 'không tự vào phòng cũ').toBeNull(); const n = B.page.locator('[data-m="resume-online"]'); await expect(n).toBeVisible(); await khongMay(B); await chup(B.page, 'quay-lai-van');
  await n.click(); await expect.poll(() => phong(B).then(x => x && [x.code, x.rid, x.fac]), { timeout: 60000 }).toEqual([r.code, r.rid, 'vag']);
  /* tải lại ngay trong ván thì vào thẳng lại ván */
  await B.page.reload(); await sanSang(B.page); await expect.poll(() => phong(B).then(x => x && [x.code, x.rid, x.fac]), { timeout: 60000 }).toEqual([r.code, r.rid, 'vag']); khongLoi(A, B);
});
test('mở phòng Rừng Tranh Bá từ nhóm chat hay lịch hẹn (link #mk): mở đúng mã đó', async ({ nha: N }) => {
  test.setTimeout(150000); const A = await N.mo('Phi'), B = await N.mo('Lương'); await A.page.goto(RTB + 'index.html#mk-K7PQ'); await sanSang(A.page); await expect.poll(async () => (await phong(A))?.code, { timeout: 30000 }).toBe('K7PQ'); const b = await rtbMa(B, 'K7PQ'); expect(b.code).toBe('K7PQ'); await so(A, 2);
});
test('khung chung: chủ phòng tải lại trang ở phòng chờ thì khách không bị bỏ rơi', async ({ nha: N }) => {
  test.setTimeout(150000); const A = await N.mo('Phi'), B = await N.mo('Lương'); await A.page.goto('/games/da-quy/#mk-CHU2'); await A.page.waitForSelector('#l-start', { timeout: 25000 }); await dismiss(A.page); const rid = await A.page.evaluate(() => PBG.room.rid);
  await B.page.goto('/games/da-quy/#p-CHU2'); await B.page.waitForSelector('#j-go'); await B.page.waitForTimeout(500); await dismiss(B.page); await B.page.click('#j-go'); await expect(A.page.locator('#tb-box [data-lp=room]')).toContainText('Lương', { timeout: 15000 });
  await A.page.reload(); await A.page.waitForSelector('#m-resume', { timeout: 20000 }); await dismiss(A.page); await A.page.click('#m-resume'); await A.page.waitForSelector('#l-start', { timeout: 40000 }); await dismiss(A.page);
  await expect(A.page.locator('#tb-box [data-lp=room]'), 'chủ phòng thấy lại khách').toContainText('Lương', { timeout: 25000 }); expect(await A.page.evaluate(() => PBG.room.rid), 'vẫn phiên phòng cũ').toBe(rid); await A.page.click('#l-start'); await B.page.waitForFunction(() => document.body.classList.contains('ingame'), null, { timeout: 20000 });
});
test('6-8, 19. nhiều phòng cùng lúc, hai game trùng mã, chuyển phòng liên tục: không lẫn người, không lẫn phòng', async ({ nha: N }) => {
  test.setTimeout(420000); const A = await N.mo('Phi'), B = await N.mo('Lương'), C = await N.mo('Tùng'), D = await N.mo('Lan');
  const r1 = await rtbTao(A), r2 = await rtbTao(B); expect(r1.rid).not.toBe(r2.rid);
  /* hai game khác nhau cùng mã TR4N: Vận Động Viên và Thương Nhân Đá Quý */
  await D.page.goto('/games/van-dong-vien/#mk-TR4N'); await D.page.waitForSelector('#l-start', { timeout: 30000 });
  for (let i = 0; i < 4; i++) { const r = i % 2 ? r2 : r1; const c = await rtbMa(C, r.code); expect([c.code, c.rid]).toEqual([r.code, r.rid]); await so(C, 2); await so(i % 2 ? B : A, 2); await so(i % 2 ? A : B, 1); }
  await C.page.goto('/games/da-quy/#mk-TR4N'); await C.page.waitForSelector('#l-start', { timeout: 30000 }); await C.page.waitForTimeout(3000); expect(await C.page.evaluate(() => [PBG.room.id, PBG.room.code])).toEqual(['da-quy', 'TR4N']); expect(await D.page.evaluate(() => [PBG.room.id, PBG.room.code])).toEqual(['van-dong-vien', 'TR4N']);
  await expect(C.page.locator('#tb-box [data-lp=room]')).not.toContainText('Lan'); await expect(D.page.locator('#tb-box [data-lp=room]')).not.toContainText('Tùng'); await so(A, 1); await so(B, 1); khongLoi(A, B, C, D);
});
test('hai chủ phòng trùng mã trong cùng một game: người sau được mã khác, không trộn phòng', async ({ nha: N }) => {
  test.setTimeout(150000); const A = await N.mo('Phi'), B = await N.mo('Lương'); const r = await rtbTao(A);
  /* ép máy B bốc trúng đúng mã của A ở lần đầu */
  await B.ctx.addInitScript(ma => { const R = Math.random; let k = 1; window.__ep = () => { Math.random = () => k-- > 0 ? (ma - 1000 + 0.5) / 9000 : R(); }; }, +r.code); await B.page.goto(RTB + '#x'); await sanSang(B.page); await B.page.waitForSelector('[data-m="n:mk"]', { state: 'attached' }); await dismiss(B.page);
  await B.page.evaluate(() => { __ep(); document.querySelector('[data-m="n:mk"]').click(); }); await expect.poll(() => phong(B), { timeout: 30000 }).not.toBeNull(); const b = await phong(B); expect(b.code).not.toBe(r.code); expect(b.host).toBe(true);
});
test('10. mất mạng rồi có lại ở phòng chờ và giữa ván: vẫn đúng phòng, không ra máy', async ({ nha: N }) => {
  test.setTimeout(300000); const A = await N.mo('Phi'), B = await N.mo('Lương'); const r = await rtbTao(A); await rtbMa(B, r.code); await so(A, 2); const mat = async ms => { await B.page.evaluate(() => __mqLink(false)); N.broker.cut.add(B.page); await B.page.waitForTimeout(ms); N.broker.cut.delete(B.page); await B.page.evaluate(() => __mqLink(true)); };
  await mat(8000); expect((await phong(B)).rid).toBe(r.rid); await so(A, 2); await phe(A, 'cat'); await phe(B, 'vag'); await batDau(A, B); await mat(8000); const b = await phong(B); expect([b.code, b.rid, b.on, b.fac]).toEqual([r.code, r.rid, true, 'vag']); await khongMay(B); khongLoi(A, B);
});
test('bốn người trong một phòng Rừng Tranh Bá, mỗi người một phe', async ({ nha: N }) => {
  test.setTimeout(420000); const L = []; for (const t of Object.keys(UID)) L.push(await N.mo(t)); const [A, ...K] = L; const r = await rtbTao(A); for (const X of K) await rtbMa(X, r.code); for (const X of L) await so(X, 4);
  const F = ['cat', 'bird', 'wood', 'vag']; for (let i = 0; i < 4; i++) await phe(L[i], F[i]); await A.page.waitForTimeout(1500); await chup(A.page, 'rtb-bon-nguoi'); await batDau(A, ...K); for (let i = 0; i < 4; i++) { const p = await phong(L[i]); expect([p.code, p.rid, p.fac]).toEqual([r.code, r.rid, F[i]]); } expect(await A.page.evaluate(() => Object.values(__game.S.ai).filter(Boolean).length), 'không ai bị thành máy').toBe(0); khongLoi(...L);
});
/* ---------- App còn bản cũ, trình duyệt bản mới ----------
   .out/live là bản đang phát trên web (run.mjs full tự lấy về). Hai bên cùng máy chủ tin nhắn. */
const CU = new URL('../.out/live/index.html', import.meta.url), GOCCU = `http://localhost:${+(process.env.PORT || 8791) + 1}`;
for (const cuLaChu of [true, false]) test(`17. ${cuLaChu ? 'bản cũ mở phòng, bản mới vào' : 'bản mới mở phòng, bản cũ vào'}: thấy nhau online, chung phòng, vào ván Rừng Tranh Bá và khung chung`, async ({ nha: N }) => {
  test.skip(!fs.existsSync(CU), 'chưa có bản đang phát để so'); test.setTimeout(300000); const A = await N.mo('Phi'), B = await N.mo('Lương'); const url = (X, u) => ((X === A) === cuLaChu ? GOCCU : '') + u;
  await A.page.goto(url(A, '/')); await B.page.goto(url(B, '/')); for (const X of [A, B]) await X.page.waitForFunction(() => window.PBG && PBG.user, null, { timeout: 20000 }); await thayNhau(A, B);
  await A.page.goto(url(A, RTB + '#go-create')); await sanSang(A.page); await A.page.waitForFunction(() => __game.NET.room, null, { timeout: 60000 }); await dismiss(A.page); const r = await phong(A); await A.page.evaluate(u => PBG.invite(u), B.uid); await expect(B.page.locator('#pbg-toasts .pbg-t', { hasText: 'mời bạn chơi' })).toHaveCount(1, { timeout: 10000 });
  await B.page.goto(url(B, RTB + '#p-' + r.code)); await sanSang(B.page); await B.page.waitForFunction(() => __game.NET.room, null, { timeout: 60000 }); await dismiss(B.page); await so(A, 2); await phe(A, 'cat'); await phe(B, 'vag'); await batDau(A, B); expect((await phong(B)).rid).toBe(r.rid); expect((await phong(B)).fac).toBe('vag');
  await A.page.goto(url(A, '/games/da-quy/#mk-CUM1')); await A.page.waitForSelector('#l-start', { timeout: 25000 }); await dismiss(A.page); await B.page.goto(url(B, '/games/da-quy/#p-CUM1')); await B.page.waitForSelector('#j-go'); await B.page.waitForTimeout(500); await dismiss(B.page); await B.page.click('#j-go'); await expect(A.page.locator('#tb-box [data-lp=room]')).toContainText('Lương', { timeout: 15000 }); await A.page.click('#l-start');
  for (const X of [A, B]) await X.page.waitForFunction(() => document.body.classList.contains('ingame'), null, { timeout: 20000 }); khongLoi(A, B);
});
/* ---------- Nhiều tab, đóng app, có bot, lặp nhiều vòng ---------- */
test('12. đóng hẳn app giữa ván rồi mở lại: có nút Quay lại ván, về đúng phe, đúng phiên', async ({ nha: N }) => {
  test.setTimeout(300000); const A = await N.mo('Phi'), B = await N.mo('Lương'); const r = await rtbTao(A); await rtbMa(B, r.code); await so(A, 2); await phe(A, 'cat'); await phe(B, 'vag'); await batDau(A, B);
  N.broker.drop(B.page); await B.page.close(); B.page = await B.ctx.newPage(); await B.page.goto(RTB); await sanSang(B.page); const n = B.page.locator('[data-m="resume-online"]'); await expect(n).toBeVisible({ timeout: 20000 }); await khongMay(B); await n.click();
  await expect.poll(() => phong(B).then(x => x && [x.code, x.rid, x.fac, x.on]), { timeout: 60000 }).toEqual([r.code, r.rid, 'vag', true]); expect(await A.page.evaluate(() => __game.S.ai.vag), 'ghế của người văng không bị thành máy').toBe(false); khongLoi(A);
});
test('13. một tài khoản mở nhiều tab: bạn bè thấy đúng tab đang ở phòng; đóng tab phụ không thành offline', async ({ nha: N }) => {
  test.setTimeout(150000); const A = await N.mo('Phi'), B = await N.mo('Lương'); await nha(A); const r = await rtbTao(B); const t2 = await B.ctx.newPage(); await t2.goto('/'); await t2.waitForFunction(() => window.PBG && PBG.user); await A.page.waitForTimeout(2500); expect(await thay(A, B)).toMatchObject({ gid: 'rung-tranh-ba', code: r.code });
  N.broker.drop(t2); await t2.close(); for (let i = 0; i < 12; i++) { await A.page.waitForTimeout(500); expect(await thay(A, B)).toMatchObject({ gid: 'rung-tranh-ba', code: r.code }); } expect((await phong(B)).rid).toBe(r.rid);
});
test('15. hai người thật và một máy do chủ phòng thêm: ba phe chạy chung một ván', async ({ nha: N }) => {
  test.setTimeout(240000); const A = await N.mo('Phi'), B = await N.mo('Lương'); const r = await rtbTao(A); await rtbMa(B, r.code); await so(A, 2); await phe(A, 'cat'); await phe(B, 'vag'); await A.page.waitForTimeout(800); await A.page.evaluate(() => document.querySelector('#lroom [data-wr=add]').click()); await batDau(A, B);
  const s = X => X.page.evaluate(() => ({ choi: Object.keys(__game.ACTIVE || {}).filter(f => __game.ACTIVE[f]).length, seed: __game.NET.st.seed, lv: Object.keys(__game.NET.st.lv) })); const a = await s(A), b = await s(B); expect(a).toEqual(b); expect(a.lv.length).toBe(1); khongLoi(A, B);
});
test('lặp 5 vòng: mời, nhận, thoát, vào lại; lần nào cũng đúng phòng của người mời', async ({ nha: N }) => {
  test.setTimeout(480000); const A = await N.mo('Phi'), B = await N.mo('Lương'); const ma = new Set();
  for (let i = 0; i < 5; i++) { const g = i % 2 ? 'van-dong-vien' : 'rung-tranh-ba'; let r; await A.page.goto('about:blank');
    if (i % 2) { await A.page.goto(`/games/${g}/#mk-LAP${i + 2}`); await A.page.waitForSelector('#l-start', { timeout: 30000 }); await dismiss(A.page); r = await A.page.evaluate(() => ({ code: PBG.room.code, rid: PBG.room.rid })); } else r = await rtbTao(A);
    if (!i) await nha(B); await expect.poll(async () => (await thay(A, B)) && !!(await thay(B, A))?.code, { timeout: 20000 }).toBe(true); await A.page.evaluate(u => PBG.invite(u), B.uid);
    const t = B.page.locator('#pbg-toasts .pbg-t', { hasText: 'mời bạn chơi' }).last(); await t.locator('button', { hasText: 'Vào chơi' }).click({ timeout: 15000 }); /* đang ở phòng trước thì web hỏi lại rồi mới rời */ const h = B.page.locator('#pbg-toasts button', { hasText: 'Rời ván' }); if (i) await h.click({ timeout: 5000 });
    await B.page.waitForURL(new RegExp(g), { timeout: 20000 }); await expect.poll(() => B.page.evaluate(() => window.PBG && PBG.room && PBG.room.rid).catch(() => null), { timeout: 60000, message: 'vòng ' + (i + 1) }).toBe(r.rid); expect(await B.page.evaluate(() => [PBG.room.id, PBG.room.code])).toEqual([g, r.code]); ma.add(r.rid); await dismiss(B.page); }
  expect(ma.size).toBe(5); khongLoi(A, B);
});
for (const g of ['duong-ray-chau-au', 'duong-ray-bac-my']) test(`${g}: chủ phòng tải lại trang ở phòng chờ, khách vẫn chung phòng`, async ({ nha: N }) => {
  test.setTimeout(150000); const A = await N.mo('Phi'), B = await N.mo('Lương'); await A.page.goto(`/games/${g}/#mk-RAY2`); await A.page.waitForFunction(() => window.PBG && PBG.room, null, { timeout: 30000 }); await dismiss(A.page); const rid = await A.page.evaluate(() => PBG.room.rid);
  await B.page.goto('/'); await B.page.waitForFunction(() => window.PBG && PBG.user); await thayNhau(A, B); await A.page.evaluate(u => PBG.invite(u), B.uid); await B.page.locator('#pbg-toasts button', { hasText: 'Vào chơi' }).click({ timeout: 10000 }); await expect.poll(() => B.page.evaluate(() => window.PBG && PBG.room && PBG.room.rid).catch(() => null), { timeout: 40000 }).toBe(rid);
  await A.page.reload(); await A.page.waitForFunction(() => window.PBG && PBG.user); await dismiss(A.page); await A.page.locator('#resumeBtn').click({ timeout: 15000 }); await expect.poll(() => A.page.evaluate(() => PBG.room && PBG.room.rid), { timeout: 40000 }).toBe(rid); await expect.poll(() => A.page.evaluate(() => document.body.innerText.includes('Lương')), { timeout: 20000 }).toBe(true); khongLoi(A, B);
});
