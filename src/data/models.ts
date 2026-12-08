// 1 etapo prototipas: du modeliai. Visas asortimentas (products.ts) – 2 etape. Kainos centais, išgalvotos [DEMO].
export type ModelId = 'dubuo' | 'burbulas';
export type ColorId = 'vysnine' | 'sviestine' | 'grafito';
export interface Size { d: number; h: number; price: number }
export interface Model { id: ModelId; name: string; about: string; sizes: Size[]; colorLabel: string; colors: { id: ColorId; name: string; hex: string }[] }

export const MODELS: Record<ModelId, Model> = {
  dubuo: {
    id: 'dubuo', name: 'Dubuo', about: 'Metalinis gaubtas, šviečia tik žemyn.',
    sizes: [{ d: 45, h: 24, price: 14900 }, { d: 60, h: 32, price: 21900 }],
    colorLabel: 'Gaubto spalva',
    colors: [{ id: 'vysnine', name: 'vyšninė', hex: '#7a1230' }, { id: 'sviestine', name: 'sviestinė', hex: '#e6cf94' }, { id: 'grafito', name: 'grafito', hex: '#33363b' }],
  },
  burbulas: {
    id: 'burbulas', name: 'Burbulas', about: 'Opalinis stiklas, šviečia į visas puses.',
    sizes: [{ d: 22, h: 24, price: 9900 }, { d: 30, h: 32.7, price: 12900 }],
    colorLabel: 'Laikiklio spalva',
    colors: [{ id: 'vysnine', name: 'vyšninė', hex: '#7a1230' }, { id: 'grafito', name: 'grafito', hex: '#33363b' }],
  },
};
export const CORDS = [100, 150, 200, 300] as const;
export const CORD_300_EXTRA = 1500;
export const BULB_PRICE = 900;
