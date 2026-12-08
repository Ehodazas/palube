// Checks a static build the way GitHub Pages will serve it: under basePath, on a case-sensitive file system.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
export function checkDist(dist, base = '/') {
  const problems = [], notes = [], files = new Set();
  const walk = d => readdirSync(d).forEach(n => { const p = join(d, n); statSync(p).isDirectory() ? walk(p) : files.add(relative(dist, p).replaceAll('\\', '/')); });
  walk(dist);
  let refs = 0;
  const check = (raw, from) => {
    const ref = raw.trim().replaceAll('&amp;', '&');
    if (!ref || /^(#|[a-z][a-z0-9+.-]*:|\/\/)/i.test(ref)) return;           // anchors, data:, mailto:, external
    refs++;
    const pagePath = base + from.replace(/(^|\/)index\.html$/, '$1');
    let path; try { path = decodeURIComponent(new URL(ref, `http://x${pagePath}`).pathname); } catch { problems.push(`${from}: invalid URL "${ref}"`); return; }
    if (!path.startsWith(base)) { problems.push(`${from}: "${ref}" is outside basePath ${base}`); return; }
    const rel = path.slice(base.length);
    if (files.has(rel) || files.has(`${rel}index.html`) && (rel === '' || rel.endsWith('/')) || files.has(`${rel}.html`)) return;
    if (files.has(`${rel}/index.html`)) { notes.push(`${from}: "${ref}" has no trailing slash (extra redirect)`); return; }
    const other = [...files].find(f => f.toLowerCase() === rel.toLowerCase() || f.toLowerCase() === `${rel}index.html`.toLowerCase());
    problems.push(`${from}: "${ref}" not found in build${other ? ` (letter case differs: ${other})` : ''}`);
  };
  const css = (text, from) => { for (const m of text.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g)) check(m[2], from); };
  for (const f of files) {
    if (f.endsWith('.html')) {
      const html = readFileSync(join(dist, f), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
      const tags = html.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, '$1');
      for (const m of tags.matchAll(/\s(href|src|poster|action|component-url|renderer-url)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) check(m[2] ?? m[3], f);
      for (const m of tags.matchAll(/\s(?:srcset|imagesrcset)\s*=\s*"([^"]*)"/gi)) m[1].split(/,\s+/).forEach(s => check(s.trim().split(/\s+/)[0], f));
      css(tags, f);
    } else if (f.endsWith('.css')) css(readFileSync(join(dist, f), 'utf8'), f);
    else if (/\.m?js$/.test(f)) for (const m of readFileSync(join(dist, f), 'utf8').matchAll(/["'`](\/[\w./-]*_astro\/[\w./-]+)["'`]/g)) check(m[1], f);
  }
  if (!files.has('index.html')) problems.push('index.html missing');
  if (!files.has('.nojekyll')) problems.push('.nojekyll missing (branch deploys would drop the _astro folder)');
  if (!files.has('404.html')) notes.push('404.html missing (GitHub Pages will show its own page)');
  return { problems, notes, refs, files: files.size };
}
