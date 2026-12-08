// Atsisiunčia CC0 žaliavas iš polyhaven.org į .tools/assets (MD5 tikrinama).
import { mkdir, writeFile, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const out = fileURLToPath(new URL('../../.tools/assets/', import.meta.url));
const textures = { laminate_floor_02: '2k', oak_veneer_01: '2k', painted_plaster_wall: '2k', rough_linen: '1k' };
const models = { modern_wooden_cabinet: '2k', ceramic_vase_01: '1k', ceramic_vase_02: '1k', ceramic_vase_04: '1k', food_pears_asian_01: '1k', wooden_bowl_01: '1k', hanging_picture_frame_01: '1k' };
const headers = { 'user-agent': 'asset-fetch' };
let total = 0;

async function save(file, { url, md5, size }) {
  const target = path.resolve(out, file);
  if (!target.startsWith(path.resolve(out))) throw new Error(`Kelias už aplanko: ${file}`);
  total += size;
  try { await access(target); return; } catch { /* siunčiam */ }
  const data = Buffer.from(await (await fetch(url, { headers })).arrayBuffer());
  if (createHash('md5').update(data).digest('hex') !== md5) throw new Error(`MD5 nesutampa: ${file}`);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, data);
}
const info = async (id) => (await fetch(`https://api.polyhaven.com/files/${id}`, { headers })).json();

for (const [id, res] of Object.entries(textures)) {
  const f = await info(id);
  for (const [map, key] of [['Diffuse', 'diff'], ['Rough', 'rough'], ['nor_gl', 'nor']]) await save(`${id}/${key}.jpg`, f[map][res].jpg);
}
for (const [id, res] of Object.entries(models)) {
  const g = (await info(id)).gltf[res].gltf;
  await save(`${id}/${id}.gltf`, g);
  for (const [file, meta] of Object.entries(g.include)) await save(`${id}/${file}`, meta);
}
console.log(`Žaliavos: ${(total / 1e6).toFixed(0)} MB, ${out}`);
