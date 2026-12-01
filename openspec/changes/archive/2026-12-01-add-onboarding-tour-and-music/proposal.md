## Why

New players got no guidance on how a shift works, and the 🔊 button didn't play anything. Players with an English browser also started in English, though the game is aimed at Chinese-speaking players.

## What Changes

- Add a first-visit coach-mark tour of 6 steps. It spotlights each area of the board, and a **?** button in the header reopens it.
- Make the 🔊 / 🔇 header button loop `public/cafe-music.mp3` as background music. It defaults to off.
- The first visit always starts in 中文, regardless of the browser language.

## Capabilities

### New Capabilities
- `onboarding-tour`: the first-visit step guide
- `background-music`: looping café music toggled from the header

### Modified Capabilities
- `localization`: the default language on first visit

## Impact

- New: `src/components/Tour.tsx` and `src/state/useMusic.ts`.
- `GameContext.tsx` gains `setPaused`.
- `strings.ts`: tour strings, music labels and `initialLang(saved)`.
- `persist.ts` and `gameReducer.ts`: sound defaults to off.
- `Header.tsx`, `App.tsx` and `app.css`.
