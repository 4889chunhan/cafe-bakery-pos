import { ALL_STOCK } from '../data/menu';
import type { Lang } from '../data/types';
import { initialLang } from '../i18n/strings';
import { dayKeyOf, newGameState, rollDailyNew, type GameState } from './gameReducer';

export const STORAGE_KEY = 'cafe-pos:v1';

type Saved = Pick<
  GameState,
  'revenueCents' | 'ratings' | 'customersToday' | 'dayKey' | 'stock' | 'lang' | 'sound' | 'dailyNewId' | 'orderNo'
>;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function safeStorage(): StorageLike | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export function loadState(seed: number, now: number, browserLang?: string, storage = safeStorage()): GameState {
  let saved: Partial<Saved> | null = null;
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    saved = raw ? (JSON.parse(raw) as Partial<Saved>) : null;
  } catch {
    saved = null;
  }
  const lang: Lang = initialLang(saved?.lang, browserLang);
  const base = newGameState(seed, now, lang);
  if (!saved) return base;

  // Keep known stock units only, and add any new units at their fresh level.
  const stock = { ...base.stock };
  if (saved.stock)
    for (const s of ALL_STOCK)
      if (typeof saved.stock[s.id] === 'number') stock[s.id] = Math.max(0, Math.min(s.max, saved.stock[s.id]));

  const today = dayKeyOf(now);
  const sameDay = saved.dayKey === today;
  return {
    ...base,
    stock,
    revenueCents: saved.revenueCents ?? 0,
    ratings: Array.isArray(saved.ratings) ? saved.ratings : [],
    sound: saved.sound ?? true,
    orderNo: saved.orderNo ?? 1,
    dayKey: today,
    customersToday: sameDay ? (saved.customersToday ?? 0) : 0,
    dailyNewId: sameDay ? (saved.dailyNewId ?? null) : rollDailyNew(seed + 1, now),
  };
}

export function saveState(state: GameState, storage = safeStorage()): void {
  const saved: Saved = {
    revenueCents: state.revenueCents,
    ratings: state.ratings,
    customersToday: state.customersToday,
    dayKey: state.dayKey,
    stock: state.stock,
    lang: state.lang,
    sound: state.sound,
    dailyNewId: state.dailyNewId,
    orderNo: state.orderNo,
  };
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch {
    /* storage unavailable — keep playing without saving */
  }
}
