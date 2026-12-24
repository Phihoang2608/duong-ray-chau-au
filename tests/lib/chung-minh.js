/* Chứng minh bài thử bắt được lỗi thật: chạy các bài có nhãn @loi-cu trên bản CŨ (e841bbe, trước khi sửa iPhone). Bài nào vẫn ĐẠT trên bản cũ là bài vô dụng → báo hỏng. */
const { spawnSync } = require('child_process'), fs = require('fs');
if (!process.env.WEB_CU) { console.error('thiếu WEB_CU'); process.exit(2); }
const ra = 'bao-cao/chung-minh.json'; spawnSync('npx', ['playwright', 'test', '--grep', '@loi-cu', '--project', process.env.MAY || 'iphone'], { stdio: 'inherit', env: Object.assign({}, process.env, { WEB: 'cu', JSON_RA: ra }) });
const j = JSON.parse(fs.readFileSync(ra)); const kq = []; (function di(s) { (s.specs || []).forEach(x => { const st = x.tests[0].results.slice(-1)[0].status; kq.push([st, x.title]); }); (s.suites || []).forEach(di); })({ suites: j.suites });
const chay = kq.filter(x => x[0] !== 'skipped'), voIch = chay.filter(x => x[0] === 'passed'); console.log('\nTRÊN BẢN CŨ (phải HỎNG):'); chay.forEach(x => console.log(x[0] === 'passed' ? '  VẪN ĐẠT (vô ích)  ' : '  bắt được lỗi       ', x[1])); fs.writeFileSync('bao-cao/chung-minh-tom-tat.json', JSON.stringify(kq, null, 1)); process.exit(voIch.length || !chay.length ? 1 : 0);
