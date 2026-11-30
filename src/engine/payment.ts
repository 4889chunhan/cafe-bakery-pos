import type { PaymentMethod } from '../data/types';
import { CONFIG } from './config';
import { fromUsdCents, type Currency } from './currency';
import type { Rng } from './rng';

/** Amounts are in the checkout currency's smallest unit (USD cents or whole NT$). */
export interface PaymentQuote {
  subtotal: number;
  discount: number;
  due: number;
}

/** Discounts (checkout-payment spec). Student discount rounds half-up. */
export function applyPayment(method: PaymentMethod, subtotal: number, cur: Currency = 'USD'): PaymentQuote {
  let discount = 0;
  if (method === 'student') discount = Math.floor(subtotal * CONFIG.studentDiscount + 0.5);
  else if (method === 'voucher') discount = Math.min(subtotal, fromUsdCents(CONFIG.voucherMax, cur));
  else if (method === 'coupon') discount = Math.min(subtotal, fromUsdCents(CONFIG.couponOff, cur));
  return { subtotal, discount, due: Math.max(0, subtotal - discount) };
}

/** Cash denominations in cents, largest first. */
export const DENOMINATIONS = [2000, 1000, 500, 100, 25, 10, 5, 1] as const;

/** Taiwan cash in whole NT$, largest first: 1000 / 500 / 100 bills, 50 / 10 / 5 / 1 coins. */
export const TWD_DENOMINATIONS = [1000, 500, 100, 50, 10, 5, 1] as const;

export const denominationsFor = (cur: Currency): readonly number[] =>
  cur === 'USD' ? DENOMINATIONS : TWD_DENOMINATIONS;

/** Bill amounts a customer rounds up to, smallest first; the last is the largest bill. */
const TENDER_STEPS: Record<Currency, number[]> = { USD: [100, 500, 1000, 2000], TWD: [100, 500, 1000] };

/**
 * A realistic amount a customer hands over: the next round bill amount
 * (exact change sometimes, otherwise the next $1 / $5 / $10 / $20 or NT$100 / 500 / 1000 boundary).
 */
export function tenderFor(due: number, rng: Rng, cur: Currency = 'USD'): number {
  if (due <= 0) return 0;
  const steps = TENDER_STEPS[cur];
  const top = steps[steps.length - 1];
  const options = steps.map((step) => Math.ceil(due / step) * step);
  if (due > top) options.push(Math.ceil(due / top) * top + top);
  const r = rng();
  if (r < 0.1) return due;
  const distinct = [...new Set(options)];
  return distinct[Math.floor(rng() * distinct.length)];
}

export const isChangeCorrect = (due: number, tendered: number, given: number) => tendered - due === given;
