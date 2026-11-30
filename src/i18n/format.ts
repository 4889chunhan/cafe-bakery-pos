import { COMBO_DRINK_BY_ID, COMBO_ENTREE_BY_ID, FRUIT_CUP, JUICE_FLAVORS } from '../data/combo';
import { getItem, MENU_BY_ID } from '../data/menu';
import type { ComboOpts, Lang, OrderLine } from '../data/types';
import { t } from './strings';

/** Display name of a line's item. */
export function lineName(line: OrderLine, lang: Lang): string {
  if (line.type === 'combo') return t(lang, 'combo');
  return getItem(line.itemId).name[lang];
}

export function comboParts(c: ComboOpts, lang: Lang): string[] {
  const entree = COMBO_ENTREE_BY_ID[c.entreeId];
  const drink = COMBO_DRINK_BY_ID[c.drinkId];
  let e = entree?.name[lang] ?? '?';
  if (entree?.donuts && c.donuts) e += ` (${c.donuts.map((d) => MENU_BY_ID[d].name[lang]).join(' + ')})`;
  let d = drink?.name[lang] ?? '?';
  if (drink?.juice) {
    const j = JUICE_FLAVORS.find((f) => f.id === c.juice);
    d = lang === 'zh' ? `${j?.name.zh ?? ''}${d}` : `${j?.name.en ?? ''} ${d}`;
  } else if (c.temp && drink?.temps && drink.temps.length > 1) d = `${t(lang, c.temp)} ${d}`;
  return [e, d, FRUIT_CUP.name[lang]];
}

/** Short summary of a line's customization: "16 oz · Iced · Oat Milk · Vanilla". */
export function lineSummary(line: OrderLine, lang: Lang): string {
  if (line.type === 'combo') return comboParts(line.combo, lang).join(' · ');
  const parts: string[] = [];
  if (line.drink) {
    const o = line.drink;
    parts.push(`${o.size} oz`, t(lang, o.temp));
    if (o.milk) parts.push(t(lang, o.milk));
    for (const s of o.syrups) parts.push(t(lang, s));
    if (o.shot) parts.push(t(lang, 'extraShot').replace('+ ', '+'));
    for (const b of o.boba) parts.push(t(lang, b));
  }
  if (line.creamCheese) parts.push(t(lang, 'creamCheese').replace('+ ', '+'));
  return parts.join(' · ');
}

export const lineLabel = (line: OrderLine, lang: Lang) => {
  const s = lineSummary(line, lang);
  return s ? `${lineName(line, lang)} (${s})` : lineName(line, lang);
};
