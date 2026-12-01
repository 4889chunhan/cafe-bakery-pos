## Decisions

- **Tour overlay:**
  - The spotlight is a positioned box with a 9999px box-shadow around the target's bounding rect. It is re-measured on resize and scroll.
  - The tooltip goes right of the target, then left, below, above, and is otherwise clamped inside the target.
  - Steps target existing class names, so no component needs tour-specific markup.
- **Seen flag:** the tour stores `cafe-pos:tour-done` in localStorage, separate from the saved game. A new game does not replay the tour.
- **Clock pause:** while the tour is open, the game clock pauses through `setPaused`, so a replay mid-order costs no patience.
- **Music:**
  - One `HTMLAudioElement` is created the first time music is turned on. It loops at volume 0.35.
  - Browsers reject `play()` without a user gesture. If that happens, playback retries on the first pointerdown or keydown.
  - Music defaults to off, so first-time visitors are never surprised by sound.

## Risks / Trade-offs

- Players who already had the old (silent) sound setting saved as on will hear music from their first click. This is accepted.
