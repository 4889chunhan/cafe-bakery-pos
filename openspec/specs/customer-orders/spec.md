# customer-orders Specification

## Purpose

Brings customers to the counter, has them speak their order in natural language, drains a patience meter while they wait, and lets the player tell them when an item is unavailable.

## Requirements

### Requirement: Welcome next customer
When no customer is being served, the dialogue panel SHALL show a "Welcome next customer" button. Clicking it SHALL bring in a new customer with an avatar and a name.

#### Scenario: Customer arrives
- **WHEN** the player clicks "Welcome next customer" while the counter is empty
- **THEN** a customer appears with an avatar, a name, a dialogue bubble and a full patience bar

### Requirement: Order generation
Each customer SHALL have a hidden target order with 1–4 lines drawn from currently available menu items. Each line has a quantity of 1–3 and full drink customization. Each order also has one payment method and an optional combo.

#### Scenario: Only available items
- **WHEN** an order is generated
- **THEN** every item in it is on the current menu, seasonal items included only when active

#### Scenario: Combo order
- **WHEN** a generated order includes a combo
- **THEN** the first sentence of the dialogue mentions the combo and names its entree, drink and temperature

### Requirement: Spoken order dialogue
The customer SHALL state the target order in 1–3 natural sentences in the current language. The sentences SHALL mention every item, quantity, drink size, temperature, milk, syrup, extra or boba that differs from the defaults, and end by naming the payment method.

#### Scenario: Dialogue covers details
- **WHEN** the target order is one 20 oz iced oat milk latte with caramel syrup paid with Apple Pay
- **THEN** the dialogue mentions "20 oz", "iced", "oat milk", "latte", "caramel" and "Apple Pay"

### Requirement: Patience meter
A patience bar SHALL start full when the customer finishes speaking and drain continuously. Its length SHALL scale with order size, with a floor of 60 seconds per customer, 90 seconds when any drink is customized (milk added or changed, syrup, extra shot or boba), and 120 seconds when the order has 3 or more lines. It SHALL be capped at 180 seconds. It SHALL be green above 60%, yellow at 30–60% and red below 30%.

#### Scenario: Color thresholds
- **WHEN** patience falls from 61% to 59%
- **THEN** the bar changes from green to yellow

### Requirement: Patience penalties
Adding an item that isn't in the target order, or choosing a wrong payment method, SHALL take an extra 10% off patience at once.

#### Scenario: Wrong item penalty
- **WHEN** patience is 80% and the player adds a Mocha the customer didn't ask for
- **THEN** patience drops to 70%

### Requirement: Customer leaves
When patience reaches 0%, the customer SHALL leave. The order SHALL be scored 0 stars and earn no revenue, and the counter SHALL become empty.

#### Scenario: Patience runs out
- **WHEN** the patience bar reaches 0% before checkout is confirmed
- **THEN** the customer leaves with an unhappy line, a 0-star result is recorded, and revenue doesn't change

### Requirement: Unavailable item reply
If the target order includes an item that can't be made because an ingredient is low, the panel SHALL show a reply button under the dialogue: "Sorry, that item is unavailable today." Clicking it SHALL make the customer choose an available substitute from the same category and update the dialogue.

#### Scenario: Customer substitutes
- **WHEN** the customer asked for a Chocolate Croissant whose stock is low, and the player clicks the unavailable reply
- **THEN** the customer says they'll take an available item from the same category instead, and the target order is updated

#### Scenario: No reply needed
- **WHEN** every item in the target order can be made
- **THEN** the unavailable reply button is not shown

### Requirement: Customer emotion lines
The customer SHALL say a short line that matches the moment: impatient when patience turns yellow, upset when it turns red, and thanks or a complaint when the order is done.

#### Scenario: Turning impatient
- **WHEN** patience drops below 60%
- **THEN** the customer bubble adds an impatient line such as "Um… is it ready yet?"
