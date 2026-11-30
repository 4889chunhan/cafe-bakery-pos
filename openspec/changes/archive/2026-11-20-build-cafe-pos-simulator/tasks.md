# Tasks

## 1. Project Setup

- [x] 1.1 Scaffold a Vite React-TS app in the project root (keep `openspec/` and `docs/`), add `vitest`, and add the `dev`/`build`/`test` scripts. Verify that `npm run dev` serves a page and `npm test` runs.
- [x] 1.2 Add global CSS with the design tokens from D13, Poppins and Noto Sans TC fonts, and the base body background. Verify the blank page shows the `--bg` color.
- [x] 1.3 Set `base` in `vite.config.ts` for GitHub Pages. Verify `npm run build` produces `dist/index.html` with relative asset paths.

## 2. Menu & Stock Data

- [x] 2.1 Write `src/data/stock.ts` with all stock units from `docs/menu-items.md` §6 (groups, max 20 or 12). Verify with a unit test that the unit count matches the doc.
- [x] 2.2 Write `src/data/menu.ts` with every item from `docs/menu-items.md` §2–§5 (EN/zh names, cents prices, temps, milk rule, extras/boba flags, recipe, emoji, image path, seasonal months). Verify with a test that every recipe StockId exists and every item has both names.
- [x] 2.3 Write `src/data/combo.ts` with the entree and drink lists and the $8.95 price. Verify with a test that no combo drink uses Espresso Beans.
- [x] 2.4 Implement `getActiveMenu(date, dailyNewId)`. Verify with tests for November (PSL shown, Peppermint Mocha hidden) and for the daily "New" item.

## 3. Product Photos

- [x] 3.1 Find royalty-free photos (Unsplash, Pexels or Wikimedia Commons with reuse-allowed licenses) for as many items as possible, and save them to `public/images/menu/<itemId>.webp` at 400×400. Verify each file exists and is under 60 KB.
- [x] 3.2 Record each photo's source URL, author and license in `public/images/CREDITS.md`, and list the items still using the emoji fallback. Verify every image file has a CREDITS entry.

## 4. Game Engine (pure functions)

- [x] 4.1 Add a seeded RNG (mulberry32) and `src/engine/config.ts` with the patience, penalty, low-threshold and restock-delay constants. Verify with a test that the same seed gives the same sequence.
- [x] 4.2 Implement `priceLine` and `orderTotal` in cents, covering size, non-dairy milk, syrups, shot, boba, cream cheese and combo. Verify the spec price scenarios pass as tests ($6.05 latte, $5.65 macchiato, $3.50 bagel, $8.95 combo).
- [x] 4.3 Implement stock helpers (`isLow`, `isItemAvailable`, `lowCount`, `consume`, `restock`, initial random stock with at most 3 low). Verify with the inventory spec scenarios as tests.
- [x] 4.4 Implement `generateOrder` (lines, quantities, defaults-filled customization, combo, payment, seasonal, low-stock items allowed) and `pickSubstitute`. Verify with seeded tests that every item is active and that substitutes come from the same group and are available.
- [x] 4.5 Implement `evaluate` (line keys, pairing, missing/extra/qty/customization, unavailable-reply check) and `rate` (deductions, clamp to 1–5, half steps). Verify with tests for the perfect, mismatch and floor scenarios.
- [x] 4.6 Implement `applyPayment` (student 10% half-up, voucher ≤ $10, coupon $2, floor at 0), `tenderFor(due)` and `isChangeCorrect`. Verify with the checkout spec scenarios as tests ($11.16, $0.00, $3.95 change).
- [x] 4.7 Implement `patienceDuration` and the patience color thresholds. Verify with tests for the duration cap and the 60%/30% boundaries.

## 5. i18n

- [x] 5.1 Add `src/i18n/strings.ts` (UI keys with en/zh) and `t()` with English fallback. Verify with a test that a missing zh key returns the English text.
- [x] 5.2 Add `src/i18n/dialogue.ts` with templates for each language (greeting, item phrase, combo opener, payment closer, impatient, upset, thanks, complaint, substitution, wrong-payment) and `renderOrderDialogue(order, lang)`. Verify with a test that the 20 oz iced oat caramel latte / Apple Pay dialogue contains every detail in both languages.
- [x] 5.3 Pick the initial language from the saved value or `navigator.language`. Verify with a test that zh-TW gives 中文 and en-US gives EN.

