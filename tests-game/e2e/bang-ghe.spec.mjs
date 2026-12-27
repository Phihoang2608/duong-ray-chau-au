/* Miền Viễn Tây: ô người chơi phải hiện ĐỦ máu, số bài, tầm bắn, khoảng cách, trạng thái và trang bị, ở mọi cỡ màn hình.
   Lỗi cũ (26/12/2026, người chơi báo hai lần): ô có trang bị thì hàng "máu – bài – tầm bắn" bị ép lại, nửa dưới các nhãn bị cắt và bị lá trang bị đè.
   Lỗi thứ hai (27/12/2026): lúc ván đang chạy, bảng thông báo sự kiện nằm đè lên ô, tên dài bị cắt cụt, hai lá sự kiện đẩy ô đè lên chồng bài giữa.
   Mỗi cỡ màn hình đo mọi cảnh trong lib/ghe-bang.js: 4–7 người, đang chơi và đang xem, 0–8 lá trang bị, bị nhốt, thuốc nổ, đã gục, đang bị bắn, chọn người để bắn, bỏ bài, có sự kiện. */
import { test, expect, startGame } from '../lib/fixtures.mjs';
import { ROOT, read } from '../lib/games.mjs';
const CO = [[360, 640], [360, 723], [384, 771], [393, 786], [412, 839], [430, 932], [640, 360], [740, 360], [844, 390], [915, 412], [768, 1024], [1280, 500], [1280, 560], [1366, 600], [1366, 650], [1366, 768], [1920, 1080]];
test.skip(!!process.env.GAMES && !process.env.GAMES.split(',').includes('bang'), 'không thử game này');
const moBan = async page => { /* khoá phần vẽ của ván thật để ván không vẽ đè lên cảnh đang đo */
  const goc = read('games/bang/index.html'), khoa = goc.replace('render:BGUI.render,', 'render:(...a)=>window.__khoa||BGUI.render(...a),').replace('tickView:BGUI.tickView,', 'tickView:()=>{},'); expect(khoa, 'tìm thấy chỗ khoá phần vẽ').not.toBe(goc);
  await page.route(/\/games\/bang\/(index\.html)?(\?.*)?$/, r => r.fulfill({ body: khoa, contentType: 'text/html; charset=utf-8' }));
  await page.setViewportSize({ width: CO[0][0], height: CO[0][1] }); await startGame(page, 'bang', 'max');
  await page.evaluate(() => { window.__khoa = 1; }); await page.addScriptTag({ path: ROOT + '/tests-game/lib/ghe-bang.js' });
  await page.addStyleTag({ content: '*{animation:none!important;transition:none!important;scroll-behavior:auto!important}#msr-bub,.pbg-toast,#pbg-toast,#tb-toast,#pbg-gate,#pbg-login,#pj-ov,[class*=pbg-t]{display:none!important}' }); };
const do1 = (page, ten) => page.evaluate(async t => { const S = window.__bangVe(t); await new Promise(r => setTimeout(r, 30)); return [...window.__bangDo(S), ...window.__bangBan()]; }, ten);

for (const [w, h] of CO) test(`bang: mọi nhãn trong ô người chơi hiện đủ ở ${w}x${h}`, async ({ game, page }) => {
  await moBan(page); await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(400);
  const loi = {}; for (const ten of await page.evaluate(() => Object.keys(window.__bangCanh))) { const l = await do1(page, ten); if (l.length) loi[ten] = l; }
  expect(loi).toEqual({}); expect(game.errors).toEqual([]);
});
/* Tự kiểm tra thước đo: trả lại đúng lỗi cũ thì thước đo phải kêu */
test('bang: thước đo bắt được lỗi cũ (hàng máu – bài – tầm bắn bị cắt)', async ({ game, page }) => {
  await moBan(page); await page.setViewportSize({ width: 384, height: 771 }); await page.waitForTimeout(400); expect(await do1(page, 'ảnh của Phi')).toEqual([]);
  await page.addStyleTag({ content: '#bg .seat .sm{flex:0 1 auto!important;min-height:0!important;max-height:26px!important;overflow:hidden!important}' });
  expect((await do1(page, 'ảnh của Phi')).join('; ')).toMatch(/bị cắt/);
});
/* Ký hiệu tầm bắn in trên lá súng: đúng số của luật, ở trên tay lẫn trong bảng lá bài của trang luật */
test('bang: lá súng xanh có ký hiệu tầm bắn đúng số', async ({ game, page }) => {
  await moBan(page); await page.setViewportSize({ width: 384, height: 771 }); expect(await do1(page, '4 người: trên tay có đủ năm loại súng')).toEqual([]);
  const doc = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('.bgc')].filter(e => e.closest('.bghand,.cardtab') && e.querySelector('.tam')).map(e => [e.className.match(/k-(\w+)/)[1], +e.querySelector('.tam').textContent])));
  const dung = await page.evaluate(() => Object.fromEntries(Object.entries(BG.TYPE).filter(([, t]) => t.gun).map(([k, t]) => [k, t.gun])));
  expect(Object.keys(dung).length).toBe(5); expect(await doc()).toEqual(dung); expect(game.errors).toEqual([]);
  await page.goto('/games/bang/luat.html', { waitUntil: 'load' }); await expect.poll(doc).toEqual(dung); expect(await page.locator('#chars .ch').count()).toBeGreaterThan(10); expect(game.errors).toEqual([]);
});
