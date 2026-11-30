import type { L10n } from './types';

export type StockGroup =
  | 'coffee'
  | 'milk'
  | 'syrup'
  | 'sauce'
  | 'tea'
  | 'fruit'
  | 'boba'
  | 'other'
  | 'pastry';

export interface StockUnit {
  id: string;
  name: L10n;
  group: StockGroup;
  max: number;
}

export const DRINK_MAX = 20;
export const PASTRY_MAX = 12;

const d = (id: string, group: StockGroup, en: string, zh: string): StockUnit => ({
  id,
  group,
  name: { en, zh },
  max: DRINK_MAX,
});

/** Drink ingredients — docs/menu-items.md §6.1 */
export const DRINK_STOCK: StockUnit[] = [
  d('espresso', 'coffee', 'Espresso Beans', '濃縮咖啡豆'),
  d('drip', 'coffee', 'Drip Coffee', '滴濾咖啡'),
  d('coldbrew', 'coffee', 'Cold Brew Concentrate', '冷萃咖啡液'),
  d('milk-2', 'milk', '2% Milk', '低脂牛奶 2%'),
  d('milk-whole', 'milk', 'Whole Milk', '全脂牛奶'),
  d('milk-skim', 'milk', 'Skim Milk', '脫脂牛奶'),
  d('milk-soy', 'milk', 'Soy Milk', '豆奶'),
  d('milk-almond', 'milk', 'Almond Milk', '杏仁奶'),
  d('milk-oat', 'milk', 'Oat Milk', '燕麥奶'),
  d('syrup-vanilla', 'syrup', 'Vanilla Syrup', '香草糖漿'),
  d('syrup-caramel', 'syrup', 'Caramel Syrup', '焦糖糖漿'),
  d('syrup-cane', 'syrup', 'Cane Sugar', '蔗糖'),
  d('syrup-lavender', 'syrup', 'Lavender Syrup', '薰衣草糖漿'),
  d('syrup-sfvanilla', 'syrup', 'SF Vanilla Syrup', '無糖香草糖漿'),
  d('syrup-pumpkin', 'syrup', 'Pumpkin Spice Syrup', '南瓜香料糖漿'),
  d('sauce-choc', 'sauce', 'Chocolate Sauce', '巧克力醬'),
  d('sauce-white', 'sauce', 'White Chocolate Sauce', '白巧克力醬'),
  d('tea-black', 'tea', 'Black Tea', '紅茶葉'),
  d('tea-jasmine', 'tea', 'Jasmine Green Tea', '茉莉綠茶葉'),
  d('tea-herbal', 'tea', 'Herbal Tea', '花草茶'),
  d('matcha', 'tea', 'Matcha Powder', '抹茶粉'),
  d('chai', 'tea', 'Chai Concentrate', '印度香料茶液'),
  d('thai', 'tea', 'Thai Tea', '泰式茶'),
  d('taro', 'tea', 'Taro Powder', '芋頭粉'),
  d('lemonade', 'fruit', 'Lemonade Base', '檸檬汁基底'),
  d('dragonfruit', 'fruit', 'Dragon Fruit Base', '火龍果基底'),
  d('juice-apple', 'fruit', 'Apple Juice', '蘋果汁'),
  d('juice-orange', 'fruit', 'Orange Juice', '柳橙汁'),
  d('juice-cranberry', 'fruit', 'Cranberry Juice', '蔓越莓汁'),
  d('fruitcup', 'fruit', 'Fruit Cup', '水果杯'),
  d('boba-tapioca', 'boba', 'Tapioca Pearls', '珍珠'),
  d('boba-strawberry', 'boba', 'Strawberry Popping', '草莓爆爆珠'),
  d('boba-mango', 'boba', 'Mango Popping', '芒果爆爆珠'),
  d('water', 'other', 'Water Bottle', '瓶裝水'),
  d('creamcheese', 'other', 'Cream Cheese', '奶油乳酪'),
];

export const STOCK_GROUP_NAMES: Record<StockGroup, L10n> = {
  coffee: { en: 'Coffee', zh: '咖啡' },
  milk: { en: 'Milk', zh: '牛奶' },
  syrup: { en: 'Syrup', zh: '糖漿' },
  sauce: { en: 'Sauce', zh: '醬料' },
  tea: { en: 'Tea', zh: '茶類' },
  fruit: { en: 'Fruit & Juice', zh: '水果與果汁' },
  boba: { en: 'Boba', zh: '珍珠' },
  other: { en: 'Other', zh: '其他' },
  pastry: { en: 'Pastry Case', zh: '點心櫃' },
};
