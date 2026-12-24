/* INTEGRATION: các bộ phận dùng chung phải khớp nhau */
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { read, gameIds, homeGames } from '../lib/games.mjs';
import { nsOf, match } from '../../server/src/index.js';

test('máy chủ và web chia vùng tin nhắn giống nhau (lệch là hai người không thấy nhau)', () => {
  const src = read('core/wsmqtt.js').match(/const nsOf = ([\s\S]*?return 'misc:'[^\n]*)/)[1].replace(/;\s*$/, '').replace(/;$/, '');
  const web = vm.runInNewContext('(' + src + ')');
  for (const t of ['duongraychauau/v3/da-quy-ab12/p/u1', 'duongraychauau/v3hub/rooms/x', 'phibg/v1/chat', 'la/hoac/x']) assert.equal(web(t), nsOf(t), t);
});
test('khớp kênh kiểu MQTT đúng với + và #', () => {
  assert.ok(match('a/+/c', 'a/b/c')); assert.ok(match('a/#', 'a/b/c')); assert.ok(!match('a/+', 'a/b/c')); assert.ok(!match('a/b', 'a/c'));
});
test('mọi game dùng CÙNG một bản khung bàn chơi và phòng (không lẫn bản cũ, bản mới)', () => {
  for (const f of ['table.js', 'room.js', 'lobby-room.js', 'wsmqtt.js', 'bots.js', 'land.js']) {
    const v = {}; for (const id of gameIds()) { const m = read(`games/${id}/index.html`).match(new RegExp('core/' + f.replace('.', '\\.') + '(\\?v=[^"]*)?"')); if (m) (v[m[1] || '(không)'] ||= []).push(id); }
    assert.ok(Object.keys(v).length <= 1, `${f} có nhiều bản: ${JSON.stringify(v)}`);
  }
});
test('mọi game trên trang chủ mở được từ Messenger và phòng giao lưu', () => {
  const m = read('core/msgr.js'), miss = homeGames().map(g => g.id).filter(id => !m.includes(`'${id}'`) && !m.includes(`"${id}"`) && !/PBG.*GAMES|window\.GAMES/.test(m));
  assert.deepEqual(miss, ['duong-mon'], 'chỉ Thiên Nhiên Gọi Mời đang thiếu (known-issues.json); game khác thiếu là lỗi mới');
});
test('luật Firestore vẫn giữ các chốt bảo vệ tài khoản và xu', () => {
  const r = read('firebase/firestore.rules');
  assert.match(r, /request\.auth\.uid == uid/); assert.match(r, /progStep\(request\.resource\.data, resource\.data\)/); assert.match(r, /match \/users\/\{uid\}[\s\S]*?allow delete: if false/);
  assert.ok(!/allow (read|write)[^;]*: if true/.test(r), 'không được mở toang dữ liệu');
});
