import { test, expect } from '@playwright/test';

const roles = [
  { name: 'super admin', email: process.env.SUPERADMIN_EMAIL, route: '/super-admin/dashboard' },
  { name: 'super admin staff', email: process.env.SUPERADMIN_STAFF_EMAIL, route: '/super-admin/dashboard' },
  { name: 'property admin', email: process.env.PROPERTY_ADMIN_EMAIL, route: '/admin/property-management' },
  { name: 'property staff', email: process.env.PROPERTY_STAFF_EMAIL, route: '/admin/property-management' },
  { name: 'buyer agent admin', email: process.env.BUYER_ADMIN_EMAIL, route: '/admin/buyer-briefs' },
  { name: 'trades admin', email: process.env.TRADES_ADMIN_EMAIL, route: '/admin/services' },
  { name: 'trades staff', email: process.env.TRADES_STAFF_EMAIL, route: '/admin/services' },
  { name: 'builder admin', email: process.env.BUILDER_ADMIN_EMAIL, route: '/admin/builder-projects' },
];

for (const role of roles) {
  test(`${role.name} can log in and reach the permitted portal`, async ({ page }) => {
    test.skip(!role.email, `${role.name} fixture email was not supplied`);
    await page.goto('/admin/login', { waitUntil: 'domcontentloaded' });
    await page.getByPlaceholder('Email').fill(role.email);
    await page.getByPlaceholder('Password').fill(process.env.ADMIN_PASSWORD);
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page).not.toHaveURL(/(?:admin\/)?(?:auth\/)?login/);
    await page.goto(role.route, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('body')).not.toContainText(/page not found|access denied|not authorized/i);
  });
}

test('seeker can log in through the website and reach the profile area', async ({ page }) => {
  test.skip(!process.env.SEEKER_EMAIL, 'Seeker fixture email was not supplied');
  await page.goto('/login', { waitUntil: 'domcontentloaded' });
  await page.getByPlaceholder('you@example.com').fill(process.env.SEEKER_EMAIL);
  await page.getByPlaceholder('••••••••').fill(process.env.ADMIN_PASSWORD);
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page).toHaveURL(/\/profile/, { timeout: 20_000 });
});
