import type { DrinkSpec, Group, MenuItem, MilkRule, Temp } from './types';
import { DRINK_STOCK, PASTRY_MAX, type StockUnit } from './stock';

const HOT_ICED: Temp[] = ['hot', 'iced'];
const HOT: Temp[] = ['hot'];
const ICED: Temp[] = ['iced'];

const usd = (n: number) => Math.round(n * 100);
const p3 = (a: number, b: number, c: number): [number, number, number] => [usd(a), usd(b), usd(c)];

function drink(
  id: string,
  en: string,
  zh: string,
  category: 'coffee' | 'milktea' | 'seasonal',
  group: Group,
  prices: [number, number, number],
  temps: Temp[],
  milk: MilkRule,
  recipe: string[],
  emoji: string,
  extra: Partial<DrinkSpec> & { seasonal?: number[] } = {},
): MenuItem {
  const { seasonal, ...spec } = extra;
  return {
    id,
    name: { en, zh },
    category,
    group,
    kind: 'drink',
    drink: {
      prices,
      temps,
      milk,
      addon: category === 'milktea' ? 'boba' : 'shot',
      espresso: recipe.includes('espresso'),
      customizable: group === 'brewed' || group === 'espresso' || (group === 'seasonal-drink' && milk !== 'none'),
      ...spec,
    },
    recipe,
    emoji,
    seasonal,
  };
}

function pastry(
  id: string,
  en: string,
  zh: string,
  group: Group,
  price: number,
  emoji: string,
  extra: { seasonal?: number[]; creamCheese?: boolean } = {},
): MenuItem {
  return {
    id,
    name: { en, zh },
    category: extra.seasonal ? 'seasonal' : 'pastry',
    group,
    kind: 'pastry',
    price: usd(price),
    recipe: [id],
    emoji,
    ...extra,
  };
}

/** docs/menu-items.md §2 Coffee & Tea */
const COFFEE: MenuItem[] = [
  drink('brewed', 'Brewed Coffee', '美式滴濾咖啡', 'coffee', 'brewed', p3(2.45, 2.75, 2.95), HOT_ICED, 'optional', ['drip'], '☕'),
  drink('coldbrew', 'Cold Brew', '冷萃咖啡', 'coffee', 'brewed', p3(3.75, 4.15, 4.55), ICED, 'optional', ['coldbrew'], '🧊'),
  drink('americano', 'Americano', '美式咖啡', 'coffee', 'espresso', p3(3.25, 3.65, 3.95), HOT_ICED, 'optional', ['espresso'], '☕'),
  drink('latte', 'Latte', '拿鐵', 'coffee', 'espresso', p3(4.25, 4.75, 5.25), HOT_ICED, 'required', ['espresso'], '☕'),
  drink('cappuccino', 'Cappuccino', '卡布奇諾', 'coffee', 'espresso', p3(4.25, 4.75, 5.25), HOT, 'required', ['espresso'], '☕'),
  drink('macchiato', 'Caramel Macchiato', '焦糖瑪奇朵', 'coffee', 'espresso', p3(4.95, 5.45, 5.95), HOT_ICED, 'required', ['espresso', 'syrup-vanilla', 'syrup-caramel'], '🍮'),
  drink('mocha', 'Mocha', '摩卡', 'coffee', 'espresso', p3(4.75, 5.25, 5.75), HOT_ICED, 'required', ['espresso', 'sauce-choc'], '🍫'),
  drink('whitemocha', 'White Mocha', '白摩卡', 'coffee', 'espresso', p3(4.95, 5.45, 5.95), HOT_ICED, 'required', ['espresso', 'sauce-white'], '🤍'),
  drink('matcha', 'Matcha Latte', '抹茶拿鐵', 'coffee', 'tea', p3(4.75, 5.25, 5.75), HOT_ICED, 'required', ['matcha'], '🍵', { customizable: true }),
  drink('chai', 'Chai Latte', '印度香料拿鐵', 'coffee', 'tea', p3(4.45, 4.95, 5.45), HOT_ICED, 'required', ['chai'], '🫖', { customizable: true }),
  drink('jasmine', 'Jasmine Green Tea', '茉莉綠茶', 'coffee', 'tea', p3(2.75, 3.15, 3.45), HOT_ICED, 'none', ['tea-jasmine'], '🍵'),
  drink('blacktea', 'Black Tea', '紅茶', 'coffee', 'tea', p3(2.75, 3.15, 3.45), HOT_ICED, 'optional', ['tea-black'], '🫖'),
  drink('herbal', 'Herbal Tea', '花草茶', 'coffee', 'tea', p3(2.75, 3.15, 3.45), HOT_ICED, 'none', ['tea-herbal'], '🌿'),
  drink('lemonade', 'Lemonade', '檸檬水', 'coffee', 'tea', p3(3.25, 3.65, 3.95), ICED, 'none', ['lemonade'], '🍋'),
];

