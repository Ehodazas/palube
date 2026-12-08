import { BULB_PRICE, CORD_300_EXTRA, MODELS, type ColorId, type ModelId } from '../data/models';
import { fit, suggest } from './fit';
import type { SceneState } from './scene';

const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const form = $<HTMLFormElement>('#parinktys'), base = $('#studija').dataset.base!, stage = $('.scena'), canvas = $<HTMLCanvasElement>('#drobe');
const reducedQ = matchMedia('(prefers-reduced-motion: reduce)');
const s = { model: 'dubuo' as ModelId, size: 0, color: 'vysnine' as ColorId, n: 2, touched: false, bulbs: false, L: 180, W: 90, H: 260, g: 70, mode: 'diena' as SceneState['mode'], kelvin: 2700 as SceneState['kelvin'] };
const eur = (c: number) => `${(c / 100).toLocaleString('lt-LT', { minimumFractionDigits: c % 100 ? 2 : 0 })}\u00a0€`;
const count = (n: number) => ['', 'vienas', 'du', 'trys'][n];
const pcs = (n: number) => (n === 1 ? 'lemputę' : 'lemputes');
let scene: Awaited<ReturnType<typeof import('./scene').createScene>> = null, live: ReturnType<typeof setTimeout>;

// --- valdikliai, priklausantys nuo modelio ---
function options() {
  const m = MODELS[s.model];
  $('#pavadinimas').textContent = m.name; $('#apie').textContent = m.about; $('#spalva-l').textContent = m.colorLabel;
  $('#dydziai').innerHTML = m.sizes.map((z, i) => `<label><input type="radio" name="size" value="${i}" ${i === s.size ? 'checked' : ''}><span>${z.d} cm<small>${eur(z.price)}</small></span></label>`).join('');
  $('#spalvos').innerHTML = m.colors.map((c) => `<label><input type="radio" name="color" value="${c.id}" ${c.id === s.color ? 'checked' : ''}><span><i style="background:${c.hex}"></i>${c.name}</span></label>`).join('');
}
const check = (name: string, v: string | number) => { const e = form.querySelector<HTMLInputElement>(`[name="${name}"][value="${v}"]`); if (e) e.checked = true; };

