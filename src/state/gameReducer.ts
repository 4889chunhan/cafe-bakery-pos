import { getActiveMenu, getItem, SEASONAL_IDS, STOCK_BY_ID } from '../data/menu';
import type { L10n, Lang, OrderLine, PaymentMethod } from '../data/types';
import { CONFIG } from '../engine/config';
import { evaluate, rate, type Evaluation, type Rating } from '../engine/evaluate';
import { generateOrder, lineKey, pickSubstitute, unavailableLines, type TargetOrder } from '../engine/orders';
import { patienceDuration, patienceLevel, type PatienceLevel } from '../engine/patience';
import { currencyFor, toUsdCents, type Currency } from '../engine/currency';
import { applyPayment, isChangeCorrect, tenderFor, type PaymentQuote } from '../engine/payment';
import { orderTotal } from '../engine/pricing';
import { mulberry32, pick } from '../engine/rng';
import { consume, initialStock, isRestockLocked, restock, type Stock } from '../engine/stock';
import { CUSTOMER_AVATARS, CUSTOMER_NAMES, SMALL_TALK, SMALL_TALK_CHANCE, type EmotionKey } from '../i18n/dialogue';

/** Structured chat messages, rendered in the current language at display time. */
export type Message =
  | { kind: 'order'; lines: OrderLine[]; payment: PaymentMethod; variant: number }
  | { kind: 'smalltalk'; idx: number }
  | { kind: 'emotion'; key: EmotionKey; variant: number }
  | { kind: 'playerUnavailable' }
  | { kind: 'substitution'; orig: OrderLine; sub: OrderLine | null }
  | { kind: 'wrongPayment'; expected: PaymentMethod }
  | { kind: 'wrongChange' };

export interface Customer {
  id: number;
  name: L10n;
  /** Portrait id, e.g. "c042" → public/images/customers/c042.webp. */
  avatar: string;
  variant: number;
  target: TargetOrder;
  patienceMs: number;
  patienceTotalMs: number;
  level: PatienceLevel;
  messages: Message[];
  paymentMistake: boolean;
}

export interface CashState {
  due: number;
  tendered: number;
}

export interface Checkout {
  /** Currency the quote and cash amounts are in (fixed when payment is selected). */
  currency: Currency;
  method: PaymentMethod | null;
  quote: PaymentQuote | null;
  cash: CashState | null;
}

export interface OrderResult {
  left: boolean;
  stars: number;
  collected: number;
  evaluation: Evaluation | null;
  rating: Rating | null;
  customerName: L10n;
  emotion: EmotionKey;
  variant: number;
}

export type Phase = 'idle' | 'ordering' | 'checkout' | 'result';

export interface GameState {
  lang: Lang;
  sound: boolean;
  view: 'pos' | 'restock';
  phase: Phase;
  customer: Customer | null;
  cart: OrderLine[];
  checkout: Checkout;
  result: OrderResult | null;
  stock: Stock;
  restockQueue: string[];
  restockRemainingMs: number;
  revenueCents: number;
  ratings: number[];
  customersToday: number;
  dayKey: string;
  dailyNewId: string | null;
  orderNo: number;
}

export type Action =
  | { type: 'WELCOME'; seed: number; now: number }
  | { type: 'TICK'; dt: number }
  | { type: 'ADD_LINE'; line: OrderLine }
  | { type: 'UPDATE_LINE'; uid: string; line: OrderLine }
  | { type: 'SET_QTY'; uid: string; qty: number }
  | { type: 'REMOVE_LINE'; uid: string }
  | { type: 'REPLY_UNAVAILABLE'; seed: number; now: number }
  | { type: 'START_CHECKOUT' }
  | { type: 'CANCEL_CHECKOUT' }
  | { type: 'SELECT_PAYMENT'; method: PaymentMethod; seed: number }
  | { type: 'CONFIRM_PAYMENT'; changeGiven?: number }
  | { type: 'DISMISS_RESULT' }
  | { type: 'SET_VIEW'; view: 'pos' | 'restock' }
  | { type: 'RESTOCK'; ids: string[] }
  | { type: 'SET_LANG'; lang: Lang }
  | { type: 'TOGGLE_SOUND' }
  | { type: 'NEW_GAME'; seed: number; now: number };

