## Context

Prices are authored in USD cents. The game needs a second display currency without duplicating the price data.

## Decisions

- **Conversion:** amounts convert from canonical USD cents at a fixed 25 TWD per USD and round to whole NT$. Each price component is converted before summing, so the totals shown always equal the sum of the parts shown.
- **Revenue:** score and revenue are stored in USD cents. A TWD payment converts back with `toUsdCents`.
- **Currency lock:** the currency is fixed on the checkout when the player picks a payment method. Switching language mid-checkout then can't change the tender that is already in progress.
- **Customer portraits:** `c001`–`c100`, 240×240 WebP. Each new customer gets a random one.
- **Small talk:** each customer has a 0.85 chance of one extra line, drawn from a pool of 40 lines in both languages.

## Risks / Trade-offs

- The ×25 rate is fixed rather than live. That is acceptable for a training game.
