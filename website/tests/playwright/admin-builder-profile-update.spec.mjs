import { test, expect } from '@playwright/test';

const adminBase = process.env.PHASE5_ADMIN_BASE_URL || 'http://127.0.0.1:5173/admin';
const apiBase = process.env.PHASE5_API_BASE_URL || 'http://127.0.0.1:8000';
const websiteBase = process.env.PHASE4_BASE_URL || 'http://127.0.0.1:5173';
const email = process.env.PHASE5_BUILDER_ADMIN_EMAIL;
const password = process.env.PHASE5_ADMIN_PASSWORD;
const organizationSlug = process.env.PHASE6_BUILDER_SLUG || 'blueprint-builders';

function setting(page, label) {
  return page.locator('label').filter({ hasText: label }).locator('..').locator('input');
}

test('Builder editable Admin settings round-trip to the rendered public page', async ({ browser }) => {
  test.skip(!email || !password, 'Phase 6 local Admin credentials were not supplied.');
  const admin = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const original = (await (await fetch(`${apiBase}/api/seeker/organizations/${organizationSlug}`)).json()).data;
  const updatedName = 'Phase 6 Blueprint Builders';
  const updatedEmail = 'phase6-builder-rendered@local.test';

  await admin.goto(`${adminBase}/login`, { waitUntil: 'domcontentloaded' });
  await admin.getByPlaceholder('Email').fill(email);
  await admin.getByPlaceholder('Password').fill(password);
  await admin.getByRole('button', { name: 'Continue' }).click();
  await expect(admin).not.toHaveURL(/(?:admin\/)?auth\/login|admin\/login/);
  await admin.goto(`${adminBase}/settings`, { waitUntil: 'domcontentloaded' });
  await expect(admin.getByRole('heading', { name: 'Settings' })).toBeVisible();
  await setting(admin, 'Company Name').fill(updatedName);
  await setting(admin, 'Contact Email').fill(updatedEmail);
  const updateResponse = admin.waitForResponse((response) => response.url().includes('/api/admin/settings') && response.request().method() === 'PATCH');
  await admin.getByRole('button', { name: 'Save Settings' }).click();
  expect((await updateResponse).status()).toBe(200);

  const updated = (await (await fetch(`${apiBase}/api/seeker/organizations/${organizationSlug}`)).json()).data;
  expect(updated.name).toBe(updatedName);
  expect(updated.contact.email).toBe(updatedEmail);

  const publicPage = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await publicPage.goto(`${websiteBase}/builder/${organizationSlug}`, { waitUntil: 'domcontentloaded' });
  await expect(publicPage.locator('body')).toContainText(updatedName);

  await setting(admin, 'Company Name').fill(original.name);
  await setting(admin, 'Contact Email').fill(original.contact?.email ?? '');
  await admin.getByRole('button', { name: 'Save Settings' }).click();
  await admin.close();
  await publicPage.close();
});