// --- viena būsena → kaina, rekomendacija, vaizdas ---
function apply(jump = false) {
  const m = MODELS[s.model], z = m.sizes[s.size], best = suggest(s.L, s.W, z.d);
  if (!s.touched && best) { s.n = best; check('n', best); }
  const f = fit({ L: s.L, W: s.W, H: s.H, g: s.g, d: z.d, h: z.h, n: s.n });
  const cordExtra = f.cord === 300 ? CORD_300_EXTRA : 0, total = s.n * (z.price + cordExtra + (s.bulbs ? BULB_PRICE : 0));
  const ok = f.fits && !!f.cord;
  for (const k of ['L', 'W', 'H', 'g'] as const) {
    const r = $<HTMLInputElement>(`#r-${k}`); r.value = String(s[k]); r.setAttribute('aria-valuetext', `${s[k]} cm`); $(`#o-${k}`).textContent = `${s[k]} cm`;
    form.querySelectorAll<HTMLButtonElement>(`[data-step^="${k}:"]`).forEach((b) => { b.disabled = b.dataset.step!.endsWith('-1') ? s[k] <= +r.min : s[k] >= +r.max; });
  }
  const t = $('#tinka'); t.classList.toggle('ne', !ok);
  t.textContent = ok ? `Virš ${s.L} cm stalo tinka ${count(s.n)}` : f.reason || f.cordNote;
  $('#detales').textContent = f.cord ? `Kabinkite ${s.g} cm virš stalo. Reikės ${f.need} cm laido nuo vieno išvado stalo viduryje, dedame ${f.cord} cm${cordExtra ? ` (+${eur(cordExtra)} už vieną)` : ', įskaičiuota'}.` : f.reason ? f.cordNote : 'Sumažinkite tarpą iki stalo arba rinkitės mažesnį šviestuvą.';
  const st = $('#busena'); st.classList.toggle('ne', !ok); st.textContent = ok ? `Tinka ${s.L} cm stalui` : f.fits ? 'Netinka laido ilgis' : `${s.n} vnt. šiam stalui nerekomenduojame`;
  const b = $<HTMLButtonElement>('#pritaikyti'); b.hidden = f.fits || !best || best === s.n; if (best) b.textContent = `Rodyti rekomenduojamą kiekį: ${best}`;
  if (!b.hidden) b.dataset.n = String(best);
  $('#kaina').textContent = eur(total);
  $('#kainos-sudetis').textContent = `${s.n} × ${m.name} ${z.d} cm${cordExtra ? ', ilgas laidas' : ''}${s.bulbs ? ', lemputės' : ''}`;
  $('#lemputes').textContent = `Pridėti ${s.n === 1 ? '' : s.n + ' '}${pcs(s.n)}, ${eur(s.n * BULB_PRICE)}`;
  $('#krepselio-zinute').textContent = '';
  $('#m-g').textContent = `↕ ${s.g} cm`; $('#m-l').textContent = `${s.L} cm`;
  clearTimeout(live); if (!jump) live = setTimeout(() => { $('#skelbti').textContent = `${t.textContent}. ${$('#detales').textContent} Kaina ${eur(total)}.`; }, 700);
  scene?.update({ L: s.L / 100, W: s.W / 100, H: s.H / 100, g: s.g / 100, D: z.d / 100, h: z.h / 100, n: s.n, xs: f.centers.map((x) => x / 100), mode: s.mode, kelvin: s.kelvin, model: s.model, color: s.color }, jump).catch(fallback);
  if (!scene && fell) still();
}

document.addEventListener('input', (e) => {
  const i = e.target as HTMLInputElement, v = i.value;
  switch (i.name) {
    case 'model': { s.model = v as ModelId; if (!MODELS[s.model].colors.some((c) => c.id === s.color)) s.color = 'vysnine'; s.touched = false; options(); break; }
    case 'size': s.size = +v; s.touched = false; break;
    case 'n': s.n = +v; s.touched = true; break;
    case 'color': s.color = v as ColorId; break;
    case 'mode': s.mode = v as SceneState['mode']; break;
    case 'kelvin': s.kelvin = +v as SceneState['kelvin']; break;
    case 'bulbs': s.bulbs = i.checked; break;
    case 'L': case 'W': case 'H': case 'g': s[i.name] = +v; break;
    default: return;
  }
  apply();
});
form.addEventListener('submit', (e) => e.preventDefault());
form.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button'); if (!b) return;
  if (b.dataset.step) { const [k, d] = b.dataset.step.split(':') as ['L' | 'W' | 'H' | 'g', string], r = $<HTMLInputElement>(`#r-${k}`); s[k] = Math.min(+r.max, Math.max(+r.min, s[k] + +d * +r.step)); apply(); if (b.disabled) r.focus(); }
  if (b.id === 'pritaikyti') { s.n = +b.dataset.n!; s.touched = false; check('n', s.n); apply(); $<HTMLInputElement>(`[name="n"][value="${s.n}"]`).focus(); }
  if (b.id === 'i-krepseli') $('#krepselio-zinute').textContent = `Krepšelis bus kuriamas vėliau. Į jį patektų: ${$('#kainos-sudetis').textContent}, ${$('#kaina').textContent}.`;
});

