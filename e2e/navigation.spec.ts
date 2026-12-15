import { test, expect } from '@playwright/test';

const basePath = '/spanish-dele-a1-practice/';

async function selectA1(page) {
  await page.goto(basePath);
  await expect(page.locator('.level-card').first()).toBeVisible();
  await page.locator('.level-card').filter({ hasText: 'A1' }).click();
  await expect(page.locator('.level-overview')).toBeVisible();
}

test('grammar topic survives direct URL reload through the Pages 404 fallback', async ({ page }) => {
  await selectA1(page);
  await page.locator('.topic-link').first().click();
  await expect.poll(() => page.url()).toContain('/grammar/');
  await expect(page.locator('.markdown-content')).toBeVisible();
  const deepLink = new URL(page.url());

  await page.goto(deepLink.pathname);
  await expect(page.locator('.markdown-content')).toBeVisible();
  await expect.poll(() => page.url()).toContain('/grammar/');
});

test('learning test survives direct URL reload', async ({ page }) => {
  await selectA1(page);
  await page.locator('.test-link button').first().click();
  await expect.poll(() => page.url()).toContain('/learning-test/');
  await expect(page.locator('.test-shell h1')).toBeVisible();
  await expect(page.locator('.question-card').first()).toBeVisible();
  const deepLink = new URL(page.url());

  await page.goto(deepLink.pathname);
  await expect(page.locator('.test-shell h1')).toBeVisible();
  await expect(page.locator('.question-card').first()).toBeVisible();
});

test('legacy A1 unit route opens after selecting A1', async ({ page }) => {
  await selectA1(page);
  await page.goto(basePath + 'unit/0');
  await expect(page.locator('.page-head h1')).toBeVisible();
  await expect(page.locator('.page-head h1')).not.toBeEmpty();
});
