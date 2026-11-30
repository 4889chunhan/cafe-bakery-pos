# Café Bakery POS Simulator

A browser game where you run the register at a campus café bakery. Read each customer's order, find the items on the POS, customize drinks, handle out-of-stock items, and take the right payment before their patience runs out.

- **Menu & recipes:** [docs/menu-items.md](docs/menu-items.md)
- **Game flow (中文):** [docs/user-flow.md](docs/user-flow.md)
- **Spec & design:** `openspec/changes/build-cafe-pos-simulator/`

## Run it

Needs Node 20+.

```bash
npm install
npm run dev        # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm test` | Unit tests for game rules, data, i18n and state (Vitest) |
| `npm run build` | Type-check and build the static site into `dist/` |
| `npm run preview` | Serve the built `dist/` locally |

## How to play

1. Click **Welcome next customer**. Read what they want in the top-left bubble.
2. Find the items on the POS:
   - Pastries add with one tap.
   - Drinks open the customization sidebar: size, temperature, milk, syrup, extra shot or boba.
   - Combos use the 3-column picker.
3. If an item has a 🔴 dot, it's out of stock. Click **"Sorry, that item is unavailable today"** under the dialogue and the customer will pick something else.
4. Click **Send & Checkout** and pick the payment method the customer mentioned. For cash, count out the change.
5. Each order is rated 1–5★. A customer who runs out of patience leaves (0★, no sale).
6. When 5 or more ingredients run low, you have to visit **Go to Restock** before serving the next customer.

Use the 🌐 button to switch between English and 中文. Progress (revenue, ratings, stock, language) is saved in your browser. **New game** resets it.

## Deploy to GitHub Pages

The build uses relative paths (`base: './'`), so it works under any repo path.

```bash
npm run build
npx gh-pages -d dist      # or upload dist/ with the GitHub Pages action
```

## Replace product photos

Photos live in `public/images/menu/<itemId>.webp` (square, about 400×400). To swap one:

1. Save your image with the same file name. Item ids are in `src/data/menu.ts` and `src/data/combo.ts`.
2. If it's a new id, add it to `IMAGE_IDS` in `src/data/images.ts`.
3. Update its row in [public/images/CREDITS.md](public/images/CREDITS.md).

Items without a photo show an emoji instead.

## Tuning

Patience time, penalties, the low-stock threshold, restock speed and discounts are all in `src/engine/config.ts`.

## Project layout

```
src/
  data/        menu, combo, stock units, image list
  engine/      pure game rules (pricing, orders, evaluation, payment, stock, patience)
  i18n/        UI strings + customer dialogue (EN / zh-TW)
  state/       reducer, persistence, React context + game clock
  components/  Header, CustomerPanel, OrderPanel, PaymentPanel, PosPanel, DrinkSidebar, ComboPicker, RestockView, ResultCard
```
