# Togetherwood v14 — World Reborn (playable village terrain prototype)

Apply on top of the Plaza Expansion (and v9–v11 interiors). This replaces the v13 village renderer, avoiding its early `onPath` access before initialization. It does not overwrite any interiors, wardrobes, save files, or plaza services. The Arcade remains retired. Choose Woodland Classic in the world-design selector; the legacy art mode deliberately retains its original terrain.

## Features
- Three elevation bands defined by authored cliff edges, with solid cliff faces and six stair crossings generated from existing streets.
- A continuous eastern river running from the northern mountain shelf to the south coast, with four wooden road bridges. Water is blocked except at bridge decks.
- Waterfall faces where the river crosses elevation bands, animated surface highlights, north-eastern rocky mountain shelf, southern beaches, and a walkable timber pier with a path from the existing southern road.
- Existing player and NPC movement and Finn's route planner use the same terrain collision predicate. Scenery avoids new cliff faces, bridge approaches, and water. The existing pixel-art cliff texture is reused from the project's earlier illustrated tileset.
- Existing world coordinates and save keys are retained; invalid saved positions use the existing recovery logic. No new save schema is required.

## Test
From the project root, run `node --test tests/landscape-v14.test.cjs` and `npm run studio`, then visit `http://localhost:5173/world/?art=woodland`. Test the northern stairs on the central trail, the bridges on the eastern roads, and the southern pier near x=1455. On localhost the `window.worldV14` debug object exposes the actual geometry and path planner for inspection.

## Known limitations
This is a substantial village terrain prototype, not a complete redesign of all regions. Elevation uses a top-down 2D band/face model, not a 3D heightfield or vertically offset actor physics. Deep Woods and Shroomswamp retain their existing maps and graphics; the village's forest entrance uses shared PNG tree art. Existing shops and residential locations are retained rather than moved into new neighborhoods. Mountain formations are composed using the existing rock/pine assets rather than a new bespoke mountain illustration. The pier has no travel service. The new geometry and the existing automated tests passed, but live browser validation was blocked by the local browser policy; combined scenery collisions and the tutorial need manual gameplay testing. The overview preview is a rendering of the authored geography and approximate building locations, not a live screenshot.