## 6. Game State

- [x] 6.1 Implement `gameReducer` with every action from D2, and a `GameProvider` with a 250 ms `TICK` interval that pauses while the result card is open. Verify with reducer tests: welcome → add → checkout → pay produces a result and updates revenue.
- [x] 6.2 Add patience penalties (wrong item added, wrong payment), the customer walkout at 0%, and the forced-restock lock on `WELCOME`. Verify with reducer tests for the walkout (0★, no revenue) and for the lock at 5 low units.
- [x] 6.3 Add persistence (`cafe-pos:v1`, try/catch, dayKey reset, New game). Verify with a test that a reload restores revenue and that a throwing storage falls back to defaults.

## 7. UI — Layout & Header

- [x] 7.1 Build `AppShell` with the 4-panel CSS grid and single-column fallback below 1024 px. Verify in the browser at 1440×900 (no page scroll) and at 390 px wide (stacked, no horizontal scroll).
- [x] 7.2 Build `Header` (logo, revenue, average ★, customers today, EN/中文 toggle, sound toggle, New game with confirm). Verify that toggling the language re-renders labels while a customer stays mid-order.

## 8. UI — Customer & Current Order

- [x] 8.1 Build `CustomerPanel` (Welcome button with lock message, avatar, name, dialogue bubble, patience bar colors, emotion lines, unavailable reply button). Verify in the browser that the reply button appears only when needed and that the dialogue updates after a substitution.
- [x] 8.2 Build `OrderPanel` (lines with summary, −/+, delete, line total, totals, Send & Checkout disabled when empty, click a drink line to edit). Verify in the browser by adding, editing and removing lines and checking that the totals update.

## 9. UI — POS

- [x] 9.1 Build `CategoryRail` and `FilterChips` in the Easy POS style (green active category, orange-red active chip). Verify that Pastries → Donuts shows only donuts.
- [x] 9.2 Build `ItemCard` (photo with emoji fallback, name, price, quantity control, red low-stock dot, blocked click with tooltip). Verify that a broken image path shows the emoji with no layout shift.
- [x] 9.3 Build `DrinkSidebar` (size, temp, milk, syrup ≤ 2, shot or boba ≤ 2, live price, disabled unavailable options, Add/Save). Verify the Caramel Macchiato 12 oz Iced Almond → $5.65 line in the browser.
- [x] 9.4 Build the `ComboPicker` three columns (2-donut flavors, hot/iced, juice flavor, Add enabled only when complete). Verify the Bagel + Iced Green Tea + Fruit Cup → $8.95 line in the browser.
- [x] 9.5 Build `RestockView` (grouped list, level bars, red lights, per-unit Restock with delay, Restock all low, Back to POS) and the "Go to Restock" button with its low-count badge. Verify that restocking until fewer than 5 units are low re-enables Welcome.

## 10. UI — Checkout & Result

- [x] 10.1 Build `PaymentPanel` (7 methods, disabled before checkout, subtotal/discount/due, wrong-method customer reply, Cancel). Verify in the browser that choosing LINE Pay vs Apple Pay shows the correction line.
- [x] 10.2 Build `CashDrawer` (tendered amount, denomination buttons, running change, undo, confirm). Verify the $6.05 due / $10 tendered → $3.95 flow in the browser.
- [x] 10.3 Build `ResultCard` (stars, amount, correct/incorrect list, Next customer). Verify that a deliberately wrong order lists each mistake and the expected star deduction.

## 11. Integration Check

- [x] 11.1 Play 5 full customers in each language, covering a combo, a cash order, an unavailable substitution, a walkout and a forced restock. Verify there are no console errors and that header stats and stock match the expected values.
- [x] 11.2 Run `npm test` and `npm run build`. Verify that both pass and that `dist/` serves correctly with `npx vite preview`.
- [x] 11.3 Add `README.md` with how to run, test, build, deploy to GitHub Pages and replace photos. Verify that the steps work from a fresh clone.

## Workflow follow-up

- Review the plan, then run the apply workflow to implement.
- Archive the change with `openspec archive build-cafe-pos-simulator` after implementation is verified.
