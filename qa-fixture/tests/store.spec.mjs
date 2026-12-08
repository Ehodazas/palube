import { test, expect } from '@playwright/test';
test('Nano Stores: value persists after reload, page change and in a second tab @fixture-store', async ({ page, context }) => {
  await page.goto('./');
  await page.locator('#inc').click(); await page.locator('#inc').click();
  await expect(page.locator('#double')).toHaveText('4');
  await page.reload();
  await expect(page.locator('#count')).toHaveText('2');
  const second = await context.newPage();
  await second.goto('./');
  await second.locator('#inc').click();
  await expect(page.locator('#count'), 'first tab follows the second').toHaveText('3');
});
test('GitHub Pages routes: deep link, missing slash, unknown page @fixture-store', async ({ page, baseURL }) => {
  test.skip(!process.env.BASE_URL, 'production preview only');
  expect((await page.goto('vidinis/'))?.status()).toBe(200);
  await page.goto('vidinis'); await expect(page).toHaveURL(/\/sviestuvai\/vidinis\/$/);
  await page.getByRole('link', { name: 'Atgal' }).click(); await expect(page).toHaveURL(baseURL);
  const r = await page.goto('nera-tokio/'); expect(r?.status()).toBe(404); await expect(page.locator('h1')).toHaveText('Puslapis nerastas');
  expect((await page.request.get(new URL('/vidinis/', baseURL).href)).status(), 'outside basePath').toBe(404);
});
test('control: with normal motion the View Transition really runs @vt-control', async ({ page, browserName }) => {
  await page.addInitScript(() => addEventListener('pagereveal', e => { window.__vt = !!e.viewTransition; }));
  await page.goto('./');
  await page.locator('#inner').click(); await page.waitForURL(/vidinis/);
  // pagereveal can fire after the load event on a slow machine: wait for it instead of guessing.
  await page.waitForFunction(() => !('onpagereveal' in window) || window.__vt !== undefined);
  const ran = await page.evaluate(() => window.__vt);
  test.info().annotations.push({ type: 'cross-document view transition', description: `${browserName}: ${ran}` });
  if (browserName === 'chromium') expect(ran).toBe(true);
});
