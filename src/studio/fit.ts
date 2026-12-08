// Tinkamumo logika (DESIGN.md, 7 skyrius). Gryna funkcija: nežino apie naršyklę, Astro ir krepšelį. Matai – cm.
import { CORDS } from '../data/models';

export interface FitInput {
  L: number; W: number; H: number;   // stalo ilgis, plotis, lubų aukštis
  T?: number; g: number;             // stalo aukštis, tarpas nuo stalviršio iki šviestuvo
  d: number; h: number; n: number;   // šviestuvo plotis, aukštis, kiekis
  p?: number; separate?: boolean;    // išvado nuokrypis nuo stalo vidurio; atskiri išvadai
}
export interface FitResult {
  fits: boolean; reason: string; suggested: number | null;
  centers: number[]; need: number; cord: number | null; cordNote: string;
}
export const MAX_COUNT = 3;

export const centers = (L: number, n: number) => Array.from({ length: n }, (_, i) => L * ((i + 0.5) / n - 0.5));

/** Kodėl kiekis n netinka; tuščia eilutė – tinka. */
export function problem(L: number, W: number, d: number, n: number): string {
  const r = Math.round;
  if (d > W - 30) return `Per platus: iki stalo krašto liktų ${r((W - d) / 2)} cm, rekomenduojame bent 15 cm.`;
  if (n > 1 && L / n - d < 20) return `Per ankšta: tarp šviestuvų liktų ${Math.max(0, r(L / n - d))} cm, rekomenduojame bent 20 cm.`;
  const c = (((n - 1) / n) * L + d) / L;
  if (c < 0.3) return n === 1 ? 'Tokiam ilgam stalui vieno per mažai.' : `Šiam stalui ${n} per mažai.`;
  if (c > 0.8) return 'Užimtų beveik visą stalo ilgį.';
  return '';
}

export function suggest(L: number, W: number, d: number): number | null {
  for (let n = 1; n <= MAX_COUNT; n++) if (!problem(L, W, d, n)) return n;
  return null;
}

export function fit(i: FitInput): FitResult {
  const T = i.T ?? 75, p = i.p ?? 0;
  const xs = centers(i.L, i.n), reason = problem(i.L, i.W, i.d, i.n);
  const drop = i.H - T - i.g - i.h;
  const need = Math.round(drop + (i.separate ? 0 : Math.max(...xs.map((x) => Math.abs(x - p)))));
  let cord: number | null = null, cordNote = '';
  if (drop < 0) cordNote = 'Šviestuvas tokiame aukštyje netilptų po lubomis.';
  else { cord = CORDS.find((c) => c >= need) ?? null; if (!cord) cordNote = `Reikėtų ${need} cm laido, ilgiausias yra 300 cm.`; }
  return { fits: !reason, reason, suggested: suggest(i.L, i.W, i.d), centers: xs, need, cord, cordNote };
}
