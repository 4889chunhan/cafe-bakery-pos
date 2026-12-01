import { createContext, useCallback, useContext, useEffect, useReducer, useRef, useState, type ReactNode } from 'react';
import type { L10n } from '../data/types';
import { CONFIG } from '../engine/config';
import { currencyFor, type Currency } from '../engine/currency';
import { formatMoney } from '../engine/pricing';
import { t as translate, type StringKey } from '../i18n/strings';
import { gameReducer, type Action, type GameState } from './gameReducer';
import { loadState, saveState } from './persist';

interface Ctx {
  state: GameState;
  dispatch: (a: Action) => void;
  t: (key: StringKey | string, vars?: Record<string, string | number>) => string;
  l: (s: L10n) => string;
  /** Display currency for the current language (USD for English, TWD for 繁中). */
  cur: Currency;
  /** Format a USD-cents amount in the display currency. */
  money: (cents: number) => string;
  /** Freezes the game clock, e.g. while the tour is open. */
  setPaused: (paused: boolean) => void;
}

const GameCtx = createContext<Ctx | null>(null);

export const randomSeed = () => Math.floor(Math.random() * 2 ** 31);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, undefined, () =>
    loadState(randomSeed(), Date.now()),
  );

  // Game clock: drains patience and runs the restock queue. Paused while the result card or tour is open.
  const [paused, setPaused] = useState(false);
  const needsTick = !paused && ((state.phase === 'ordering' || state.phase === 'checkout') || state.restockQueue.length > 0);
  const last = useRef(0);
  useEffect(() => {
    if (!needsTick) return;
    last.current = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      dispatch({ type: 'TICK', dt: now - last.current });
      last.current = now;
    }, CONFIG.tickMs);
    return () => clearInterval(id);
  }, [needsTick]);

  // Persist the durable parts whenever they change.
  const { revenueCents, ratings, customersToday, stock, lang, sound, dailyNewId, orderNo, dayKey } = state;
  useEffect(() => {
    saveState(state);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revenueCents, ratings, customersToday, stock, lang, sound, dailyNewId, orderNo, dayKey]);

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-Hant-TW' : 'en';
  }, [lang]);

  const t = useCallback((key: StringKey | string, vars?: Record<string, string | number>) => translate(lang, key, vars), [lang]);
  const l = useCallback((s: L10n) => s[lang] ?? s.en, [lang]);

  const cur = currencyFor(lang);
  const money = useCallback((cents: number) => formatMoney(cents, cur), [cur]);

  return <GameCtx.Provider value={{ state, dispatch, t, l, cur, money, setPaused }}>{children}</GameCtx.Provider>;
}

export function useGame(): Ctx {
  const ctx = useContext(GameCtx);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
