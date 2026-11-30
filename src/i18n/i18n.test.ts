import { describe, expect, test } from 'vitest';
import { getItem, MENU } from '../data/menu';
import type { ItemLine } from '../data/types';
import { normalizeDrinkOpts } from '../engine/drink';
import { generateOrder } from '../engine/orders';
import { mulberry32 } from '../engine/rng';
import { renderOrderDialogue } from './dialogue';
import { initialLang, STRINGS, t } from './strings';

describe('t()', () => {
  test('falls back to English when zh missing', () => {
    (STRINGS as Record<string, { en: string; zh?: string }>).__testOnly = { en: 'Only English' };
    expect(t('zh', '__testOnly')).toBe('Only English');
  });
  test('interpolates vars', () => {
    expect(t('en', 'restockLock', { n: 5 })).toBe('5 ingredients are out — go to Restock first');
  });
  test('every string has zh', () => {
    for (const [k, v] of Object.entries(STRINGS)) if (!k.startsWith('__')) expect((v as { zh?: string }).zh, k).toBeTruthy();
  });
});

describe('initialLang', () => {
  test('zh-TW → zh, en-US → en, saved wins', () => {
    expect(initialLang(null, 'zh-TW')).toBe('zh');
    expect(initialLang(null, 'en-US')).toBe('en');
    expect(initialLang('en', 'zh-TW')).toBe('en');
  });
});

describe('dialogue', () => {
  const latte: ItemLine = {
    uid: 'x',
    type: 'item',
    itemId: 'latte',
    qty: 1,
    drink: normalizeDrinkOpts(getItem('latte'), { size: 20, temp: 'iced', milk: 'milk-oat', syrups: ['syrup-caramel'] }),
  };

  test('EN mentions every detail', () => {
    const s = renderOrderDialogue([latte], 'applepay', 'en', 0);
    for (const w of ['20 oz', 'iced', 'oat milk', 'latte', 'caramel', 'Apple Pay']) expect(s).toContain(w);
  });

  test('zh mentions every detail', () => {
    const s = renderOrderDialogue([latte], 'applepay', 'zh', 0);
    for (const w of ['20 oz', '冰', '燕麥奶', '拿鐵', '焦糖', 'Apple Pay']) expect(s).toContain(w);
  });

  test('combo is mentioned in the first sentence', () => {
    const s = renderOrderDialogue(
      [{ uid: 'c', type: 'combo', qty: 1, combo: { entreeId: 'c-cinnamonroll', drinkId: 'c-greentea', temp: 'iced' } }],
      'cash',
      'en',
      0,
    );
    expect(s.split('?')[0]).toContain('combo');
    expect(s).toContain('iced green tea');
    expect(s).toContain('Cinnamon Roll');
  });

  test('renders random orders in both languages without throwing', () => {
    for (let seed = 1; seed < 200; seed++) {
      const o = generateOrder(mulberry32(seed), MENU);
      for (const lang of ['en', 'zh'] as const) expect(renderOrderDialogue(o.lines, o.payment, lang, seed).length).toBeGreaterThan(10);
    }
  });
});
