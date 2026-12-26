/* Đêm Hội Đèn Lồng: tiếng của từng con vật phải có file thật trong assets/sfx và được nạp sẵn. */
const { test, expect } = require('@playwright/test'), fs = require('fs'), path = require('path');
test.beforeEach(({}, info) => test.skip(info.project.name !== 'may-tinh', 'chạy bằng Node, một lần là đủ'));
test('Đèn Lồng: 10 con vật có 10 tiếng khác nhau, file có thật, được nạp sẵn', () => {
  const g = path.join(__dirname, '..'), ui = fs.readFileSync(g + '/games/den-long/ui.js', 'utf8'), au = fs.readFileSync(g + '/core/audio.js', 'utf8');
  const T = eval(ui.match(/const TIENG=(\[\[.*?\]\]);/)[1]).map(x => x[0]), pre = eval(au.match(/'den-long':(\['bell-ding'[^\]]*\])/)[1]);
  expect(new Set(T).size).toBe(10);
  for (const f of [...T, 'reveal-sting', 'trade-fail', 'deal-card']) { expect(fs.existsSync(g + '/assets/sfx/' + f + '.mp3'), f).toBe(true); expect(pre, f).toContain(f); }
});
