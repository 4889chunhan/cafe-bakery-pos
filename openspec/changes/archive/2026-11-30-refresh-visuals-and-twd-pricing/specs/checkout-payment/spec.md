## MODIFIED Requirements

### Requirement: Cash change-making
When Cash is selected, the customer SHALL hand over a cash amount at least equal to the amount due, rounded up to a realistic bill combination. The player SHALL build the change from denomination buttons for the checkout's currency and confirm. In USD the denominations are $20, $10, $5, $1, 25¢, 10¢, 5¢ and 1¢. In TWD they are NT$1000, 500, 100, 50, 10, 5 and 1. The currency SHALL be fixed when the payment method is selected.

#### Scenario: Correct change
- **WHEN** $6.05 is due, the customer hands over $10.00, and the player confirms $3.95 in change
- **THEN** the change is counted as correct

#### Scenario: Wrong change
- **WHEN** the player confirms $4.95 in change where $3.95 was due
- **THEN** the change is counted as wrong and the payment mistake is recorded for scoring

#### Scenario: TWD tender
- **WHEN** the language is 中文 and Cash is selected
- **THEN** the amount due, the tendered amount and the denomination buttons are all in NT$
