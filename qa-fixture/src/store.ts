import { persistentAtom } from '@nanostores/persistent';
import { computed } from 'nanostores';
export const $count = persistentAtom<number>('qa-fixture:count', 0, { encode: String, decode: v => Number(v) || 0 });
export const $double = computed($count, n => n * 2);
