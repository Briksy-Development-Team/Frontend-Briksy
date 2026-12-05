import { test, expect } from '@playwright/test';

const adminBase = process.env.PHASE5_ADMIN_BASE_URL || 'http://127.0.0.1:5174/admin';
const apiBase = process.env.PHASE5_API_BASE_URL || 'http://127.0.0.1:8000';
const email = process.env.PHASE5_BUILDER_ADMIN_EMAIL;
const password = process.env.PHASE5_ADMIN_PASSWORD;
const projectId = process.env.PHASE6_PROJECT_ID;
const propertyId = process.env.PHASE6_PROPERTY_ID;
const projectOriginalName = process.env.PHASE6_PROJECT_ORIGINAL_NAME || 'PHASE6 Admin Project Original';

async function login(page) {
  await page.goto(`${adminBase}/login`, { waitUntil: 'domcontentloaded' });
  await page.getByPlaceholder('Email').fill(email);
  await page.getByPlaceholder('Password').fill(password);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page).not.toHaveURL(/(?:admin\/)?auth\/login|admin\/login/);
}

test('Builder project update round-trips through Admin UI and public API', async ({ page }) => {
  test.skip(!email || !password || !projectId, 'Phase 6 local fixture credentials were not supplied.');
  await login(page);
  await page.goto(`${adminBase}/builder-projects/${projectId}`, { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: projectOriginalName })).toBeVisible();
  await page.getByRole('button', { name: /Actions/ }).click();
  await page.getByText('Edit', { exact: true }).click();
  const name = page.locator('input[placeholder="e.g. Metro Homes Development"]');
  await name.fill('PHASE6 Admin Project Updated');
  await page.locator('textarea[placeholder*="brief details"]').fill('PHASE6 project updated through Admin UI');
  await page.getByRole('button', { name: 'Update Project' }).click();
  await page.waitForTimeout(1_000);
  const projects = (await (await fetch(`${apiBase}/api/seeker/organizations/blueprint-builders/builder-projects`)).json()).data;
  expect(projects.find((item) => item.id === projectId)).toMatchObject({ name: 'PHASE6 Admin Project Updated', description: 'PHASE6 project updated through Admin UI' });
});

test('Builder property update persists in Admin UI and respects review visibility', async ({ page }, testInfo) => {
  test.skip(!email || !password || !propertyId, 'Phase 6 local fixture credentials were not supplied.');
  await login(page);
  await page.goto(`${adminBase}/property-management?edit=${propertyId}`, { waitUntil: 'domcontentloaded' });
  await expect(page.getByText('Edit Property')).toBeVisible({ timeout: 20_000 });
  await page.locator('label').filter({ hasText: 'Property Name' }).locator('..').locator('input').fill('PHASE6 Admin Property Updated');
  await page.locator('label').filter({ hasText: 'Description' }).locator('..').locator('textarea').fill('PHASE6 property updated through Admin UI');
  const transactionStatus = page.locator('label').filter({ hasText: 'Transaction / Listing Status' }).locator('..').locator('select');
  await transactionStatus.selectOption('BUY');
  await page.getByRole('button', { name: 'Update Property' }).click();
  await expect(page.getByRole('cell', { name: 'PHASE6 Admin Property Updated' }).first()).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText('Pending Review', { exact: true }).first()).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('property-pending-review.png'), fullPage: true });
  const response = await fetch(`${apiBase}/api/seeker/properties/${propertyId}`);
  expect(response.status).toBe(404);
});
