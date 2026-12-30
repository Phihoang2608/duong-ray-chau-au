/* PHÒNG KHÁM TÂM TRÍ TRÊN ĐIỆN THOẠI (chủ web báo 28/12/2026 kèm ảnh máy Android 384×853):
   ghế đối thủ đè chồng bài, ô mô tả thẻ bị cắt đáy, lá đang chọn đè hàng bệnh, chữ kín màn hình.
   Vì sao bài soi chung (games.spec) không thấy: nó soi lúc KHÔNG chọn lá nào nên ô giữa bàn chỉ có một dòng chữ,
   và máy thử dùng phông Times (nhỏ) trong khi điện thoại Android không có Times New Roman, thay bằng Noto Serif to và cao hơn khoảng 1/6.
   Ở đây dựng đúng thế bài khó, giả cỡ chữ Noto Serif, rồi đo từng khu có đè nhau hay bị cắt không. */
import { test, expect, tick } from '../lib/fixtures.mjs';
import { mo, dat, soi, DOC, NGANG } from '../lib/phong-kham.mjs';
const BENH = ['madness', 'despair', 'depression', 'tremors', 'gambling', 'anxiety', 'impotence', 'anorexia'], LA = [...BENH.map(b => 'd:' + b), ...BENH.slice(0, 7).map(b => 'r:' + b), 't', 'e'];

for (const [ten, CO] of [['dọc', DOC], ['ngang', NGANG]]) for (const may of [1, 2, 3, 4, 5])
  test(`Phòng Khám Tâm Trí trên điện thoại ${ten}, ${may} đối thủ: không gì đè nhau hay bị cắt`, async ({ browser }, info) => {
    test.slow(); const { ctx, page, loi } = await mo(browser, info, may, CO[0]), kq = {};
    for (const [w, h] of CO) {
      await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(150); await tick(page, 300);
      const thu = async (nhan, o) => { await dat(page, o); const r = await soi(page); if (r.length) kq[`${w}×${h} ${nhan}`] = r; };
      for (const chon of LA) await thu('chọn ' + chon, { chon });
      await thu('tay 8 lá', { tay: 8 }); await thu('8 bệnh, tay 6', { benh: 8, benhDich: 6, tay: 6, chua: 3 }); await thu('phải bỏ bớt', { tay: 8, them: 'bo' }); await thu('chứng run', { tay: 6, them: 'run' }); await thu('chọn lá để lấy', { them: 'lo' }); for (const chon of ['d:madness', 'd:tremors', 'r:depression']) { await thu('không được đánh, chọn ' + chon, { chon, them: 'phat' }); await thu('không được rút, chọn ' + chon, { chon, them: 'rut' }); } await thu('lượt người khác', { cur: false }); await thu('tên dài', { cur: false, ten: 'Nguyễn Hoàng Dươ' });
    }
    await ctx.close(); expect([...new Set(loi)]).toEqual([]); expect(kq).toEqual({});
  });

