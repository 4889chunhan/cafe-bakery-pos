import { COMBO_DRINKS, COMBO_ENTREES, DONUT_IDS, JUICE_FLAVORS } from '../data/combo';
import { getItem } from '../data/menu';
import {
  PAYMENT_METHODS,
  SIZES,
  type BobaId,
  type ComboLine,
  type ComboOpts,
  type ItemLine,
  type MenuItem,
  type MilkId,
  type OrderLine,
  type PaymentMethod,
  type SyrupId,
} from '../data/types';
import { CONFIG } from './config';
import { normalizeDrinkOpts } from './drink';
import { pick, shuffle, weighted, type Rng } from './rng';
import { isLineMakeable, isItemAvailable, isLow, type Stock } from './stock';

export const MILKS: MilkId[] = ['milk-2', 'milk-whole', 'milk-skim', 'milk-soy', 'milk-almond', 'milk-oat'];
export const SYRUPS: SyrupId[] = [
  'syrup-vanilla',
  'syrup-caramel',
  'syrup-cane',
  'syrup-lavender',
  'syrup-sfvanilla',
  'syrup-pumpkin',
];
export const BOBAS: BobaId[] = ['boba-tapioca', 'boba-strawberry', 'boba-mango'];

export interface TargetOrder {
  lines: OrderLine[];
  payment: PaymentMethod;
}

let uidCounter = 0;
export const newUid = () => `l${Date.now().toString(36)}${(uidCounter++).toString(36)}`;

/** Stable identity of a line's contents (design.md D5). Quantity excluded. */
export function lineKey(line: OrderLine): string {
  if (line.type === 'combo') {
    const c = line.combo;
    const donuts = c.donuts ? [...c.donuts].sort().join('+') : '';
    return `combo:${c.entreeId}(${donuts})+${c.drinkId}(${c.temp ?? ''}${c.juice ?? ''})`;
  }
  if (line.drink) {
    const o = line.drink;
    return [line.itemId, o.size, o.temp, o.milk ?? '-', [...o.syrups].sort().join('+'), o.shot ? 'shot' : '', [...o.boba].sort().join('+')].join('|');
  }
  return `${line.itemId}${line.creamCheese ? '|cc' : ''}`;
}

function randomDrinkLine(rng: Rng, item: MenuItem): ItemLine {
  const spec = item.drink!;
  const milk: MilkId | null = !spec.customizable
    ? null // normalizeDrinkOpts fills in the fixed recipe milk
    : spec.milk === 'required'
      ? rng() < 0.55
        ? 'milk-2'
        : pick(rng, MILKS)
      : spec.milk === 'optional' && rng() < 0.25
        ? pick(rng, MILKS)
        : null;
  const r = spec.customizable ? rng() : 1;
  const syrups = r < 0.05 ? shuffle(rng, SYRUPS).slice(0, 2) : r < 0.35 ? [pick(rng, SYRUPS)] : [];
  const shot = spec.addon === 'shot' && spec.espresso && rng() < 0.15;
  const boba = spec.addon === 'boba' && rng() < 0.55 ? [pick(rng, BOBAS)] : [];
  return {
    uid: newUid(),
    type: 'item',
    itemId: item.id,
    qty: 1,
    drink: normalizeDrinkOpts(item, { size: pick(rng, SIZES), temp: pick(rng, spec.temps), milk, syrups, shot, boba }),
  };
}

function randomItemLine(rng: Rng, item: MenuItem): ItemLine {
  if (item.kind === 'drink') return randomDrinkLine(rng, item);
  return {
    uid: newUid(),
    type: 'item',
    itemId: item.id,
    qty: 1,
    creamCheese: item.creamCheese ? rng() < 0.5 : undefined,
  };
}

export function randomComboOpts(rng: Rng): ComboOpts {
  const entree = pick(rng, COMBO_ENTREES);
  const drink = pick(rng, COMBO_DRINKS);
  return {
    entreeId: entree.id,
    donuts: entree.donuts ? [pick(rng, DONUT_IDS), pick(rng, DONUT_IDS)] : undefined,
    drinkId: drink.id,
    temp: drink.temps ? pick(rng, drink.temps) : undefined,
    juice: drink.juice ? pick(rng, JUICE_FLAVORS).id : undefined,
  };
}

/**
 * Generate a customer's hidden target order (design.md D8).
 * Items come from the full active menu — low-stock items are allowed so the
 * player has to use the "unavailable" reply.
 */
export function generateOrder(rng: Rng, activeMenu: MenuItem[]): TargetOrder {
  const lineCount = weighted(rng, CONFIG.lineCountWeights) + 1;
  const lines: OrderLine[] = [];

  if (rng() < CONFIG.comboChance) {
    lines.push({ uid: newUid(), type: 'combo', qty: 1, combo: randomComboOpts(rng) });
  }

  const seasonal = activeMenu.filter((m) => m.seasonal);
  const regular = activeMenu.filter((m) => !m.seasonal);
  const used = new Set<string>();
  if (seasonal.length && rng() < CONFIG.seasonalChance && lines.length < lineCount) {
    const s = pick(rng, seasonal);
    used.add(s.id);
    lines.push(randomItemLine(rng, s));
  }
  while (lines.length < lineCount) {
    const item = pick(rng, regular);
    if (used.has(item.id)) continue;
    used.add(item.id);
    const line = randomItemLine(rng, item);
    // Pastries come in bigger quantities more often than drinks.
    line.qty = item.kind === 'pastry' ? weighted(rng, CONFIG.qtyWeights) + 1 : rng() < 0.1 ? 2 : 1;
    lines.push(line);
  }

  return { lines, payment: pick(rng, PAYMENT_METHODS) };
}

/** Lines of the target order that can't be made with the current stock. */
export const unavailableLines = (target: TargetOrder, stock: Stock) =>
  target.lines.filter((l) => !isLineMakeable(stock, l));

/** Choose an available replacement for an unavailable line (same group first, then same category). */
export function pickSubstitute(rng: Rng, line: OrderLine, activeMenu: MenuItem[], stock: Stock): OrderLine | null {
  if (line.type === 'combo') return substituteCombo(rng, line, stock);
  const orig = getItem(line.itemId);
  const tiers = [
    activeMenu.filter((m) => m.group === orig.group),
    activeMenu.filter((m) => m.category === orig.category),
    activeMenu.filter((m) => m.kind === orig.kind),
  ];
  for (const tier of tiers) {
    for (const item of shuffle(rng, tier.filter((m) => m.id !== orig.id && isItemAvailable(stock, m)))) {
      for (let attempt = 0; attempt < 8; attempt++) {
        const cand = randomItemLine(rng, item);
        cand.qty = line.qty;
        if (attempt === 7 && cand.drink) cand.drink = normalizeDrinkOpts(item, { temp: cand.drink.temp });
        if (isLineMakeable(stock, cand)) return cand;
      }
    }
  }
  return null;
}

function substituteCombo(rng: Rng, line: ComboLine, stock: Stock): ComboLine | null {
  for (let attempt = 0; attempt < 40; attempt++) {
    const r = randomComboOpts(rng);
    const cand: ComboLine = { ...line, uid: newUid(), combo: r };
    if (isLineMakeable(stock, cand) && !isLow(stock, 'fruitcup')) return cand;
  }
  return null;
}
