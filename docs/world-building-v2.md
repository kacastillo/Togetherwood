# Togetherwood World Building v2 — cohesive storefronts and interiors

Cumulative patch based on the uploaded source archive plus v1. Apply only on the world-building branch after reviewing local changes. Back up any uncommitted edits before extracting. No changes to gameplay rules, maps, collision definitions, shop plan coordinates, character movement, or Darkwood/swamp/cavern assets.

- Hotel, Restaurant, Grocery, General Store and Nursery have new PNG facades. Library, Arcade and Witch Cottage retain their distinctive legacy facades for now.
- Shared asset loading resolves relative to the loader script so village and nested interiors use the same images. The selected art mode persists across navigation in sessionStorage. Legacy art remains selectable.
- Hotel, Restaurant, Grocery and other ordinary shop interiors share textured timber/stone flooring, walls and PNG furniture. Unmapped fixtures retain the original renderers. Hearth & Hollow keeps its original interior.
- Bedroom uses a precomposed PNG aligned to existing normalized furniture interaction rectangles. Bed, window, shelving and plant art match the environmental collection; four existing bedroom decorations are retained as pixelized cutouts pending dedicated replacements. Original bedroom artwork is retained for legacy mode.
- New sprites are preliminary crops from generated artwork; the style choices share indoor artwork, not separate complete indoor sprite sets. Shop floor plan geometry is unchanged. New art may have different visual coverage within an unchanged collision footprint.

## Verify locally
Run `npm run studio` (install dependencies if needed) then visit `/world/?art=woodland`, `/world/shops/?shop=Hotel`, `/world/shops/?shop=Restaurant`, `/world/shops/?shop=Grocery`, and `/world/interiors/`. Verify walking, counter interactions, exit navigation, collision edges and art selection. Visit `/world/?art=legacy` for comparison. `node --test tests/*.test.cjs` and syntax checks passed in the preparation environment; browser navigation was blocked by the environment's policy, so interactive rendering is not verified.
