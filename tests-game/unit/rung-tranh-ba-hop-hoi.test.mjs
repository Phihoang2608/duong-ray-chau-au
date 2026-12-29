/* Rừng Tranh Bá: hộp hỏi phủ cả màn hình, chỉ được hiện khi đang mở (lớp "on"). Kiểu nào cho nó hiện mà quên "on" thì đóng rồi vẫn che màn hình, ván kẹt (chủ web báo 29/12/2026) */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const D = new URL('../../games/rung-tranh-ba/', import.meta.url), css = (fs.readFileSync(new URL('do-choi/giao-dien.css', D), 'utf8') + [...fs.readFileSync(new URL('index.html', D), 'utf8').matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n')).replace(/\/\*[\s\S]*?\*\//g, '');
/* các lớp mà chính lệnh đóng askBox đã gỡ cùng lúc với on */
const H = fs.readFileSync(new URL('index.html', D), 'utf8'), go = [...H.match(/box\.classList\.remove\('on', ([^)]*)\)/)[1].matchAll(/'(\w+)'/g)].map(m => m[1]); assert.match(H, /'on goc'[\s\S]{0,1500}?box\.className = ''/); go.push('goc');
test('askBox và chooseBox: luật nào bật hiện cũng phải kèm lớp on', () => {
  const sai = [], co = []; for (const [, chon, than] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) { const d = than.match(/(?:^|;)\s*display\s*:\s*([\w-]+)/); if (!d || d[1] === 'none') continue; for (const s of chon.split(',')) { const m = s.trim().match(/#(?:askBox|chooseBox)([^\s>+~]*)$/); if (!m) continue; co.push(s); if (!/\.on(?![\w-])/.test(m[1]) && !go.some(k => m[0].startsWith('#askBox.' + k))) sai.push(s.trim()); } }
  assert.ok(co.length >= 3, 'phải tìm thấy các luật hiện hộp'); assert.deepEqual(sai, []); });
