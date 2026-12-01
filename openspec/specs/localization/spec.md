# localization Specification

## Purpose

Lets the player switch the whole game between English and Traditional Chinese, including menu names and customer dialogue.

## Requirements

### Requirement: Language toggle
The header SHALL have an EN / 中文 toggle. Switching it SHALL change every UI label, button, menu item name, modifier name, customer line, result card and message right away, without reloading or losing game state.

#### Scenario: Switch mid-order
- **WHEN** a customer is mid-order and the player switches from EN to 中文
- **THEN** the customer's current dialogue, the POS cards and the current order lines all re-render in Traditional Chinese, and the order and patience are unchanged

### Requirement: Default language
On first visit the game SHALL use 中文, whatever the browser language, so the interface and the first-visit tour both start in Traditional Chinese. After that it SHALL use the player's last choice.

#### Scenario: English browser, first visit
- **WHEN** a first-time player's browser language is en-US
- **THEN** the game and its tour start in 中文

#### Scenario: Returning player
- **WHEN** a player switched to EN on a previous visit
- **THEN** the game starts in English

### Requirement: Complete translations
Every user-facing string, menu item and dialogue template SHALL exist in both languages. If a translation is missing, the English text SHALL be shown instead of a blank or a raw key.

#### Scenario: Missing key fallback
- **WHEN** a zh-TW string is missing for a label
- **THEN** the English text for that label is shown

### Requirement: Currency follows language
The English UI SHALL show prices in US dollars. The 繁中 UI SHALL show prices in New Taiwan dollars at a fixed 25 TWD per USD, rounded to whole NT$ per price component. Totals SHALL equal the sum of the shown parts. Score and revenue SHALL be stored in USD regardless of the display currency.

#### Scenario: Chinese price display
- **WHEN** the language is 中文 and an item costs $4.25
- **THEN** it is shown as NT$106

#### Scenario: Totals add up
- **WHEN** a TWD order has several lines
- **THEN** the order total equals the sum of the NT$ line prices shown
