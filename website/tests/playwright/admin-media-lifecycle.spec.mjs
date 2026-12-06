import { test, expect } from '@playwright/test';
import fs from 'node:fs/promises';

const adminBase = process.env.PHASE5_ADMIN_BASE_URL || 'http://127.0.0.1:5173/admin';
const apiBase = process.env.PHASE5_API_BASE_URL || 'http://127.0.0.1:8000';
const websiteBase = process.env.PHASE4_BASE_URL || 'http://127.0.0.1:5173';
const password = process.env.PHASE5_ADMIN_PASSWORD;
const fixtures = (name) => new URL(`../fixtures/${name}`, import.meta.url).pathname;

const profiles = [
  {
    kind: 'builder',
    email: process.env.PHASE5_BUILDER_ADMIN_EMAIL,
    route: '/settings',
    slug: 'blueprint-builders',
    logoA: 'phase5-builder-logo.png',
    bannerA: 'phase5-builder-banner.png',
    logoB: 'phase5-buyer-logo.png',
    bannerB: 'phase5-buyer-banner.png',
    publicPath: '/builder/blueprint-builders',
  },
  {
    kind: 'buyer-agent',
    email: process.env.PHASE5_BUYER_ADMIN_EMAIL,
    route: '/buyer-briefs/profile',
    slug: 'buyer-edge-partners',
    logoA: 'phase5-buyer-logo.png',
    bannerA: 'phase5-buyer-banner.png',
    logoB: 'phase5-builder-logo.png',
    bannerB: 'phase5-builder-banner.png',
    publicPath: '/agent/buyer-edge-partners',
  },
];

async function login(page, email) {
  const diagnostics = [];
  page.on('console', (message) => diagnostics.push(`console:${message.type()}:${message.text()}`));
  page.on('pageerror', (error) => diagnostics.push(`pageerror:${error.message}`));
  page.on('response', (response) => {
    if (response.url().includes('/api/')) diagnostics.push(`response:${response.status()}:${response.request().method()}:${response.url()}`);
  });
  page.on('requestfailed', (request) => diagnostics.push(`requestfailed:${request.url()}:${request.failure()?.errorText || 'unknown'}`));
  await page.goto(`${adminBase}/login`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3_000);
  if (await page.getByPlaceholder('Email').count() === 0) {
    throw new Error(`Admin login shell did not render at ${page.url()}. body=${(await page.locator('body').innerText()).slice(0, 500)} diagnostics=${diagnostics.slice(-10).join(' | ')}`);
  }
  await page.getByPlaceholder('Email').fill(email);
  await page.getByPlaceholder('Password').fill(password);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page).not.toHaveURL(/(?:admin\/)?auth\/login|admin\/login/);
}

async function publicOrganization(slug) {
  const response = await fetch(`${apiBase}/api/seeker/organizations/${slug}`);
  expect(response.ok).toBeTruthy();
  return (await response.json()).data;
}

test('Admin Panel media upload and replacement lifecycle is organization-scoped', async ({ browser }, testInfo) => {
  test.skip(!password || profiles.some((profile) => !profile.email), 'Phase 5 local Admin Panel credentials were not supplied.');
  const evidence = [];

  for (const profile of profiles) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await login(page, profile.email);
    await page.goto(`${adminBase}${profile.route}`, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('body')).toContainText(profile.kind === 'builder' ? 'Settings' : 'Buyers Agent Profile');
    await expect(page.locator('input[type=file]')).toHaveCount(profile.kind === 'builder' ? 2 : 3, { timeout: 15_000 });

    const inputs = page.locator('input[type=file]');
    await inputs.nth(0).setInputFiles(fixtures(profile.logoA));
    await inputs.nth(1).setInputFiles(fixtures(profile.bannerA));
    if (profile.kind === 'buyer-agent') {
      await inputs.nth(2).setInputFiles(fixtures('phase5-buyer-reel.mp4'));
    }
    await page.getByRole('button', { name: profile.kind === 'builder' ? 'Upload Images' : 'Save profile' }).click();
    await expect(page.locator('body')).toContainText(/successfully/i, { timeout: 20_000 });

    const first = await publicOrganization(profile.slug);
    expect(first.logo_url).toContain('/api/organization-media/');
    expect(first.banner_url).toContain('/api/organization-media/');
    if (profile.kind === 'buyer-agent') expect(first.shorts?.length || 0).toBeGreaterThan(0);

    await page.screenshot({ path: testInfo.outputPath(`${profile.kind}-media-upload.png`), fullPage: true });

    await page.goto(`${adminBase}${profile.route}`, { waitUntil: 'domcontentloaded' });
    const replacementInputs = page.locator('input[type=file]');
    await replacementInputs.nth(0).setInputFiles(fixtures(profile.logoB));
    await replacementInputs.nth(1).setInputFiles(fixtures(profile.bannerB));
    await page.getByRole('button', { name: profile.kind === 'builder' ? 'Upload Images' : 'Save profile' }).click();
    await expect(page.locator('body')).toContainText(/successfully/i, { timeout: 20_000 });
    const second = await publicOrganization(profile.slug);
    expect(second.logo_url).not.toBe(first.logo_url);
    expect(second.banner_url).not.toBe(first.banner_url);

    const publicPage = await context.newPage();
    await publicPage.goto(`${websiteBase}${profile.publicPath}`, { waitUntil: 'domcontentloaded' });
    await expect(publicPage.locator('body')).toContainText(profile.kind === 'builder' ? 'Blueprint Builders' : 'Buyer Edge Partners');
    await publicPage.waitForTimeout(1_500);
    const renderedImages = await publicPage.locator(`img[alt="${profile.kind === 'builder' ? 'Blueprint Builders' : 'Buyer Edge Partners'}"]`).evaluateAll((images) => images.map((image) => ({ complete: image.complete, naturalWidth: image.naturalWidth })));
    expect(renderedImages.filter((image) => image.complete && image.naturalWidth === 0)).toEqual([]);
    if (profile.kind === 'buyer-agent') {
      const reelThumbnail = publicPage.locator('#shorts .cursor-pointer').first();
      await expect(reelThumbnail).toBeVisible();
      await reelThumbnail.click();
      const video = publicPage.locator('video').first();
      await expect(video).toBeVisible();
      await expect.poll(() => video.evaluate((element) => element.readyState)).toBeGreaterThan(0);
    }

    evidence.push({ kind: profile.kind, first: { logo_url: first.logo_url, banner_url: first.banner_url, shorts: first.shorts?.length || 0 }, replacement: { logo_url: second.logo_url, banner_url: second.banner_url, shorts: second.shorts?.length || 0 } });
    await context.close();
  }

  await fs.mkdir('phase4-results', { recursive: true });
  await fs.writeFile(testInfo.outputPath('admin-media-lifecycle.json'), JSON.stringify(evidence, null, 2));
});
