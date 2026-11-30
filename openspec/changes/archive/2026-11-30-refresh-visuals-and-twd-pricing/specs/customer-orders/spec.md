## MODIFIED Requirements

### Requirement: Welcome next customer
When no customer is being served, the dialogue panel SHALL show a "Welcome next customer" button. Clicking it SHALL bring in a new customer with a name and an illustrated portrait chosen at random from 100 portraits. The customer's lines SHALL appear in comic speech bubbles beside the portrait. The patience meter SHALL sit at the bottom of the panel.

#### Scenario: Customer arrives
- **WHEN** the player clicks "Welcome next customer" while the counter is empty
- **THEN** a customer appears with a random portrait, a name, a speech bubble with their order and a full patience bar at the bottom of the panel

## ADDED Requirements

### Requirement: Customer small talk
After stating the order, a customer SHALL usually (85% of the time) add one small-talk line about their life, in the current language and shown in a distinct bubble style. Small talk SHALL NOT affect the target order or scoring.

#### Scenario: Small talk shown
- **WHEN** a customer arrives and a small-talk line is drawn
- **THEN** the line appears after the order bubble, and the order is unchanged
