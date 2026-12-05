import { test, expect } from '@playwright/test';

const adminBase = process.env.PHASE5_ADMIN_BASE_URL || 'http://127.0.0.1:5174/admin';

for (const path of ['/login', '/auth/login']) {
  test(`Admin login renders at ${path}`, async ({ page }) => {
    await page.goto(`${adminBase}${path}`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByPlaceholder('Email')).toBeVisible();
    await expect(page.getByPlaceholder('Password')).toBeVisible();
  });
}
