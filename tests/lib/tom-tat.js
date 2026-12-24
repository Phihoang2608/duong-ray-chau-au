/* In bảng PASS / FAIL / NOT TESTED và gắn lỗi vào lần chạy trên GitHub. */
const fs = require('fs'); let j; try { j = JSON.parse(fs.readFileSync('bao-cao/ket-qua.json')); } catch (e) { console.log('::error::không có kết quả'); process.exit(0); }
const R = []; (function di(L) { L.forEach(s => { (s.specs || []).forEach(x => x.tests.forEach(t => { const r = t.results.slice(-1)[0] || {}; R.push({ f: x.file, ten: x.title, may: t.projectName, st: r.status === 'passed' ? 'PASS' : r.status === 'skipped' || !r.status ? 'NOT TESTED' : 'FAIL', ms: r.duration, loi: ((r.error && r.error.message) || '').replace(/\u001b\[[0-9;]*m/g, '').slice(0, 700), an: t.annotations }); })); di(s.suites || []); }); })(j.suites);
const dem = k => R.filter(x => x.st === k).length; console.log(`PASS ${dem('PASS')} · FAIL ${dem('FAIL')} · NOT TESTED ${dem('NOT TESTED')}`);
R.filter(x => x.st === 'FAIL').forEach(x => console.log(`HONG | ${x.may} | ${x.f} | ${x.ten} | ${x.loi.replace(/\s+/g, ' ')}`));
R.filter(x => x.st === 'FAIL').forEach(x => console.log(`::error title=${x.may} · ${x.ten.slice(0, 90)}::${x.loi.replace(/%/g, '%25').replace(/\r?\n/g, '%0A')}`));
R.forEach(x => (x.an || []).filter(a => a.type === 'nut' && /"che":\[\{/.test(a.description)).forEach(a => console.log('NUT-CHE', x.may, a.description.slice(0, 900))));
fs.writeFileSync('bao-cao/tom-tat.json', JSON.stringify(R)); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, '| Kết quả | Máy | Bài thử |\n|---|---|---|\n' + R.map(x => `| ${x.st} | ${x.may} | ${x.ten} |`).join('\n') + '\n');
