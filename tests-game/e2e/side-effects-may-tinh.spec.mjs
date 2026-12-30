/* PHÒNG KHÁM TÂM TRÍ TRÊN MÁY TÍNH VÀ MÁY TÍNH BẢNG (30/12/2026): bàn 5–6 người thì khung đối thủ đè lên nhau, che mất tên và bệnh,
   trong khi luật buộc phải nhìn bệnh đối thủ mới đánh được. Ghế giờ xếp hàng trong lưới; bài này đo từng khu có đè nhau hay bị cắt không. */
import { test, expect, tick, prep, watch, startGame, settle, Broker } from '../lib/fixtures.mjs';
import { dat, soi } from '../lib/phong-kham.mjs';
const CO = [[1280, 560], [1366, 600], [1366, 650], [1366, 768], [1536, 730], [1920, 1080], [820, 1180], [1024, 768]];
const BAN = /ghế đối thủ|chồng bài|ô mô tả|bàn đè|\.(show|sht|mid|seat|pc)\b/; // chỉ xét khu bàn chơi

for (const may of [1, 2, 3, 4, 5]) test(`Phòng Khám Tâm Trí trên máy tính, ${may} đối thủ: khung đối thủ không đè nhau`, async ({ browser }, info) => {
  test.slow(); const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, serviceWorkers: 'block', locale: 'vi-VN', baseURL: info.project.use.baseURL });
  await prep(ctx, { name: 'Phi', broker: new Broker(), seed: 20261230 }); const page = await ctx.newPage(), loi = watch(page), kq = {};
  await page.clock.install({ time: new Date('2026-12-25T10:00:00+07:00') }); await startGame(page, 'side-effects', may, { freeze: true }); await settle(page, 200);
  await page.waitForFunction(() => window.__S && document.querySelector('#se .sehand'));
  for (const [w, h] of CO) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(150); await tick(page, 300);
    for (const [ten, o] of [['bình thường', { cur: false, chon: null }], ['chọn lá', { chon: 'd:madness' }], ['đối thủ 6 bệnh, tên dài', { cur: false, benhDich: 6, ten: 'Nguyễn Hoàng Dươ' }], ['chứng run', { tay: 6, them: 'run' }]]) {
      await dat(page, o); const r = (await soi(page)).filter(x => BAN.test(x)); if (r.length) kq[`${w}×${h} ${ten}`] = r; }
    if (process.env.SHOTS) { await dat(page, { cur: false, chon: null, benhDich: 4 }); await page.screenshot({ path: `${process.env.SHOTS}/se${may}-${w}x${h}.png` }); } }
  await ctx.close(); expect([...new Set(loi)]).toEqual([]); expect(kq).toEqual({});
});
