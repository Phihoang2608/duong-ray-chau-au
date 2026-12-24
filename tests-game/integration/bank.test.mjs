/* INTEGRATION: ngân hàng xu phía máy chủ (server/src/bank.js) chạy trên SQLite thật.
   Kiểm: gửi trùng không cộng hai lần, trần mỗi ngày, xu không âm, không tin số trình duyệt khai, quyền quản trị. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { Bank, CAPS, catOf } from '../../server/src/bank.js';

const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const token = (uid, claims = {}) => 'Bearer ' + b64({ alg: 'none' }) + '.' + b64({ sub: uid, ...claims }) + '.x';
function mkBank(fs = {}) {
  const db = new DatabaseSync(':memory:');
  const sql = { exec(q, ...a) { const st = db.prepare(q); const rows = /^\s*(SELECT|WITH)/i.test(q) ? st.all(...a) : (st.run(...a), []); return { toArray: () => rows.map(r => ({ ...r })) }; } };
  const bank = new Bank({ storage: { sql } }, { DEV: '1', ADMIN_UIDS: 'sep', FS_HOST: 'http://firestore.test' });
  globalThis.fetch = async u => { const p = fs[String(u).split('/').pop()]; return new Response(JSON.stringify(p ? { fields: { prog: { mapValue: { fields: p } } } } : {}), { status: p ? 200 : 404 }); };
  const call = async (path, uid, body, claims) => { const r = await bank.fetch(new Request('http://x' + path, { method: body ? 'POST' : 'GET', headers: uid ? { authorization: token(uid, claims) } : {}, body: body && JSON.stringify(body) })); return { status: r.status, ...(await r.json()) }; };
  return { bank, call };
}
const tx = (id, n, why = 'Thắng ván', xp = 0) => ({ id, n, why, xp });

test('gửi trùng một giao dịch 5 lần cùng lúc: chỉ cộng một lần', async () => {
  const { call } = mkBank(); await call('/api/me', 'a', {});
  await Promise.all(Array.from({ length: 5 }, () => call('/api/tx', 'a', { tx: [tx('g1', 100), tx('g1', 100)] })));
  assert.equal((await call('/api/me', 'a', {})).xu, 100);
});
test('trình duyệt khai 1.000.000 xu: máy chủ chỉ cho tới trần trong ngày', async () => {
  const { call } = mkBank(); const r = await call('/api/tx', 'a', { tx: [tx('h', 1e6), tx('h2', 1e6)] });
  assert.equal(r.xu, CAPS.other); assert.equal(r.res[0].r.ok, 0); assert.equal(r.res[1].r.n, 0);
});
test('EXP cũng có trần, EXP âm bị bỏ', async () => {
  const { call } = mkBank(); const r = await call('/api/tx', 'a', { tx: [tx('x', 0, 'x', 1e9), tx('y', 0, 'y', -50)] });
  assert.equal(r.xp, CAPS.xp);
});
test('tiêu quá số đang có: xu về 0, không bao giờ âm', async () => {
  const { call } = mkBank(); const r = await call('/api/tx', 'a', { tx: [tx('1', 50), tx('2', -999)] });
  assert.equal(r.xu, 0);
});
test('giao dịch thiếu mã, số rác, chữ thay số: không làm hỏng số dư', async () => {
  const { call } = mkBank(); const r = await call('/api/tx', 'a', { tx: [{ n: 500 }, tx('a1', 'abc'), tx('a2', NaN), tx('a3', 20)] });
  assert.equal(r.xu, 20); assert.ok(Number.isInteger(r.xu));
});
test('quà tân thủ chỉ nhận một lần', async () => {
  const { call } = mkBank(); const r = await call('/api/tx', 'a', { tx: [tx('n1', 200, 'Quà tân thủ'), tx('n2', 200, 'Quà tân thủ')] });
  assert.equal(r.xu, 200);
});
test('lần đầu chuyển số dư cũ từ Firestore, không làm mất xu và EXP của người chơi', async () => {
  const { call } = mkBank({ cu: { xu: { integerValue: '1479' }, xp: { integerValue: '3200' }, s0: { integerValue: '1' } } });
  const a = await call('/api/me', 'cu', { name: 'Phi' }); assert.equal(a.xu, 1479); assert.equal(a.xp, 3200);
  const b = await call('/api/tx', 'cu', { tx: [tx('n', 200, 'Quà tân thủ')] }); assert.equal(b.xu, 1479, 'người cũ không nhận quà tân thủ lần nữa');
});
test('tài khoản bị khoá không cộng được xu', async () => {
  const { call } = mkBank(); await call('/api/me', 'a', {}); await call('/api/admin/user', 'sep', { uid: 'a', banned: true });
  assert.equal((await call('/api/tx', 'a', { tx: [tx('1', 100)] })).xu, 0);
});
test('không đăng nhập hoặc không phải quản trị thì bị chặn', async () => {
  const { call } = mkBank();
  assert.equal((await call('/api/tx', null, { tx: [tx('1', 100)] })).status, 401);
  assert.equal((await call('/api/admin/user', 'a', { uid: 'a', xu: 99999 })).status, 403);
});
test('ví người này không ảnh hưởng ví người khác', async () => {
  const { call } = mkBank(); await call('/api/tx', 'a', { tx: [tx('1', 100)] });
  assert.equal((await call('/api/tx', 'b', { tx: [tx('1', 30)] })).xu, 30); assert.equal((await call('/api/me', 'a', {})).xu, 100);
});
test('phân loại lý do cộng xu không đổi (đổi là lệch trần)', () => {
  assert.deepEqual(['Rời bàn Poker', 'Mời bạn A', 'Quà tân thủ', 'Thắng'].map(catOf), ['table', 'ref', 'newbie', 'other']);
});
