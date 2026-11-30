import { describe, expect, test } from 'vitest';
import type { OrderLine } from '../data/types';
import { CONFIG } from '../engine/config';
import { applyPayment } from '../engine/payment';
import { orderTotal } from '../engine/pricing';
import { fullStock, isLineMakeable } from '../engine/stock';
import { gameReducer, newGameState, patiencePct, type GameState } from './gameReducer';
import { loadState, saveState, STORAGE_KEY, type StorageLike } from './persist';

const NOW = new Date(2026, 10, 20, 9).getTime();

function fresh(): GameState {
  return { ...newGameState(1, NOW, 'en'), stock: fullStock() };
}

/** Welcome a customer whose order is fully makeable and doesn't use cash. */
function welcome(s: GameState, payment?: string): GameState {
  for (let seed = 1; seed < 500; seed++) {
    const next = gameReducer(s, { type: 'WELCOME', seed, now: NOW });
    const c = next.customer!;
    if (payment && c.target.payment !== payment) continue;
    if (c.target.lines.every((l) => isLineMakeable(next.stock, l))) return next;
  }
  throw new Error('no suitable seed');
}

const addAll = (s: GameState, lines: OrderLine[]) => lines.reduce((st, line) => gameReducer(st, { type: 'ADD_LINE', line }), s);

describe('gameReducer flow', () => {
  test('welcome → add → checkout → pay → result & revenue', () => {
    let s = welcome(fresh(), 'credit');
    expect(s.phase).toBe('ordering');
    s = addAll(s, s.customer!.target.lines);
    const total = orderTotal(s.cart);
    s = gameReducer(s, { type: 'START_CHECKOUT' });
    s = gameReducer(s, { type: 'SELECT_PAYMENT', method: 'credit', seed: 1 });
    s = gameReducer(s, { type: 'CONFIRM_PAYMENT' });
    expect(s.phase).toBe('result');
    expect(s.result!.stars).toBe(5);
    expect(s.revenueCents).toBe(total);
    expect(s.customersToday).toBe(1);
    s = gameReducer(s, { type: 'DISMISS_RESULT' });
    expect(s.phase).toBe('idle');
    expect(s.customer).toBeNull();
  });

  test('student ID collects the discounted amount', () => {
    let s = welcome(fresh(), 'student');
    s = addAll(s, s.customer!.target.lines);
    const quote = applyPayment('student', orderTotal(s.cart));
    s = gameReducer(s, { type: 'START_CHECKOUT' });
    s = gameReducer(s, { type: 'SELECT_PAYMENT', method: 'student', seed: 1 });
    s = gameReducer(s, { type: 'CONFIRM_PAYMENT' });
    expect(s.revenueCents).toBe(quote.due);
  });

  test('cash with correct and wrong change', () => {
    for (const correct of [true, false]) {
      let s = welcome(fresh(), 'cash');
      s = addAll(s, s.customer!.target.lines);
      s = gameReducer(s, { type: 'START_CHECKOUT' });
      s = gameReducer(s, { type: 'SELECT_PAYMENT', method: 'cash', seed: 3 });
      const { due, tendered } = s.checkout.cash!;
      s = gameReducer(s, { type: 'CONFIRM_PAYMENT', changeGiven: tendered - due + (correct ? 0 : 100) });
      expect(s.result!.stars).toBe(correct ? 5 : 4);
    }
  });

  test('wrong payment method: penalty, correction message, can retry', () => {
    let s = welcome(fresh(), 'linepay');
    s = addAll(s, s.customer!.target.lines);
    s = gameReducer(s, { type: 'START_CHECKOUT' });
    const before = patiencePct(s.customer!);
    s = gameReducer(s, { type: 'SELECT_PAYMENT', method: 'applepay', seed: 1 });
    expect(s.customer!.messages.at(-1)).toEqual({ kind: 'wrongPayment', expected: 'linepay' });
    expect(patiencePct(s.customer!)).toBeCloseTo(before - CONFIG.penaltyPct, 5);
    s = gameReducer(s, { type: 'SELECT_PAYMENT', method: 'linepay', seed: 1 });
    s = gameReducer(s, { type: 'CONFIRM_PAYMENT' });
    expect(s.result!.stars).toBe(4);
  });

  test('adding an item not in the order costs 10% patience', () => {
    let s = welcome(fresh());
    const before = patiencePct(s.customer!);
    const notOrdered = s.customer!.target.lines.some((l) => l.type === 'item' && l.itemId === 'macaron') ? 'cookie-pb' : 'macaron';
    s = gameReducer(s, { type: 'ADD_LINE', line: { uid: 'x', type: 'item', itemId: notOrdered, qty: 1 } });
    expect(patiencePct(s.customer!)).toBeCloseTo(before - 10, 5);
  });

  test('cancel checkout returns to ordering', () => {
    let s = welcome(fresh());
    s = addAll(s, s.customer!.target.lines);
    s = gameReducer(s, { type: 'START_CHECKOUT' });
    s = gameReducer(s, { type: 'CANCEL_CHECKOUT' });
    expect(s.phase).toBe('ordering');
    expect(s.revenueCents).toBe(0);
  });

  test('walkout at 0% → 0 stars, no revenue', () => {
    let s = welcome(fresh());
    s = gameReducer(s, { type: 'TICK', dt: s.customer!.patienceTotalMs + 1 });
    expect(s.phase).toBe('result');
    expect(s.result!.left).toBe(true);
    expect(s.ratings).toEqual([0]);
    expect(s.revenueCents).toBe(0);
  });

  test('patience turns yellow → impatient message', () => {
    let s = welcome(fresh());
    s = gameReducer(s, { type: 'TICK', dt: s.customer!.patienceTotalMs * 0.45 });
    expect(s.customer!.level).toBe('yellow');
    expect(s.customer!.messages.at(-1)).toMatchObject({ kind: 'emotion', key: 'impatient' });
  });

  test('forced restock lock at 5 low units', () => {
    const s = fresh();
    for (const id of ['milk-oat', 'milk-soy', 'sauce-choc', 'matcha', 'chai']) s.stock[id] = 0;
    expect(gameReducer(s, { type: 'WELCOME', seed: 1, now: NOW }).phase).toBe('idle');
    let r = gameReducer(s, { type: 'RESTOCK', ids: ['chai'] });
    r = gameReducer(r, { type: 'TICK', dt: CONFIG.restockMs + 1 });
    expect(r.stock.chai).toBe(20);
    expect(gameReducer(r, { type: 'WELCOME', seed: 1, now: NOW }).phase).toBe('ordering');
  });

  test('unavailable reply substitutes; skipping it costs a star', () => {
    // Find a customer who ordered a pastry, then make it unavailable.
    let s = fresh();
    let seed = 1;
    for (; seed < 500; seed++) {
      const n = gameReducer(s, { type: 'WELCOME', seed, now: NOW });
      if (n.customer!.target.lines.some((l) => l.type === 'item' && l.itemId.startsWith('donut'))) {
        s = n;
        break;
      }
    }
    const donut = s.customer!.target.lines.find((l) => l.type === 'item' && l.itemId.startsWith('donut'))!;
    if (donut.type !== 'item') throw new Error();
    for (const id of Object.keys(s.stock)) s.stock[id] = 20;
    s.stock[donut.itemId] = 0;

    // Skip reply → missed-reply deduction.
    let skip = addAll(s, s.customer!.target.lines.filter((l) => l !== donut));
    skip = gameReducer(skip, { type: 'START_CHECKOUT' });
    skip = gameReducer(skip, { type: 'SELECT_PAYMENT', method: skip.customer!.target.payment, seed: 1 });
    const c = skip.checkout.cash;
    skip = gameReducer(skip, { type: 'CONFIRM_PAYMENT', changeGiven: c ? c.tendered - c.due : undefined });
    expect(skip.result!.rating!.deductions.map((d) => d.reason)).toContain('missedReply');

    // Reply → substitute from the same group, dialogue updated.
    const r = gameReducer(s, { type: 'REPLY_UNAVAILABLE', seed: 9, now: NOW });
    const sub = r.customer!.messages.at(-1)!;
    expect(sub.kind).toBe('substitution');
    const newLine = r.customer!.target.lines.find((l) => l.uid !== donut.uid && !s.customer!.target.lines.includes(l));
    if (newLine && newLine.type === 'item') expect(newLine.itemId.startsWith('donut')).toBe(true);
  });
});

