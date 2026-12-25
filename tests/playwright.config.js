const { defineConfig, devices } = require('@playwright/test');
/* "iphone", "ipad" là WebKit giả lập (bản Playwright dựng trên Linux), KHÔNG phải Safari trên iPhone thật. */
const cham = { hasTouch: true, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' };
module.exports = defineConfig({
  testDir: '.', testMatch: '*.spec.js', outputDir: 'ket-qua', timeout: 90_000, expect: { timeout: 12_000 },
  fullyParallel: true, workers: process.env.CI ? 3 : 2, retries: 0, forbidOnly: true, maxFailures: 0,
  reporter: [['list'], ['json', { outputFile: process.env.JSON_RA || 'bao-cao/ket-qua.json' }], ['html', { outputFolder: 'bao-cao/html', open: 'never' }]],
  use: { baseURL: 'http://localhost:8791', trace: 'retain-on-failure', screenshot: 'only-on-failure', video: process.env.QUAY ? 'on' : 'off', actionTimeout: 15_000, navigationTimeout: 30_000 },
  projects: [
    { name: 'iphone', use: { ...devices['iPhone 13'], ...cham } },
    { name: 'ipad', use: { ...devices['iPad (gen 7)'], ...cham } },
    { name: 'android', use: { ...devices['Pixel 7'], ...cham } },
    { name: 'firefox', use: { browserName: 'firefox', viewport: { width: 412, height: 839 }, ...cham } },
    { name: 'may-tinh', use: { ...devices['Desktop Chrome'], locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' } },
  ],
  webServer: [{ command: 'node lib/may-chu.js', url: 'http://localhost:8793/robots.txt', reuseExistingServer: false, timeout: 30_000 },
    { command: 'node lib/may-chu-phu.js', url: 'http://localhost:8794/1van/ban-phu.json', reuseExistingServer: false, timeout: 60_000 }],   /* bản phụ ở địa chỉ khác */
});
