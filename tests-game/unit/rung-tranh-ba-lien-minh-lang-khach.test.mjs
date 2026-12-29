/* Rừng Tranh Bá, bản luật 9: Liên minh chọn lá ủng hộ đem trả, Lãng khách tự chọn đồ làm mới và ấm trà cho thêm 2 món, nhiệm vụ cộng dồn theo loài, túi đồ không tính trà xu túi còn sẵn sàng, bắn nỏ không có điểm thù, lá giúp Liên minh vào tay, viền khu rừng. */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const H = fs.readFileSync(new URL('../../games/rung-tranh-ba/index.html', import.meta.url), 'utf8');
/* lấy nguyên một khai báo trong trang: từ đầu dòng có chữ a tới dòng đóng cùng cấp */
const khoi = a => { const i = H.indexOf('\n' + a); assert.ok(i >= 0, a); const s = H.slice(i + 1), d = s.indexOf('\n'); if (/[;}]\s*(\/\/.*|\/\*.*\*\/)?$/.test(s.slice(0, d)) && !/\{\s*(\/\/.*)?$/.test(s.slice(0, d))) return s.slice(0, d); const e = s.search(/\n\}[;)]*/); return s.slice(0, s.indexOf('\n', e + 1)); };
const moi = (them, S) => new Function('S', 'ghi', `const csuit = c => c.split('|')[1], ckind = c => c.split('|')[0], junkVal = () => 1, SUITVN = {fox:'Cáo',rabbit:'Thỏ',mouse:'Chuột',bird:'Chim'}, sI = k => k, hN = k => k, itI = k => k, oMon = (k, fn, st) => [k, fn, {k:'anh', t:k}], log = t => ghi.log.push(t), refresh = () => {}, after = () => {}, syncStock = () => {}, spend = () => {}, vViec = () => {}, vQuestMark = () => {}, nhay = L => ghi.nhay.push(L), draw = (f, n) => { ghi.rut += n; }, ask = (msg, opts, f, lui) => { ghi.hoi = {msg, opts, f, lui}; }, forestSlip = () => {}, noAct = () => '', luat8 = () => S.rv >= 8, luat9 = () => S.rv >= 9, luatMoi = () => true,
  ITEMS = {boots:{n:'Giày'},sword:{n:'Kiếm'},torch:{n:'Đuốc'},tea:{n:'Trà'},crossbow:{n:'Nỏ'},hammer:{n:'Búa'},bag:{n:'Túi'},coin:{n:'Xu'}}, TTM = {r:'sẵn sàng',x:'đã dùng',d:'hỏng'}, CL = [{suit:'fox'},{suit:'rabbit'}], QH = {moi: (L, t) => { ghi.moi = [L, t]; }, nv: (q, v) => { ghi.nv = v; }, mo(){}}, UH = {tra(){}, nhan(){}};
${them.map(khoi).join('\n')}
return {${them.map(a => a.match(/^(?:const|function) (\w+)/)[1]).join(', ')}};`);
const G = (them, S) => { const ghi = { log: [], nhay: [], rut: 0 }; return { ...moi(them)(S, ghi), ghi, S }; };
const LM = ['const suppTotal', 'const suppSync', 'const boLa', 'function suppOut', 'const suppHave', 'function suppSpend', 'const laUH', 'function chonTra'];
const lm = (c, rv = 9, may = false) => { const S = { rv, ai: { wood: may }, supp: { fox: 0, rabbit: 0, mouse: 0, bird: 0 }, suppC: c.map((s, i) => 'x|' + s + '|' + i), res: {}, disc: [], domAv: [] }; c.forEach(s => S.supp[s]++); return G(LM, S); };
test('Liên minh: có 2 Thỏ và 2 Chim, trả 2 lá thì được chọn Thỏ Thỏ, Thỏ Chim hay Chim Chim', () => {
  const g = lm(['rabbit', 'rabbit', 'bird', 'bird', 'fox']); let c = null; g.chonTra('spread', 'rabbit', 2, k => { c = k; }); assert.equal(c, null);
  assert.deepEqual(g.ghi.hoi.opts.map(o => o[2] && o[2].t), ['2 lá Thỏ', '1 lá Thỏ, 1 lá Chim', '2 lá Chim', undefined]); g.ghi.hoi.opts[1][1](); assert.equal(c, 1);
  const L = g.suppSpend('rabbit', 2, c); assert.deepEqual(L.map(x => x.split('|')[1]), ['rabbit', 'bird']); assert.deepEqual(g.S.supp, { fox: 1, rabbit: 1, mouse: 0, bird: 1 }); assert.equal(g.S.disc.length, 2); assert.equal(g.S.suppC.length, 3); assert.equal(g.S.res.wood, 3);
});
test('Liên minh: chỉ có một cách trả, máy chơi, hay phòng còn máy bản cũ thì không hỏi', () => {
  for (const [c, rv, may, ra] of [[['rabbit', 'bird'], 9, false, 1], [['rabbit', 'rabbit'], 9, false, 0], [['rabbit', 'rabbit', 'bird'], 9, true, 0], [['rabbit', 'rabbit', 'bird'], 8, false, 0]]) { const g = lm(c, rv, may); let k = null; g.chonTra('revolt', 'rabbit', 2, x => { k = x; }); assert.equal(k, ra); assert.equal(g.ghi.hoi, undefined); }
});
test('Liên minh: không trả được nhiều hơn số lá đang có', () => { const g = lm(['rabbit', 'bird']); assert.equal(g.suppSpend('rabbit', 2, 0), null); assert.equal(g.suppSpend('rabbit', 3), null); assert.equal(g.S.suppC.length, 2); });

