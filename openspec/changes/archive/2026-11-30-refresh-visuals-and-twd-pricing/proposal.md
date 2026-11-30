## Why

The menu photos were inconsistent and often off-center. Chinese-speaking players saw US dollar prices, and the customer panel felt flat: the avatar was a generic emoji and the customer only stated their order.

## What Changes

- Replace every menu photo with a Pexels photo cropped so the food is centered. Update the credits to the Pexels License.
- Price the 繁中 UI in New Taiwan dollars (×25, whole NT$). The English UI keeps USD.
- Make cash change-making in TWD use NT$ denominations.
- Redesign the customer panel:
  - a random illustrated portrait out of 100
  - comic speech bubbles that include small talk about the customer's life
  - the patience meter moved to the bottom of the panel
  - the panel at 48% of the left column height

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
- `localization`: currency follows the language
- `checkout-payment`: TWD discounts and cash denominations
- `customer-orders`: illustrated portraits, small talk and the panel layout
- `menu-catalog`: photo source and framing

## Impact

- New `src/engine/currency.ts`.
- Currency-aware `pricing.ts` and `payment.ts`.
- `gameReducer.ts`: `Checkout.currency`, and a `smalltalk` message type.
- UI: `CustomerPanel.tsx` and `app.css`.
- Assets: `public/images/menu/*` and `public/images/customers/c001–c100.webp`.
