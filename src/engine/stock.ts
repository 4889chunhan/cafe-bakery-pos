import { ALL_STOCK, STOCK_BY_ID, getItem } from '../data/menu';
import { COMBO_DRINK_BY_ID, COMBO_ENTREE_BY_ID, FRUIT_CUP, JUICE_FLAVORS } from '../data/combo';
import type { MenuItem, OrderLine } from '../data/types';
import { CONFIG } from './config';
import { shuffle, type Rng } from './rng';

/** Current level per stock unit id. */
export type Stock = Record<string, number>;

export const fullStock = (): Stock => Object.fromEntries(ALL_STOCK.map((s) => [s.id, s.max]));

export const lowThreshold = (id: string) => Math.floor(STOCK_BY_ID[id].max * CONFIG.lowFraction);
export const isLow = (stock: Stock, id: string) => (stock[id] ?? 0) <= lowThreshold(id);
export const lowUnits = (stock: Stock) => ALL_STOCK.filter((s) => isLow(stock, s.id)).map((s) => s.id);
export const lowCount = (stock: Stock) => lowUnits(stock).length;
export const isRestockLocked = (stock: Stock) => lowCount(stock) >= CONFIG.forcedRestockAt;

/** Base recipe only (options like milk are checked separately in the sidebar). */
export const isItemAvailable = (stock: Stock, item: MenuItem) => item.recipe.every((s) => !isLow(stock, s));

/** Stock units used by ONE unit of a line, including all modifiers. */
export function lineStockUnits(line: OrderLine): string[] {
  if (line.type === 'combo') {
    const c = line.combo;
    const entree = COMBO_ENTREE_BY_ID[c.entreeId];
    const drink = COMBO_DRINK_BY_ID[c.drinkId];
    const units = [...(entree?.donuts ? (c.donuts ?? []) : (entree?.recipe ?? []))];
    if (drink?.juice) {
      const j = JUICE_FLAVORS.find((f) => f.id === c.juice);
      if (j) units.push(j.stock);
    } else if (drink) units.push(...drink.recipe);
    units.push(...FRUIT_CUP.recipe);
    return units;
  }
  const item = getItem(line.itemId);
  const units = [...item.recipe];
  if (line.drink) {
    const o = line.drink;
    if (o.milk) units.push(o.milk);
    units.push(...o.syrups);
    if (o.shot) units.push('espresso');
    units.push(...o.boba);
  }
  if (line.creamCheese) units.push('creamcheese');
  return units;
}

export const isLineMakeable = (stock: Stock, line: OrderLine) =>
  lineStockUnits(line).every((s) => !isLow(stock, s));

/** Subtract the ingredients of all lines (× qty); never below 0. */
export function consume(stock: Stock, lines: OrderLine[]): Stock {
  const next = { ...stock };
  for (const line of lines)
    for (const id of lineStockUnits(line)) next[id] = Math.max(0, (next[id] ?? 0) - line.qty);
  return next;
}

export const restock = (stock: Stock, id: string): Stock => ({ ...stock, [id]: STOCK_BY_ID[id].max });

/** Random 15–100% of max per unit, with at most CONFIG.initialLowCap low units. */
export function initialStock(rng: Rng): Stock {
  const stock: Stock = {};
  for (const s of ALL_STOCK) stock[s.id] = Math.round(s.max * (0.15 + rng() * 0.85));
  const low = shuffle(rng, lowUnits(stock));
  for (const id of low.slice(CONFIG.initialLowCap)) stock[id] = lowThreshold(id) + 1 + Math.floor(rng() * 3);
  return stock;
}
