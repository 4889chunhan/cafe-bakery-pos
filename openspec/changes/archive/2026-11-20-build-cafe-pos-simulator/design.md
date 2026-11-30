# Design

## Context

This is a greenfield project. The repo has only `openspec/` and the two source docs, `docs/menu-items.md` (menu, prices, recipes) and `docs/user-flow.md` (flow, layout, scoring). Requirements live in the change specs. The game runs fully client-side and has to deploy as static files. The menu is large (~90 items plus modifiers), and every string needs EN and zh-TW versions.

## Goals / Non-Goals

**Goals:**
- Keep all game rules in pure TypeScript functions so they can be unit-tested without the UI.
- Make the menu data the single source for POS cards, order generation, pricing, recipes and translations.
- Match the Easy POS look closely with plain CSS and design tokens.

**Non-Goals:**
- No backend, accounts, leaderboards or analytics.
- No animation library or audio assets. The sound toggle only stores a preference for a later change.
- No offline/PWA support.

## Decisions

### D1. React 18 + Vite + TypeScript, plain CSS modules
- The game has many interacting panels, and components plus typed data keep that manageable. Vite gives a fast dev server and a static `dist/` build, with `base` set for GitHub Pages.
- **Alternatives:** Vanilla JS (simpler, like the reference, but state syncing across 4 panels gets error-prone); Tailwind (fast, but the Easy POS look is easier to keep consistent with a small set of CSS variables).

### D2. Game state as a single reducer over a pure engine
- `src/engine/` holds pure functions: `generateOrder(rng, menu, stock, date)`, `priceLine(line)`, `evaluate(target, submitted, ctx)`, `consume(stock, lines)`, `applyPayment(method, total)`, `makeChange(due, tendered)`.
- `src/state/gameReducer.ts` composes them with actions such as `WELCOME`, `TICK`, `ADD_LINE`, `UPDATE_LINE`, `REMOVE_LINE`, `REPLY_UNAVAILABLE`, `START_CHECKOUT`, `PAY`, `CANCEL_CHECKOUT`, `RESTOCK_START/DONE`, `SET_LANG` and `NEW_GAME`.
- A single `useReducer` plus context drives the UI. A `setInterval` (250 ms) dispatches `TICK` with elapsed time to drain patience.
- **Alternatives:** Zustand or Redux (unneeded for one screen); state spread across components (makes scoring and testing hard).

### D3. Money in integer cents
- All prices are stored and calculated in cents to avoid float errors (for example, 10% off $12.40 = 124¢). They're formatted only at display time.
- Student discount rounds half-up to the cent.

### D4. Menu data as typed TS modules, generated from the doc by hand
- `src/data/menu.ts` defines `MenuItem { id, category, group, names: {en, zh}, prices: {12,16,20} | number, temps, milk: 'required'|'optional'|'none', allowsExtraShot, allowsBoba, recipe: StockId[], image, emoji, seasonal?: {months:number[]} }`.
- `src/data/stock.ts` lists the stock units, and `src/data/combo.ts` lists the combo entree and drink choices.
- A Vitest test checks that every recipe's `StockId` exists and every item has both language names.
- **Alternative:** parsing the markdown at build time. That's fragile, and the doc is meant for humans.

### D5. Order identity and evaluation
- A line's identity key is `itemId + size + temp + milk + sorted(syrups) + extras/boba + creamCheese`. For combos it's `combo:entree(+flavors)+drink(+temp/flavor)`.
- Evaluation groups target and submitted lines by itemId, then pairs them by best customization match. Unpaired lines count as missing or extra. Paired lines with different fields count as wrong customization. Same key with a different quantity counts as wrong quantity.
- Drink defaults are filled in on both sides before comparing, so "a latte" equals "16 oz Hot 2% Latte".

### D6. Dialogue templates with slots
- `src/i18n/dialogue.ts` holds per-language template arrays for the greeting, item phrases, combo opener, payment closer, impatient, upset, thanks, complaint and substitution lines.
- Item phrases are built from modifiers that differ from the defaults, for example "a 20 oz iced oat milk latte with caramel" or "一杯 20 oz 冰的燕麥奶拿鐵加焦糖".
- The customer stores the structured order, not the text, so switching language re-renders the dialogue from the same data.

