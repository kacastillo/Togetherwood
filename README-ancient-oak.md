# Togetherwood — Hannah’s Forest & Ancient Oak Grove
Installation overlay for the supplied V46-style world. No branch switch, merge, renderer replacement, or save reset.

Stop npm run studio. From the Togetherwood project root back up any locally edited Hannah forest files, extract this ZIP, then run:
```sh
unzip -o ~/Downloads/togetherwood-ancient-oak-grove.zip -d .
node studio/world/hannah-forest/install.mjs
node tests/forest-geometry.test.cjs
npm run studio
```
The installer edits only world.js and index.html, syntax-checks its patch, creates a temporary backup, and can be rerun. It aborts if expected source hooks are unavailable. Do not run a previously downloaded forest installer after this one.

## Journey
Finish Finn's tour and complete Hannah's three entry requests as before. Find Hannah's Forest on the village map near Deep Woods. Enter with E. Follow the central trail north to Hannah's cottage, or take the short marked east spur toward Ancient Oak Grove. The grove is a separate 48×32 builder map; follow the north entry bridge to the central oak and wishing well, then explore the southern bank. E observes the oak or well and returns by the entrance. The forest return link brings you back near the spur. The bag, animation and existing quest progression are retained. Observation is flavor dialogue only: no new rewards or save keys.
 
The old Ancient oak landmark marker is removed from the main world at runtime; the original baked village illustration (including its ordinary trees/stump) is unchanged. The new oak is created using existing dark-oak artwork at a larger scale. Shroomswamp remains unchanged pending a name choice. No physical relocation of Hannah's existing swamp shop or cavern quest is done; her forest cottage opens her existing conversation. Both maps use the supplied editable JSON layouts, with localized trail, crossing and object placement changes for connectivity.
 
## Checks
Syntax validation, original V46 installer compatibility/idempotence, main gate collision check and simulated geometry flood-fill (every required target) passed. Mock canvases were used for collision tests; browser playtesting could not run because the environment's Chromium binary was unavailable. Test movement and visuals locally. The package assumes the existing environment art and scripts supplied in your game.
