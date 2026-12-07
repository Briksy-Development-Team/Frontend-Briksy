import { test, expect } from '@playwright/test';

const profiles = [
  { slug: 'blueprint-builders', own: 'PHASE5 blueprint-builders', other: 'PHASE5 northstar-builders' },
  { slug: 'northstar-builders', own: 'PHASE5 northstar-builders', other: 'PHASE5 blueprint-builders' },
];

for (const profile of profiles) {
  test(`published projects and properties stay isolated for ${profile.slug}`, async ({ page }) => {
    const apiFailures = [];
    page.on('response', (response) => {
      if (response.url().includes('/api/') && response.status() >= 400) apiFailures.push(response.url());
    });

    await page.goto(`/builder/${profile.slug}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    await expect(page.locator('body')).toContainText(profile.own === 'PHASE5 blueprint-builders' ? 'Blueprint Builders' : 'Northstar Builders');
    await expect(page.locator('body')).toContainText(`${profile.own} proj...`);
    await expect(page.locator('body')).toContainText(/2 builder projects showcased/);
    await expect(page.locator('body')).toContainText(/2 published properties/);
    await expect(page.locator('body')).not.toContainText(`${profile.own} project Hidden`);
    await expect(page.locator('body')).not.toContainText(`${profile.own} property Hidden`);
    expect(apiFailures).toEqual([]);
  });
}
