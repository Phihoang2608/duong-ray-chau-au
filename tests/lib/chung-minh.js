/* Chứng minh bài thử bắt được lỗi thật, bằng cách chạy trên bản CŨ (e841bbe, trước khi sửa iPhone):
   - bài @loi-cu PHẢI hỏng trên bản cũ; vẫn đạt là bài vô dụng
   - bài @doi-chung PHẢI đạt trên bản cũ; nếu hỏng thì bộ thử đang hỏng vì lý do khác, kết quả trên không tính */
const { spawnSync } = require('child_process'), fs = require('fs');
if (!process.env.WEB_CU) { console.error('thiếu WEB_CU'); process.exit(2); }
const ra = 'bao-cao/chung-minh.json'; spawnSync('npx', ['playwright', 'test', '--grep', '@loi-cu|@doi-chung', '--project', process.env.MAY || 'iphone'], { stdio: 'inherit', env: Object.assign({}, process.env, { WEB: 'cu', JSON_RA: ra }) });
const j = JSON.parse(fs.readFileSync(ra)); const kq = []; (function di(L) { L.forEach(s => { (s.specs || []).forEach(x => { const r = x.tests[0].results.slice(-1)[0]; kq.push({ st: r.status, ten: x.title, loi: ((r.error && r.error.message) || '').replace(/\u001b\[[0-9;]*m/g, '').split('\n').filter(Boolean).slice(0, 4).join(' | ').slice(0, 260) }); }); di(s.suites || []); }); })(j.suites);
let hong = 0; for (const x of kq) { if (x.st === 'skipped') continue; const dc = /@doi-chung/.test(x.ten), tot = dc ? x.st === 'passed' : x.st !== 'passed'; if (!tot) hong++; console.log(tot ? 'ĐÚNG ' : 'SAI  ', dc ? 'đối chứng (phải đạt)' : 'lỗi cũ (phải hỏng)', x.st, '·', x.ten, x.loi ? '\n        ' + x.loi : ''); }
fs.writeFileSync('bao-cao/chung-minh-tom-tat.json', JSON.stringify(kq, null, 1)); process.exit(hong || kq.length < 5 ? 1 : 0);
