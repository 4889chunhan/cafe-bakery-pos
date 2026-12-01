## MODIFIED Requirements

### Requirement: Default language
On first visit the game SHALL use 中文, whatever the browser language, so the interface and the first-visit tour both start in Traditional Chinese. After that it SHALL use the player's last choice.

#### Scenario: English browser, first visit
- **WHEN** a first-time player's browser language is en-US
- **THEN** the game and its tour start in 中文

#### Scenario: Returning player
- **WHEN** a player switched to EN on a previous visit
- **THEN** the game starts in English
