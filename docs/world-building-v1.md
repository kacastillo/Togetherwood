# World building v1 — village graphics and art lab

This patch targets the browser studio (`npm run studio`), not the legacy Phaser AE game. It adds generated PNG assets extracted from the approved Togetherwood concept sheet; the six outside reference images are not distributed or used as game textures. Crops have preliminary transparency and are not final hand-authored production sprites.

## Run

From repository root, `npm run studio`, open `http://localhost:5173/world/`. The navigation panel now has a World design selector (Woodland Classic default, Storybook Village, Rustic Homestead, Original village) and an Art Lab link. Switching reloads the existing village; the selected design is stored per tab session. The original style is retained as a fallback. The art lab at `/world/art-lab/` has separate editable scenes, asset placement, dragging, undo, zoom, and PNG export; edits are not written into the live map or save.

## Scope

The main village uses PNG tree, bush, cottage, barn, bench, lamp, fence and terrain artwork. Existing canvas dimensions, coordinates, random generation, depth sorting, obstacle rectangles and actor code remain in place. Some object silhouettes differ within their unchanged collision footprint. The existing public storefronts, gazebo, crops, water, special gates, and interiors remain legacy art. Deep Woods and Shroomswamp maps, neighbor logic, Finn and all gameplay code are not redesigned. Art directions vary tree selections and ground/path textures; they share buildings and props. The generated assets are provisional and need further pixel cleanup, architecture variants, and in-game visual review.

## Validation

`node --check studio/world/world.js`, `node --check studio/world/environment-art.js`, `node --check studio/world/art-lab/lab.js` and `node --test tests/*.test.cjs` pass. Headless Chromium navigation is blocked by the environment, so interactive/browser behavior and visual collision alignment have not been confirmed. The Phaser engine is excluded from the supplied archive, so the separate Phaser build is not validated.