### D7. Patience timing
- Duration = 35 s + 12 s per line + 4 s per extra unit of quantity, capped at 120 s. A penalty takes 10 percentage points.
- The timer pauses while the result card is open. It does not pause in the restock area.
- All constants live in `src/engine/config.ts` for tuning.

### D8. Order generation
- The engine uses a seeded RNG (mulberry32) so tests are deterministic. The game seeds it from `Date.now()`.
- Weights: 1–4 lines (weighted toward 1–2). About 20% chance of a combo. About 15% chance of a seasonal item when one is active. The payment method is picked uniformly.
- Ordered items are chosen from the full active menu, so customers can ask for low-stock items. That's what triggers the unavailable reply.
- Substitutes come from the same group and must be available.

### D9. Stock model
- `Record<StockId, {level, max}>`. An item is available when every unit in its recipe is above the low threshold (20% of max).
- Options such as specific milks and syrups are checked separately in the sidebar.
- Restocking one unit takes 1.5 s, and only one unit refills at a time.
- A "Restock all low" button queues every low unit.

### D10. i18n without a library
- `src/i18n/strings.ts` maps keys to `{en, zh}`. A `t(key, vars)` function falls back to `en`.
- Language lives in game state and is saved to storage. Its initial value comes from `navigator.language`.
- **Alternative:** react-i18next. It's heavier than needed for two languages.

### D11. Persistence
- `localStorage['cafe-pos:v1']` stores `{revenueCents, ratings[], customersToday, dayKey, stock, lang}`.
- It's written on every result and every restock. Every read and write is wrapped in try/catch, and the game falls back to defaults if storage fails.
- `dayKey` (the local date) resets `customersToday` and re-rolls the daily "New" item when the date changes.

### D12. Product photos
- Royalty-free photos come from Unsplash, Pexels or Wikimedia Commons, with licenses that allow reuse.
- They're downloaded into `public/images/menu/<itemId>.webp`, cropped square and resized to 400×400 (~25–40 KB each).
- Each source URL, author and license is recorded in `public/images/CREDITS.md`.
- Items without a good photo get none at first and show the category emoji (spec fallback). The user will replace some photos later, which only means dropping in a file with the same `<itemId>` name.
- **Alternative:** hotlinking remote URLs. That breaks offline and is subject to rate limits.

### D13. Layout
- The page uses a CSS grid: `grid-template-columns: minmax(320px, 30%) 1fr` and `grid-template-rows: auto auto 1fr`. The left column stacks dialogue and current order. The right column holds payment (top) and the POS (filling the rest).
- The POS itself is a nested grid: `[rail 96px][grid 1fr][sidebar 320px when open]`.
- Below 1024 px everything collapses to one column (spec order).

**Design tokens:**

| Token | Value |
|---|---|
| `--bg` | `#E9EDF5` |
| `--card` | `#FFFFFF` |
| `--accent` | `#FF5A2C` |
| `--accent-soft` | `#FFE3DA` |
| `--green` | `#1FA971` |
| `--text` | `#1E1E24` |
| `--muted` | `#8A8F9C` |
| `--radius` | `16px` |

Font: Poppins (Google Fonts), falling back to system-ui and Noto Sans TC for Chinese.

## Risks / Trade-offs

- [Some menu items have no free photo that matches well, such as IU Sugar Cookie and Hoosier Lemonade] → Use the closest generic photo or the emoji fallback. The user plans to replace some photos anyway.
- [Order evaluation feels unfair when the dialogue is ambiguous] → Only non-default modifiers are spoken, and defaults are filled in before comparing (D5), so what's said is exactly what's checked.
- [The menu is large, and players may struggle to find items in time] → Use filter chips and a generous patience formula (D7), with constants that are easy to tune.
- [Translation drift as items are added] → A unit test checks that every item and string key has both languages.
- [The random starting stock can trigger the forced-restock lock right away] → Cap the initial number of low units at 3 when generating.
- [Licensing mistakes with downloaded photos] → Only use sources whose license allows reuse, and record every photo in CREDITS.md.

## Migration Plan

This is a new app with no migration. Deploy with `npm run build` and publish `dist/` to GitHub Pages; `vite.config.ts` sets `base`. Roll back by redeploying the previous build. The storage key is versioned (`v1`), so later schema changes can discard or migrate old saves.

## Open Questions

- Exact recipe for Hoosier Lemonade. It's assumed to be lemonade with cranberry juice, which only changes data.
- Final patience and penalty constants should be tuned after playtesting. They live in config only.
