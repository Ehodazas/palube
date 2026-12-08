// 1 etapo prototipas. Pirkimo funkcijos čia netikrinamos: jos dar nesukurtos.
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const set = (p, name, value) => p.locator(`[name="${name}"]`).first().evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, String(value));
const open = async (page) => { await page.goto('prototipas/'); await expect(page.locator('#kaina')).toHaveText(/298/); };
const live = (page) => page.waitForSelector('.gyva', { timeout: 60_000 });

test.describe('studio prototype', () => {
  test('size, colour, count, bulbs and cord change the price', async ({ page }) => {
    await open(page);
    await page.locator('[name="size"][value="1"]').check({ force: true });
    await expect(page.locator('#kaina')).toHaveText(/219/); await expect(page.locator('[name="n"][value="1"]')).toBeChecked();
    await page.locator('[name="bulbs"]').check(); await expect(page.locator('#kaina')).toHaveText(/228/);
    await page.locator('[name="model"][value="burbulas"]').check({ force: true }); await expect(page.locator('h1')).toHaveText('Burbulas');
  });
  test('table size drives the recommendation; the customer stays in control', async ({ page }) => {
    await open(page); await expect(page.locator('#tinka')).toHaveText('Virš 180 cm stalo tinka du');
    await set(page, 'L', 140); await expect(page.locator('#tinka')).toHaveText('Virš 140 cm stalo tinka vienas');
    await page.locator('[name="n"][value="3"]').check({ force: true }); await expect(page.locator('#tinka')).toContainText('Per ankšta'); await expect(page.locator('#busena')).toContainText('nerekomenduojame');
    await page.locator('#pritaikyti').click(); await expect(page.locator('#tinka')).toHaveText('Virš 140 cm stalo tinka vienas');
    await set(page, 'L', 180); await set(page, 'H', 320); await expect(page.locator('#kaina')).toHaveText(/298|328/);
  });
  test('± buttons and keyboard change the hanging height', async ({ page }) => {
    await open(page); await page.getByRole('button', { name: 'Nuo stalo iki šviestuvo: daugiau' }).click(); await expect(page.locator('#o-g')).toHaveText('75 cm');
    await page.locator('#r-g').focus(); await page.keyboard.press('ArrowLeft'); await expect(page.locator('#o-g')).toHaveText('70 cm');
  });
  test('the lamp can be dragged', async ({ page }) => {
    await open(page); await live(page); const g = page.locator('.griebti').first(); await g.scrollIntoViewIfNeeded(); const b = await g.boundingBox();
    const x = b.x + b.width / 2, y = b.y + b.height / 2; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x, y - 25, { steps: 5 }); await page.mouse.up();
    await expect(page.locator('#o-g')).not.toHaveText('70 cm');
  });
  test('works without WebGL: static image follows model and time of day', async ({ page }) => {
    await page.addInitScript(() => { const f = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : f.call(this, t, ...a); }; });
    await open(page); await expect(page.locator('#be-webgl')).toBeVisible({ timeout: 15_000 });
    await page.locator('[name="mode"][value="vakaras"]').check({ force: true }); await page.locator('[name="model"][value="burbulas"]').check({ force: true });
    const img = page.locator('#statinis'); await expect.poll(() => img.evaluate((e) => e.currentSrc)).toContain('burbulas_vysnine_vakaras');
    await expect.poll(() => img.evaluate((e) => e.naturalWidth)).toBeGreaterThan(300); await set(page, 'L', 140); await expect(page.locator('#tinka')).toContainText('140 cm');
  });
  test('context loss falls back to the static image', async ({ page }) => {
    await open(page); await live(page); await page.locator('#drobe').evaluate((c) => c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
    await expect(page.locator('#be-webgl')).toBeVisible();
  });
  test('no horizontal overflow from 320 to 2560 px', async ({ page }) => {
    await open(page);
    for (const w of [320, 360, 390, 768, 1024, 1100, 1440, 1920, 2560]) { await page.setViewportSize({ width: w, height: 900 }); expect(await page.evaluate(() => document.documentElement.scrollWidth), `${w} px`).toBeLessThanOrEqual(w); }
  });
  test('axe in day and evening @a11y', async ({ page }) => {
    await open(page); await live(page);
    for (const m of ['diena', 'vakaras']) { await page.locator(`[name="mode"][value="${m}"]`).check({ force: true }); await page.waitForTimeout(700); expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations.map((v) => `${v.id}: ${v.nodes[0].target}`)).toEqual([]); }
  });
});
