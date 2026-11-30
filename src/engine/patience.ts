import { getItem } from '../data/menu';
import type { OrderLine } from '../data/types';
import { CONFIG } from './config';
import { defaultDrinkOpts } from './drink';

/** True if the line is a drink with milk changed/added, syrups, an extra shot, or boba. */
export function isCustomized(line: OrderLine): boolean {
  if (line.type !== 'item' || !line.drink) return false;
  const d = line.drink;
  if (d.syrups.length || d.shot || d.boba.length) return true;
  return d.milk !== defaultDrinkOpts(getItem(line.itemId)).milk;
}

/** design.md D7 */
export function patienceDuration(lines: OrderLine[]): number {
  const qty = lines.reduce((s, l) => s + l.qty, 0);
  const ms =
    CONFIG.patienceBaseMs +
    CONFIG.patiencePerLineMs * lines.length +
    CONFIG.patiencePerExtraQtyMs * Math.max(0, qty - lines.length);
  const floor = Math.max(
    CONFIG.patienceMinMs,
    lines.some(isCustomized) ? CONFIG.patienceCustomMinMs : 0,
    lines.length >= CONFIG.patienceManyLines ? CONFIG.patienceManyLinesMinMs : 0,
  );
  return Math.min(CONFIG.patienceMaxMs, Math.max(floor, ms));
}

export type PatienceLevel = 'green' | 'yellow' | 'red';

export function patienceLevel(pct: number): PatienceLevel {
  if (pct > CONFIG.greenAbove) return 'green';
  if (pct >= CONFIG.redBelow) return 'yellow';
  return 'red';
}
