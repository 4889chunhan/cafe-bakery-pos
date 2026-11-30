# menu-catalog Specification

## Purpose

Defines the café bakery menu that the POS shows and customers order from: categories, items, prices, drink modifiers, combo rules, seasonal availability and item images.

## Requirements

### Requirement: Menu categories
The menu SHALL group items into these categories: Combo, Coffee & Tea, Milk Tea & Refreshers, Pastries, and New/Seasonal. Pastries SHALL have the sub-groups Bakery Case, Donuts, Bagels and Cookies. The items and prices SHALL match `docs/menu-items.md`.

#### Scenario: Pastry sub-groups
- **WHEN** the player opens the Pastries category
- **THEN** filter chips for All, Bakery Case, Donuts, Bagels and Cookies are shown, and each one lists only items in that group

### Requirement: Drink sizes and prices
Every Coffee & Tea and Milk Tea & Refreshers item SHALL come in 12 oz, 16 oz and 20 oz, each with its own base price. The default size SHALL be 16 oz.

#### Scenario: Size changes price
- **WHEN** the player changes a Latte from 16 oz to 20 oz
- **THEN** the line price changes from $4.75 to $5.25

### Requirement: Drink temperature rules
Each drink SHALL declare whether it can be Hot, Iced, or both. A temperature the drink doesn't allow SHALL NOT be selectable.

#### Scenario: Iced-only drink
- **WHEN** the player customizes a Cold Brew
- **THEN** Iced is selected and Hot is disabled

### Requirement: Drink modifiers and pricing
Coffee-bar drinks (brewed, espresso drinks, lattes, mochas) SHALL support milk choice (required, optional or none per drink) and 0–2 syrups; milk teas, teas and refreshers SHALL keep their recipe milk and offer no syrups. Drinks SHALL support an extra espresso shot (Coffee & Tea) or 0–2 boba toppings (Milk Tea & Refreshers). Non-dairy milk SHALL add $0.70, each syrup $0.60, an extra shot $0.95 and each boba $0.75.

#### Scenario: Priced modifiers
- **WHEN** the player builds a 16 oz Latte with oat milk and vanilla syrup
- **THEN** the line price is $4.75 + $0.70 + $0.60 = $6.05

#### Scenario: Milk not offered
- **WHEN** the player customizes a Herbal Tea
- **THEN** the milk options are hidden or disabled

### Requirement: Bagel cream cheese option
Bagels SHALL offer an optional Cream Cheese add-on for $0.75. Other pastries SHALL have no modifiers.

#### Scenario: Bagel with cream cheese
- **WHEN** the player adds an Everything Bagel with Cream Cheese
- **THEN** the line shows "+ Cream Cheese" and costs $3.50

### Requirement: Combo meal composition
A Combo SHALL be exactly one Entree, one non-espresso Drink from the combo drink list and one Fruit Cup, for a flat $8.95. Combo drinks SHALL be 16 oz with only a hot/iced choice, and SHALL NOT take paid add-ons.

#### Scenario: Espresso drink excluded
- **WHEN** the player views the combo Drink column
- **THEN** only Cold Brew, Hot Brew Coffee, Water Bottle, Green Tea, Black Tea, Herbal Tea and Apple, Orange or Cranberry Juice are listed

### Requirement: Seasonal availability
Seasonal items SHALL be available only when the player's local date falls in the item's active months. Each game day SHALL also add one random seasonal item marked "New". Unavailable seasonal items SHALL NOT appear on the POS or in customer orders.

#### Scenario: November menu
- **WHEN** the game runs on a date in November
- **THEN** Pumpkin Spice Latte appears in the New/Seasonal category and Peppermint Mocha does not (unless it is that day's random "New" item)

### Requirement: Item images
Every menu item SHALL show a product photo on its POS card. Photos SHALL be licensed and credited in `public/images/CREDITS.md`, and cropped so the food is centered in the frame. If the photo is missing or fails to load, the card SHALL show a fallback emoji for the item's category instead.

#### Scenario: Missing photo fallback
- **WHEN** an item's image file fails to load
- **THEN** its card shows the category emoji, and the layout doesn't shift
