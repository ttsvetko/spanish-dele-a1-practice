import { test, expect } from '@playwright/test';

const basePath = '/spanish-dele-a1-practice/';

function attachDiagnostics(page) {
  page.on('pageerror', error => console.log('[pageerror]', error.message));
  page.on('console', message => {
    if (message.type() === 'error') console.log('[console:error]', message.text());
  });
  page.on('requestfailed', request => console.log('[requestfailed]', request.url(), request.failure()?.errorText));
  page.on('request', request => {
    if (request.url().includes('catalog.generated.json')) console.log('[catalog:request]', request.method(), request.url());
  });
  page.on('requestfinished', request => {
    if (request.url().includes('catalog.generated.json')) console.log('[catalog:finished]', request.url());
  });
  page.on('response', async response => {
    if (response.status() >= 400) console.log('[http:error]', response.status(), response.url());
    if (response.url().includes('catalog.generated.json')) {
      console.log('[catalog:response]', response.status(), response.headers()['content-type'], response.url());
      try { console.log('[catalog:body]', (await response.text()).slice(0, 1200)); }
      catch (error) { console.log('[catalog:body-error]', String(error)); }
    }
  });
}

async function selectA1(page) {
  attachDiagnostics(page);
  const response = await page.goto(basePath);
  console.log('[navigation]', response?.status(), response?.url());
  await expect(page.locator('.library-shell')).toBeVisible();
  await page.waitForTimeout(1000);
  const cards = page.locator('.level-card');
  if (await cards.count() === 0) {
    console.log('[page-content]', (await page.locator('body').innerText()).slice(0, 3000));
    console.log('[base-uri]', await page.evaluate(() => document.baseURI));
    console.log('[scripts]', await page.locator('script').evaluateAll(nodes => nodes.map(node => node.getAttribute('src'))));
  }
  await expect(cards.first()).toBeVisible();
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
