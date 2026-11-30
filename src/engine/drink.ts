import type { DrinkOpts, MenuItem } from '../data/types';

/** Default customization for a drink (docs/menu-items.md §2.2). */
export function defaultDrinkOpts(item: MenuItem): DrinkOpts {
  const spec = item.drink!;
  return {
    size: 16,
    temp: spec.temps.includes('hot') ? 'hot' : 'iced',
    milk: spec.milk === 'required' ? 'milk-2' : null,
    syrups: [],
    shot: false,
    boba: [],
  };
}

/** Fill in / sanitize options so they're valid for the drink. */
export function normalizeDrinkOpts(item: MenuItem, o: Partial<DrinkOpts>): DrinkOpts {
  const d = defaultDrinkOpts(item);
  const spec = item.drink!;
  const temp = o.temp && spec.temps.includes(o.temp) ? o.temp : d.temp;
  let milk = o.milk === undefined || !spec.customizable ? d.milk : o.milk;
  if (spec.milk === 'none') milk = null;
  if (spec.milk === 'required' && !milk) milk = 'milk-2';
  return {
    size: o.size ?? d.size,
    temp,
    milk,
    syrups: spec.customizable ? [...new Set(o.syrups ?? [])].slice(0, 2).sort() : [],
    shot: spec.addon === 'shot' ? !!o.shot : false,
    boba: spec.addon === 'boba' ? [...new Set(o.boba ?? [])].slice(0, 2).sort() : [],
  };
}

export const sameDrink = (a: DrinkOpts, b: DrinkOpts) =>
  a.size === b.size &&
  a.temp === b.temp &&
  a.milk === b.milk &&
  a.shot === b.shot &&
  [...a.syrups].sort().join() === [...b.syrups].sort().join() &&
  [...a.boba].sort().join() === [...b.boba].sort().join();
