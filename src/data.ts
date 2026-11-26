export type Cat = 'Nasi' | 'Roti' | 'Snack' | 'Minuman';
export type Food = { id: string; name: string; shop: string; shopId: string; price: number; old: number; cat: Cat; tint: string; desc: string; stock: number; rating: number; ratingCount: number };

// Diisi dari server (lihat store.tsx). Array diubah di tempat agar semua layar membaca data terbaru.
export const FOODS: Food[] = [];
export const setFoods = (list: Food[]) => { FOODS.splice(0, FOODS.length, ...list); };

const MISSING: Food = { id: '0', name: 'Makanan', shop: '', shopId: '0', price: 0, old: 0, cat: 'Nasi', tint: '#E4F2E8', desc: '', stock: 0, rating: 0, ratingCount: 0 };
export const byId = (id: string): Food => FOODS.find(f => f.id === id) ?? { ...MISSING, id };
export const disc = (f: Food) => (f.old ? Math.round((1 - f.price / f.old) * 100) : 0);
export const rating = (shop: string) => FOODS.find(f => f.shop === shop)?.rating ?? 0;
