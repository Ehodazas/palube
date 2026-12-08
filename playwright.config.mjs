import { defineConfig, devices, firefox } from '@playwright/test';
import { existsSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { cfg, QA_DIR } from './scripts/lib/config.mjs';

// BASE_URL is set by scripts/gate.mjs --final (production preview). Otherwise the Astro dev server is used.
// baseURL ends with the GitHub Pages basePath; tests use relative paths ('', 'lempos/').
const baseURL = process.env.BASE_URL || new URL(cfg.basePath || '/', `http://127.0.0.1:${cfg.devPort}`).href;
const browser = { testMatch: cfg.tests };
const slow = { ...browser, timeout: 90_000, expect: { timeout: 15_000 } }; // WebKit/Firefox start slowly on this laptop
// Project-local Firefox of the same revision, if installed (reason: scripts/install-firefox.mjs).
const localFirefox = resolve('.browsers', firefox.executablePath().split(sep).slice(-3).join('/'));
const firefoxLaunch = existsSync(localFirefox) ? { launchOptions: { executablePath: localFirefox } } : {};

export default defineConfig({
  testDir: '.',
  testIgnore: ['**/node_modules/**', ...(cfg.testIgnore || [])],
  timeout: 30_000,
  retries: 0,
  workers: 1,            // heavy browsers strictly one after another
  fullyParallel: false,
  forbidOnly: true,
  reporter: [['line']],
  outputDir: `${QA_DIR}/test-results`,
  use: { baseURL, locale: 'lt-LT', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    { name: 'unit', testMatch: cfg.unitTests || [] },                                                                    // pure TypeScript logic, no browser
    { name: 'mobile', ...browser, use: { ...devices['Pixel 7'] } },                                                      // Android, Chromium
    { name: 'desktop', ...browser, use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'iphone', ...slow, use: { ...devices['iPhone 15'] } },                                                       // WebKit, not real Safari
    { name: 'safari', ...slow, use: { ...devices['Desktop Safari'], viewport: { width: 1440, height: 900 } } },
    { name: 'firefox', ...slow, use: { ...devices['Desktop Firefox'], viewport: { width: 1440, height: 900 }, ...firefoxLaunch } },
  ],
  webServer: process.env.BASE_URL ? undefined : { command: cfg.devCommand || 'npm run dev', url: baseURL, reuseExistingServer: true, timeout: 120_000 },
});
