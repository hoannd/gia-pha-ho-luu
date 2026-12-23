import { defineConfig, devices } from '@playwright/test';

// Website dùng cho kiểm thử được render từ dữ liệu trong tests/du-lieu, vào thư mục
// riêng. Vì vậy Admins sửa gia phả thật mà không ảnh hưởng tới kiểm thử.
const goc = 'http://localhost:4331/gia-pha-ho-luu/';

export default defineConfig({
  testDir: 'tests/thao-tac',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  reporter: process.env['CI'] ? [['github'], ['list']] : 'list',
  use: { baseURL: goc, trace: 'retain-on-failure' },
  webServer: {
    command:
      'npx astro build --force --outDir dist-kiem-thu && npx astro preview --outDir dist-kiem-thu --port 4331',
    url: goc,
    reuseExistingServer: !process.env['CI'],
    env: { THU_MUC_NGUOI: './tests/du-lieu/nguoi' },
  },
  projects: [
    { name: 'chrome', use: devices['Desktop Chrome'] },
    { name: 'firefox', use: devices['Desktop Firefox'] },
    { name: 'safari', use: devices['Desktop Safari'] },
    { name: 'android', use: devices['Pixel 7'] },
    { name: 'iphone', use: devices['iPhone 15'] },
  ],
});
