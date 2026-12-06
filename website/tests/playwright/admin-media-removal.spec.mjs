import { test, expect } from '@playwright/test';

const adminBase = process.env.PHASE5_ADMIN_BASE_URL || 'http://127.0.0.1:5173/admin';
const apiBase = process.env.PHASE5_API_BASE_URL || 'http://127.0.0.1:8000';
const email = process.env.PHASE5_BUYER_ADMIN_EMAIL;
const password = process.env.PHASE5_ADMIN_PASSWORD;
const fixture = new URL('../fixtures/phase5-buyer-reel.mp4', import.meta.url).pathname;

test('Buyer Agent marketing reel can be removed through the Admin Panel', async ({ page }) => {
  test.skip(!email || !password, 'Phase 5 local Admin Panel credentials were not supplied.');
  await page.goto(`${adminBase}/login`, { waitUntil: 'domcontentloaded' });
  await page.getByPlaceholder('Email').fill(email);
  await page.getByPlaceholder('Password').fill(password);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page).not.toHaveURL(/(?:admin\/)?auth\/login|admin\/login/);
  await page.goto(`${adminBase}/buyer-briefs/profile`, { waitUntil: 'domcontentloaded' });
  const inputs = page.locator('input[type=file]');
  await expect(inputs).toHaveCount(3, { timeout: 15_000 });
  await inputs.nth(2).setInputFiles(fixture);
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page.locator('body')).toContainText(/successfully/i, { timeout: 20_000 });
  const uploaded = await (await fetch(`${apiBase}/api/seeker/organizations/buyer-edge-partners`)).json();
  expect(uploaded.data.shorts?.length || 0).toBeGreaterThan(0);
  const deletion = page.waitForResponse((response) => response.request().method() === 'DELETE' && response.url().includes('/api/admin/marketing-reels/'));
  await page.getByRole('button', { name: 'Remove marketing reel' }).first().click();
  expect((await deletion).status()).toBe(200);
  await expect(page.getByRole('button', { name: 'Remove marketing reel' })).toHaveCount(0);
  await expect.poll(async () => {
    const response = await fetch(`${apiBase}/api/seeker/organizations/buyer-edge-partners`);
    return (await response.json()).data.shorts?.length || 0;
  }, { timeout: 20_000 }).toBe(0);
});
