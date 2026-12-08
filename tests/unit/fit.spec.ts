import { expect, test } from '@playwright/test';
import { fit, suggest } from '../../src/studio/fit';

// Kontroliniai pavyzdžiai iš DESIGN.md 7 skyriaus (W 90, T 75, g 70, vienas išvadas viduryje).
const base = { W: 90, g: 70 };
test.describe('fit() prototype logic', () => {
  for (const [name, i, n, need, cord] of [
    ['180/260 Dubuo 60', { L: 180, H: 260, d: 60, h: 32 }, 1, 83, 100],
    ['180/260 Dubuo 45', { L: 180, H: 260, d: 45, h: 24 }, 2, 136, 150],
    ['180/320 Lėkštė 50', { L: 180, H: 320, d: 50, h: 14 }, 2, 206, 300],
    ['140/260 Dubuo 45', { L: 140, H: 260, d: 45, h: 24 }, 1, 91, 100],
  ] as const) test(name, () => {
    expect(suggest(i.L, 90, i.d)).toBe(n);
    const r = fit({ ...base, ...i, n });
    expect(r).toMatchObject({ fits: true, need, cord });
  });
  test('too wide for a narrow table gives the reason', () => {
    const r = fit({ L: 120, W: 80, H: 260, g: 70, d: 60, h: 32, n: 1 });
    expect(r.fits).toBe(false); expect(r.suggested).toBeNull(); expect(r.reason).toContain('10 cm');
  });
  test('impossible height returns an explanation, not a cord', () => {
    const r = fit({ L: 180, W: 90, H: 170, g: 90, d: 45, h: 24, n: 1 });
    expect(r.cord).toBeNull(); expect(r.cordNote).not.toBe('');
  });
  test('two lamps are centred and symmetric', () => expect(fit({ ...base, L: 180, H: 260, d: 45, h: 24, n: 2 }).centers).toEqual([-45, 45]));
});
