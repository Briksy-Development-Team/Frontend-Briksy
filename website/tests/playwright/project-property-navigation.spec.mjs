import { test, expect } from '@playwright/test';

const profiles = [
  { slug: 'blueprint-builders', projectId: '01a24530-aebf-7331-962e-bd0eca15d858', propertyId: '01a24530-aec2-7271-ba74-f312e216d74a' },
  { slug: 'northstar-builders', projectId: '01a24530-aeea-73cc-ab60-136a3ae6c1e7', propertyId: '01a24530-aeeb-726e-9aea-d6a324af0c1d' },
];

for (const profile of profiles) {
  test(`project and property cards navigate correctly for ${profile.slug}`, async ({ page }) => {
    const apiFailures = [];
    page.on('response', (response) => {
      if (response.url().includes('/api/') && response.status() >= 400) apiFailures.push(`${response.status()} ${response.url()}`);
    });
    await page.goto(`/builder/${profile.slug}`, { waitUntil: 'domcontentloaded' });
    const projectName = `TARGETED Navigation Project ${profile.slug}`;
    const propertyName = `TARGETED Navigation Property ${profile.slug}`;
    await page.locator('#projects').scrollIntoViewIfNeeded();
    const projectCard = page.locator(`a[href="/builder-project/${profile.projectId}"]`).first();
    await expect(projectCard).toBeVisible({ timeout: 20_000 });
    await page.locator('#homes').scrollIntoViewIfNeeded();
    const propertyCard = page.locator(`a[href="/property/${profile.propertyId}"]`).first();
    await expect(propertyCard).toBeVisible({ timeout: 20_000 });

    await page.locator('#projects').scrollIntoViewIfNeeded();
    await projectCard.click();
    await expect(page).toHaveURL(new RegExp(`/builder-project/${profile.projectId}$`));
    await expect(page.locator('body')).toContainText(projectName);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('body')).toContainText(projectName);
    await page.goBack({ waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(new RegExp(`/builder/${profile.slug}$`));

    await page.locator('#homes').scrollIntoViewIfNeeded();
    await propertyCard.click();
    await expect(page).toHaveURL(new RegExp(`/property/${profile.propertyId}$`));
    await expect(page.locator('body')).toContainText(propertyName);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('body')).toContainText(propertyName);
    expect(apiFailures).toEqual([]);
  });
}
