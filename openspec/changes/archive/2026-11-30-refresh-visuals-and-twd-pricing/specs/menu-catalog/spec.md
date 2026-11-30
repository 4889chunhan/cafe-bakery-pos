## MODIFIED Requirements

### Requirement: Item images
Every menu item SHALL show a product photo on its POS card. Photos SHALL be licensed and credited in `public/images/CREDITS.md`, and cropped so the food is centered in the frame. If the photo is missing or fails to load, the card SHALL show a fallback emoji for the item's category instead.

#### Scenario: Missing photo fallback
- **WHEN** an item's image file fails to load
- **THEN** its card shows the category emoji, and the layout doesn't shift