describe('persistence', () => {
  const memStorage = (): StorageLike & { data: Record<string, string> } => {
    const data: Record<string, string> = {};
    return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => void (data[k] = v) };
  };

  test('reload restores revenue', () => {
    const store = memStorage();
    saveState({ ...fresh(), revenueCents: 4210 }, store);
    expect(loadState(5, NOW, 'en-US', store).revenueCents).toBe(4210);
  });

  test('throwing storage falls back to defaults', () => {
    const bad: StorageLike = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    };
    const s = loadState(5, NOW, 'zh-TW', bad);
    expect(s.revenueCents).toBe(0);
    expect(s.lang).toBe('zh');
    expect(() => saveState(s, bad)).not.toThrow();
  });

  test('new day resets customersToday', () => {
    const store = memStorage();
    saveState({ ...fresh(), customersToday: 7 }, store);
    expect(loadState(5, NOW, 'en', store).customersToday).toBe(7);
    expect(loadState(5, NOW + 86_400_000, 'en', store).customersToday).toBe(0);
    expect(JSON.parse(store.data[STORAGE_KEY]).revenueCents).toBe(0);
  });

  test('NEW_GAME resets progress', () => {
    const s = gameReducer({ ...fresh(), revenueCents: 999, ratings: [5] }, { type: 'NEW_GAME', seed: 2, now: NOW });
    expect(s.revenueCents).toBe(0);
    expect(s.ratings).toEqual([]);
  });
});
