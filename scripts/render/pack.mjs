// PNG → WebP studijai (public/studija) ir AVIF/WebP nuotraukos (public/img/bandymas).
import sharp from 'sharp';
import { mkdir, readdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const dir = (p) => fileURLToPath(new URL(`../../${p}/`, import.meta.url));
const pk = dir('.tools/out/pack'), out = dir('public/studija'), src = dir('.tools/out'), img = dir('public/img/bandymas');
await mkdir(out, { recursive: true }); await mkdir(img, { recursive: true });
for (const f of (await readdir(pk)).filter((x) => x.endsWith('.png'))) {
  const n = f.slice(0, -4), s = sharp(pk + f).removeAlpha();
  if (n.endsWith('-g')) await s.webp({ nearLossless: true, quality: 70, effort: 6 }).toFile(`${out}${n}.webp`);
  else {
    await s.webp({ quality: 92, effort: 6, smartSubsample: true }).toFile(`${out}${n}.webp`);
  }
}
for (const f of (await readdir(src)).filter((x) => /^(prod|scena)_.*\.png$/.test(x))) {
  const n = f.slice(0, -4).replaceAll('_', '-');
  await sharp(src + f).removeAlpha().avif({ quality: 62, effort: 5 }).toFile(`${img}${n}.avif`);
  await sharp(src + f).removeAlpha().webp({ quality: 84 }).toFile(`${img}${n}.webp`);
}
for (const m of ['dubuo', 'burbulas']) { // miniatiūros modelio pasirinkimui
  const f = `${src}prod_${m}_trys-ketvirciai_vysnine.png`, { width: w, height: h } = await sharp(f).metadata();
  await sharp(f).removeAlpha().extract({ left: Math.round(w * .08), top: Math.round(h * .5 - w * .42), width: Math.round(w * .84), height: Math.round(w * .84) }).resize(176).webp({ quality: 82 }).toFile(`${img}mini-${m}.webp`);
}
for (const d of [out, img]) for (const f of await readdir(d)) console.log(f, Math.round((await stat(d + f)).size / 1024) + ' KB');
