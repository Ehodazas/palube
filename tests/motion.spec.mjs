// Reduced motion and layout stability on every page in qa.config.json "pages".
// scripts/gate.mjs makes @reduced-motion mandatory as soon as the source contains motion (scripts/lib/motion.mjs).
// Convention: elements revealed by animation carry data-animate.
import { test, expect } from '@playwright/test';
import { cfg } from '../scripts/lib/config.mjs';

const scrollThrough = page => page.evaluate(async () => {
  for (let y = 0; y <= document.body.scrollHeight; y += Math.round(innerHeight * 0.6)) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); }
  scrollTo(0, 0);
});

// Records View Transition animations (same-document and cross-document) and counts animation frames.
const recorder = () => {
  const log = x => sessionStorage.setItem('__vt', JSON.stringify([...JSON.parse(sessionStorage.getItem('__vt') || '[]'), ...x]));
  const watch = vt => vt?.ready?.then(() => log(document.getAnimations()
    .filter(a => a.effect?.pseudoElement?.startsWith('::view-transition') && Number(a.effect.getComputedTiming().duration) > 50)
    .map(a => a.effect.pseudoElement))).catch(() => {});
  addEventListener('pagereveal', e => { window.__revealed = true; if (e.viewTransition) { log(['(transition ran)']); watch(e.viewTransition); } });
  const start = document.startViewTransition?.bind(document);
  if (start) document.startViewTransition = (...a) => { const vt = start(...a); log(['(transition ran)']); watch(vt); return vt; };
  window.__raf = 0;
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = cb => { window.__raf++; return raf(cb); };
};

/** Clicks the first link to another listed page; returns the recorded transitions, or null if there is no such link. */
async function followInternalLink(page, path) {
  const targets = cfg.pages.filter(p => p !== path).map(p => new URL(p || './', new URL(cfg.basePath, page.url())).pathname);
  const link = await page.locator('a[href]').evaluateAll((as, t) => as.findIndex(a => a.getClientRects().length && t.includes(new URL(a.href).pathname) && !new URL(a.href).hash), targets);
  if (link < 0) return null;
  const el = page.locator('a[href]').nth(link);
  const to = await el.evaluate(a => a.href);
  await el.click();
  await page.waitForURL(to);
  // Without this wait a slow first render would look like "no transition" and pass by mistake.
  await page.waitForFunction(() => !('onpagereveal' in window) || window.__revealed);
  await page.waitForTimeout(400);
  return page.evaluate(() => JSON.parse(sessionStorage.getItem('__vt') || '[]'));
}

test.describe('motion @reduced-motion', () => {
  for (const path of cfg.pages) {
    test(`/${path}: reduced motion = no movement, all content visible`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.addInitScript(recorder);
      await page.goto(path || './');
      await scrollThrough(page);
      const moving = await page.evaluate(() => document.getAnimations()
        .filter(a => a.playState === 'running' && Number(a.effect?.getTiming().duration) > 50)
        .filter(a => a.effect.getKeyframes().some(k => ['transform', 'translate', 'scale', 'rotate'].some(p => k[p] && k[p] !== 'none')))
        .map(a => a.effect.target?.outerHTML.slice(0, 80)));
      expect(moving, 'transform animations still running under reduced motion').toEqual([]);
      const hidden = await page.locator('[data-animate]').evaluateAll(els => els
        .filter(e => getComputedStyle(e).opacity !== '1' || getComputedStyle(e).visibility === 'hidden')
        .map(e => e.outerHTML.slice(0, 80)));
      expect(hidden, 'animated content must be visible without motion').toEqual([]);
      expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), 'smooth scrolling under reduced motion').not.toBe('smooth');
      const frames = await page.evaluate(async () => { const n = window.__raf; await new Promise(r => setTimeout(r, 1000)); return window.__raf - n; });
      expect(frames, 'endless requestAnimationFrame loop under reduced motion').toBeLessThan(10);
    });

    test(`/${path}: reduced motion = page change without View Transition movement`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.addInitScript(recorder);
      await page.goto(path || './');
      const seen = await followInternalLink(page, path);
      expect((seen || []).filter(x => x.startsWith('::')), 'View Transition animations under reduced motion').toEqual([]);
    });

    test(`/${path}: animations cause no layout shift (CLS < 0.1) @cls`, async ({ page, browserName }) => {
      test.skip(browserName !== 'chromium', 'layout-shift entries exist only in Chromium');
      await page.addInitScript(() => {
        window.__cls = 0;
        new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
      });
      await page.goto(path || './');
      await scrollThrough(page);
      expect(await page.evaluate(() => window.__cls)).toBeLessThan(0.1);
    });
  }
});
