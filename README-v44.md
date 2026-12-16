# Togetherwood v44 — Living Woodland, phases 1–4

Install over v43 on the world-building branch. This is an overlay, not a full project. The approved v43 map PNG and its orchard staircase are unchanged byte-for-byte. Existing save keys and quest/interior routes are retained. No random scenery is added.

## Installation

From the existing Togetherwood project root, after backing up uncommitted changes:

```sh
git switch world-building
unzip -o ~/Downloads/togetherwood-v44-living-world.zip -d .
npm run studio
```

Open http://localhost:5173/world/ and hard-refresh (Cmd+Shift+R). The minimap should say Togetherwood v44.

## Phase 1 — World foundation
- `living-world-data.js`: manually traced 20 tree crowns and 17 roof silhouettes, with foot/depth anchors in 2048-pixel world coordinates.
- `living-world.js`: compositing of original artwork through foreground masks in the same Y-sort queue as actors. The same seasonal image is used for foreground and ground, preventing mismatched colors.
- `custom-map-data.js`: 148 additional blocked trunk cells; previous crossing and terrain masks retained. Foot collision sampling and per-pixel movement increments are inherited from v43.
- The complete map remains a flattened illustration. Masks approximate silhouettes; they do not cover every tree, roof, fence or cliff. No new full-object collision tracing, terrain seam reconstruction or character resizing was performed.

## Phase 2 — Environmental interactions
Finish Finn's tour. Walk near a configured activity; use E when its prompt appears, or F for the nearest outdoor activity when a building or NPC interaction takes priority. Fruits use existing affinity inventory names and award three items with a three-day cooldown. Fishing, insects and honey require the corresponding equipped tool and award one item per day. Flowers, fern and mushroom gathering also use daily cooldowns. Fountain wishes save once per day. Bench resting has a temporary shortened idle pose, and movement or E stands up; it is not a dedicated seated sprite or exact seat alignment. Items and cooldowns share the existing Nature save, and fruit counts update the existing Journal. Gathering is disabled in climate/season preview and developer mode. Pictured fruit and plants remain baked into the map after gathering; fishing/catching are immediate interactions, not full minigames. New items may not have sale prices or category mappings. Logs and wishing wells do not yet have separate interaction points.

## Phase 3 — Living village
Preserves existing NPC routes, scheduled destinations, conversations, butterflies and fireflies. Adds localized chimney smoke, pond birds and light sources matching pictured lanterns. New gathering events, sign animations, and expanded neighbor schedules remain pending.

## Phase 4 — Seasonal graphics
Click the clock and select Spring, Summer, Autumn or Winter to preview. Summer keeps original art; spring/autumn use selective foliage recoloring, winter uses vegetation recoloring and traced roof snow overlays. Existing rain, wind, petals and snow particles remain; rain adds localized pond ripples. These are palette/overlay treatments, not separately hand-drawn seasonal maps. Seasonal previews do not change the live calendar; some older modules may need additional preview guard audits.

## Tests
```sh
node --test tests/custom-main-world.test.cjs tests/living-world.test.cjs
```
15 offline tests: existing map/crossings/landmarks plus outdoor approach connectivity, item cooldowns, tool gating, preview isolation, bench state, depth anchor data and daily wishes. JS syntax checked. Headless browser navigation failed in the test environment before the game loaded; interactive movement, visual silhouettes and seasonal appearance require live verification. No full-game playthrough or integration on your actual local branch was performed.

## Priority visual QA
1. Northwest apple trees next to Maple's house: walk behind and in front; roots should block the foot position.
2. Southbank orchard: test all three fruit trees, the stone stairs and beehives.
3. Test each of the three river bridges and six staircases in both directions.
4. Try bench resting, inventory collection and season preview.
5. Identify any remaining tree/roof/fence silhouettes for additional masks.
