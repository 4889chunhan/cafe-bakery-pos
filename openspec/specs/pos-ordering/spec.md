# pos-ordering Specification

## Purpose

The POS screen where the player finds items, customizes drinks, builds combos and edits the current order before checkout, laid out in four panels in the Easy POS visual style.

## Requirements

### Requirement: Four-panel game layout
On desktop widths (≥ 1024 px) the game screen SHALL show four panels: customer dialogue (top-left), current order (bottom-left), payment methods (top-right) and the POS (right, filling the rest). A header SHALL show the logo, revenue, average rating, customers served today, the language toggle and the sound toggle.

#### Scenario: Desktop layout
- **WHEN** the game loads in a 1440×900 window
- **THEN** all four panels and the header are visible without scrolling the page

#### Scenario: Narrow screens
- **WHEN** the window is narrower than 1024 px
- **THEN** the panels stack in one column in this order: dialogue, POS, current order, payment, with no horizontal page scroll

### Requirement: Easy POS visual style
The UI SHALL use a light blue-gray page background, white rounded cards, an orange-red accent for prices, quantities and selected chips, and green for the active category and the primary checkout action.

#### Scenario: Active category styling
- **WHEN** the player selects the Coffee & Tea category
- **THEN** its rail button turns solid green with white icon and label

### Requirement: Category rail and filter chips
The POS SHALL have a vertical category rail (Combo, Coffee & Tea, Milk Tea & Refreshers, Pastries, New) and a row of filter chips for the selected category. Selecting a chip SHALL filter the item grid.

#### Scenario: Filter donuts
- **WHEN** the player selects Pastries, then the Donuts chip
- **THEN** the grid shows only the donut cards

### Requirement: Item cards
Each item card SHALL show a photo, the name, the starting price and a quantity control. A card whose item can't be made SHALL show a red low-stock dot and SHALL NOT be addable.

#### Scenario: Add pastry
- **WHEN** the player clicks the + on a Cinnamon Roll card
- **THEN** one Cinnamon Roll is added to the current order, or its quantity goes up by 1 if it's already there

#### Scenario: Blocked low-stock item
- **WHEN** the player clicks a card that shows the red low-stock dot
- **THEN** nothing is added, and a tooltip says the item is out of stock

### Requirement: Drink customization sidebar
Clicking a drink card SHALL open a sidebar inside the POS with size, temperature, milk, syrup, and extras or boba controls set to the drink's defaults, plus a live price and an "Add to order" button. Options the drink doesn't allow, or whose ingredient is low, SHALL be disabled.

#### Scenario: Customize and add
- **WHEN** the player opens Caramel Macchiato, picks 12 oz, Iced and Almond milk, then clicks "Add to order"
- **THEN** the current order gets a line "Caramel Macchiato · 12 oz · Iced · Almond" at $5.65, and the sidebar closes

#### Scenario: Low-stock option disabled
- **WHEN** Oat Milk is low and the player opens the sidebar for a Latte
- **THEN** the Oat milk option is disabled with a red dot

### Requirement: Combo three-column picker
Selecting the Combo category SHALL replace the item grid with three columns: Entree, Drink and Fruit. The player SHALL pick one in each column, choosing two flavors for "2 Donuts", hot/iced for brewed coffee and tea, and a flavor for juice. "Add combo" SHALL be enabled only when all three columns are complete.

#### Scenario: Incomplete combo
- **WHEN** the player has picked an Entree and a Drink but no Fruit
- **THEN** "Add combo" is disabled

#### Scenario: Complete combo
- **WHEN** the player picks Bagel w/ Cream Cheese, Iced Green Tea and Fruit Cup, then clicks "Add combo"
- **THEN** the current order gets one $8.95 Combo line listing its three parts

### Requirement: Current order panel
The current order panel SHALL list each line with its name, customization summary, unit price, a −/+ quantity control, a delete button and a line total. It SHALL show the item count, total quantity and order total, plus a "Send & Checkout" button that is disabled while the order is empty.

#### Scenario: Remove line
- **WHEN** the player clicks the delete button on a line
- **THEN** the line is removed and the totals update

#### Scenario: Edit drink line
- **WHEN** the player clicks a drink line's summary
- **THEN** the customization sidebar reopens with that line's options, and saving updates the line instead of adding a new one

### Requirement: Restock entry point
The POS panel SHALL have a "Go to Restock" button at the bottom-right. It SHALL show how many ingredients are low.

#### Scenario: Low count badge
- **WHEN** 3 ingredients are low
- **THEN** the "Go to Restock" button shows a badge reading 3
