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
On first visit the game SHALL use 中文 if the browser language starts with "zh" and English otherwise. After that it SHALL use the player's last choice.

#### Scenario: Chinese browser
- **WHEN** a first-time player's browser language is zh-TW
- **THEN** the game starts in 中文

### Requirement: Complete translations
Every user-facing string, menu item and dialogue template SHALL exist in both languages. If a translation is missing, the English text SHALL be shown instead of a blank or a raw key.

#### Scenario: Missing key fallback
- **WHEN** a zh-TW string is missing for a label
- **THEN** the English text for that label is shown
