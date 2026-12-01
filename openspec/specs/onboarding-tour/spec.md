# onboarding-tour Specification

## Purpose

TBD - created by archiving change add-onboarding-tour-and-music. Update Purpose after archive.

## Requirements

### Requirement: First-visit tour
On a player's first visit the game SHALL show a step-by-step tour before play starts.
- The page is dimmed and one board area is spotlighted per step.
- The tour has six steps, in this order: customer panel, POS menu, current order, payment methods, restock button, header statistics.
- A dark tooltip beside the spotlight shows the step number, a title and a short tip in the current language.
- The tooltip has Skip, Back and Next buttons. The last step's button is 開始營業 / Start playing.

#### Scenario: First visit
- **WHEN** a player opens the game for the first time
- **THEN** the tour opens on step 1 with the customer panel spotlighted

#### Scenario: Returning visit
- **WHEN** a player who finished or skipped the tour reloads the page
- **THEN** the tour does not open

### Requirement: Replay tour
The header SHALL have a ? button that reopens the tour from step 1 at any time. While the tour is open the game clock SHALL pause, so customer patience and restock timers do not advance.

#### Scenario: Replay mid-order
- **WHEN** the player opens the tour while a customer is ordering
- **THEN** the patience bar stops draining until the tour is closed

### Requirement: Tour keyboard and layout
The tour SHALL support the ← and → keys to move between steps and Esc to close. The tooltip SHALL stay fully inside the viewport and follow its target when the window is resized.

#### Scenario: Escape
- **WHEN** the player presses Esc during the tour
- **THEN** the tour closes and is marked as seen
