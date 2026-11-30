import { describe, expect, test } from 'vitest';
import { getActiveMenu, getItem, MENU, STOCK_BY_ID } from '../data/menu';
import type { ComboLine, ItemLine, OrderLine } from '../data/types';
import { CONFIG } from './config';
import { defaultDrinkOpts, normalizeDrinkOpts } from './drink';
import { evaluate, rate } from './evaluate';
import { generateOrder, lineKey, pickSubstitute, unavailableLines } from './orders';
import { patienceDuration, patienceLevel } from './patience';
import { applyPayment, isChangeCorrect, tenderFor } from './payment';
import { linePrice, orderTotal } from './pricing';
import { mulberry32 } from './rng';
import {
  consume,
  fullStock,
  initialStock,
  isItemAvailable,
  isLow,
  isRestockLocked,
  lowCount,
  restock,
} from './stock';

const drinkLine = (itemId: string, o: Parameters<typeof normalizeDrinkOpts>[1] = {}, qty = 1): ItemLine => ({
  uid: itemId,
  type: 'item',
  itemId,
  qty,
  drink: normalizeDrinkOpts(getItem(itemId), o),
});
const pastryLine = (itemId: string, qty = 1, creamCheese?: boolean): ItemLine => ({
  uid: itemId,
  type: 'item',
  itemId,
  qty,
  creamCheese,
});