export const dayKeyOf = (now: number) => {
  const d = new Date(now);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

/** One random seasonal item per day that's not already in season. */
export function rollDailyNew(seed: number, now: number): string | null {
  const month = new Date(now).getMonth() + 1;
  const pool = SEASONAL_IDS.filter((id) => !getItem(id).seasonal!.includes(month));
  return pool.length ? pick(mulberry32(seed), pool) : null;
}

export function newGameState(seed: number, now: number, lang: Lang): GameState {
  return {
    lang,
    sound: false,
    view: 'pos',
    phase: 'idle',
    customer: null,
    cart: [],
    checkout: { currency: 'USD', method: null, quote: null, cash: null },
    result: null,
    stock: initialStock(mulberry32(seed)),
    restockQueue: [],
    restockRemainingMs: 0,
    revenueCents: 0,
    ratings: [],
    customersToday: 0,
    dayKey: dayKeyOf(now),
    dailyNewId: rollDailyNew(seed + 1, now),
    orderNo: 1,
  };
}

const emptyCheckout: Checkout = { currency: 'USD', method: null, quote: null, cash: null };

function penalize(c: Customer): Customer {
  const patienceMs = Math.max(0, c.patienceMs - (CONFIG.penaltyPct / 100) * c.patienceTotalMs);
  return { ...c, patienceMs };
}

export const patiencePct = (c: Customer) => (c.patienceMs / c.patienceTotalMs) * 100;

function finish(state: GameState, result: OrderResult): GameState {
  return {
    ...state,
    phase: 'result',
    result,
    ratings: [...state.ratings, result.stars],
    customersToday: state.customersToday + 1,
    revenueCents: state.revenueCents + result.collected,
    checkout: emptyCheckout,
  };
}

function walkout(state: GameState, c: Customer): GameState {
  return finish(
    { ...state, customer: { ...c, patienceMs: 0 } },
    {
      left: true,
      stars: 0,
      collected: 0,
      evaluation: null,
      rating: null,
      customerName: c.name,
      emotion: 'leave',
      variant: c.variant,
    },
  );
}

function submit(state: GameState, changeGiven?: number): GameState {
  const c = state.customer;
  const { method, quote, cash, currency } = state.checkout;
  if (!c || !method || !quote) return state;
  let paymentMistake = c.paymentMistake;
  if (method === 'cash' && cash && !isChangeCorrect(cash.due, cash.tendered, changeGiven ?? -1)) paymentMistake = true;
  const missedUnavailableReply = unavailableLines(c.target, state.stock).length > 0;
  const evaluation = evaluate(c.target.lines, state.cart);
  const rating = rate(evaluation, { missedUnavailableReply, paymentMistake, patiencePct: patiencePct(c) });
  const emotion: EmotionKey = rating.stars >= 4.5 ? 'thanks' : rating.stars >= 3 ? 'neutral' : 'complaint';
  return finish(
    { ...state, stock: consume(state.stock, state.cart), customer: { ...c, paymentMistake } },
    {
      left: false,
      stars: rating.stars,
      collected: toUsdCents(quote.due, currency),
      evaluation,
      rating,
      customerName: c.name,
      emotion,
      variant: c.variant,
    },
  );
}

function addOrMerge(cart: OrderLine[], line: OrderLine): OrderLine[] {
  const key = lineKey(line);
  const i = cart.findIndex((l) => lineKey(l) === key);
  if (i < 0) return [...cart, line];
  return cart.map((l, j) => (j === i ? { ...l, qty: l.qty + line.qty } : l));
}

const inTarget = (c: Customer, line: OrderLine) =>
  c.target.lines.some((t) =>
    line.type === 'combo' ? t.type === 'combo' : t.type === 'item' && t.itemId === line.itemId,
  );

export function gameReducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'WELCOME': {
      if (state.phase !== 'idle' || isRestockLocked(state.stock)) return state;
      const rng = mulberry32(action.seed);
      const target = generateOrder(rng, getActiveMenu(new Date(action.now), state.dailyNewId));
      const total = patienceDuration(target.lines);
      const variant = Math.floor(rng() * 1024);
      const name = pick(rng, CUSTOMER_NAMES);
      const avatar = pick(rng, CUSTOMER_AVATARS);
      const messages: Message[] = [{ kind: 'order', lines: target.lines, payment: target.payment, variant }];
      if (rng() < SMALL_TALK_CHANCE) messages.push({ kind: 'smalltalk', idx: Math.floor(rng() * SMALL_TALK.length) });
      const customer: Customer = {
        id: state.orderNo,
        name,
        avatar,
        variant,
        target,
        patienceMs: total,
        patienceTotalMs: total,
        level: 'green',
        messages,
        paymentMistake: false,
      };
      return { ...state, phase: 'ordering', customer, cart: [], checkout: emptyCheckout, result: null };
    }

    case 'TICK': {
      let s = state;
      // Restock queue progresses regardless of phase.
      if (s.restockQueue.length) {
        let remaining = s.restockRemainingMs - action.dt;
        let queue = s.restockQueue;
        let stock = s.stock;
        while (queue.length && remaining <= 0) {
          stock = restock(stock, queue[0]);
          queue = queue.slice(1);
          remaining += CONFIG.restockMs;
        }
        s = { ...s, stock, restockQueue: queue, restockRemainingMs: queue.length ? remaining : 0 };
      }
      const c = s.customer;
      if (!c || (s.phase !== 'ordering' && s.phase !== 'checkout')) return s;
      const patienceMs = Math.max(0, c.patienceMs - action.dt);
      if (patienceMs <= 0) return walkout(s, c);
      const level = patienceLevel((patienceMs / c.patienceTotalMs) * 100);
      let messages = c.messages;
      if (level !== c.level && level !== 'green') {
        messages = [...messages, { kind: 'emotion', key: level === 'yellow' ? 'impatient' : 'upset', variant: c.variant }];
      }
      return { ...s, customer: { ...c, patienceMs, level, messages } };
    }

    case 'ADD_LINE': {
      const c = state.customer;
      if (state.phase !== 'ordering' || !c) return state;
      const customer = inTarget(c, action.line) ? c : penalize(c);
      return { ...state, cart: addOrMerge(state.cart, action.line), customer };
    }

    case 'UPDATE_LINE': {
      if (state.phase !== 'ordering') return state;
      const rest = state.cart.filter((l) => l.uid !== action.uid);
      const idx = state.cart.findIndex((l) => l.uid === action.uid);
      if (idx < 0) return state;
      const merged = rest.find((l) => lineKey(l) === lineKey(action.line));
      if (merged) return { ...state, cart: addOrMerge(rest, { ...action.line, uid: merged.uid }) };
      const cart = [...state.cart];
      cart[idx] = { ...action.line, uid: action.uid };
      return { ...state, cart };
    }

    case 'SET_QTY': {
      if (state.phase !== 'ordering') return state;
      if (action.qty <= 0) return { ...state, cart: state.cart.filter((l) => l.uid !== action.uid) };
      return { ...state, cart: state.cart.map((l) => (l.uid === action.uid ? { ...l, qty: Math.min(99, action.qty) } : l)) };
    }

    case 'REMOVE_LINE':
      if (state.phase !== 'ordering') return state;
      return { ...state, cart: state.cart.filter((l) => l.uid !== action.uid) };

    case 'REPLY_UNAVAILABLE': {
      const c = state.customer;
      if (!c || state.phase !== 'ordering') return state;
      const bad = unavailableLines(c.target, state.stock);
      if (!bad.length) return state;
      const rng = mulberry32(action.seed);
      const menu = getActiveMenu(new Date(action.now), state.dailyNewId);
      const messages: Message[] = [...c.messages, { kind: 'playerUnavailable' }];
      let lines = c.target.lines;
      for (const orig of bad) {
        const sub = pickSubstitute(rng, orig, menu, state.stock);
        messages.push({ kind: 'substitution', orig, sub });
        lines = sub ? lines.map((l) => (l.uid === orig.uid ? sub : l)) : lines.filter((l) => l.uid !== orig.uid);
      }
      const customer = { ...c, target: { ...c.target, lines }, messages };
      if (!lines.length) {
        // Nothing left to order: customer leaves without a sale, no rating recorded.
        return {
          ...state,
          phase: 'result',
          customer,
          checkout: emptyCheckout,
          result: {
            left: true,
            stars: 0,
            collected: 0,
            evaluation: null,
            rating: null,
            customerName: c.name,
            emotion: 'neutral',
            variant: c.variant,
          },
          customersToday: state.customersToday + 1,
        };
      }
      return { ...state, customer };
    }

    case 'START_CHECKOUT':
      if (state.phase !== 'ordering' || !state.cart.length) return state;
      return { ...state, phase: 'checkout', checkout: emptyCheckout };

    case 'CANCEL_CHECKOUT':
      if (state.phase !== 'checkout') return state;
      return { ...state, phase: 'ordering', checkout: emptyCheckout };

    case 'SELECT_PAYMENT': {
      const c = state.customer;
      if (state.phase !== 'checkout' || !c) return state;
      if (action.method !== c.target.payment) {
        return {
          ...state,
          checkout: emptyCheckout,
          customer: {
            ...penalize(c),
            paymentMistake: true,
            messages: [...c.messages, { kind: 'wrongPayment', expected: c.target.payment }],
          },
        };
      }
      const currency = currencyFor(state.lang);
      const quote = applyPayment(action.method, orderTotal(state.cart, currency), currency);
      const cash =
        action.method === 'cash'
          ? { due: quote.due, tendered: tenderFor(quote.due, mulberry32(action.seed), currency) }
          : null;
      return { ...state, checkout: { currency, method: action.method, quote, cash } };
    }

    case 'CONFIRM_PAYMENT': {
      if (state.phase !== 'checkout' || !state.checkout.quote) return state;
      const c = state.customer;
      const cash = state.checkout.cash;
      if (c && cash && !isChangeCorrect(cash.due, cash.tendered, action.changeGiven ?? -1)) {
        const withMsg = { ...state, customer: { ...c, messages: [...c.messages, { kind: 'wrongChange' } as Message] } };
        return submit(withMsg, action.changeGiven);
      }
      return submit(state, action.changeGiven);
    }

    case 'DISMISS_RESULT':
      if (state.phase !== 'result') return state;
      return { ...state, phase: 'idle', customer: null, cart: [], result: null, orderNo: state.orderNo + 1 };

    case 'SET_VIEW':
      return { ...state, view: action.view };

    case 'RESTOCK': {
      const ids = action.ids.filter((id) => STOCK_BY_ID[id] && !state.restockQueue.includes(id));
      if (!ids.length) return state;
      const restockQueue = [...state.restockQueue, ...ids];
      return {
        ...state,
        restockQueue,
        restockRemainingMs: state.restockQueue.length ? state.restockRemainingMs : CONFIG.restockMs,
      };
    }

    case 'SET_LANG':
      return { ...state, lang: action.lang };

    case 'TOGGLE_SOUND':
      return { ...state, sound: !state.sound };

    case 'NEW_GAME':
      return { ...newGameState(action.seed, action.now, state.lang), sound: state.sound };
  }
}

/** Average stars over all finished customers (walkouts count as 0). */
export const averageRating = (ratings: number[]) =>
  ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
