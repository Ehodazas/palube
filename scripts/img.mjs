// Responsive image variants. Manual only (npm run img) – not part of the gate, never edits HTML.
// Usage: npm run img [-- <srcDir> <outDir>] [--widths 480,800,1200] [--force]
// Defaults from qa.config.json "images": { "src": "img/src", "out": "img", "widths": [480, 800, 1200, 1600] }
// Reads JPG/PNG/WebP/AVIF/TIFF originals from <srcDir> (recursively) and writes <name>-<width>.avif / .webp to <outDir>,
// mirroring subfolders. Originals are never modified, moved or overwritten. Widths larger than the original are skipped
// (the original width is used once instead). Up-to-date variants are skipped unless --force.
// Writes <outDir>/images.json (width/height per variant) and prints sizes plus a srcset line per image.
import sharp from 'sharp';
import { cfg as qaCfg } from './lib/config.mjs';
import { readFileSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, dirname, extname, basename, resolve } from 'node:path';

const args = process.argv.slice(2);
const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const pos = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--') && args[i - 1] !== '--force'));
const cfg = qaCfg.images || {};
const src = resolve(pos[0] || cfg.src || 'img/src');
const out = resolve(pos[1] || cfg.out || 'img');
const widths = (opt('--widths')?.split(',').map(Number) || cfg.widths || [480, 800, 1200, 1600]).filter(n => n > 0).sort((a, b) => a - b);
const force = args.includes('--force');
const QUALITY = { avif: 50, webp: 74 };

if (src === out) { console.error('Source and output folders must differ (originals stay separate from variants).'); process.exit(1); }
if (!existsSync(src)) { console.error(`No source folder: ${relative('.', src) || '.'} (put originals there or pass a path)`); process.exit(1); }
const files = [];
const walk = d => readdirSync(d).forEach(n => {
  const p = join(d, n);
  if (statSync(p).isDirectory()) { if (resolve(p) !== out) walk(p); }
  else if (/\.(jpe?g|png|webp|avif|tiff?)$/i.test(n)) files.push(p);
});
walk(src);
if (!files.length) { console.log(`No images in ${relative('.', src)}`); process.exit(0); }
const originals = new Set(files.map(f => resolve(f)));

const manifest = {};
let written = 0, skipped = 0;
for (const file of files) {
  const rel = relative(src, file);
  const stem = join(dirname(rel), basename(rel, extname(rel)));
  const before = statSync(file);
  const meta = await sharp(file).rotate().metadata();
  const ow = meta.autoOrient?.width || meta.width, oh = meta.autoOrient?.height || meta.height;
  const targets = [...new Set(widths.map(w => Math.min(w, ow)))];
  const entry = { original: { file: relative('.', file).replaceAll('\\', '/'), width: ow, height: oh }, variants: [] };
  for (const w of targets) {
    const h = Math.round(oh * w / ow);
    for (const fmt of ['avif', 'webp']) {
      const dest = join(out, `${stem}-${w}.${fmt}`);
      if (originals.has(resolve(dest))) { console.error(`Refusing to overwrite an original: ${dest}`); process.exit(1); }
      if (!force && existsSync(dest) && statSync(dest).mtimeMs >= before.mtimeMs) skipped++;
      else {
        mkdirSync(dirname(dest), { recursive: true });
        await sharp(file).rotate().resize({ width: w, withoutEnlargement: true })[fmt]({ quality: QUALITY[fmt] }).toFile(dest);
        written++;
      }
      entry.variants.push({ file: relative('.', dest).replaceAll('\\', '/'), format: fmt, width: w, height: h, kb: Math.round(statSync(dest).size / 1024) });
    }
  }
  const after = statSync(file);
  if (after.size !== before.size || after.mtimeMs !== before.mtimeMs) { console.error(`Original changed unexpectedly: ${file}`); process.exit(1); }
  manifest[stem.replaceAll('\\', '/')] = entry;
  const webp = entry.variants.filter(v => v.format === 'webp');
  console.log(`${entry.original.file} ${ow}×${oh} → ${targets.map(w => `${w}×${Math.round(oh * w / ow)}`).join(', ')}`);
  console.log(`  srcset="${webp.map(v => `${v.file} ${v.width}w`).join(', ')}" width="${ow}" height="${oh}"`);
}
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'images.json'), JSON.stringify(manifest, null, 2));
console.log(`\n${files.length} originals (unchanged), ${written} variants written, ${skipped} up to date → ${relative('.', out) || '.'}/images.json`);
