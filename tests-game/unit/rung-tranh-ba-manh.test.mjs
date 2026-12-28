/* Rừng Tranh Bá: mọi công trình và token phá được đều phải có sẵn mảnh vỡ (do-choi/manh.json). Vẽ thêm nhà mới mà quên cắt mảnh thì bài này đỏ. */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const DO = new URL('../../games/rung-tranh-ba/do-choi/', import.meta.url), M = JSON.parse(fs.readFileSync(new URL('manh.json', DO), 'utf8'));
test('mỗi công trình có đủ mảnh, mảnh nằm trong khung ảnh', () => {
  const ten = fs.readFileSync(new URL('ban.js', DO), 'utf8').match(/const TEN = \[([^\]]+)\]/)[1].match(/[\w-]+/g).filter(t => t !== 'o').map(t => /^base_/.test(t) ? 'base_fox' : t);
  for (const t of new Set(ten)){ const L = M[t]; assert.ok(L && L.length >= 10 && L.length <= 90, t + ': ' + (L && L.length)); for (const l of L){ assert.match(l[0], /^[0-9a-f]{6}$/); assert.ok(l.length >= 7 && l.length % 2 === 1, t); assert.ok(l.slice(1).every(x => x >= 0 && x <= 1000), t); } }
});
