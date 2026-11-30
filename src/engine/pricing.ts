import { getItem } from '../data/menu';
import { COMBO_PRICE } from '../data/combo';
import type { DrinkOpts, MenuItem, MilkId, OrderLine } from '../data/types';
import { formatAmount, fromUsdCents, type Currency } from './currency';

export const NON_DAIRY: MilkId[] = ['milk-soy', 'milk-almond', 'milk-oat'];
export const PRICE = { nonDairy: 70, syrup: 60, shot: 95, boba: 75, creamCheese: 75 } as const;

const SIZE_INDEX = { 12: 0, 16: 1, 20: 2 } as const;

/*
 * Prices are authored in USD cents. Each component is converted to the display
 * currency before summing, so add-on labels, line totals and the order total
 * always add up on screen.
 */

export function drinkUnitPrice(item: MenuItem, o: DrinkOpts, cur: Currency = 'USD'): number {
  const p = (c: number) => fromUsdCents(c, cur);
  const spec = item.drink!;
  let c = p(spec.prices[SIZE_INDEX[o.size]]);
  if (o.milk && NON_DAIRY.includes(o.milk)) c += p(PRICE.nonDairy);
  c += o.syrups.length * p(PRICE.syrup);
  if (o.shot) c += p(PRICE.shot);
  c += o.boba.length * p(PRICE.boba);
  return c;
}

/** Unit price of a line in the currency's smallest unit (USD cents by default). */
export function unitPrice(line: OrderLine, cur: Currency = 'USD'): number {
  const p = (c: number) => fromUsdCents(c, cur);
  if (line.type === 'combo') return p(COMBO_PRICE);
  const item = getItem(line.itemId);
  if (item.kind === 'drink') return drinkUnitPrice(item, line.drink!, cur);
  return p(item.price!) + (line.creamCheese ? p(PRICE.creamCheese) : 0);
}

export const linePrice = (line: OrderLine, cur: Currency = 'USD') => unitPrice(line, cur) * line.qty;
export const orderTotal = (lines: OrderLine[], cur: Currency = 'USD') =>
  lines.reduce((s, l) => s + linePrice(l, cur), 0);

/** Format a USD-cents amount in the given display currency. */
export function formatMoney(cents: number, cur: Currency = 'USD'): string {
  return formatAmount(fromUsdCents(cents, cur), cur);
}
