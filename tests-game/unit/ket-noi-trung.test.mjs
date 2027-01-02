// 02/01/2027 — GitHub (Firefox) bắt được hai kết nối tin nhắn cùng sống trên một trang: đổi từ khách sang tài khoản lúc đường cũ còn nối dở,
// end(false) của thư viện mqtt không đóng hẳn nên đường cũ vẫn nối xong (đo với máy chủ thật aedes: 14/60 lần).
import test from 'node:test'; import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const src = fs.readFileSync(new URL('../../core/account.js', import.meta.url), 'utf8');
const doan = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return src.slice(i, j); };
test('Đổi tài khoản: đường đang nối dở phải đóng mạnh, đường đã nối thì báo offline rồi đóng êm, mở đúng một bộ mới', () => {
  const nk = [], mk = (ten, connected) => ({ connected, publish: (t, m) => nk.push([ten, 'pub', t, m]), end: f => nk.push([ten, 'end', f]) });
  const c = vm.createContext({ P: { myId: 'moi' }, TP: 'x/', VTAB: 'tab', lastId: 'cu', generation: 1, links: [mk('do', false), mk('xong', true)], sessions: new Map(), daChao: new Set(), publish() {}, mqttStart: () => nk.push(['start']) });
  vm.runInContext(doan('  function republishId(', "\n  if(document.readyState==='loading')") + ';republishId()', c);
  assert.deepEqual(nk, [['do', 'end', true], ['xong', 'pub', 'x/on/cu~tab', ''], ['xong', 'end', false], ['start']]);
  assert.equal(c.generation, 2);
});
test('Đường cũ lỡ nối xong sau khi đổi tài khoản thì tự đóng, không đăng ký hay báo online', () => {
  const than = doan("c.on('connect',()=>{", "c.on('close'"); const nk = []; let fn;
  const c = { on: (_, f) => { fn = f; }, end: f => nk.push(['end', f]), subscribe: t => nk.push(['sub', t]) };
  vm.runInContext(than, vm.createContext({ c, epoch: 1, generation: 2, primary: () => nk.push('primary'), publish: () => nk.push('pub') })); fn(); assert.deepEqual(nk, [['end', true]]);
});
test('Quay lại app: đường đang nối dở không bị gọi nối thêm lần nữa', () => { assert.match(doan('từng đường nối:', "document.addEventListener('visibilitychange'"), /if\(!c\._dang&&\(away>3000/); });
