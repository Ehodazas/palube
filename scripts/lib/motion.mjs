// Finds motion in the site's own source. Any hit makes @reduced-motion a required feature.
// Colour/opacity-only transitions don't count. Deliberately broad: a false hit only means the tests must run.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
export const MOTION_RE = new RegExp([
  /@keyframes|\banimation(-name|-timeline)?\s*:|\.animate\(/,
  /startViewTransition|view-transition-name|@view-transition/,                       // browser View Transitions
  /<ClientRouter\b|astro:transitions|\btransition:(name|animate|persist)\b/,         // Astro
  /\bgsap\b|\blenis\b|from ['"](motion|framer-motion|three)(\/[^'"]*)?['"]|<model-viewer\b/,
  /\brequestAnimationFrame\(|scroll-behavior\s*:\s*smooth/,
  /transition(-property)?\s*:[^;{}]*\b(transform|translate|scale|rotate|all)\b/,
].map(r => r.source).join('|'));
const SKIP = new Set(['node_modules', 'scripts', 'tests', 'dist', 'build', 'out', '.next']);
export function findMotion(dirs, limit = 3) {
  const hits = [];
  const scan = d => existsSync(d) && readdirSync(d).forEach(n => {
    if (n.startsWith('.') || SKIP.has(n) || hits.length >= limit) return;
    const p = join(d, n);
    if (statSync(p).isDirectory()) scan(p);
    else if (/\.(html|css|scss|astro|[cm]?jsx?|[cm]?tsx?|vue|svelte)$/i.test(n) && MOTION_RE.test(readFileSync(p, 'utf8'))) hits.push(p);
  });
  dirs.forEach(scan);
  return hits;
}
