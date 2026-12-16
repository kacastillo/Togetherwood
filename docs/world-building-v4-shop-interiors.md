# Togetherwood World Building v4 — Shop Interior Cohesion

This update focuses on the interior art direction of Togetherwood's shop spaces.

## Goals
- Bring all shop interiors closer to the provided cozy pixel-art references.
- Make Hannah's shop read as a magical apothecary / witch shop.
- Increase the apparent player scale inside shops.
- Add first-pass interaction with seating.

## Implemented
- Reworked shared shop color palettes and ambiance for: Grocery, Restaurant, Library, Hotel, General Store, Nursery, and Hearth & Hollow.
- Added denser decorative passes in the shared renderer so rooms feel more layered and lived-in.
- Hannah's shop now has a stronger potion-shop feel with warm wood, shelves, crystals, herbs, and a cauldron zone.
- Increased the player render size in shops.
- Added sit / stand interactions for supported seating fixtures:
  - tables
  - booths
  - sofas
  - armchairs
  - study tables
- Updated the on-screen subtitle to tell players seating is available.
- Added a simple seated character posture by reusing the existing sprite with a seated transform.

## Files changed
- `studio/world/shops/shops.js`
- `studio/world/shops/shop-decor.js`
- `studio/world/shops/shops.css`
- `studio/world/pixel-actors.js`

## Notes
- This is a first pass. The seating system is intentionally lightweight and uses the current player sprite rather than a hand-drawn sitting spritesheet.
- The current shop renderer is still canvas-drawn rather than fully tileset-based. This patch improves the atmosphere and interactivity while staying compatible with the existing codebase.