/** docs/menu-items.md §3 Milk Tea & Refreshers */
const MILKTEA: MenuItem[] = [
  drink('classicmt', 'Classic Milk Tea', '經典奶茶', 'milktea', 'milktea', p3(4.5, 5.0, 5.5), HOT_ICED, 'required', ['tea-black'], '🧋'),
  drink('taromt', 'Taro Milk Tea', '芋頭奶茶', 'milktea', 'milktea', p3(4.95, 5.45, 5.95), HOT_ICED, 'required', ['taro'], '🟣'),
  drink('thaimt', 'Thai Milk Tea', '泰式奶茶', 'milktea', 'milktea', p3(4.95, 5.45, 5.95), ICED, 'required', ['thai'], '🧡'),
  drink('greentea', 'Green Tea', '綠茶', 'milktea', 'refresher', p3(3.95, 4.45, 4.95), HOT_ICED, 'none', ['tea-jasmine'], '🍃'),
  drink('dragonlem', 'Dragon Fruit Lemonade', '火龍果檸檬飲', 'milktea', 'refresher', p3(4.75, 5.25, 5.75), ICED, 'none', ['dragonfruit', 'lemonade'], '🐉'),
  drink('hoosierlem', 'Hoosier Lemonade', 'Hoosier 檸檬飲', 'milktea', 'refresher', p3(4.5, 5.0, 5.5), ICED, 'none', ['lemonade', 'juice-cranberry'], '❤️'),
];

/** docs/menu-items.md §4 Pastries */
const PASTRIES: MenuItem[] = [
  pastry('cinnamonroll', 'Cinnamon Roll', '肉桂捲', 'bakery', 3.75, '🌀'),
  pastry('chococroissant', 'Chocolate Croissant', '巧克力可頌', 'bakery', 3.95, '🥐'),
  pastry('croissant', 'Plain Croissant', '原味可頌', 'bakery', 3.25, '🥐'),
  pastry('spinachfeta', 'Spinach Feta Bistro', '菠菜菲達起司酥', 'bakery', 4.95, '🥬'),
  pastry('hamcheese', 'Ham & Cheese Croissant', '火腿起司可頌', 'bakery', 5.25, '🥪'),
  pastry('baconegg', 'Bacon, Egg & Cheese Croissant', '培根蛋起司可頌', 'bakery', 5.75, '🥓'),
  pastry('spinachricotta', 'Spinach Ricotta Croissant', '菠菜瑞可塔可頌', 'bakery', 4.95, '🥐'),
  pastry('cherrydanish', 'Cherry Cheesecake Danish', '櫻桃起司丹麥', 'bakery', 3.95, '🍒'),
  pastry('strawdanish', 'Strawberry Danish', '草莓丹麥', 'bakery', 3.75, '🍓'),
  pastry('coffeecake', 'Coffee Cake', '咖啡蛋糕', 'bakery', 3.45, '🍰'),
  pastry('chocmuffin', 'Double Chocolate Muffin', '雙倍巧克力馬芬', 'bakery', 3.45, '🧁'),
  pastry('applemuffin', 'Apple Crumb Muffin', '蘋果酥粒馬芬', 'bakery', 3.45, '🍎'),
  pastry('strawturnover', 'Strawberry Turnover', '草莓酥派', 'bakery', 3.65, '🥟'),
  pastry('pumpkinbread', 'Pumpkin Bread', '南瓜磅蛋糕', 'bakery', 3.25, '🎃'),
  pastry('bananabread', 'Banana Bread', '香蕉磅蛋糕', 'bakery', 3.25, '🍌'),
  pastry('donut-choc', 'Chocolate Donut', '巧克力甜甜圈', 'donut', 1.75, '🍩'),
  pastry('donut-vanilla', 'Vanilla Donut', '香草甜甜圈', 'donut', 1.75, '🍩'),
  pastry('donut-yogurt', 'Yogurt Cake Donut', '優格蛋糕甜甜圈', 'donut', 1.75, '🍩'),
  pastry('donut-sprinkle', 'Sprinkle Donut', '彩糖甜甜圈', 'donut', 1.75, '🍩'),
  pastry('bagel-plain', 'Plain Bagel', '原味貝果', 'bagel', 2.75, '🥯', { creamCheese: true }),
  pastry('bagel-cheddar', 'Cheddar Cheese Bagel', '切達起司貝果', 'bagel', 2.75, '🥯', { creamCheese: true }),
  pastry('bagel-everything', 'Everything Bagel', '綜合口味貝果', 'bagel', 2.75, '🥯', { creamCheese: true }),
  pastry('bagel-grain', 'Grain Bagel', '雜糧貝果', 'bagel', 2.75, '🥯', { creamCheese: true }),
  pastry('cookie-chewy', 'Special Chewy Cookie', '特製軟餅乾', 'cookie', 2.25, '🍪'),
  pastry('cookie-chocchip', 'Chocolate Chip Cookie', '巧克力豆餅乾', 'cookie', 2.25, '🍪'),
  pastry('cookie-brownbutter', 'Brown Butter Cookie', '焦香奶油餅乾', 'cookie', 2.5, '🍪'),
  pastry('cookie-pb', 'Peanut Butter Cookie', '花生醬餅乾', 'cookie', 2.25, '🥜'),
  pastry('cookie-iu', 'IU Sugar Cookie', 'IU 糖霜餅乾', 'cookie', 2.5, '🍪'),
  pastry('macaron', 'Macaron', '馬卡龍', 'cookie', 2.0, '🌈'),
  pastry('cookie-ginger', 'Gingerbread Cookie', '薑餅', 'cookie', 2.25, '🧑‍🍳'),
  pastry('cookie-sprinkle', 'Sprinkle Sugar Cookie', '彩糖糖霜餅乾', 'cookie', 2.25, '🍪'),
];

