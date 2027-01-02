/* Rừng Tranh Bá, bản luật 12 (chủ web nhờ soi Lãng khách 02/01/2027): liên minh Thống trị được chọn khi bằng điểm, phe thù địch về Trung lập; hết kiếm lành vì phục kích thì trận vẫn tiếp tục. Phòng còn máy bản 11 giữ cách cũ để không lệch. */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const H = fs.readFileSync(new URL('../../games/rung-tranh-ba/index.html', import.meta.url), 'utf8');
const ham = a => { const i = H.indexOf('\n' + a); assert.ok(i >= 0, a); const s = H.slice(i + 1); return a.startsWith('const') || s.slice(0, s.indexOf('\n')).trimEnd().endsWith('}') ? s.slice(0, s.indexOf('\n')) : s.slice(0, s.indexOf('\n}') + 2); };
const TEN = "const FAC = {cat:{name:'Mèo',short:'Mèo'},bird:{name:'Chim',short:'Chim'},wood:{name:'Liên minh',short:'LM'},vag:{name:'Lãng khách',short:'LK'}}, ckind = c => c.split('|')[0], csuit = c => c.split('|')[1], SUITVN = {fox:'Cáo',bird:'Chim'}, log = t => g.log.push(t), refresh = () => {}, hN = k => k, oPhe = (x, fn) => [x, fn], ask = (m, o) => { g.hoi = o; }, luat12 = () => S.rv >= 12, luat3 = () => true;";
const tt = (o = {}) => { const S = { rv: 12, over: false, pend: false, phase: 'day', turn: 'vag', dom: {}, ai: {}, order: ['cat', 'bird', 'wood', 'vag'], vp: { cat: 3, bird: 3, wood: 9, vag: 12 }, hand: { vag: ['dom|fox'] }, vag: { rel: { cat: -1, bird: 0, wood: 1 }, aidN: { cat: 1 } }, coal: null, ...o }, g = { log: [] };
  new Function('S', 'g', `${TEN} const LATT = {dung(){}};\n${ham('function canDominance')}\n${ham('const itDiem')}\n${ham('function doDominance')}\ng.chay = doDominance;`)(S, g); return { S, g }; };
test('liên minh Thống trị: hai phe cùng ít điểm nhất thì được chọn, chọn xong mới mất lá bài', () => {
  const { S, g } = tt(); assert.equal(g.chay('vag', 0), true); assert.deepEqual(g.hoi.map(o => o[0]), ['cat', 'bird', 'Hủy']); assert.equal(S.coal, null); assert.equal(S.hand.vag.length, 1);
  g.hoi[2][1](); assert.equal(S.dom.vag, undefined); g.hoi[1][1](); assert.equal(S.coal, 'bird'); assert.equal(S.hand.vag.length, 0); assert.equal(S.vag.rel.cat, -1, 'không liên minh với Mèo thì Mèo vẫn là thù');
});
test('liên minh Thống trị: phe thù địch về Trung lập, quan hệ các phe khác giữ nguyên', () => {
  const { S, g } = tt({ vp: { cat: 2, bird: 5, wood: 9, vag: 12 } }); g.chay('vag', 0); assert.equal(g.hoi, undefined); assert.equal(S.coal, 'cat'); assert.deepEqual(S.vag.rel, { cat: 0, bird: 0, wood: 1 }); assert.equal(S.vag.aidN.cat, 0);
});
test('liên minh Thống trị: máy chơi không bị hỏi; phòng có máy bản 11 giữ cách cũ', () => {
  const a = tt({ ai: { vag: true } }); a.g.chay('vag', 0); assert.equal(a.g.hoi, undefined); assert.equal(a.S.coal, 'cat'); assert.equal(a.S.vag.rel.cat, 0);
  const b = tt({ rv: 11 }); b.g.chay('vag', 0); assert.equal(b.g.hoi, undefined); assert.equal(b.S.coal, 'cat'); assert.equal(b.S.vag.rel.cat, -1);
});
const phuc = (f, rv, con) => { const S = { rv, ai: { cat: true, bird: true, vag: true }, hand: { cat: ['amb|fox'], bird: [], vag: [] }, disc: [], vp: { cat: 0, bird: 0, vag: 0 } }, g = { log: [], danh: 0 };
  new Function('S', 'g', `${TEN} const MAU = {}, CL = [{suit:'fox'}], PK = {hien(){}, het: 0}, cardMatch = () => true, hasT = () => false, ambIdx = (x) => S.hand[x].findIndex(c => ckind(c) === 'amb'), warriors = () => ${con}, takeHits = () => ({w: 2, gained: 0}), afterLoss = () => {}, giuThem = () => {}, vq = () => {}, nhay = () => {}, hospital = () => {}, syncStock = () => {}, relayout = () => {}, matNha = () => {}, spend = () => {}, after = () => {}, camRa = () => {};\n${ham('function ambushStage')}\nambushStage(0, '${f}', 'cat', () => { g.danh++; });`)(S, g); return g.danh; };
test('phục kích: Lãng khách hết kiếm lành vẫn đánh tiếp; phe khác hết lính thì dừng; bản 11 giữ cách cũ', () => { assert.equal(phuc('vag', 12, 0), 1); assert.equal(phuc('bird', 12, 0), 0); assert.equal(phuc('vag', 11, 0), 0); assert.equal(phuc('vag', 12, 1), 1); });
