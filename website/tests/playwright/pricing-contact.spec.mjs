import { test, expect } from '@playwright/test';

test('pricing contact form submits an enquiry for an available plan', async ({ page }) => {
  await page.goto('/subs', { waitUntil: 'domcontentloaded' });
  await expect(page.getByText('Pricing for professionals and businesses')).toBeVisible();
  await expect(page.getByRole('button', { name: /Get / }).first()).toBeVisible({ timeout: 30_000 });

  await page.getByRole('button', { name: 'Talk to Our Team' }).first().click();
  await expect(page.getByRole('heading', { name: /Contact us about/ })).toBeVisible();
  await page.getByPlaceholder('Full name').fill('Playwright Pricing Contact');
  await page.getByPlaceholder('Email').fill('playwright-pricing-contact@local.test');
  await page.getByPlaceholder('Phone number').fill('0400000000');
  await page.getByPlaceholder('Company / organization').fill('Playwright Verification');
  await page.getByPlaceholder('ABN').fill('51824753556');
  await expect(page.getByText(/ABN verified|Verified:/)).toBeVisible({ timeout: 30_000 });
  await page.getByPlaceholder('Message / requirements').fill('Verify pricing enquiry visibility in Superadmin.');
  await page.getByRole('button', { name: 'Send inquiry' }).click();

  await expect(page.getByRole('heading', { name: 'Thanks!' })).toBeVisible({ timeout: 30_000 });
});
