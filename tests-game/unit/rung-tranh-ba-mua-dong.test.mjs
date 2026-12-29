/* Rừng Tranh Bá, bản đồ mùa đông: xáo loài phải đủ 4 Cáo, 4 Thỏ, 4 Chuột, cùng hạt ngẫu nhiên thì mọi máy ra cùng một kiểu, bản đồ thường giữ nguyên. */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const H = fs.readFileSync(new URL('../../games/rung-tranh-ba/index.html', import.meta.url), 'utf8'), lay = (a, b) => { const i = H.indexOf(a); assert.ok(i >= 0, a); return H.slice(i, H.indexOf(b, i) + b.length); };
const { LOAIG, xaoLoai } = new Function([lay('const LOAIG = ', ';'), lay('const mulberry32 = ', '4294967296; };'), lay('xaoLoai = hat =>', 'return L; };').replace(/^/, 'const '), 'return {LOAIG, xaoLoai};'].join('\n'))();
const dem = L => ['fox', 'rabbit', 'mouse'].map(k => L.filter(x => x === k).length).join();
test('bản đồ thường: loài của 12 khu không đổi', () => assert.equal(LOAIG.join(), 'fox,rabbit,mouse,rabbit,mouse,fox,mouse,fox,mouse,rabbit,fox,rabbit'));
test('mùa đông: luôn đủ 4 khu mỗi loài, cùng hạt ra cùng kiểu', () => { for (let h = 1; h < 4000; h += 7) { const L = xaoLoai(h); assert.equal(dem(L), '4,4,4'); assert.deepEqual(xaoLoai(h), L); } });
test('mùa đông: các ván ra kiểu khác nhau, khu nào cũng có thể là loài nào', () => { const K = new Set(), O = Array.from({ length: 12 }, () => ({ fox: 0, rabbit: 0, mouse: 0 })), n = 6000;
  for (let h = 0; h < n; h++) { const L = xaoLoai(Math.floor(h * 715827.883) >>> 0); K.add(L.join()); L.forEach((k, i) => O[i][k]++); }
  assert.ok(K.size > n * .85, 'chỉ có ' + K.size + ' kiểu'); O.forEach((o, i) => Object.values(o).forEach(x => assert.ok(Math.abs(x / n - 1 / 3) < .05, `khu ${i + 1}: ${JSON.stringify(o)}`))); });