// --- matmenų linijos ir vilkimas ---
const marks = $('.matai'), grabs = [...document.querySelectorAll<HTMLElement>('.griebti')]; let px = 200;
function onFrame(v: { scale: number; top: number; w: number; h: number }, x: Record<string, number>) {
  px = v.scale; const X = (m: number) => v.w / 2 + m * v.scale, Y = (z: number) => (v.top - z) * v.scale, T = 0.75, zb = T + x.g, D = x.D, hh = D * (s.model === 'dubuo' ? 0.533 : 1.09);
  const put = (e: HTMLElement, l: number, t: number, w: number, h: number) => { e.style.transform = `translate(${l.toFixed(1)}px,${t.toFixed(1)}px)`; e.style.width = `${w.toFixed(1)}px`; e.style.height = `${h.toFixed(1)}px`; };
  const last = x[`x${s.n - 1}`], gx = Math.min(X(last + D / 2) + 10, v.w - 92);
  put($('.tarpas'), gx, Y(zb), 2, Math.max(0, Y(T + 0.01) - Y(zb))); const front = 1.4 * (6 / 5.55) - (1.4 - x.L / 2) - 0.015; put($('.ilgis'), X(-front), Y(0.585), 2 * front * v.scale, 2);
  grabs.forEach((e, i) => { e.hidden = i >= s.n; const w = Math.max(48, D * v.scale), h = Math.max(48, hh * v.scale); put(e, X(x[`x${i}`]) - w / 2, Y(zb + hh / 2) - h / 2, w, h); });
}
for (const e of grabs) {
  let y0 = 0, g0 = 0;
  e.addEventListener('pointerdown', (ev) => { e.setPointerCapture(ev.pointerId); y0 = ev.clientY; g0 = s.g; stage.classList.add('tempia'); });
  e.addEventListener('pointermove', (ev) => { if (!e.hasPointerCapture(ev.pointerId)) return; const g = Math.min(90, Math.max(55, Math.round(g0 - ((ev.clientY - y0) / px) * 100))); if (g !== s.g) { s.g = g; $<HTMLInputElement>('#r-g').step = '1'; apply(); } });
  for (const t of ['pointerup', 'pointercancel']) e.addEventListener(t, () => { if (!stage.classList.contains('tempia')) return; stage.classList.remove('tempia'); s.g = Math.round(s.g / 5) * 5; $<HTMLInputElement>('#r-g').step = '5'; apply(); });
}

// --- be WebGL: iš anksto paruošti kadrai ---
let fell = false;
function still() {
  const id = `${base}studija/statinis/${s.model}_${s.color}_${s.mode}`, m = MODELS[s.model];
  $<HTMLImageElement>('#statinis').src = `${id}-m.webp`; document.querySelector('source')!.srcset = `${id}-d.webp`;
  $<HTMLImageElement>('#statinis').alt = `„${m.name}“ šviestuvai virš pavyzdinio 180 cm stalo, ${{ diena: 'diena', prieblanda: 'prieblanda', vakaras: 'vakaras' }[s.mode]}`;
}
function fallback() { scene = null; fell = true; stage.classList.remove('gyva'); marks.hidden = true; $('#be-webgl').hidden = false; still(); }

options(); apply(true);
async function start() {
  try {
    const { createScene } = await import('./scene');
    scene = await createScene(canvas, base, () => reducedQ.matches, (v, x) => { onFrame(v, x); if (!stage.classList.contains('gyva')) { stage.classList.add('gyva'); marks.hidden = false; stage.setAttribute('data-paruosta', ''); } });
    if (!scene) return fallback();
    canvas.addEventListener('scena-dingo', fallback); apply(true); Object.assign(window, { scenosStatistika: scene.stats });
    setTimeout(() => { for (const c of MODELS[s.model].colors) scene?.warm(`${s.model}_${c.id}`); scene?.warm('burbulas_vysnine'); }, 1500);
  } catch (e) { console.warn('Scena nepaleista:', e); fallback(); }
}
// Pirmas vaizdas statinis; drobė paleidžiama, kai puslapis jau įkeltas.
const boot = () => ('requestIdleCallback' in window ? requestIdleCallback(() => start(), { timeout: 1500 }) : setTimeout(start, 200));
document.readyState === 'complete' ? boot() : addEventListener('load', boot);
