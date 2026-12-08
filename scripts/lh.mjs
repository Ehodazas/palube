// Lighthouse via Node API (no shell quoting issues on Windows), using Playwright's Chromium.
// Usage: node scripts/lh.mjs <url> [<url> ...] [--desktop]
// Each URL is measured lighthouseRuns times (default 3) in sequence; scores and metrics are medians.
// Prints scores, key metrics and top failed audits per URL.
// Exit 1 if any run failed or a score is below qa.config.json "lighthouseMin" (defaults P85 A90 BP90 SEO90).
// Final checks must target the production build (scripts/gate.mjs --final does this).
import { chromium } from '@playwright/test';
import * as chromeLauncher from 'chrome-launcher';
import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';
import { mkdirSync, writeFileSync } from 'node:fs';
import { cfg, QA_DIR } from './lib/config.mjs';
import { median } from './lib/median.mjs';

const args = process.argv.slice(2);
const urls = args.filter(a => !a.startsWith('--'));
const desktop = args.includes('--desktop');
if (!urls.length) { console.error('Usage: node scripts/lh.mjs <url> [<url> ...] [--desktop]'); process.exit(1); }
const RUNS = Math.max(1, Number(process.env.QA_LH_RUNS || cfg.lighthouseRuns || 3));
mkdirSync(QA_DIR, { recursive: true });
const MIN = { performance: 85, accessibility: 90, 'best-practices': 90, seo: 90, ...cfg.lighthouseMin };

let failed = 0;
let chrome;
try {
  chrome = await chromeLauncher.launch({ chromePath: chromium.executablePath(), chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu'] });
} catch (e) {
  console.log(`LIGHTHOUSE ERROR: could not launch Chromium (${e.message}). Run: npx playwright install chromium`);
  process.exit(1);
}

try {
  for (const url of urls) {
    try {
      const flags = { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'] };
      const runs = [];
      for (let i = 0; i < RUNS; i++) {
        const res = await lighthouse(url, flags, desktop ? desktopConfig : undefined);
        if (!res?.lhr) throw new Error('no result');
        if (res.lhr.runtimeError) throw new Error(`${res.lhr.runtimeError.code} ${res.lhr.runtimeError.message}`);
        runs.push(res);
      }
      const cat = k => runs.map(r => r.lhr.categories[k]?.score);
      const score = k => cat(k).some(v => typeof v !== 'number') ? null : Math.round(median(cat(k)) * 100);
      const metric = (id, f) => { const v = runs.map(r => r.lhr.audits[id]?.numericValue); return v.some(x => typeof x !== 'number') ? '–' : f(median(v)); };
      // The saved report and audit list come from the run closest to the median performance score.
      const mp = median(cat('performance').map(v => v ?? 0));
      const rep = [...runs].sort((x, y) => Math.abs((x.lhr.categories.performance?.score ?? 0) - mp) - Math.abs((y.lhr.categories.performance?.score ?? 0) - mp))[0];
      const lhr = rep.lhr, a = lhr.audits;
      const name = (new URL(url).pathname.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home') + (desktop ? '-desktop' : '');
      writeFileSync(`${QA_DIR}/lh-${name}.json`, rep.report);
      const s = k => score(k) ?? '–';
      console.log(`${url} [${desktop ? 'desktop' : 'mobile'}, median of ${RUNS}]: P${s('performance')} A${s('accessibility')} BP${s('best-practices')} SEO${s('seo')} | LCP ${metric('largest-contentful-paint', v => (v / 1000).toFixed(1) + ' s')} CLS ${metric('cumulative-layout-shift', v => v.toFixed(3))} TBT ${metric('total-blocking-time', v => Math.round(v) + ' ms')} | P runs: ${cat('performance').map(v => v == null ? '–' : Math.round(v * 100)).join(', ')}`);
      const low = Object.entries(MIN).filter(([k, m]) => score(k) === null || score(k) < m).map(([k, m]) => `${k} ${s(k)}<${m}`);
      if (low.length) { console.log(`  BELOW THRESHOLD: ${low.join(', ')}`); failed++; }
      if (lhr.runWarnings?.length) console.log(`  warnings: ${lhr.runWarnings.slice(0, 2).join(' ; ')}`);
      const top = Object.values(a)
        .filter(x => x.score !== null && x.score < 0.9 && ['binary', 'numeric', 'metricSavings'].includes(x.scoreDisplayMode))
        .sort((x, y) => x.score - y.score).slice(0, 8)
        .map(x => `  - ${x.title}${x.displayValue ? ` (${x.displayValue})` : ''}`);
      if (top.length) console.log(top.join('\n'));
    } catch (e) {
      console.log(`${url}: LIGHTHOUSE ERROR – ${e.message.split('\n')[0]} (is the dev server running?)`);
      failed++;
    }
  }
} finally {
  await chrome.kill();
}
process.exit(failed ? 1 : 0);
