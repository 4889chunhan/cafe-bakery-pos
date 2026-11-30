import type { Lang } from '../data/types';

/**
 * Display currency. Prices are authored in USD cents; the Traditional Chinese UI
 * shows New Taiwan dollars at a flat rate. TWD amounts are whole dollars (no cents).
 */
export type Currency = 'USD' | 'TWD';

export const TWD_PER_USD = 25;

export const currencyFor = (lang: Lang): Currency => (lang === 'zh' ? 'TWD' : 'USD');

/** A USD-cents price in the currency's smallest unit (USD: cents, TWD: whole NT$, rounded). */
export const fromUsdCents = (cents: number, cur: Currency): number =>
  cur === 'USD' ? cents : Math.round((cents * TWD_PER_USD) / 100);

/** An amount in the currency's smallest unit back to USD cents (exact for TWD: NT$1 = 4¢). */
export const toUsdCents = (amount: number, cur: Currency): number =>
  cur === 'USD' ? amount : Math.round((amount * 100) / TWD_PER_USD);

/** Format an amount already in the currency's smallest unit: "$4.25" / "NT$106". */
export function formatAmount(amount: number, cur: Currency): string {
  const sign = amount < 0 ? '−' : '';
  const abs = Math.abs(amount);
  return cur === 'USD' ? `${sign}$${(abs / 100).toFixed(2)}` : `${sign}NT$${abs.toLocaleString('en-US')}`;
}
