import { test, expect } from '@playwright/test';

const adminBase = process.env.PHASE5_ADMIN_BASE_URL || 'http://127.0.0.1:5173/admin';
const apiBase = process.env.PHASE5_API_BASE_URL || 'http://127.0.0.1:8000';
const websiteBase = process.env.PHASE4_BASE_URL || 'http://127.0.0.1:5173';
const email = process.env.PHASE5_BUYER_ADMIN_EMAIL;
const password = process.env.PHASE5_ADMIN_PASSWORD;
const organizationSlug = process.env.PHASE6_BUYER_SLUG || 'buyer-edge-partners';

async function login(page) {
  await page.goto(`${adminBase}/login`, { waitUntil: 'domcontentloaded' });
  await page.getByPlaceholder('Email').fill(email);
  await page.getByPlaceholder('Password').fill(password);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page).not.toHaveURL(/(?:admin\/)?auth\/login|admin\/login/);
}

function field(page, label, control = 'input') {
  return page.locator('label').filter({ hasText: label }).locator('..').locator(control);
}

test('Buyer Agent profile fields round-trip through Admin UI and public API', async ({ page }) => {
  test.skip(!email || !password, 'Phase 6 local Admin credentials were not supplied.');
  const original = (await (await fetch(`${apiBase}/api/seeker/organizations/${organizationSlug}`)).json()).data;
  await login(page);
  await page.goto(`${adminBase}/buyer-briefs/profile`, { waitUntil: 'domcontentloaded' });
  await expect(page.getByText('Buyers Agent Profile')).toBeVisible();

  await field(page, 'Agency description', 'textarea').fill('Phase 6 distinct Buyer Agent description');
  await field(page, 'Phone').fill('0400000066');
  await field(page, 'Office location').fill('Phase 6 Buyer Office, Sydney NSW 2000');
  await field(page, 'Suburbs covered').fill('Phase 6 Suburb A, Phase 6 Suburb B');
  await field(page, 'Instagram', 'input').fill('https://instagram.com/phase6buyer');
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page.getByText('Buyers Agent profile saved successfully.')).toBeVisible({ timeout: 20_000 });

  const updated = (await (await fetch(`${apiBase}/api/seeker/organizations/${organizationSlug}`)).json()).data;
  expect(updated.description).toBe('Phase 6 distinct Buyer Agent description');
  expect(updated.contact.phone).toBe('0400000066');
  expect(updated.address).toBe('Phase 6 Buyer Office, Sydney NSW 2000');
  expect(updated.service_areas).toEqual(expect.arrayContaining(['Phase 6 Suburb A', 'Phase 6 Suburb B']));
  expect(updated.social_links.instagram).toBe('https://instagram.com/phase6buyer');

  const publicPage = await page.context().newPage();
  await publicPage.goto(`${websiteBase}/agent/${organizationSlug}`, { waitUntil: 'domcontentloaded' });
  await expect(publicPage.locator('body')).toContainText('Phase 6 distinct Buyer Agent description');
  await expect(publicPage.locator('body')).toContainText('Phase 6 Buyer Office, Sydney NSW 2000');
  await expect(publicPage.locator('body')).toContainText('Phase 6 Suburb A');
  await publicPage.close();

  await field(page, 'Agency description', 'textarea').fill(original.description ?? '');
  await field(page, 'Phone').fill(original.contact?.phone ?? '');
  await field(page, 'Office location').fill(original.address ?? '');
  await field(page, 'Suburbs covered').fill((original.service_areas ?? []).join(', '));
  await field(page, 'Instagram', 'input').fill(original.social_links?.instagram ?? '');
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page.getByText('Buyers Agent profile saved successfully.')).toBeVisible({ timeout: 20_000 });
});
