# Togetherwood — Character integration fix
Built against the exact uploaded togetherwood-current-branch.zip (V46).
Stop the server. From the project root, save or back up local edits to studio/world/world.js and index.html before extracting. This overlay replaces those two files with their uploaded versions plus the visitor hooks, and includes the existing specialty visitor module and seven sprites. No installer is required. Do not run the old install-neighbors.py.

```sh
unzip -o ~/Downloads/togetherwood-character-integration-fix.zip -d .
node tests/visiting-npcs.test.cjs
npm run studio
```
Hard refresh the world. Seven resident overworld sprites are now selected by name and use the existing directional animation. Player, Finn, Hannah, dialogue portraits and interior rendering are unchanged. Visitors appear after the tutorial from 9 AM to 7 PM in clear/non-storm weather, one per day; use clock preview for testing. Purchases and story rewards are disabled in preview. Merchandise is bag inventory only, not wearable/plantable integration. Browser launch was blocked by the execution environment; syntax and isolated module tests passed, not live gameplay.
