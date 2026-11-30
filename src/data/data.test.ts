import { describe, expect, test } from 'vitest';
import { DRINK_STOCK } from './stock';
import { ALL_STOCK, MENU, STOCK_BY_ID, getActiveMenu } from './menu';
import { COMBO_DRINKS, COMBO_ENTREES, COMBO_PRICE, JUICE_FLAVORS } from './combo';

describe('stock data', () => {
  test('drink stock matches docs/menu-items.md §6.1 (35 units)', () => {
    // Coffee 3 + Milk 6 + Syrup 6 + Sauce 2 + Tea 7 + Fruit 6 + Boba 3 + Other 2
    expect(DRINK_STOCK).toHaveLength(35);
    expect(new Set(ALL_STOCK.map((s) => s.id)).size).toBe(ALL_STOCK.length);
  });

  test('every pastry has its own 12-piece tray', () => {
    const pastries = MENU.filter((m) => m.kind === 'pastry');
    for (const p of pastries) expect(STOCK_BY_ID[p.id]?.max).toBe(12);
  });
});

describe('menu data', () => {
  test('every recipe stock id exists', () => {
    for (const item of MENU) for (const s of item.recipe) expect(STOCK_BY_ID[s], `${item.id} → ${s}`).toBeDefined();
    for (const e of COMBO_ENTREES) for (const s of e.recipe) expect(STOCK_BY_ID[s]).toBeDefined();
    for (const d of COMBO_DRINKS) for (const s of d.recipe) expect(STOCK_BY_ID[s]).toBeDefined();
    for (const j of JUICE_FLAVORS) expect(STOCK_BY_ID[j.stock]).toBeDefined();
  });

  test('every item has both language names and unique ids', () => {
    for (const item of MENU) {
      expect(item.name.en.length, item.id).toBeGreaterThan(0);
      expect(item.name.zh.length, item.id).toBeGreaterThan(0);
    }
    expect(new Set(MENU.map((m) => m.id)).size).toBe(MENU.length);
  });

  test('drinks have 3 prices and at least one temp; pastries have a price', () => {
    for (const item of MENU) {
      if (item.kind === 'drink') {
        expect(item.drink!.prices).toHaveLength(3);
        expect(item.drink!.temps.length).toBeGreaterThan(0);
      } else expect(item.price).toBeGreaterThan(0);
    }
  });

  test('Cold Brew is iced only; Cappuccino hot only', () => {
    expect(MENU.find((m) => m.id === 'coldbrew')!.drink!.temps).toEqual(['iced']);
    expect(MENU.find((m) => m.id === 'cappuccino')!.drink!.temps).toEqual(['hot']);
  });
});

describe('combo data', () => {
  test('no combo drink uses espresso and price is $8.95', () => {
    for (const d of COMBO_DRINKS) expect(d.recipe).not.toContain('espresso');
    expect(COMBO_PRICE).toBe(895);
  });
});

describe('getActiveMenu', () => {
  const nov = new Date(2026, 10, 20);
  test('November shows PSL but not Peppermint Mocha', () => {
    const ids = getActiveMenu(nov, null).map((m) => m.id);
    expect(ids).toContain('psl');
    expect(ids).not.toContain('peppermocha');
    expect(ids).toContain('latte');
  });

  test('daily "New" item is shown out of season', () => {
    const ids = getActiveMenu(nov, 'peppermocha').map((m) => m.id);
    expect(ids).toContain('peppermocha');
    expect(ids).not.toContain('valentinedonut');
  });
});