describe('rng', () => {
  test('same seed → same sequence', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
});

describe('pricing', () => {
  test('16 oz oat latte + vanilla = $6.05', () => {
    expect(linePrice(drinkLine('latte', { milk: 'milk-oat', syrups: ['syrup-vanilla'] }))).toBe(605);
  });
  test('12 oz iced almond caramel macchiato = $5.65', () => {
    expect(linePrice(drinkLine('macchiato', { size: 12, temp: 'iced', milk: 'milk-almond' }))).toBe(565);
  });
  test('latte 16 → 20 oz goes 4.75 → 5.25', () => {
    expect(linePrice(drinkLine('latte'))).toBe(475);
    expect(linePrice(drinkLine('latte', { size: 20 }))).toBe(525);
  });
  test('everything bagel + cream cheese = $3.50', () => {
    expect(linePrice(pastryLine('bagel-everything', 1, true))).toBe(350);
  });
  test('combo = $8.95, qty multiplies', () => {
    const combo: ComboLine = { uid: 'c', type: 'combo', qty: 2, combo: { entreeId: 'c-bagel', drinkId: 'c-greentea', temp: 'iced' } };
    expect(orderTotal([combo])).toBe(1790);
  });
});

describe('drink defaults', () => {
  test('cold brew defaults iced; herbal has no milk', () => {
    expect(defaultDrinkOpts(getItem('coldbrew')).temp).toBe('iced');
    expect(normalizeDrinkOpts(getItem('herbal'), { milk: 'milk-oat' }).milk).toBeNull();
    expect(defaultDrinkOpts(getItem('latte'))).toMatchObject({ size: 16, temp: 'hot', milk: 'milk-2' });
  });
});

describe('stock', () => {
  test('two oat vanilla lattes consume 2 each', () => {
    const s = fullStock();
    const next = consume(s, [drinkLine('latte', { milk: 'milk-oat', syrups: ['syrup-vanilla'] }, 2)]);
    expect(s.espresso - next.espresso).toBe(2);
    expect(s['milk-oat'] - next['milk-oat']).toBe(2);
    expect(s['syrup-vanilla'] - next['syrup-vanilla']).toBe(2);
    expect(next['milk-2']).toBe(s['milk-2']);
  });
  test('never below 0', () => {
    const s = { ...fullStock(), cinnamonroll: 1 };
    expect(consume(s, [pastryLine('cinnamonroll', 3)]).cinnamonroll).toBe(0);
  });
  test('chocolate sauce 5 → 4 becomes low, mocha unavailable', () => {
    const s = { ...fullStock(), 'sauce-choc': 5 };
    expect(isLow(s, 'sauce-choc')).toBe(false);
    s['sauce-choc'] = 4;
    expect(isLow(s, 'sauce-choc')).toBe(true);
    expect(isItemAvailable(s, getItem('mocha'))).toBe(false);
    expect(isItemAvailable(s, getItem('peppermocha'))).toBe(false);
    expect(isItemAvailable(s, getItem('latte'))).toBe(true);
  });
  test('restock refills to max', () => {
    expect(restock({ ...fullStock(), 'milk-oat': 3 }, 'milk-oat')['milk-oat']).toBe(20);
  });
  test('forced restock lock at 5 low, released at 4', () => {
    const s = fullStock();
    for (const id of ['milk-oat', 'milk-soy', 'sauce-choc', 'matcha', 'chai']) s[id] = 0;
    expect(lowCount(s)).toBe(5);
    expect(isRestockLocked(s)).toBe(true);
    expect(isRestockLocked(restock(s, 'chai'))).toBe(false);
  });
  test('initial stock 15–100% with at most 3 low', () => {
    for (let seed = 1; seed < 50; seed++) {
      const s = initialStock(mulberry32(seed));
      for (const [id, level] of Object.entries(s)) {
        expect(level).toBeLessThanOrEqual(STOCK_BY_ID[id].max);
        expect(level).toBeGreaterThanOrEqual(Math.round(STOCK_BY_ID[id].max * 0.15));
      }
      expect(lowCount(s)).toBeLessThanOrEqual(CONFIG.initialLowCap);
    }
  });
});

describe('order generation', () => {
  const nov = new Date(2026, 10, 20);
  const active = getActiveMenu(nov, null);
  const activeIds = new Set(active.map((m) => m.id));

  test('only active items, 1–4 lines (+combo), valid drinks', () => {
    for (let seed = 1; seed < 300; seed++) {
      const o = generateOrder(mulberry32(seed), active);
      expect(o.lines.length).toBeGreaterThanOrEqual(1);
      expect(o.lines.length).toBeLessThanOrEqual(4);
      for (const l of o.lines) {
        if (l.type === 'item') {
          expect(activeIds.has(l.itemId)).toBe(true);
          if (l.drink) expect(getItem(l.itemId).drink!.temps).toContain(l.drink.temp);
        }
      }
    }
  });

  test('never generates peppermint mocha in November', () => {
    for (let seed = 1; seed < 300; seed++)
      for (const l of generateOrder(mulberry32(seed), active).lines)
        if (l.type === 'item') expect(l.itemId).not.toBe('peppermocha');
  });

  test('substitute: same group and available', () => {
    const stock = { ...fullStock(), chococroissant: 0 };
    const line = pastryLine('chococroissant');
    expect(unavailableLines({ lines: [line], payment: 'cash' }, stock)).toHaveLength(1);
    for (let seed = 1; seed < 30; seed++) {
      const sub = pickSubstitute(mulberry32(seed), line, active, stock) as ItemLine;
      expect(sub).not.toBeNull();
      expect(getItem(sub.itemId).group).toBe('bakery');
      expect(sub.itemId).not.toBe('chococroissant');
    }
  });

  test('substitute drink avoids low milk', () => {
    const stock = { ...fullStock(), 'milk-oat': 0 };
    const sub = pickSubstitute(mulberry32(3), drinkLine('latte', { milk: 'milk-oat' }), MENU, stock) as ItemLine;
    expect(sub.drink?.milk).not.toBe('milk-oat');
  });
});

describe('evaluate + rate', () => {
  const target: OrderLine[] = [drinkLine('latte', { temp: 'iced' }), pastryLine('donut-choc', 2)];

  test('perfect order → 5 stars', () => {
    const ev = evaluate(target, [pastryLine('donut-choc', 2), drinkLine('latte', { temp: 'iced' })]);
    expect(ev.correct).toHaveLength(2);
    expect(rate(ev, { missedUnavailableReply: false, paymentMistake: false, patiencePct: 75 }).stars).toBe(5);
  });

  test('hot vs iced latte → one wrong customization (temp)', () => {
    const ev = evaluate(target, [drinkLine('latte'), pastryLine('donut-choc', 2)]);
    expect(ev.wrongCustom).toHaveLength(1);
    expect(ev.wrongCustom[0].fields).toEqual(['temp']);
    expect(rate(ev, { missedUnavailableReply: false, paymentMistake: false, patiencePct: 75 }).stars).toBe(4.5);
  });

  test('missing, extra and qty', () => {
    const ev = evaluate(target, [pastryLine('donut-choc', 1), pastryLine('cinnamonroll')]);
    expect(ev.missing).toHaveLength(1);
    expect(ev.extra).toHaveLength(1);
    expect(ev.wrongQty).toHaveLength(1);
  });

  test('floor at 1 star', () => {
    const ev = evaluate(target, [pastryLine('cinnamonroll'), pastryLine('macaron'), pastryLine('croissant')]);
    const r = rate(ev, { missedUnavailableReply: true, paymentMistake: true, patiencePct: 10 });
    expect(r.deductions.reduce((s, d) => s + d.amount, 0)).toBeGreaterThanOrEqual(6);
    expect(r.stars).toBe(1);
  });

  test('lineKey ignores syrup order', () => {
    expect(lineKey(drinkLine('latte', { syrups: ['syrup-vanilla', 'syrup-caramel'] }))).toBe(
      lineKey(drinkLine('latte', { syrups: ['syrup-caramel', 'syrup-vanilla'] })),
    );
  });
});

describe('payment', () => {
  test('student 10% off $12.40 → $11.16', () => {
    expect(applyPayment('student', 1240)).toEqual({ subtotal: 1240, discount: 124, due: 1116 });
  });
  test('voucher covers $7.50 fully', () => {
    expect(applyPayment('voucher', 750).due).toBe(0);
  });
  test('coupon $2 off, floors at 0', () => {
    expect(applyPayment('coupon', 650).due).toBe(450);
    expect(applyPayment('coupon', 150).due).toBe(0);
  });
  test('change $10 − $6.05 = $3.95', () => {
    expect(isChangeCorrect(605, 1000, 395)).toBe(true);
    expect(isChangeCorrect(605, 1000, 495)).toBe(false);
  });
  test('tender is always ≥ due', () => {
    const rng = mulberry32(7);
    for (const due of [1, 99, 605, 1999, 2001, 4375]) for (let i = 0; i < 20; i++) expect(tenderFor(due, rng)).toBeGreaterThanOrEqual(due);
  });
});

describe('patience', () => {
  test('duration scales and caps', () => {
    expect(patienceDuration([pastryLine('macaron')])).toBe(60_000);
    expect(patienceDuration([pastryLine('macaron', 3)])).toBe(60_000);
    const two = Array.from({ length: 2 }, (_, i) => pastryLine(`x${i}`));
    expect(patienceDuration(two)).toBe(60_000);
    const three = Array.from({ length: 3 }, (_, i) => pastryLine(`x${i}`));
    expect(patienceDuration(three)).toBe(120_000);
    const many = Array.from({ length: 10 }, (_, i) => pastryLine(`x${i}`, 3));
    expect(patienceDuration(many)).toBe(CONFIG.patienceMaxMs);
  });
  test('customized drinks get at least 90s', () => {
    expect(patienceDuration([drinkLine('latte')])).toBe(60_000);
    expect(patienceDuration([drinkLine('latte', { milk: 'milk-oat' })])).toBe(90_000);
    expect(patienceDuration([drinkLine('latte', { syrups: ['syrup-vanilla'] })])).toBe(90_000);
    expect(patienceDuration([drinkLine('latte', { shot: true })])).toBe(90_000);
  });
  test('milk tea is never treated as customized milk', () => {
    expect(patienceDuration([drinkLine('classicmt', { milk: 'milk-almond' })])).toBe(60_000);
  });
  test('color thresholds', () => {
    expect(patienceLevel(61)).toBe('green');
    expect(patienceLevel(59)).toBe('yellow');
    expect(patienceLevel(30)).toBe('yellow');
    expect(patienceLevel(29)).toBe('red');
  });
});

describe('milk / syrup customization', () => {
  test('milk teas keep their recipe milk and take no syrups', () => {
    const o = normalizeDrinkOpts(getItem('classicmt'), { milk: 'milk-almond', syrups: ['syrup-caramel'], boba: ['boba-mango'] });
    expect(o.milk).toBe('milk-2');
    expect(o.syrups).toEqual([]);
    expect(o.boba).toEqual(['boba-mango']);
  });
  test('coffee-bar drinks can be customized', () => {
    const o = normalizeDrinkOpts(getItem('americano'), { milk: 'milk-skim', syrups: ['syrup-caramel'] });
    expect(o.milk).toBe('milk-skim');
    expect(o.syrups).toEqual(['syrup-caramel']);
    expect(getItem('latte').drink!.customizable).toBe(true);
    expect(getItem('mocha').drink!.customizable).toBe(true);
    expect(getItem('macchiato').drink!.customizable).toBe(true);
    for (const id of ['classicmt', 'taromt', 'thaimt', 'greentea', 'jasmine', 'lemonade']) {
      expect(getItem(id).drink!.customizable).toBe(false);
    }
  });
  test('generated orders never customize milk or syrup on non-customizable drinks', () => {
    const rng = mulberry32(42);
    for (let i = 0; i < 300; i++) {
      for (const line of generateOrder(rng, MENU).lines) {
        if (line.type !== 'item' || !line.drink) continue;
        const item = getItem(line.itemId);
        if (item.drink!.customizable) continue;
        expect(line.drink.milk).toBe(item.drink!.milk === 'required' ? 'milk-2' : null);
        expect(line.drink.syrups).toEqual([]);
      }
    }
  });
});
