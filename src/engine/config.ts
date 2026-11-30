/** Tunable game constants (design.md D7, D9). */
export const CONFIG = {
  /** Patience duration = base + perLine × lines + perExtraQty × (totalQty − lines), capped. */
  patienceBaseMs: 35_000,
  patiencePerLineMs: 12_000,
  patiencePerExtraQtyMs: 4_000,
  patienceMaxMs: 180_000,
  /** Every customer gets at least this long… */
  patienceMinMs: 60_000,
  /** …or this long if any drink is customized (milk swap/add, syrup, extra shot, boba). */
  patienceCustomMinMs: 90_000,
  /** …or this long if the order has this many lines (品項) or more. */
  patienceManyLinesMinMs: 120_000,
  patienceManyLines: 3,
  /** Percentage points lost per mistake. */
  penaltyPct: 10,
  /** Patience color thresholds (percent). */
  greenAbove: 60,
  redBelow: 30,
  /** A unit is low at or below this fraction of max. */
  lowFraction: 0.2,
  /** Forced restock when this many units are low. */
  forcedRestockAt: 5,
  /** Max low units at the start of a new game. */
  initialLowCap: 3,
  restockMs: 1_500,
  tickMs: 250,
  /** Order generation. */
  comboChance: 0.2,
  seasonalChance: 0.15,
  lineCountWeights: [0.4, 0.35, 0.17, 0.08] as const,
  qtyWeights: [0.75, 0.2, 0.05] as const,
  /** Discounts (cents / ratio). */
  studentDiscount: 0.1,
  voucherMax: 1000,
  couponOff: 200,
} as const;
