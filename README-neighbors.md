# Togetherwood — Permanent Neighbors & Specialty Visitors

Target: the uploaded V46 Grand Market world, with the classic walking repair already applied. This overlay does not replace the player renderer, maps, permanent NPC quests or save keys.

From the project root, stop the server, ensure your branch is backed up, then:

```sh
unzip -o ~/Downloads/togetherwood-specialty-visitors.zip -d .
python3 install-neighbors.py
node tests/visiting-npcs.test.cjs
npm run studio
```

Hard refresh the browser. The installer makes narrow edits to world.js and index.html, checks syntax and creates a temporary backup. If your branch has different hooks, it stops without changing those two source files. In that case use a branch containing the V46 world or reconcile the hooks manually. Extracted new assets and module remain in place. No automatic Git commits or branch switching.

## Included
- Seven 144×256 transparent sheets, 48×64 cells, 3 columns (idle, step 1, step 2), 4 rows (front, left, right, back). The existing renderer cycles steps when walking.
- Maple, Oliver, Mochi, Honey, Willow, Poppy and Luna use their own sprites in the main overworld. Finn, Hannah, player and existing dialogue portraits stay unchanged.
- After Finn's tutorial, one specialty visitor rotates daily from 9 AM–7 PM. Storms cancel visits.
- **Silk, Style Merchant** sells unique clothing/accessory items: Traveler Scarf, Star Clip, Petal Satchel.
- **Pomelo, Fruit Merchant** sells rare orchard goods: Lychee Sapling, Persimmon Sapling, Starfruit Basket.
- **Quill, Story Collector** offers a dialogue interaction; sharing one story per day gives a Story Page.
- **Rune, Curio Merchant** (chosen as the fourth visitor role) sells charm/keepsake items: Moon Charm, Lantern Brooch, Pocket Keepsake.
- Merchant stock is limited to two of each item per visit/day. Coins and inventory use the existing save. Guests use the existing customizable sprite renderer, not unique hand-drawn art yet.
- Visitors spawn on unblocked terrain near destinations, use existing collision-aware routes for later destinations, appear on the existing map and can be interacted with using E. They disappear after visiting hours. No permanent houses or changes to existing neighbor schedules. Preview and developer modes do not permit purchases or persistent rewards.

## Validation
Installer applied successfully to the uploaded V46 world package structure. Node syntax checks and isolated visitor tests passed. The visitor inventory currently goes into the general bag/inventory; the style merchant does **not** yet unlock wearable wardrobe slots automatically, because that would require additional wardrobe-specific plumbing in your customization system.
