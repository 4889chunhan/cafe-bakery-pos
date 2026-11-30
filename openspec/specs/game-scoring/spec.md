# game-scoring Specification

## Purpose

Checks each submitted order against what the customer asked for, rates the service with stars, adds to revenue, and keeps the player's progress between visits.

## Requirements

### Requirement: Order evaluation
On submission, the game SHALL compare the submitted lines with the target order, matching item, quantity, customization and combo parts. It SHALL list every missing, extra, wrong-quantity and wrong-customization line.

#### Scenario: Customization mismatch
- **WHEN** the customer asked for an iced latte and the player submitted a hot latte
- **THEN** the evaluation lists one wrong customization on the latte line: temperature (Hot vs Iced)

### Requirement: Star rating
Each served order SHALL start at 5 stars. It loses 1 for each missing, extra or wrong-quantity line, 0.5 for each drink with wrong customization, 1 for skipping a needed unavailable reply, 1 for any payment or change mistake, and 1 if patience is below 30% at submission. The rating SHALL be clamped to 1–5 stars in half-star steps.

#### Scenario: Perfect order
- **WHEN** the submitted order matches exactly, payment is correct and patience is 75%
- **THEN** the order earns 5 stars

#### Scenario: Floor at one star
- **WHEN** the deductions add up to 6 stars
- **THEN** the order earns 1 star

### Requirement: Revenue
Revenue SHALL go up by the amount actually collected (the amount due after discounts) for each served order. Orders where the customer left SHALL add nothing.

#### Scenario: Revenue after discount
- **WHEN** a $12.40 order is paid with Student ID
- **THEN** revenue goes up by $11.16

### Requirement: Result card
After each order the game SHALL show a result card with the stars earned, the amount collected, a list of what was correct and incorrect, and a "Next customer" button.

#### Scenario: Result shown
- **WHEN** an order is submitted
- **THEN** a result card appears with stars, amount and a mistake list, and dismissing it returns to an empty counter

### Requirement: Header statistics
The header SHALL show total revenue, the average star rating across all finished customers (left customers count as 0), and the number of customers today.

#### Scenario: Average includes walkouts
- **WHEN** three customers finish with 5, 4 and 0 (left) stars
- **THEN** the header shows an average of 3.0

### Requirement: Saved progress
Revenue, ratings, customer count, stock levels and the language setting SHALL be saved in the browser and restored on reload. A "New game" action SHALL reset them after the player confirms. If browser storage isn't available, the game SHALL still run without saving.

#### Scenario: Reload keeps progress
- **WHEN** the player has $42.10 revenue and reloads the page
- **THEN** the header still shows $42.10

#### Scenario: Storage blocked
- **WHEN** browser storage throws an error
- **THEN** the game starts with default values and plays normally
