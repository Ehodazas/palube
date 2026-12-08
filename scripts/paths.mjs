// GitHub Pages path check. Usage: node scripts/paths.mjs (uses preview.dist and basePath from the QA config)
import { cfg } from './lib/config.mjs';
import { checkDist } from './lib/dist-paths.mjs';
const r = checkDist(cfg.preview.dist || 'dist', cfg.basePath || '/');
r.notes.slice(0, 5).forEach(n => console.log(`  path note: ${n}`));
console.log(`Paths (${cfg.basePath}): ${r.refs} references in ${r.files} files, ${r.problems.length} problem(s)`);
r.problems.slice(0, 10).forEach(p => console.log(`  - ${p}`));
process.exit(r.problems.length ? 1 : 0);
