# Woodland Valley v27 — walkable visual prototype

Extract into the Togetherwood repository root. Run `npm run studio` and visit `http://localhost:5173/world/woodland-valley/`. Existing village files are not replaced. Arrow keys/WASD move Finn, E inspects nearby landmarks. The overview and collision route overlay are useful for evaluating the composition.

The approved concept is rendered as a single background, not as a production tileset. Hand-authored walkable corridors approximate visible paths. Character occlusion, exact pixel collision, interiors, quests, per-save geography, and save integration are not implemented. This is an isolated visual/playability prototype, not a replacement for the live village. Water highlights are animated over selected areas. No external dependencies.

Run `node --test tests/woodland-valley.test.cjs` for geometry checks.
