import type { DrinkOpts, OrderLine } from '../data/types';
import { CONFIG } from './config';
import { lineKey } from './orders';

export type DrinkField = 'size' | 'temp' | 'milk' | 'syrups' | 'shot' | 'boba' | 'creamCheese' | 'combo';

export interface LineDiff {
  target: OrderLine;
  submitted: OrderLine;
  fields: DrinkField[];
}

export interface Evaluation {
  correct: OrderLine[];
  missing: OrderLine[];
  extra: OrderLine[];
  wrongQty: { target: OrderLine; submitted: OrderLine }[];
  wrongCustom: LineDiff[];
}

export interface RatingContext {
  missedUnavailableReply: boolean;
  paymentMistake: boolean;
  patiencePct: number;
}

export interface Rating {
  stars: number;
  deductions: { reason: string; amount: number }[];
}

const groupId = (l: OrderLine) => (l.type === 'combo' ? 'combo' : l.itemId);

function diffFields(a: OrderLine, b: OrderLine): DrinkField[] {
  if (a.type === 'combo' || b.type === 'combo') return lineKey(a) === lineKey(b) ? [] : ['combo'];
  const fields: DrinkField[] = [];
  if (a.drink && b.drink) {
    const x: DrinkOpts = a.drink;
    const y: DrinkOpts = b.drink;
    if (x.size !== y.size) fields.push('size');
    if (x.temp !== y.temp) fields.push('temp');
    if (x.milk !== y.milk) fields.push('milk');
    if ([...x.syrups].sort().join() !== [...y.syrups].sort().join()) fields.push('syrups');
    if (x.shot !== y.shot) fields.push('shot');
    if ([...x.boba].sort().join() !== [...y.boba].sort().join()) fields.push('boba');
  }
  if (!!a.creamCheese !== !!b.creamCheese) fields.push('creamCheese');
  return fields;
}

/** Compare submitted lines with the target order (design.md D5). */
export function evaluate(target: OrderLine[], submitted: OrderLine[]): Evaluation {
  const ev: Evaluation = { correct: [], missing: [], extra: [], wrongQty: [], wrongCustom: [] };
  const remaining = [...submitted];

  // Pass 1: exact key matches.
  const unmatchedTargets: OrderLine[] = [];
  for (const t of target) {
    const i = remaining.findIndex((s) => lineKey(s) === lineKey(t));
    if (i < 0) {
      unmatchedTargets.push(t);
      continue;
    }
    const s = remaining.splice(i, 1)[0];
    if (s.qty === t.qty) ev.correct.push(t);
    else ev.wrongQty.push({ target: t, submitted: s });
  }

  // Pass 2: same item, closest customization.
  for (const t of unmatchedTargets) {
    let best = -1;
    let bestFields: DrinkField[] = [];
    remaining.forEach((s, i) => {
      if (groupId(s) !== groupId(t)) return;
      const f = diffFields(t, s);
      if (best < 0 || f.length < bestFields.length) {
        best = i;
        bestFields = f;
      }
    });
    if (best < 0) {
      ev.missing.push(t);
      continue;
    }
    const s = remaining.splice(best, 1)[0];
    ev.wrongCustom.push({ target: t, submitted: s, fields: bestFields });
    if (s.qty !== t.qty) ev.wrongQty.push({ target: t, submitted: s });
  }

  ev.extra = remaining;
  return ev;
}

/** Star rating (game-scoring spec): start at 5, deduct, clamp to [1, 5] in half steps. */
export function rate(ev: Evaluation, ctx: RatingContext): Rating {
  const deductions: Rating['deductions'] = [];
  const add = (reason: string, amount: number) => amount > 0 && deductions.push({ reason, amount });
  add('missing', ev.missing.length);
  add('extra', ev.extra.length);
  add('wrongQty', ev.wrongQty.length);
  add('wrongCustom', ev.wrongCustom.length * 0.5);
  if (ctx.missedUnavailableReply) add('missedReply', 1);
  if (ctx.paymentMistake) add('payment', 1);
  if (ctx.patiencePct < CONFIG.redBelow) add('slow', 1);
  const total = deductions.reduce((s, d) => s + d.amount, 0);
  const stars = Math.min(5, Math.max(1, Math.round((5 - total) * 2) / 2));
  return { stars, deductions };
}
