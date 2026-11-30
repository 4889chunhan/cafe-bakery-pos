# checkout-payment Specification

## Purpose

Lets the player take payment for the current order with the method the customer asked for, applying discounts and making correct change for cash.

## Requirements

### Requirement: Payment methods
The payment panel SHALL offer seven methods: Cash, Credit Card, Apple Pay, LINE Pay, Student ID, Employee Voucher and Coupon. They SHALL be enabled only after "Send & Checkout" is pressed with a non-empty order.

#### Scenario: Locked before checkout
- **WHEN** the order hasn't been sent to checkout
- **THEN** all payment method buttons are disabled

### Requirement: Discount rules
Student ID SHALL take 10% off the order total. Employee Voucher SHALL cover up to $10.00 of the total. Coupon SHALL take $2.00 off. Discounts SHALL never make the amount due less than $0.00. The payment panel SHALL show the subtotal, the discount and the amount due.

#### Scenario: Student discount
- **WHEN** the order total is $12.40 and the player selects Student ID
- **THEN** the panel shows a discount of −$1.24 and $11.16 due

#### Scenario: Voucher covers small order
- **WHEN** the order total is $7.50 and the player selects Employee Voucher
- **THEN** $0.00 is due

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

### Requirement: Wrong method feedback
Choosing a payment method that doesn't match the one the customer stated SHALL get a correction line from the customer, take the patience penalty, and let the player choose again. The mistake SHALL be recorded for scoring.

#### Scenario: Wrong method
- **WHEN** the customer said LINE Pay and the player selects Apple Pay
- **THEN** the customer replies "Oh, I said LINE Pay!", a payment mistake is recorded, and the methods stay selectable

### Requirement: Confirm and serve
Once a payment completes, the order SHALL be submitted. Stock is used, the result is scored, and the customer leaves. "Cancel" SHALL return to editing the order without submitting.

#### Scenario: Cancel checkout
- **WHEN** the player clicks Cancel in the payment panel
- **THEN** the order stays editable, payment methods are disabled again, and nothing is charged
