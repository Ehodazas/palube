# Vaizdų ir studijos sluoksnių kūrimas

Vykdoma tik kūrimo metu; į svetainę patenka `public/studija` ir `public/img/bandymas`.

1. „Blender 4.5.9 LTS“ (`blender-4.5.9-windows-x64.zip` iš download.blender.org) išskleisti į `.tools/blender-unz/`. Sistemoje nediegiama.
2. `node scripts/render/fetch-assets.mjs` – „Poly Haven“ CC0 žaliavos (43 MB).
3. `bash scripts/render/run.sh` – visa renderių eilė (apie 2 val. šiame nešiojamajame). Baigti darbai praleidžiami; norint perskaičiuoti, ištrinti jo žymą `.tools/out/ok/`.
4. `blender -b -P scripts/render/pack.py`, tada `node scripts/render/pack.mjs` – tekstūros ir nuotraukos.
5. `blender -b -P scripts/render/calibrate.py` – šeiderio koeficientai; reikšmės perrašomos į `CAL` (`src/studio/scene.ts`).
6. `npm run build`, `npm run preview`, `node scripts/render/static.mjs`, vėl `npm run build` – statiniai kadrai.

`lib.py` – šviestuvų profiliai, medžiagos, tonų kreivė (ta pati ir šeideryje). `room.py` – valgomasis. `product.py` – produktų kadrai.
