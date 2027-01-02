/* Trợ lý luật chơi: chạy thẳng phần tìm của core/helper.js với core/help.json, không cần trình duyệt. */
const { test, expect } = require('@playwright/test'); const fs = require('fs'), vm = require('vm'), path = require('path');
const goc = p => fs.readFileSync(path.join(__dirname, '..', p), 'utf8'), TL = 'thung-lung';
function nap() { const window = {}, c = vm.createContext({ window, document: { currentScript: null }, URL, console, localStorage: {}, sessionStorage: {}, fetch: async () => ({ json: async () => JSON.parse(goc('core/help.json')) }) });
  vm.runInContext(goc('core/helper.js'), c); return (q, g) => window.HELP.search(q, g); }
const hoi = nap(), DATA = JSON.parse(goc('core/help.json'));
const c = vm.createContext({ console, Table: { opt: () => 'base' } }); vm.runInContext(goc('games/thung-lung/game.js') + ';this.X={TL_ANIMALS,TL_LINH}', c); const TL_LINH = c.X.TL_LINH, TL_ANIMALS = c.X.TL_ANIMALS.filter(a => !a.gon); // bộ lá Bản Gọn có bảng riêng
const bo = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');

test('hỏi đủ 36 thú và 10 linh thú, con nào ra đúng con đó', async () => {
  expect(TL_ANIMALS.length + TL_LINH.length).toBe(46);
  for (const [ds, dau] of [[TL_ANIMALS, 'Thú: '], [TL_LINH, 'Linh thú: ']]) for (const a of ds) {
    const cau = [[a.name + ' đứng ở đâu?', TL], [a.name.toLowerCase() + ' được mấy điểm', TL], [a.name, TL], ['Thung Lũng Hòa Sắc: ' + a.name + ' đứng ở đâu?', ''], [bo('con ' + a.name + ' dung o dau').toLowerCase(), TL]];
    for (const [q, g] of cau) { const r = (await hoi(q, g))[0]; expect(r && r[3], q).toBe(TL); expect(r[4].length, q).toBe(1); expect(r[4][0], q).toContain(dau + a.name + ';'); } } });

test('từ thường gần giống tên thú không bị nhầm thành thú', async () => {
  for (const [q, h] of [['khi nào hết ván', 'Hết ván'], ['có được xếp chồng nước không', 'Xếp chồng'], ['với bốn mùa thì chơi thế nào', 'Phần 2: Bốn Mùa'], ['giọt sương dùng cho việc gì', 'Giọt sương'], ['khi nao het van', 'Hết ván'], ['co duoc xep chong nuoc khong', 'Xếp chồng']])
    expect((await hoi(q, TL))[0][1], q).toBe(h); });

test('game khác vẫn trả lời về đúng game đó, kể cả khi câu hỏi có tên thú', async () => {
  for (const d of DATA.filter(x => x.g && x.g !== TL)) { const r = (await hoi(d.t + ' ' + d.h, d.g))[0]; expect(r && r[3], d.t + ' ' + d.h).toBe(d.g); }
  for (const [q, g, dung] of [['mèo nổ thì sao', '', 'meo-no'], ['lá mèo dùng thế nào', 'meo-no', 'meo-no'], ['Mèo xây xưởng thế nào', 'rung-tranh-ba', null], ['mèo nổ rút trúng bom thì sao', TL, 'meo-no'], ['cá ngựa ra quân thế nào', TL, 'ca-ngua']]) {
    const r = (await hoi(q, g))[0]; if (dung) expect(r && r[3], q).toBe(dung); else expect(r && r[3], q).not.toBe(TL); } });
