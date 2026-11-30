# inventory-restock Specification

## Purpose

Tracks the ingredients and pastry trays the café uses up, warns with red lights when stock is low, and gives the player a restock area, which they must visit when too much runs low.

## Requirements

### Requirement: Stock units
The game SHALL track stock for every ingredient in `docs/menu-items.md` §6. Drink ingredients have a max of 20 servings and pastry trays a max of 12 pieces. A new game SHALL start each unit at a random level between 15% and 100% of max.

#### Scenario: New game stock
- **WHEN** a new game starts
- **THEN** every stock unit has a level between 15% and 100% of its max

### Requirement: Stock consumption
Confirming checkout SHALL subtract, for every unit sold, one serving of each ingredient in its recipe, including its chosen milk, syrups, extra shots, boba and cream cheese. Stock SHALL NOT go below 0.

#### Scenario: Latte consumption
- **WHEN** an order with two 16 oz oat milk lattes with vanilla is checked out
- **THEN** Espresso Beans, Oat Milk and Vanilla Syrup each go down by 2

### Requirement: Low-stock red light
A unit SHALL count as low when its level is at or below 20% of max. A low unit SHALL show a red light in the restock area, and every menu item or option that needs it SHALL be unavailable.

#### Scenario: Becoming low
- **WHEN** Chocolate Sauce drops from 5 to 4 servings (max 20)
- **THEN** Chocolate Sauce shows a red light, and Mocha and Peppermint Mocha cards show the low-stock dot

### Requirement: Restock area
The restock area SHALL list every stock unit by group, with a level bar, its current/max count and a red light when low. Restocking a unit SHALL refill it to max after a short delay, during which customer patience keeps draining. The player SHALL be able to return to the POS at any time.

#### Scenario: Refill a unit
- **WHEN** the player clicks Restock on Oat Milk at 3/20
- **THEN** after the restock delay Oat Milk shows 20/20 and its red light turns off

### Requirement: Forced restock lock
When 5 or more units are low, the "Welcome next customer" button SHALL be disabled with a message telling the player to restock. Once fewer than 5 units are low, the lock SHALL lift. A customer already being served SHALL NOT be affected.

#### Scenario: Lock engages
- **WHEN** the counter is empty and 5 units are low
- **THEN** "Welcome next customer" is disabled and the message "5 ingredients are out — go to Restock first" is shown

#### Scenario: Lock releases
- **WHEN** the player restocks until only 4 units are low
- **THEN** "Welcome next customer" is enabled again