/** docs/menu-items.md §5 New / Seasonal */
const SEASONAL: MenuItem[] = [
  drink('psl', 'Pumpkin Spice Latte', '南瓜香料拿鐵', 'seasonal', 'seasonal-drink', p3(4.95, 5.45, 5.95), HOT_ICED, 'required', ['espresso', 'syrup-pumpkin'], '🎃', { seasonal: [9, 10, 11] }),
  drink('peppermocha', 'Peppermint Mocha', '薄荷摩卡', 'seasonal', 'seasonal-drink', p3(4.95, 5.45, 5.95), HOT_ICED, 'required', ['espresso', 'sauce-choc'], '🎄', { seasonal: [12] }),
  pastry('xmascookie', 'Christmas Cookie', '聖誕餅乾', 'seasonal-pastry', 2.5, '🎅', { seasonal: [12] }),
  drink('gingerlatte', 'Gingerbread Latte', '薑餅拿鐵', 'seasonal', 'seasonal-drink', p3(4.95, 5.45, 5.95), HOT_ICED, 'required', ['espresso', 'syrup-pumpkin'], '🫚', { seasonal: [12, 1] }),
  pastry('valentinedonut', "Valentine's Sugar Donut", '情人節糖霜甜甜圈', 'seasonal-pastry', 2.25, '💝', { seasonal: [2] }),
  drink('strawmatcha', 'Strawberry Matcha Latte', '草莓抹茶拿鐵', 'seasonal', 'seasonal-drink', p3(5.25, 5.75, 6.25), HOT_ICED, 'required', ['matcha'], '🍓', { seasonal: [3, 4, 5] }),
  drink('mangobobalem', 'Mango Boba Lemonade', '芒果爆爆珠檸檬飲', 'seasonal', 'seasonal-drink', p3(4.95, 5.45, 5.95), ICED, 'none', ['lemonade', 'boba-mango'], '🥭', { seasonal: [6, 7, 8], addon: 'boba' }),
];

export const MENU: MenuItem[] = [...COFFEE, ...MILKTEA, ...PASTRIES, ...SEASONAL];
export const MENU_BY_ID: Record<string, MenuItem> = Object.fromEntries(MENU.map((m) => [m.id, m]));

export function getItem(id: string): MenuItem {
  const item = MENU_BY_ID[id];
  if (!item) throw new Error(`Unknown menu item: ${id}`);
  return item;
}

/** Every pastry (incl. seasonal pastries) is its own display-case stock unit — §6.3 */
export const PASTRY_STOCK: StockUnit[] = MENU.filter((m) => m.kind === 'pastry').map((m) => ({
  id: m.id,
  name: m.name,
  group: 'pastry',
  max: PASTRY_MAX,
}));

export const ALL_STOCK: StockUnit[] = [...DRINK_STOCK, ...PASTRY_STOCK];
export const STOCK_BY_ID: Record<string, StockUnit> = Object.fromEntries(ALL_STOCK.map((s) => [s.id, s]));

/** Is a seasonal item active this month, or is it today's random "New" item? */
export function isItemActive(item: MenuItem, date: Date, dailyNewId: string | null): boolean {
  if (!item.seasonal) return true;
  return item.seasonal.includes(date.getMonth() + 1) || item.id === dailyNewId;
}

export function getActiveMenu(date: Date, dailyNewId: string | null): MenuItem[] {
  return MENU.filter((m) => isItemActive(m, date, dailyNewId));
}

export const SEASONAL_IDS = SEASONAL.map((s) => s.id);
