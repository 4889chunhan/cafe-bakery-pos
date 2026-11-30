import { describe, expect, test } from 'vitest';
import type { OrderLine } from '../data/types';
import { currencyFor, formatAmount, fromUsdCents, toUsdCents } from './currency';
import { applyPayment, denominationsFor, tenderFor } from './payment';
import { formatMoney, orderTotal, unitPrice, linePrice } from './pricing';
import { mulberry32 } from './rng';

describe('currency', () => {
  test('English is USD, 繁中 is TWD', () => {
    expect(currencyFor('en')).toBe('USD');
    expect(currencyFor('zh')).toBe('TWD');
  });

  test('USD cents convert to whole NT$ at ×25, rounded', () => {
    expect(fromUsdCents(425, 'USD')).toBe(425);
    expect(fromUsdCents(400, 'TWD')).toBe(100);
    expect(fromUsdCents(425, 'TWD')).toBe(106); // 106.25
    expect(fromUsdCents(70, 'TWD')).toBe(18); // 17.5
    expect(toUsdCents(106, 'TWD')).toBe(424);
  });

  test('formatting', () => {
    expect(formatAmount(425, 'USD')).toBe('$4.25');
    expect(formatAmount(1250, 'TWD')).toBe('NT$1,250');
    expect(formatAmount(-50, 'TWD')).toBe('−NT$50');
    expect(formatMoney(895, 'TWD')).toBe('NT$224');
    expect(formatMoney(895)).toBe('$8.95');
  });

  test('TWD line and order totals add up from the per-item prices shown', () => {
    const cart: OrderLine[] = [
      {
        type: 'item',
        uid: 'a',
        itemId: 'latte',
        qty: 2,
        drink: { size: 16, temp: 'hot', milk: 'milk-oat', syrups: ['syrup-vanilla'], shot: true, boba: [] },
      } as OrderLine,
      { type: 'item', uid: 'b', itemId: 'bagel-plain', qty: 1, creamCheese: true } as OrderLine,
    ];
    const unit = unitPrice(cart[0], 'TWD');
    // 475 + 70 + 60 + 95 cents → 119 + 18 + 15 + 24
    expect(unit).toBe(119 + 18 + 15 + 24);
    expect(linePrice(cart[0], 'TWD')).toBe(unit * 2);
    expect(orderTotal(cart, 'TWD')).toBe(unit * 2 + 69 + 19);
  });

  test('TWD discounts and cash', () => {
    expect(applyPayment('coupon', 300, 'TWD')).toEqual({ subtotal: 300, discount: 50, due: 250 });
    expect(applyPayment('voucher', 300, 'TWD').due).toBe(50);
    expect(denominationsFor('TWD')).toEqual([1000, 500, 100, 50, 10, 5, 1]);
    const rng = mulberry32(3);
    for (const due of [1, 106, 499, 1001, 2750])
      for (let i = 0; i < 20; i++) {
        const tendered = tenderFor(due, rng, 'TWD');
        expect(tendered).toBeGreaterThanOrEqual(due);
        expect(tendered === due || tendered % 100 === 0).toBe(true);
      }
  });
});
