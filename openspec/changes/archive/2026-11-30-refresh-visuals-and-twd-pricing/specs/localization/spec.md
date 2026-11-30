## ADDED Requirements

### Requirement: Currency follows language
The English UI SHALL show prices in US dollars. The 繁中 UI SHALL show prices in New Taiwan dollars at a fixed 25 TWD per USD, rounded to whole NT$ per price component. Totals SHALL equal the sum of the shown parts. Score and revenue SHALL be stored in USD regardless of the display currency.

#### Scenario: Chinese price display
- **WHEN** the language is 中文 and an item costs $4.25
- **THEN** it is shown as NT$106

#### Scenario: Totals add up
- **WHEN** a TWD order has several lines
- **THEN** the order total equals the sum of the NT$ line prices shown
