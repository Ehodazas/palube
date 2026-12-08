// Generic QA checks driven by qa.config.json. Run by every gate (checkpoint and final).
//
// Accessibility (@a11y, required in qa.config.json by default): axe-core on every page in "pages".
//   "a11y": { "tags": [...axe tags], "disableRules": ["rule-id"], "exclude": ["css selector"] }
//   Failure message lists: page, rule (impact), element selector, short help text.
//
// Dynamic states (@a11y-states): axe after interaction – open cart, form errors, changed variant, filled configurator.
//   "a11y": { "states": [{ "name": "cart open", "page": "", "steps": [{ "click": "#cart" }], "expect": "[role=dialog]" }] }
//   Steps: { "click": sel } | { "fill": sel, "value": "…" } | { "select": sel, "value": "…" } | { "press": "Escape" }.
//   "expect" (required) must be visible, otherwise axe would silently test the initial state again.
//
// Primary CTA (@cta, optional): off while "primaryCta" is null. Enable per project:
//   "primaryCta": { "selector": "[data-testid=primary-cta]", "pages": [""], "dismiss": null }
//   Checks at 390×844 before any scrolling: the element is visible, fully inside the viewport and not covered.
//   "dismiss": optional selector clicked first (e.g. a cookie banner's reject button), only if it is visible.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { cfg as CFG } from '../scripts/lib/config.mjs';

const A11Y = { tags: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'], disableRules: [], exclude: [], ...(CFG.a11y || {}) };
const go = (page, p) => page.goto(p || './', { waitUntil: 'load' });

async function runAxe(page, where) {
  let axe = new AxeBuilder({ page }).withTags(A11Y.tags);
  if (A11Y.disableRules.length) axe = axe.disableRules(A11Y.disableRules);
  for (const sel of A11Y.exclude) axe = axe.exclude(sel);
  const { violations } = await axe.analyze();
  const lines = violations.flatMap(v => v.nodes.slice(0, 3).map(n => `${where} ${v.id} (${v.impact}) → ${n.target.join(' ')} – ${v.help}`));
  const more = violations.reduce((s, v) => s + Math.max(0, v.nodes.length - 3), 0);
  expect(lines, `axe: ${lines.join(' | ')}${more ? ` | +${more} more nodes` : ''}`).toEqual([]);
}

test.describe('accessibility of dynamic states @a11y-states', () => {
  for (const st of A11Y.states || []) {
    test(`/${st.page || ''} – ${st.name}: no axe violations`, async ({ page }) => {
      expect(st.expect, 'state needs an "expect" selector').toBeTruthy();
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await go(page, st.page);
      for (const s of st.steps) {
        if (s.click) await page.locator(s.click).click();
        else if (s.fill) await page.locator(s.fill).fill(s.value ?? '');
        else if (s.select) await page.locator(s.select).selectOption(s.value);
        else if (s.press) await page.keyboard.press(s.press);
        else throw new Error(`unknown step ${JSON.stringify(s)}`);
      }
      await expect(page.locator(st.expect).first()).toBeVisible();
      await runAxe(page, `/${st.page || ''} [${st.name}]`);
    });
  }
});

test.describe('accessibility @a11y', () => {
  for (const path of CFG.pages) {
    test(`/${path}: no axe violations`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' }); // final state of entrance animations, no mid-fade contrast
      await go(page, path);
      await page.evaluate(() => document.fonts?.ready).catch(() => {});
      await runAxe(page, `/${path}`);
    });
  }
});

test.describe('primary CTA above the fold @cta', () => {
  const cta = CFG.primaryCta;
  for (const path of cta?.pages || ['']) {
    test(`/${path}: primary CTA visible and uncovered at 390×844 before scrolling`, async ({ page }, info) => {
      test.skip(!cta?.selector, 'primaryCta not set in qa.config.json');
      test.skip(info.project.name !== 'mobile', 'checked once, in the mobile project');
      await page.setViewportSize({ width: 390, height: 844 });
      await go(page, path);
      await page.evaluate(() => document.fonts?.ready).catch(() => {});
      if (cta.dismiss) {
        const d = page.locator(cta.dismiss).first();
        if (await d.isVisible()) await d.click();
      }
      const el = page.locator(cta.selector).first();
      await expect(el, `CTA ${cta.selector} on /${path}`).toBeVisible();
      const r = await el.evaluate(node => {
        const b = node.getBoundingClientRect();
        const pts = [[0.5, 0.5], [0.15, 0.5], [0.85, 0.5]].map(([fx, fy]) => [b.left + b.width * fx, b.top + b.height * fy]);
        const coveredBy = pts.map(([x, y]) => document.elementFromPoint(x, y))
          .filter(hit => !hit || !(hit === node || node.contains(hit)))
          .map(hit => hit ? `${hit.tagName.toLowerCase()}${hit.id ? '#' + hit.id : ''}${hit.className && typeof hit.className === 'string' ? '.' + hit.className.trim().split(/\s+/).join('.') : ''}` : 'outside viewport');
        return { top: b.top, bottom: b.bottom, left: b.left, right: b.right, scrollY: window.scrollY, coveredBy };
      });
      expect(r.scrollY, 'page must not be scrolled on load').toBe(0);
      const inside = r.top >= 0 && r.left >= 0 && r.bottom <= 844 && r.right <= 390;
      expect(inside, `CTA /${path} not fully in the first screen: top ${Math.round(r.top)}, bottom ${Math.round(r.bottom)} (viewport 390×844)`).toBe(true);
      expect(r.coveredBy, `CTA /${path} covered by: ${[...new Set(r.coveredBy)].join(', ')}`).toEqual([]);
    });
  }
});