const LK = ['const soTra', 'const canLamMoi', 'function lamMoi', 'function hoiLamMoi'], do_ = s => s.split(' ').map(x => ({ k: x.slice(0, -1), st: x.slice(-1) }));
const lk = (s, rv = 9) => G(LK, { rv, ai: { vag: false }, vag: { at: 0, items: do_(s) } }), nut = (g, re) => g.ghi.hoi.opts.find(o => re.test(o[2].t || o[0]));
test('Lãng khách: không có trà thì chỉ làm mới 3 món, tự chọn món nào', () => {
  const g = lk('swordx bootsx torchx crossbowx hammerx'); g.lamMoi(); assert.match(g.ghi.hoi.msg, /0\/3/); assert.equal(g.ghi.hoi.opts.length, 5);
  for (const k of [4, 0, 3]) g.ghi.hoi.opts[k][1](); assert.match(g.ghi.hoi.msg, /3\/3/); assert.equal(g.ghi.hoi.opts.length, 6); g.ghi.hoi.opts[5][1]();
  assert.deepEqual(g.S.vag.items.map(i => i.st), ['r', 'x', 'x', 'r', 'r']); assert.deepEqual(g.ghi.moi, [['hammer', 'sword', 'crossbow'], 0]);
});
test('Lãng khách: mỗi ấm trà còn sẵn sàng thêm 2 món, trà đã dùng hay hỏng thì không', () => {
  const day = ' swordx swordx bootsx bootsx torchx crossbowx hammerx bagx'; for (const [t, n] of [['tear', 5], ['tear tear', 7], ['teax', 3], ['tead', 3]]) { const g = lk(t + day); g.lamMoi(); assert.match(g.ghi.hoi.msg, new RegExp('0/' + n), t); }
});
test('Lãng khách: đủ sức làm mới hết thì đánh dấu sẵn, bấm một cái là xong; chưa đủ số thì chưa có nút làm mới', () => {
  const g = lk('swordx bootsx torchr'); g.lamMoi(); assert.match(g.ghi.hoi.msg, /2\/2/); g.ghi.hoi.opts[0][1](); assert.match(g.ghi.hoi.msg, /1\/2/); assert.equal(nut(g, /^Làm mới/), undefined); g.ghi.hoi.opts[0][1](); nut(g, /^Làm mới/)[1](); assert.ok(g.S.vag.items.every(i => i.st === 'r'));
});
test('Lãng khách: món hỏng mà đã dùng cũng làm mới được, vẫn hỏng nhưng sửa xong là dùng được ngay', () => {
  const g = lk('swordx bootsd torchd'); g.S.vag.items[1].pst = 'x'; g.S.vag.items[2].pst = 'r'; g.lamMoi(); assert.match(g.ghi.hoi.msg, /2\/2/); nut(g, /^Làm mới/)[1](); assert.deepEqual(g.S.vag.items.map(i => i.st + (i.pst || '')), ['r', 'dr', 'dr']);
});
test('phòng có máy bản 601: hỏi làm mới từng món đúng thứ tự như máy đó', () => {
  const g = lk('swordx bootsx torchx', 8); g.hoiLamMoi(3); assert.deepEqual(g.ghi.hoi.opts.map(o => o[2] && o[2].t), [undefined, 'Kiếm', 'Giày', 'Đuốc']); g.ghi.hoi.opts[2][1](); assert.deepEqual([g.ghi.hoi.lui.k, g.ghi.hoi.lui.chon], ['doiMoi', [1]]); g.ghi.hoi.opts[0][1](); assert.ok(g.S.vag.items.every(i => i.st === 'r'));
  const h = lk('swordx bootsx torchx hammerx', 8); h.hoiLamMoi(3); assert.equal(h.ghi.hoi.opts.length, 4); for (const k of [0, 0, 0]) h.ghi.hoi.opts[k][1](); assert.deepEqual(h.S.vag.items.map(i => i.st), ['r', 'r', 'r', 'x']);
});
const NV = ['const dungKhu', 'function doNhiemVu', 'function questReady', 'const questsHere', 'function canQuest', 'function finishQuest', 'function nvWhy', 'const lamNV'];
const nv = o => G(NV, { rv: 9, ai: {}, dom: {}, turn: 'vag', phase: 'day', vp: { vag: 0 }, cl: [{}, {}], vag: { at: 0, items: do_('torchr hammerr swordx'), qd: { fox: 0, rabbit: 0, mouse: 0 }, qf: [{ n: 'Sửa nhà kho', s: 'fox', i: ['torch', 'hammer'] }, { n: 'Canh gác', s: 'rabbit', i: ['torch', 'sword'] }, { n: 'Chạy việc', s: 'fox', i: ['tea', 'boots'] }], qdeck: [] }, ...o });
test('nhiệm vụ: bấm là xong, cái thứ mấy của loài thì được bấy nhiêu điểm, từng loài tính riêng', () => {
  for (const [xong, diem] of [[0, 1], [1, 2], [3, 4]]) { const g = nv(); g.S.vag.qd = { fox: xong, rabbit: 5, mouse: 0 }; g.lamNV(0); assert.equal(g.S.vp.vag, diem); assert.equal(g.S.vag.qd.fox, xong + 1); assert.equal(g.S.vag.qf.length, 2); assert.deepEqual(g.S.vag.items.map(i => i.st), ['x', 'x', 'x']); assert.equal(g.ghi.rut, 0); }
  const g = nv(); g.lamNV(1); assert.equal(g.S.vp.vag, 0); assert.equal(g.ghi.rut, 2);
});
test('nhiệm vụ: nói rõ còn thiếu gì', () => { const g = nv(); assert.equal(g.nvWhy(0), ''); assert.equal(g.nvWhy(1), 'Đến khu Thỏ'); assert.equal(g.nvWhy(2), 'Thiếu Trà'); g.S.vag.at = 1; assert.equal(g.nvWhy(1), 'Kiếm đã dùng'); g.lamNV(2); assert.equal(g.S.vp.vag, 0); g.S.phase = 'morning'; assert.equal(g.nvWhy(0), 'Đợi Ban ngày'); g.S.turn = 'cat'; assert.equal(g.nvWhy(0), 'Chờ tới lượt'); });
test('túi đồ: trà, xu, túi còn sẵn sàng không tính; đã dùng hay hỏng thì tính', () => { const g = rv => G(['const trongTui', 'const TUIL'], { rv, vag: { items: do_('tear coinr bagr teax bagd swordr bootsx') } }), dem = x => x.S.vag.items.filter(x.trongTui).length; assert.equal(dem(g(9)), 4); assert.equal(dem(g(8)), 7); assert.equal(g(9).TUIL(), 8); });
test('bắn nỏ không cộng điểm thù; lá giúp Liên minh vào tay, không vào chồng ủng hộ', () => { assert.match(H, /S\.vp\.vag \+= r\.gained \+ \(hostile && !luat9\(\) \? r\.w \+ r\.gained : 0\)/); assert.match(H, /if \(e === 'wood' && !luat9\(\)\)\{ suppIn\(c\)/); assert.match(H, /const LUATV = (9|\d\d);/); });