test('Phòng Khám Tâm Trí trên điện thoại: bảng xem to và băng "Đến lượt bạn" không để chữ che kín bài', async ({ browser }, info) => {
  test.slow(); const { ctx, page, loi } = await mo(browser, info, 2, DOC[0]), kq = {};
  for (const [w, h] of [...DOC, ...NGANG]) {
    await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(150); await tick(page, 300);
    await dat(page, { benh: 7, chua: 7, chon: null, cur: false });
    for (let i = 0; i < 7; i++) { await page.evaluate(i => document.querySelectorAll('#se .psyrow.big .pw')[i].click(), i); await page.waitForTimeout(60);
      const r = await page.evaluate(() => { const b = document.querySelector('#sezoom .zbox').getBoundingClientRect(), c = document.querySelector('#sezoom .zc').getBoundingClientRect(), t = document.querySelector('#sezoom .zt'), q = t.getBoundingClientRect(), s = document.querySelector('#sezoom small').getBoundingClientRect(), ra = [];
        if (b.top < 0 || b.bottom > innerHeight || b.left < 0 || b.right > innerWidth) ra.push(`bảng xem to cao ${Math.round(b.height)}px, tràn khỏi màn ${innerHeight}px`); if (c.top < 0 || c.bottom > innerHeight || c.height < 90) ra.push('không thấy trọn lá bài'); if (s.bottom > innerHeight) ra.push('không thấy dòng Chạm để đóng'); if (t.scrollHeight > t.clientHeight + 3) ra.push(`chữ bị cắt ${t.scrollHeight - t.clientHeight}px`); if (q.width < 150) ra.push(`cột chữ chỉ rộng ${Math.round(q.width)}px`); return ra; });
      await page.evaluate(() => document.getElementById('sezoom').click()); if (r.length) kq[`${w}×${h} bệnh ${i + 1}`] = r; }
    /* chuyển sang lượt của mình: băng báo không được đè lên lá bài nào */
    await dat(page, { chon: null, cur: false, co: false }); await page.evaluate(() => { const S = window.__S; S.cur = Table.API.me(); S.plays = 0; SEUI.render(S, S.cur, Table.API); }); await tick(page, 160); await page.waitForTimeout(500);
    const r = await page.evaluate(() => { const b = document.querySelector('.turnbn'); if (!b) return ['không thấy băng Đến lượt bạn']; const p = b.getBoundingClientRect(), ra = []; for (const e of document.querySelectorAll('#se .pw,#se .hc2,#se .pc')) { const q = e.getBoundingClientRect(); if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 2 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 2) { ra.push(`băng Đến lượt bạn ${Math.round(p.width)}×${Math.round(p.height)} che ${e.className}`); break; } } if (p.left < 0 || p.right > innerWidth) ra.push('băng tràn ngang'); return ra; });
    if (r.length) kq[`${w}×${h} băng lượt`] = r;
  }
  await ctx.close(); expect([...new Set(loi)]).toEqual([]); expect(kq).toEqual({});
});
/* chạm tay không được bật khung chữ của chuột (nó nằm đè lên bài và không tự tắt khi nhấn giữ) */
test('Phòng Khám Tâm Trí trên điện thoại: chạm hay nhấn giữ lá bài không bật khung chữ nổi', async ({ browser }, info) => {
  const { ctx, page } = await mo(browser, info, 2, DOC[0]); await dat(page, { chon: null, cur: false });
  const r = await page.evaluate(() => { const e = document.querySelector('#se .hc2 .sec'); e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' })); e.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })); return !!document.querySelector('#setip.on'); });
  await ctx.close(); expect(r).toBe(false);
});
/* 28/12: người khác lên cơn chứng run thì thanh báo cao ba hàng, ô mô tả lá đang chọn hụt dòng cuối */
for (const [ten, CO] of [['dọc', DOC], ['ngang', NGANG]]) test(`Phòng Khám Tâm Trí trên điện thoại ${ten}: người khác lên cơn chứng run không làm hụt ô mô tả`, async ({ browser }, info) => {
  test.slow(); const kq = {}; for (const may of [3, 5]) { const { ctx, page } = await mo(browser, info, may, CO[0]);
    for (const [w, h] of CO) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(150); for (const chon of ['d:madness', 'd:impotence', 'r:depression']) { await dat(page, { chon });
      await page.evaluate(() => { const S = window.__S, A = Table.API, me = A.me(); S.cur = (me + 1) % S.n; S.pending = { type: 'tremor', seat: S.cur, left: 3, until: A.now() + 5000 }; SEUI.render(S, me, A); SEUI.tickView(S, me, A); }); await page.waitForTimeout(120); const r = await soi(page); if (r.length) kq[`${may} đối thủ ${w}×${h} ${chon}`] = r; } }
    await ctx.close(); } expect(kq).toEqual({});
});
