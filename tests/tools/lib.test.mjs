// Self-tests of the QA rules themselves (plain Node, no browser): npm run test:tools
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { MOTION_RE } from '../../scripts/lib/motion.mjs';
import { median } from '../../scripts/lib/median.mjs';
import { checkDist } from '../../scripts/lib/dist-paths.mjs';
import { validateProducts, parseLtPrice } from '../../scripts/lib/product-schema.mjs';

test('motion rule finds Astro and browser motion, ignores colour transitions', () => {
  for (const s of ['@view-transition { navigation: auto }', '<ClientRouter />', '<img transition:name="a">', '<p transition:animate="slide">', "import { fade } from 'astro:transitions'",
    "import * as THREE from 'three'", 'requestAnimationFrame(tick)', 'el.animate([', '@keyframes x', 'transition: transform .2s', 'scroll-behavior: smooth']) assert.ok(MOTION_RE.test(s), s);
  for (const s of ['transition: color .2s', 'transition: opacity 100ms', '<p>three lamps</p>', 'const animation = 1']) assert.ok(!MOTION_RE.test(s), s);
});
test('median', () => { assert.equal(median([88, 100, 91]), 91); assert.equal(median([1, 3]), 2); assert.equal(median([0, 0.5, 0]), 0); });

function dist(files, base = '/repo/') {
  const d = mkdtempSync(join(tmpdir(), 'qa-'));
  for (const [f, t] of Object.entries({ '.nojekyll': '', '404.html': '', ...files })) { mkdirSync(dirname(join(d, f)), { recursive: true }); writeFileSync(join(d, f), t); }
  try { return checkDist(d, base); } finally { rmSync(d, { recursive: true }); }
}
test('dist paths: correct base, nested relative links, srcset and CSS pass', () => {
  const r = dist({ 'index.html': '<a href="/repo/a/">a</a><img src="/repo/x.webp" srcset="/repo/x.webp 1x, /repo/y.webp 2x"><a href="https://e.lt">e</a>', 'a/index.html': '<a href="../">h</a><link href="../s.css">', 's.css': 'a{background:url(x.webp)}', 'x.webp': '', 'y.webp': '' });
  assert.deepEqual(r.problems, []); assert.equal(r.refs, 7);
});
test('dist paths: missing base, missing file and wrong letter case are caught', () => {
  const p = dist({ 'index.html': '<a href="/a/">a</a><img src="/repo/none.png"><img src="/repo/Lempa.webp">', 'lempa.webp': '', 'a/index.html': '' }).problems.join('\n');
  assert.match(p, /outside basePath/); assert.match(p, /none\.png" not found/); assert.match(p, /letter case differs: lempa\.webp/);
});

const ok = (o = {}, p = {}) => [{ '@type': 'Product', name: 'X', image: 'https://e.lt/x.jpg', description: 'd', sku: '1', ...p, offers: { '@type': 'Offer', price: '1250.50', priceCurrency: 'EUR', availability: 'https://schema.org/InStock', url: 'https://e.lt/x/', ...o } }];
test('Lithuanian price parsing', () => {
  assert.equal(parseLtPrice('1 250,50 €'), 1250.5); assert.equal(parseLtPrice('89 €'), 89); assert.equal(parseLtPrice('nuo 89 €'), null); assert.equal(parseLtPrice(null), null);
});
test('Product/Offer rules', () => {
  const v = (ld, o) => validateProducts(ld, o).blockers.join('\n');
  assert.equal(v(ok(), { visiblePrice: '1 250,50 €' }), '');
  assert.match(v([]), /no Product/);
  assert.match(v(ok({ price: '1250,50 €' })), /price/);
  assert.match(v(ok({ price: 0 })), /above 0/);
  assert.match(v(ok({ priceCurrency: 'USD' })), /EUR/);
  assert.match(v(ok({ availability: 'yra' })), /ItemAvailability/);
  assert.match(v(ok({ availability: undefined })), /availability missing/);
  assert.match(v(ok(), { visiblePrice: '99 €' }), /differs/);
  assert.match(v(ok({}, { aggregateRating: { ratingValue: 5 } }), { mode: 'demo' }), /invented/);
  assert.match(v(ok({}, { name: 'X [DEMO]' })), /\[DEMO\]/); assert.equal(v(ok({}, { name: 'X [DEMO]' }), { mode: 'demo' }), '');
  const group = { '@type': 'ProductGroup', name: 'G', image: 'https://e.lt/g.jpg', description: 'd', productGroupID: 'g', variesBy: 'https://schema.org/color', hasVariant: [ok()[0], ok({ price: 0 })[0]] };
  assert.match(v([group]), /above 0/);
  assert.match(v([{ ...group, hasVariant: [] }]), /hasVariant is empty/);
});
