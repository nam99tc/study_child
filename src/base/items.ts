import { SECRETS, starsOf } from '../math/secrets';
import { PASS } from '../lib/lesson';
import { BOSSES } from '../art/Boss';
import { PUP_IDS, type Profile, type PupId } from '../lib/store';

export type Item = { id: string; name: string; price: number; /** Width in the yard, in percent of its shorter side. */ size: number } &
  ({ k: 'icon'; icon: string } | { k: 'pup'; pup: PupId } | { k: 'boss'; boss: number } | { k: 'scene'; scene: 1 | 2 | 3; icon: string });
export const SHELVES = ['Đồ chơi', 'Căn cứ', 'Bạn bè', 'Cảnh nền'] as const;
export type Shelf = (typeof SHELVES)[number];

const icon = (name: string, icon: string, price: number, size: number): Item => ({ k: 'icon', id: icon, icon, name, price, size });
const PUP_NAMES: Record<PupId, string> = { bim: 'Bim', mo: 'Mơ', tia: 'Tia', dau: 'Đậu', bo: 'Bơ', cam: 'Cam' };

/** Ids are saved with the child's things, so they never change. */
export const ITEMS: Record<Shelf, Item[]> = {
  'Đồ chơi': [
    icon('Khúc xương', 'bone', 3, 11), icon('Quả bóng', 'soccer-ball', 3, 11), icon('Bóng bay', 'balloon', 3, 15), icon('Gấu bông', 'teddy-bear', 4, 15), icon('Diều', 'kite', 4, 17), icon('Yo-yo', 'yo-yo', 4, 10),
    icon('Bóng rổ', 'basketball', 5, 12), icon('Ván trượt', 'skateboard', 8, 17), icon('Đàn ghi-ta', 'guitar', 8, 19), icon('Trống', 'drum', 8, 17), icon('Xe đạp', 'bicycle', 10, 23), icon('Xe trượt', 'kick-scooter', 10, 21),
    icon('Rô-bốt', 'robot', 15, 21), icon('Đàn phím', 'musical-keyboard', 15, 21), icon('Kính hiển vi', 'microscope', 18, 18), icon('Xe đua', 'racing-car', 25, 28),
  ],
  'Căn cứ': [
    icon('Bông hoa', 'tulip', 3, 13), icon('Hoa hướng dương', 'sunflower', 3, 16), icon('Chậu cây', 'potted-plant', 4, 15), icon('Cây xanh', 'deciduous-tree', 6, 30), icon('Giường êm', 'bed', 8, 23), icon('Bồn tắm', 'bathtub', 8, 23),
    icon('Ti vi', 'television', 10, 19), icon('Lều trại', 'tent', 12, 30), icon('Cầu trượt', 'playground-slide', 15, 30), icon('Người tuyết', 'snowman', 8, 18), icon('Nhà nhỏ', 'house-with-garden', 20, 36), icon('Thuyền buồm', 'sailboat', 15, 27),
    icon('Cầu vồng', 'rainbow', 20, 34), icon('Trực thăng', 'helicopter', 25, 28), icon('Đu quay', 'ferris-wheel', 30, 38), icon('Lâu đài', 'castle', 35, 40), icon('Tên lửa', 'rocket', 35, 30), icon('Cúp vàng', 'trophy', 40, 19),
  ],
  'Bạn bè': [
    ...PUP_IDS.map((pup): Item => ({ k: 'pup', id: `pup-${pup}`, pup, name: PUP_NAMES[pup], price: 12, size: 23 })),
    ...BOSSES.map((b, boss): Item => ({ k: 'boss', id: `boss-${boss}`, boss, name: b.name, price: 0, size: 23 })),
    icon('Gà con', 'baby-chick', 5, 11), icon('Thỏ', 'rabbit', 8, 16), icon('Rùa', 'turtle', 8, 16), icon('Kì lân', 'unicorn', 25, 24), icon('Khủng long', 't-rex', 30, 34),
  ],
  'Cảnh nền': [
    { k: 'scene', id: 'scene-1', scene: 1, icon: 'sunflower', name: 'Đồng cỏ', price: 0, size: 0 },
    { k: 'scene', id: 'scene-2', scene: 2, icon: 'beach-with-umbrella', name: 'Bãi biển', price: 20, size: 0 },
    { k: 'scene', id: 'scene-3', scene: 3, icon: 'milky-way', name: 'Vũ trụ', price: 20, size: 0 },
  ],
};
export const ALL_ITEMS = SHELVES.flatMap((s) => ITEMS[s]);
const byId = new Map(ALL_ITEMS.map((i) => [i.id, i]));
export const itemOf = (id: string) => byId.get(id);

/** Passed chapter challenges, each as its place in the class: the boss of that place is now a friend. */
const beaten = (p: Profile) => Object.entries(p.checks).flatMap(([id, n]) => { const m = id.match(/^[cm]\d-(\d)$/); return m && n >= PASS ? [Number(m[1])] : []; });
export const friends = (p: Profile) => new Set(beaten(p).map((n) => n % BOSSES.length));

/** For each level above the first that is passed with three stars. */
export const LEVEL_BONES = 2;
/** Bones are worked out from what the child has done, and every part of it can only grow. Stars are never spent. */
export function earned(p: Profile): number {
  const stars = Object.values(p.stars).reduce((a, b) => a + b, 0);
  const tricks = SECRETS.reduce((n, s) => n + starsOf(s.course, p.records[s.id] ?? 0), 0);
  const magic = Object.entries(p.records).filter(([id]) => id.startsWith('ao-')).reduce((n, [, x]) => n + Math.min(x, 2), 0);
  const levels = Object.values(p.tiers).reduce((n, t) => n + LEVEL_BONES * Math.max(0, t - 1), 0);
  return stars + levels + tricks + magic + 2 * p.days.length + 5 * beaten(p).length;
}
export const balance = (p: Profile) => Math.max(0, earned(p) - Object.values(p.base.paid).reduce((a, b) => a + b, 0));
export const owns = (p: Profile, i: Item) => (i.k === 'boss' ? friends(p).has(i.boss) : i.price === 0 || (i.k === 'pup' && i.pup === p.pup) || i.id in p.base.paid);
