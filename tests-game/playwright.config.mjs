import { defineConfig } from '@playwright/test';
import fs from 'node:fs';
const chrome = process.env.PW_CHROME || ['/usr/bin/google-chrome', '/opt/google/chrome/chrome'].find(p => fs.existsSync(p));
const PORT = process.env.PORT || 8791;
export default defineConfig({
  testDir: './e2e', outputDir: './test-results', timeout: 90000, retries: process.env.CI ? 1 : 0, workers: process.env.WORKERS ? +process.env.WORKERS : 2, fullyParallel: true,
  reporter: [['list'], ['json', { outputFile: '.out/e2e.json' }], ['html', { outputFolder: 'report', open: 'never' }]],
  use: { baseURL: `http://localhost:${PORT}`, serviceWorkers: 'block', locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh', screenshot: 'only-on-failure', trace: 'off',
    launchOptions: { executablePath: chrome, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] } },
  webServer: [{ command: `node lib/server.mjs ${PORT}`, port: +PORT, reuseExistingServer: true }, ...(fs.existsSync(new URL('.out/live/index.html', import.meta.url)) ? [{ command: `node lib/server.mjs ${+PORT + 1} .out/live`, port: +PORT + 1, reuseExistingServer: true }] : [])]
});
