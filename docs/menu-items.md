# Café Bakery Menu Items

Source of truth for the simulator's menu data. Prices are in USD and are game values, not real ones.
Item names were cleaned up from the original list: `can sugar` → cane sugar, `chadder` → cheddar, `macron` → macaron.

Contents:
1. [Combo Meal](#1-combo-meal)
2. [Coffee & Tea](#2-coffee--tea)
3. [Milk Tea & Refreshers](#3-milk-tea--refreshers)
4. [Pastries](#4-pastries)
5. [New / Seasonal](#5-new--seasonal)
6. [Ingredients & Stock](#6-ingredients--stock)

---

## 1. Combo Meal

**$8.95 flat.** A customer who wants a combo says so at the start of the order, and the POS switches to a 3-column picker:

| Column | Rule | Choices |
|---|---|---|
| ① Entree | pick 1 | 2 Donuts (any 2 flavors) · Bagel w/ Cream Cheese · Cinnamon Roll · Chocolate Croissant · Plain Croissant · Spinach Feta Bistro · Ham & Cheese Croissant · Bacon, Egg & Cheese Croissant · Spinach Ricotta Croissant · Cherry Cheesecake Danish · Coffee Cake |
| ② Drink | pick 1, **no espresso drinks** | Cold Brew · Hot Brew Coffee · Water Bottle · Green Tea · Black Tea · Herbal Tea · Juice (Apple / Orange / Cranberry) |
| ③ Side | always included | Fruit Cup |

- Combo coffee and tea are a fixed 16 oz. The only choice is hot or iced. Cold Brew is iced only.
- Paid add-ons (syrup, milk, extra shot) aren't allowed in a combo.

---

## 2. Coffee & Tea

Every drink is customized in the right-hand POS sidebar: **Size → Temp → Milk → Syrup → Extras**.

### 2.1 Drinks

| Item | 12 oz | 16 oz | 20 oz | Temp | Espresso | Milk |
|---|---|---|---|---|---|---|
| Brewed Coffee | 2.45 | 2.75 | 2.95 | Hot / Iced | – | optional splash |
| Cold Brew | 3.75 | 4.15 | 4.55 | Iced only | – | optional splash |
| Americano | 3.25 | 3.65 | 3.95 | Hot / Iced | ✔ | optional splash |
| Latte | 4.25 | 4.75 | 5.25 | Hot / Iced | ✔ | required |
| Cappuccino | 4.25 | 4.75 | 5.25 | Hot only | ✔ | required |
| Caramel Macchiato | 4.95 | 5.45 | 5.95 | Hot / Iced | ✔ | required |
| Mocha | 4.75 | 5.25 | 5.75 | Hot / Iced | ✔ | required |
| White Mocha | 4.95 | 5.45 | 5.95 | Hot / Iced | ✔ | required |
| Matcha Latte | 4.75 | 5.25 | 5.75 | Hot / Iced | – | required |
| Chai Latte | 4.45 | 4.95 | 5.45 | Hot / Iced | – | required |
| Jasmine Green Tea | 2.75 | 3.15 | 3.45 | Hot / Iced | – | – |
| Black Tea | 2.75 | 3.15 | 3.45 | Hot / Iced | – | optional splash |
| Herbal Tea | 2.75 | 3.15 | 3.45 | Hot / Iced | – | – |
| Lemonade | 3.25 | 3.65 | 3.95 | Iced only | – | – |

> Cold Brew wasn't in the original Coffee & Tea list (only in the combo). It's added here so customers can order it on its own.

### 2.2 Modifiers

| Group | Options | Price |
|---|---|---|
| Size | 12 oz · 16 oz · 20 oz | see table |
| Temp | Hot · Iced | – |
| Milk | 2% · Whole · Skim · Soy · Almond · Oat | Soy / Almond / Oat **+$0.70** |
| Syrup (0–2 picks) | Vanilla · Caramel · Cane Sugar · Lavender · Sugar-Free Vanilla · Pumpkin Spice | **+$0.60** each |
| Extras | + Add a Shot (espresso) | **+$0.95** |

Milk and syrup can be customized only on coffee-bar drinks: Brewed Coffee, Cold Brew, Americano, Latte, Cappuccino, Caramel Macchiato, Mocha, White Mocha, Matcha Latte, Chai Latte and the seasonal lattes/mochas. Jasmine Green Tea, Black Tea, Herbal Tea and Lemonade keep their recipe.

Defaults: 16 oz · Hot (Iced if hot isn't offered) · 2% milk where milk is required · no syrup.

---

## 3. Milk Tea & Refreshers

Same sidebar as Coffee & Tea, but with **Boba** instead of Extras.

| Item | 12 oz | 16 oz | 20 oz | Temp | Milk |
|---|---|---|---|---|---|
| Classic Milk Tea | 4.50 | 5.00 | 5.50 | Hot / Iced | required |
| Taro Milk Tea | 4.95 | 5.45 | 5.95 | Hot / Iced | required |
| Thai Milk Tea | 4.95 | 5.45 | 5.95 | Iced only | required |
| Green Tea (boba bar) | 3.95 | 4.45 | 4.95 | Hot / Iced | – |
| Dragon Fruit Lemonade | 4.75 | 5.25 | 5.75 | Iced only | – |
| Hoosier Lemonade | 4.50 | 5.00 | 5.50 | Iced only | – |

| Group | Options | Price |
|---|---|---|
| Boba (0–2 picks) | Tapioca · Strawberry Popping · Mango Popping | **+$0.75** each |

> Milk teas and refreshers take **toppings only**: milk is fixed by the recipe (2% for milk teas) and syrups aren't offered.

> Hoosier Lemonade is assumed to be lemonade with cranberry juice (a cream-and-crimson look). Change the recipe in §6 if it's different.

---

## 4. Pastries

Pastries are tapped once per piece. They have no customization, except that bagels can add cream cheese.

### 4.1 Bakery Case

| Item | Price |
|---|---|
| Cinnamon Roll | 3.75 |
| Chocolate Croissant | 3.95 |
| Plain Croissant | 3.25 |
| Spinach Feta Bistro | 4.95 |
| Ham & Cheese Croissant | 5.25 |
| Bacon, Egg & Cheese Croissant | 5.75 |
| Spinach Ricotta Croissant | 4.95 |
| Cherry Cheesecake Danish | 3.95 |
| Strawberry Danish | 3.75 |
| Coffee Cake | 3.45 |
| Double Chocolate Muffin | 3.45 |
| Apple Crumb Muffin | 3.45 |
| Strawberry Turnover | 3.65 |
| Pumpkin Bread (slice) | 3.25 |
| Banana Bread (slice) | 3.25 |

> The original list had both "Cherry Cheese Cake Danish" and "cherry cheese danish". They're merged into one item, **Cherry Cheesecake Danish**.

### 4.2 Donuts — $1.75 each

Chocolate · Vanilla · Yogurt Cake · Sprinkle

### 4.3 Bagels — $2.75 each (+ Cream Cheese $0.75)

Plain · Cheddar Cheese · Everything · Grain

### 4.4 Cookies

| Item | Price |
|---|---|
| Special Chewy Cookie | 2.25 |
| Chocolate Chip Cookie | 2.25 |
| Brown Butter Cookie | 2.50 |
| Peanut Butter Cookie | 2.25 |
| IU Sugar Cookie | 2.50 |
| Macaron | 2.00 |
| Gingerbread Cookie | 2.25 |
| Sprinkle Sugar Cookie | 2.25 |

---

## 5. New / Seasonal

Seasonal items appear in a **⭐ New** POS category and in customer orders only while they're active. The game picks them by the player's real-world date. Each game day also adds one random item from this pool as "New this week".

| Item | Category | Price | Active |
|---|---|---|---|
| Pumpkin Spice Latte | Coffee & Tea (latte rules) | 4.95 / 5.45 / 5.95 | Sep – Nov |
| Peppermint Mocha | Coffee & Tea (mocha rules) | 4.95 / 5.45 / 5.95 | Dec |
| Christmas Cookie | Cookies | 2.50 | Dec |
| Gingerbread Latte | Coffee & Tea (latte rules) | 4.95 / 5.45 / 5.95 | Dec – Jan |
| Valentine's Sugar Donut | Donuts | 2.25 | Feb |
| Strawberry Matcha Latte | Coffee & Tea (matcha rules) | 5.25 / 5.75 / 6.25 | Mar – May |
| Mango Boba Lemonade | Milk Tea & Refreshers | 4.95 / 5.45 / 5.95 | Jun – Aug |

---

## 6. Ingredients & Stock

Every item uses one or more **stock units**. Each sale uses one unit of each ingredient the item needs. The POS restock panel shows the stock levels.

- **Low (🔴 red light):** stock ≤ 20% of max. The item can't be served. If a customer orders it, the player must answer "Sorry, that's unavailable today" and the customer picks something else.
- **Forced restock:** when **5 or more** stock units are low, no new customer can be welcomed until the player visits the Restock area.

### 6.1 Drink Ingredients (max 20 servings each)

| Group | Stock units |
|---|---|
| Coffee | Espresso Beans · Drip Coffee · Cold Brew Concentrate |
| Milk | 2% · Whole · Skim · Soy · Almond · Oat |
| Syrup | Vanilla · Caramel · Cane Sugar · Lavender · SF Vanilla · Pumpkin Spice |
| Sauce | Chocolate Sauce · White Chocolate Sauce |
| Tea | Black Tea · Jasmine Green Tea · Herbal Tea · Matcha Powder · Chai Concentrate · Thai Tea · Taro Powder |
| Fruit & Juice | Lemonade Base · Dragon Fruit Base · Apple Juice · Orange Juice · Cranberry Juice · Fruit Cup |
| Boba | Tapioca · Strawberry Popping · Mango Popping |
| Other | Water Bottle · Cream Cheese |

### 6.2 Recipes (drinks)

| Item | Uses |
|---|---|
| Brewed Coffee | Drip Coffee |
| Cold Brew | Cold Brew Concentrate |
| Americano | Espresso Beans |
| Latte / Cappuccino | Espresso Beans + chosen Milk |
| Caramel Macchiato | Espresso Beans + Milk + Vanilla Syrup + Caramel |
| Mocha / Peppermint Mocha | Espresso Beans + Milk + Chocolate Sauce |
| White Mocha | Espresso Beans + Milk + White Chocolate Sauce |
| Matcha Latte | Matcha Powder + Milk |
| Chai Latte | Chai Concentrate + Milk |
| Pumpkin Spice / Gingerbread Latte | Espresso Beans + Milk + Pumpkin Spice Syrup |
| Jasmine Green Tea / Green Tea | Jasmine Green Tea |
| Black Tea · Herbal Tea | Black Tea · Herbal Tea |
| Lemonade | Lemonade Base |
| Classic Milk Tea | Black Tea + Milk |
| Taro Milk Tea | Taro Powder + Milk |
| Thai Milk Tea | Thai Tea + Milk |
| Dragon Fruit Lemonade | Dragon Fruit Base + Lemonade Base |
| Hoosier Lemonade | Lemonade Base + Cranberry Juice |
| Add-ons | each syrup, boba, extra shot, or non-default milk uses its own unit |

### 6.3 Pastries (display case, max 12 pieces each)

Every pastry, donut, bagel and cookie is its own stock unit. Restocking refills the tray.
