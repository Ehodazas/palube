// Iš veikiančios studijos nufotografuoja pradinius kadrus (LCP ir atsarginis vaizdas be WebGL). Reikia: npm run build && npm run preview.
import { chromium } from '@playwright/test'; import sharp from 'sharp'; import { mkdir } from 'node:fs/promises';
await mkdir('public/studija/statinis', { recursive: true }); const b = await chromium.launch();
for (const [k, w, h, dpr] of [['m', 390, 338, 2], ['d', 1440, 900, 1]]) {
  const p = await b.newPage({ viewport: { width: w, height: k === 'm' ? 844 : h }, deviceScaleFactor: dpr, reducedMotion: 'reduce' });
  await p.goto('http://127.0.0.1:4322/palube/prototipas/'); await p.waitForSelector('.gyva', { timeout: 60000 }); await p.addStyleTag({ content: '.matai{display:none!important}' });
  const pick = (n, v) => p.evaluate(([n, v]) => { const e = document.querySelector(`[name="${n}"][value="${v}"]`); e.checked = true; e.dispatchEvent(new Event('input', { bubbles: true })); }, [n, v]);
  for (const [m, cs] of [['dubuo', ['vysnine', 'sviestine', 'grafito']], ['burbulas', ['vysnine', 'grafito']]]) { await pick('model', m); await pick('size', m === 'burbulas' ? 1 : 0); for (const c of cs) { await pick('color', c); for (const t of ['diena', 'prieblanda', 'vakaras']) {
    await pick('mode', t); await p.waitForTimeout(900);
    await sharp(await p.locator('.scena').screenshot()).webp({ quality: 80, effort: 6 }).toFile(`public/studija/statinis/${m}_${c}_${t}-${k}.webp`); } } }
  await p.close();
} await b.close();
