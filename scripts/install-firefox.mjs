// Installs Playwright's Firefox into .browsers/ of this project (npm run setup:firefox).
// Why not the default folder: the Claude desktop app is a packaged Windows app, so its writes to %LOCALAPPDATA% are
// redirected, and Windows can't resolve Firefox's mozglue.dll there ("spawn UNKNOWN"). A normal folder works.
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
process.exit(spawnSync('npx --no-install playwright install firefox', { shell: true, stdio: 'inherit', env: { ...process.env, PLAYWRIGHT_BROWSERS_PATH: resolve('.browsers') } }).status ?? 1);
