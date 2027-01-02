/* Xuất 10 ảnh mèo ra games/chan-meo/assets/m0..m9.webp (cần: cd tests-game && npm ci) */
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../..'), { chromium } = createRequire(root + '/tests-game/')('@playwright/test');
const DS = [['muop', 0], ['cam', 1], ['xam', 0], ['dom', 1], ['mun', 0], ['tam', 0], ['bong', 0], ['nhung', 0], ['xu', 1], ['xiem', 0]], b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }), p = await b.newPage();
await p.goto('file://' + here + '/meo.html');
for (const [i, [k, d]] of DS.entries()) { const u = await p.evaluate(([k, d]) => { ve(k, d); const s = document.getElementById('c'), c = document.createElement('canvas'); c.width = c.height = 400; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, 400, 400); return c.toDataURL('image/webp', .86); }, [k, d]); fs.writeFileSync(`${root}/games/chan-meo/assets/m${i}.webp`, Buffer.from(u.split(',')[1], 'base64')); }
await b.close();
