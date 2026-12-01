# background-music Specification

## Purpose

TBD - created by archiving change add-onboarding-tour-and-music. Update Purpose after archive.

## Requirements

### Requirement: Music toggle
The header SHALL have a 🔊 / 🔇 button. Turning it on SHALL loop `cafe-music.mp3` at a moderate volume, and turning it off SHALL pause the music. Turning it on again SHALL resume from where the music paused. The setting SHALL be saved, and SHALL default to off for new players.

#### Scenario: Turn music on
- **WHEN** the player clicks the 🔇 button
- **THEN** the button shows 🔊 and the café music starts playing on loop

#### Scenario: Turn music off
- **WHEN** the player clicks the 🔊 button while music plays
- **THEN** the music pauses and the button shows 🔇

### Requirement: Autoplay restriction
If music is saved as on but the browser blocks playback before any interaction, the game SHALL start the music on the player's first click or key press.

#### Scenario: Music left on
- **WHEN** a player who left music on reloads the page and clicks anywhere
- **THEN** the music starts
