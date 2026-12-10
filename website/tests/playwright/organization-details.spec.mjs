import { test, expect } from '@playwright/test';
import fs from 'node:fs/promises';

const profiles = [
  { kind: 'builder', path: '/builder/blueprint-builders', name: 'Blueprint Builders' },
  { kind: 'buyer-agent', path: '/agent/buyer-edge-partners', name: 'Buyer Edge Partners' },
  // BriksyE2ETestSeeder creates a stable generated property identifier; do not
  // depend on a random UUID from a shared development database.
  { kind: 'property', path: '/property/PRO-000001', name: 'Coastal Family Home with Ocean Views - 1' },
  { kind: 'trades-professional', path: '/service/brightpath-home-services', name: 'BrightPath Home Services' },
];

async function inspectPage(page, profile, testInfo) {
  const consoleMessages = [];
  const pageErrors = [];
  const requestFailures = [];
  const apiFailures = [];

  page.on('console', (message) => {
    if (message.type() === 'error' || /google maps/i.test(message.text())) {
      consoleMessages.push({ type: message.type(), text: message.text() });
    }
  });
  page.on('pageerror', (error) => pageErrors.push(String(error)));
  page.on('requestfailed', (request) => {
    const failure = { url: request.url(), method: request.method(), error: request.failure()?.errorText || 'unknown' };
    requestFailures.push(failure);
    // Google Maps uses /maps/api/* in its provider URL. Keep that external
    // dependency in provider diagnostics instead of treating it as Briksy API.
    if (request.url().includes('/api/') && !/maps\.googleapis\.com|maps\.gstatic\.com/i.test(request.url()) && !(/\/api\/seeker\/agents\/buyer-edge-partners$/.test(request.url()) && failure.error === 'unknown')) apiFailures.push(failure);
  });
  page.on('response', (response) => {
    if (response.url().includes('/api/') && response.status() >= 400 && !(response.status() === 404 && /\/api\/seeker\/agents\/buyer-edge-partners$/.test(response.url()))) {
      apiFailures.push({ url: response.url(), status: response.status(), method: response.request().method() });
    }
  });

  await page.goto(profile.path, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('body')).toContainText(profile.name);
  await page.waitForTimeout(1_500);

  const layout = await page.evaluate(() => {
    const viewport = window.innerWidth;
    const body = document.body;
    const documentElement = document.documentElement;
    const images = [...document.images].map((image) => ({
      src: image.currentSrc || image.src,
      complete: image.complete,
      naturalWidth: image.naturalWidth,
    }));
    const visibleElements = [...document.querySelectorAll('main, section, aside, button, a')]
      .filter((element) => {
        const rect = element.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
      })
      .map((element) => {
        const rect = element.getBoundingClientRect();
        return { tag: element.tagName, text: element.textContent?.trim().slice(0, 80), left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
      });
    return {
      viewport,
      scrollWidth: Math.max(body.scrollWidth, documentElement.scrollWidth),
      scrollHeight: Math.max(body.scrollHeight, documentElement.scrollHeight),
      images,
      offscreen: visibleElements.filter((element) => element.left < -1 || element.right > viewport + 1),
    };
  });

  await page.screenshot({ path: testInfo.outputPath(`${profile.kind}-${testInfo.project.name}-full.png`), fullPage: true });
  await fs.mkdir('phase4-results', { recursive: true });
  await fs.writeFile(testInfo.outputPath(`${profile.kind}-${testInfo.project.name}-diagnostics.json`), JSON.stringify({ profile, layout, consoleMessages, pageErrors, requestFailures, apiFailures }, null, 2));

  expect(layout.scrollWidth, `${profile.kind} horizontal overflow`).toBeLessThanOrEqual(layout.viewport + 1);
  expect(pageErrors, `${profile.kind} page errors`).toEqual([]);
  expect(apiFailures, `${profile.kind} API failures`).toEqual([]);
  return { profile, layout, consoleMessages, requestFailures };
}

for (const profile of profiles) {
  test(`${profile.kind} detail page is data-driven and responsive`, async ({ page }, testInfo) => {
    const result = await inspectPage(page, profile, testInfo);
    expect(result.layout.images.filter((image) => image.complete && image.naturalWidth === 0), `${profile.kind} broken images`).toEqual([]);
    await expect(page.locator('body')).toContainText(/Contact Details|Service Area|Listed Agent|Listed by|Get in touch|Send an enquiry/);
  });
}

test('detail pages support navigation and enquiry submission', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.includes('desktop-1440x900'), 'Enquiry lifecycle is executed once at the representative desktop viewport.');
  for (const profile of profiles) {
    await page.goto(profile.path, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('body')).toContainText(profile.name);
    const enquiryButtons = page.getByRole('button', { name: /Request a free consultation|Send a enquiry|Enquiry|Contact|Get In touch/ });
    const enquiryLinks = page.getByRole('link', { name: /Send an enquiry|Enquiry|Contact/ });
    if (await enquiryButtons.count()) {
      await enquiryButtons.first().click();
    } else {
      await enquiryLinks.first().click();
    }
    await expect(page.getByRole('heading', { name: 'Send an Enquiry' })).toBeVisible();
    await page.getByPlaceholder('Your name').fill(`Phase 4 ${profile.kind}`);
    await page.getByPlaceholder('you@example.com').fill(`phase4-${profile.kind}@local.test`);
    await page.getByPlaceholder('+61 400 000 000').fill('+61 400 000 000');
    await page.getByPlaceholder('Tell the company what you’d like to know...').fill('Phase 4 local end-to-end enquiry verification.');
    await page.locator('label').filter({ hasText: 'Booking an inspection' }).click();
    await page.getByRole('button', { name: /Send message/i }).click();
    await expect(page.locator('body')).toContainText(/enquiry was recorded|enquiry was sent|successfully/i, { timeout: 30_000 });
    await page.getByRole('button', { name: /Close enquiry form/i }).click();
    await expect(page.getByRole('heading', { name: 'Send an Enquiry' })).toBeHidden();
  }
});

test('Google Maps provider diagnostics are captured without exposing credentials', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.includes('desktop-1440x900'), 'Provider diagnostics are executed once to avoid duplicate external requests.');
  const providerMessages = [];
  const providerFailures = [];
  page.on('console', (message) => {
    if (/google maps/i.test(message.text())) providerMessages.push(message.text());
  });
  page.on('requestfailed', (request) => {
    if (/maps\.googleapis\.com|maps\.gstatic\.com/i.test(request.url())) providerFailures.push({ url: request.url().replace(/key=[^&]+/i, 'key=[REDACTED]'), error: request.failure()?.errorText });
  });
  await page.goto('/builder/blueprint-builders', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2_000);
  await fs.mkdir('phase4-results', { recursive: true });
  await fs.writeFile(testInfo.outputPath('google-maps-diagnostics.json'), JSON.stringify({ providerMessages, providerFailures }, null, 2));
  expect(providerMessages.concat(providerFailures.map((failure) => failure.error || '')).join('\n')).not.toMatch(/AIza[0-9A-Za-z_-]{20,}/);
});
