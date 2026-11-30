# Proposal

## Why

We want a browser game where players practice the cashier side of a campus café bakery. They read a customer's spoken order, find the items on a realistic POS, customize drinks, handle out-of-stock items, and take the right payment, all against a patience timer. The project is empty today. This change builds the first playable version, inspired by the mechanics of the reference cashier simulator (https://jasminechuang.github.io/cashier_stimulator/) and the visual style of the "Easy POS" reference.

## What Changes

- New single-page React + Vite + TypeScript app in the project root that builds to a static site.
- 4-panel game screen: customer dialogue (top-left), selected items (bottom-left), payment methods (top-right), POS (right main) with a "Go to Restock" button.
- Menu data from `docs/menu-items.md`: Combo, Coffee & Tea, Milk Tea & Refreshers, Pastries (bakery case, donuts, bagels, cookies), and date-based New/Seasonal items. Each item has a price, modifiers, an ingredient recipe and a product photo.
- Customer generator that writes 1–3 sentence orders (items, quantities, drink details, combo, payment method), plus a patience bar that drains over time.
- POS item grid with a category rail and filter chips, a drink customization sidebar (size, temp, milk, syrup, extras/boba), and a 3-column combo picker.
- Ingredient stock with red "low" lights, an "unavailable" reply under the dialogue, a restock area, and a forced restock when 5 or more ingredients are low.
- Checkout with 7 payment methods (Cash with making change, Credit Card, Apple Pay, LINE Pay, Student ID 10% off, Employee Voucher, Coupon).
- Per-order scoring (1–5 stars), a running revenue and average rating, and progress saved in localStorage.
- EN / 繁體中文 language toggle for all UI and dialogue text.
- Royalty-free product photos for menu items, stored locally with an attribution file and an emoji fallback.

## Capabilities

### New Capabilities
- `menu-catalog`: menu items, categories, prices, modifiers, combo rules, seasonal availability and item images.
- `customer-orders`: customer arrival, order generation and dialogue, the patience timer, and the unavailable-item exchange.
- `pos-ordering`: the POS screen layout, item grid, drink customization, the combo picker, and the current order (cart).
- `inventory-restock`: ingredient stock, consumption, low-stock lights, the restock area and the forced-restock lock.
- `checkout-payment`: payment method selection, discounts, cash change-making and order submission.
- `game-scoring`: order evaluation, star rating, revenue, the result card and saved progress.
- `localization`: the EN / zh-TW language toggle covering UI, item names and customer dialogue.

### Modified Capabilities
<!-- None; this is a new project. -->

## Impact

- New code: `package.json`, Vite config, `src/` (components, game state, data), `public/images/` (product photos).
- Dependencies: `react`, `react-dom`, `vite`, `typescript`, `vitest` (tests for the game logic). No backend.
- Docs: `docs/menu-items.md` and `docs/user-flow.md` are the source for the menu data and the flow.
- Deployment: a static build that works on GitHub Pages or any static host.
- Out of scope for this change: the boss dashboard, shop upgrades, customer album, daily missions, multiplayer and sound effects beyond a mute toggle.
