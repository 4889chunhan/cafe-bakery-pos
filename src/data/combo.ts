import type { JuiceFlavor, L10n, Temp } from './types';

export const COMBO_PRICE = 895;
export const COMBO_SIZE = 16;

export interface ComboEntree {
  id: string;
  name: L10n;
  emoji: string;
  /** Stock consumed. '2 Donuts' uses the two chosen donut flavors instead. */
  recipe: string[];
  donuts?: boolean;
}

export interface ComboDrink {
  id: string;
  name: L10n;
  emoji: string;
  recipe: string[];
  temps?: Temp[];
  juice?: boolean;
}

/** docs/menu-items.md §1 — Entree column */
export const COMBO_ENTREES: ComboEntree[] = [
  { id: 'c-2donuts', name: { en: '2 Donuts', zh: '甜甜圈兩個' }, emoji: '🍩', recipe: [], donuts: true },
  { id: 'c-bagel', name: { en: 'Bagel w/ Cream Cheese', zh: '貝果佐奶油乳酪' }, emoji: '🥯', recipe: ['bagel-plain', 'creamcheese'] },
  { id: 'c-cinnamonroll', name: { en: 'Cinnamon Roll', zh: '肉桂捲' }, emoji: '🌀', recipe: ['cinnamonroll'] },
  { id: 'c-chococroissant', name: { en: 'Chocolate Croissant', zh: '巧克力可頌' }, emoji: '🥐', recipe: ['chococroissant'] },
  { id: 'c-croissant', name: { en: 'Plain Croissant', zh: '原味可頌' }, emoji: '🥐', recipe: ['croissant'] },
  { id: 'c-spinachfeta', name: { en: 'Spinach Feta Bistro', zh: '菠菜菲達起司酥' }, emoji: '🥬', recipe: ['spinachfeta'] },
  { id: 'c-hamcheese', name: { en: 'Ham & Cheese Croissant', zh: '火腿起司可頌' }, emoji: '🥪', recipe: ['hamcheese'] },
  { id: 'c-baconegg', name: { en: 'Bacon, Egg & Cheese Croissant', zh: '培根蛋起司可頌' }, emoji: '🥓', recipe: ['baconegg'] },
  { id: 'c-spinachricotta', name: { en: 'Spinach Ricotta Croissant', zh: '菠菜瑞可塔可頌' }, emoji: '🥐', recipe: ['spinachricotta'] },
  { id: 'c-cherrydanish', name: { en: 'Cherry Cheesecake Danish', zh: '櫻桃起司丹麥' }, emoji: '🍒', recipe: ['cherrydanish'] },
  { id: 'c-coffeecake', name: { en: 'Coffee Cake', zh: '咖啡蛋糕' }, emoji: '🍰', recipe: ['coffeecake'] },
];

/** docs/menu-items.md §1 — Drink column (no espresso) */
export const COMBO_DRINKS: ComboDrink[] = [
  { id: 'c-coldbrew', name: { en: 'Cold Brew', zh: '冷萃咖啡' }, emoji: '🧊', recipe: ['coldbrew'], temps: ['iced'] },
  { id: 'c-brew', name: { en: 'Hot Brew Coffee', zh: '滴濾咖啡' }, emoji: '☕', recipe: ['drip'], temps: ['hot', 'iced'] },
  { id: 'c-water', name: { en: 'Water Bottle', zh: '瓶裝水' }, emoji: '💧', recipe: ['water'] },
  { id: 'c-greentea', name: { en: 'Green Tea', zh: '綠茶' }, emoji: '🍵', recipe: ['tea-jasmine'], temps: ['hot', 'iced'] },
  { id: 'c-blacktea', name: { en: 'Black Tea', zh: '紅茶' }, emoji: '🫖', recipe: ['tea-black'], temps: ['hot', 'iced'] },
  { id: 'c-herbal', name: { en: 'Herbal Tea', zh: '花草茶' }, emoji: '🌿', recipe: ['tea-herbal'], temps: ['hot', 'iced'] },
  { id: 'c-juice', name: { en: 'Juice', zh: '果汁' }, emoji: '🧃', recipe: [], juice: true },
];

export const JUICE_FLAVORS: { id: JuiceFlavor; name: L10n; stock: string }[] = [
  { id: 'apple', name: { en: 'Apple', zh: '蘋果' }, stock: 'juice-apple' },
  { id: 'orange', name: { en: 'Orange', zh: '柳橙' }, stock: 'juice-orange' },
  { id: 'cranberry', name: { en: 'Cranberry', zh: '蔓越莓' }, stock: 'juice-cranberry' },
];

export const FRUIT_CUP = { id: 'fruitcup', name: { en: 'Fruit Cup', zh: '水果杯' }, emoji: '🍇', recipe: ['fruitcup'] };

export const DONUT_IDS = ['donut-choc', 'donut-vanilla', 'donut-yogurt', 'donut-sprinkle'];

export const COMBO_ENTREE_BY_ID = Object.fromEntries(COMBO_ENTREES.map((e) => [e.id, e]));
export const COMBO_DRINK_BY_ID = Object.fromEntries(COMBO_DRINKS.map((d) => [d.id, d]));
