import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/playwright',
  outputDir: './phase4-results/test-output',
  timeout: 45_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  reporter: [['list'], ['json', { outputFile: './phase4-results/playwright-report.json' }]],
  use: {
    baseURL: process.env.PHASE4_BASE_URL || 'http://127.0.0.1:5173',
    browserName: 'chromium',
    headless: true,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop-1920x1080', use: { ...devices['Desktop Chrome'], viewport: { width: 1920, height: 1080 } } },
    { name: 'desktop-1440x900', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'laptop-1024x768', use: { ...devices['Desktop Chrome'], viewport: { width: 1024, height: 768 } } },
    { name: 'tablet-768x1024', use: { ...devices['iPad Mini'], viewport: { width: 768, height: 1024 }, isMobile: true } },
    { name: 'mobile-390x844', use: { ...devices['Pixel 5'], viewport: { width: 390, height: 844 }, isMobile: true } },
    { name: 'mobile-375x812', use: { ...devices['iPhone SE'], viewport: { width: 375, height: 812 }, isMobile: true } },
  ],
});
