import { test, expect } from '@playwright/test';
import { computed, atom } from 'nanostores';
test('TypeScript + Nano Stores run without a browser @fixture-store', () => {
  const a = atom<number>(2); expect(computed(a, n => n * 2).get()).toBe(4);
});
