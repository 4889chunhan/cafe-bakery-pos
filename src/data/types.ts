export type Lang = 'en' | 'zh';
export type L10n = { en: string; zh: string };

export type Temp = 'hot' | 'iced';
export type Size = 12 | 16 | 20;
export const SIZES: Size[] = [12, 16, 20];

export type MilkId = 'milk-2' | 'milk-whole' | 'milk-skim' | 'milk-soy' | 'milk-almond' | 'milk-oat';
export type SyrupId =
  | 'syrup-vanilla'
  | 'syrup-caramel'
  | 'syrup-cane'
  | 'syrup-lavender'
  | 'syrup-sfvanilla'
  | 'syrup-pumpkin';
export type BobaId = 'boba-tapioca' | 'boba-strawberry' | 'boba-mango';
export type JuiceFlavor = 'apple' | 'orange' | 'cranberry';

/** Categories shown on the POS category rail. */
export type Category = 'combo' | 'coffee' | 'milktea' | 'pastry' | 'seasonal';

/** Sub-groups used for filter chips and for picking substitutes. */
export type Group =
  | 'espresso'
  | 'brewed'
  | 'tea'
  | 'milktea'
  | 'refresher'
  | 'bakery'
  | 'donut'
  | 'bagel'
  | 'cookie'
  | 'seasonal-drink'
  | 'seasonal-pastry';

export type MilkRule = 'required' | 'optional' | 'none';

export interface DrinkSpec {
  /** Prices in cents for 12 / 16 / 20 oz. */
  prices: [number, number, number];
  temps: Temp[];
  milk: MilkRule;
  /** Which add-on row the sidebar shows. */
  addon: 'shot' | 'boba';
  espresso: boolean;
  /**
   * Whether milk and syrup can be customized. Only coffee-bar drinks (brewed, espresso,
   * lattes, mochas…) allow it; milk teas, teas and refreshers keep their fixed recipe
   * and only take toppings.
   */
  customizable: boolean;
}

export interface MenuItem {
  id: string;
  name: L10n;
  category: Exclude<Category, 'combo'>;
  group: Group;
  kind: 'drink' | 'pastry';
  /** Pastry price in cents. */
  price?: number;
  drink?: DrinkSpec;
  /** Base stock units consumed per unit sold (modifiers are added on top). */
  recipe: string[];
  emoji: string;
  /** Bagels only: offers cream cheese add-on. */
  creamCheese?: boolean;
  /** Months (1-12) when a seasonal item is active. */
  seasonal?: number[];
}

export interface DrinkOpts {
  size: Size;
  temp: Temp;
  milk: MilkId | null;
  syrups: SyrupId[];
  shot: boolean;
  boba: BobaId[];
}

export interface ComboOpts {
  entreeId: string;
  /** Only for the "2 Donuts" entree: donut item ids. */
  donuts?: [string, string];
  drinkId: string;
  temp?: Temp;
  juice?: JuiceFlavor;
}

export interface ItemLine {
  uid: string;
  type: 'item';
  itemId: string;
  qty: number;
  drink?: DrinkOpts;
  creamCheese?: boolean;
}

export interface ComboLine {
  uid: string;
  type: 'combo';
  qty: number;
  combo: ComboOpts;
}

export type OrderLine = ItemLine | ComboLine;

export type PaymentMethod = 'cash' | 'credit' | 'applepay' | 'linepay' | 'student' | 'voucher' | 'coupon';
export const PAYMENT_METHODS: PaymentMethod[] = [
  'cash',
  'credit',
  'applepay',
  'linepay',
  'student',
  'voucher',
  'coupon',
];
