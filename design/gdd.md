# Togetherwood

A cosy chibi village sim on a sunny pastoral island. Catch fish, net wandering bugs and shake fruit from orchard trees, sell your finds to Tom at the Camp Tent, and pay off your tent loan to turn your Player Tent into a Cosy Cottage.

## The game

- **Platform:** Mobile and desktop, landscape first. On a phone held upright, the game asks to be turned.
- **Graphics:** 2D, chibi sprites.
- **Kind of game:** Cosy village sim. Reference game: Animal Crossing: New Horizons.
- **Audience:** Everyone. Nothing that isn't fine for a child. This only sets limits and adds nothing.
- **Length:** A long game: hours of play on one island, with a story arc, saving and loading.
- **Sound:** Music and sound effects.
- **Language:** English. Every word a player reads or hears is in English: the title, menus, buttons, HUD labels, tutorials, messages, dialogue, and the names of characters, items and places. The brief names no fonts or text direction, so text reads left to right in a soft rounded font that suits the chibi style.

## Decisions

1. **View.** The brief asks for a tilted top-down orthographic view. The pages ask for a top-down three-quarter view that is never isometric. These agree: the game uses a tilted top-down, three-quarter orthographic view on a tile grid, and never isometric.
2. **Switching tools.** The brief's input list switches tools with three number keys. The brief's own decision is a single cycle-tool button. One cycle-tool button is used on every device, and the number keys are dropped.
3. **Missing controls.** The brief's control table has no Sprint and no Cycle Tool, but its design uses both. Sprint is Shift on desktop, a Sprint button on touch, and B on gamepad, all held. Cycle Tool is Q on desktop, a Tool button on touch, and Y on gamepad. The brief's mouse click for the pockets is kept: click or tap a pocket slot to drop an item.
4. **Higher-tier tools.** The brief's core loop mentions crafting "higher-tier tools". Every other page has only fresh replacement tools. The Workbench crafts a new Fishing Rod or Bug Net, and there are no tiers.
5. **Unlocking zones.** The pages' core loop says paying the loan "unlocks new island zones". The brief and the Levels page describe one connected island. All three zones are open from the start, and paying the loan only upgrades the tent. The zone unlock is dropped.
6. **The three "Levels".** The pages call the zones Level 1, 2 and 3. The brief has one scrolling island. They are three zones of one seamless map, not separate levels.
7. **Wildlife count.** The brief caps the wildlife at four fish and four bug types. The pages name three of each. The three named fish and three named bugs are kept, which stays inside the cap.
8. **Island Breeze & Golden Hour.** The brief forbids a real-time clock. Golden Hour is kept as a gentle in-game mood cycle with no link to real-world time.
9. **Lucky trees.** The brief says one random tree glows. The pages say "occasionally". One random Orchard Tree glows at a time. Once it is shaken, the glow later moves to another tree.
10. **Saving.** The brief asks for manual saving at any time across several slots. The pages also add autosave at key moments. Both are kept.
11. **Numbers removed.** The pages' loan amount, pocket size, tool uses, twig cost, sale prices, regrow time, bite count and map size are removed and left to tuning. The loan stays a fixed goal shown on the Loan Progress Bar.
12. **The villager's gift.** The gift is unspecified. It is one of the game's existing pickups, so no new item is added.
13. **Palm trees.** The pages mention "palm-lined edges" at the cove, but no palm entity exists. They are dropped, and Pebble & Bush frames the coast.
14. **Bell Coin Pouch.** It is listed as a pickup, but it only appears when Tom pays. It is the sale animation and HUD pouch, not something found on the ground.

## The design

### What it is
A real-time, free-roaming island slice of the "first island day". The player explores one bounded, scrolling tile-grid island and fills their pockets with fish, bugs and fruit. They sell everything to Tom and feed the Bells into the Loan Kiosk until the loan is paid. There is no losing.

### Core loop
1. Walk the coastline, riverbank, meadow and orchards looking for fish shadows, wandering bugs and fruit-laden trees.
2. Choose the right tool with the cycle-tool button, then press Action:
   - cast with the Fishing Rod;
   - swing the Bug Net;
   - shake a tree with Bare Hands.
3. Collect finds into the pockets. Gather Tree Twigs and craft a fresh tool at the Workbench when one wears out.
4. Sell catches to Tom at the Camp Tent for Bells.
5. Deposit Bells at the Loan Kiosk until the loan is paid. The Player Tent then becomes the Cosy Cottage.

### Rules

**Moving**
- The Island Explorer walks freely.
- Holding Sprint speeds travel and kicks up dust puffs.
- Walking never startles bugs. Sprinting near them does.
- The camera follows the player smoothly.
- Pebble & Bush borders and deep water keep the player on walkable ground.
- Wooden Bridges cross the river.

**Tools**
- The cycle-tool button steps through Bare Hands, Fishing Rod and Bug Net.
- The held tool shows in the explorer's hand and on the HUD tool button.
- A Fishing Rod or Bug Net wears out after repeated use and vanishes.
- At the Workbench, with enough Tree Twigs in the pockets, the player crafts a new one at once.

**Fishing**
- Press Action with the Fishing Rod near river or cove water to cast the bobber.
- A nearby fish shadow swims over and gives a few light teaser nibbles, then pauses.
- It then pulls the bobber under with a bright splash ring and a chime.
- Pressing Action during that dip lands the fish into the pockets.
- Pulling too early or too late lets the fish swim away unharmed.

**Bug catching**
- Bugs wander over flowers and grass and stay calm at a walk.
- Sprinting close startles them: they flutter away and vanish.
- Pressing Action with the Bug Net within reach scoops the bug into the pockets with a sparkle burst.

**Trees**
- Press Action with Bare Hands beside an Orchard Tree. The canopy wobbles and rustles, then fruit and Tree Twigs bounce onto the grass to be picked up.
- The tree rests bare for a while, then regrows.
- One random tree glows softly and drops a Golden Pear. The glow later moves to another tree.

**Pockets**
- The pockets hold a limited number of items.
- When they are full, nothing more can be picked up until items are sold or dropped. Drop an item from its pocket slot.

**Selling**
- Talking to Tom opens the Shop & Sell Modal.
- Each fruit, fish and bug sells for a fixed price. Rare catches (Golden Koi, Moonlight Moth, Golden Pear) pay the most.
- Coins jingle and fly into the Bell Coin Pouch.

**The loan**
- Interacting with the Loan Kiosk deposits Bells toward the loan.
- The Loan Progress Bar fills as Bells go in.

**Island Breeze & Golden Hour**
- The island's sunny mood shifts gently toward Golden Hour and back.
- During Golden Hour, the following rare wildlife appears:
  - Moonlight Moths around blooming Flower Patches;
  - Golden Koi shadows glinting near shimmering ripples off the Fishing Pier.

**Renewal**
- Fish and bugs keep repopulating after they are caught or escape.
- Trees regrow.
- No real-world clock is used.

### Win, lose, score
- **Win:** Paying the loan in full at the Loan Kiosk sets off party confetti. The Player Tent transforms into the Cosy Cottage with a bounce, and the Cottage Upgrade Celebration Screen opens. The cottage stays permanently in that save.
- **Lose:** None. Missed catches simply swim or flutter off, and new wildlife soon appears. Nothing is ever taken away, and there is no health and no timer penalty.
- **Score:** The time taken to pay off the loan, kept as a gentle personal record and shown on the celebration screen.

### Entities
All are drawn in a warm 2D chibi style with soft rounded silhouettes, gentle outlines and sunny pastels.

**Characters**
- **Island Explorer (player):** A cheerful chibi villager in a woven straw sunhat, denim overalls and a small canvas satchel, holding the active tool. Their head bobs with each step.
- **Tom the Shopkeeper:** A friendly chibi raccoon-tanuki in a crisp green apron behind the Camp Tent counter. He buys catches and gives gentle guidance.
- **Island Villager Friend:** A warm chibi neighbour who strolls the Dirt Path Tiles and chats cheerfully. They sometimes give a small gift, which is one of the existing pickups.

**Fish**
Each fish shows as a dark shadow in the water until it is caught.
- **River Carp:** Common, found in the river and at the meadow's waterside edge. A plump, warm-scaled carp.
- **Sunny Goldfish:** Orange-and-white with flowing fins, found in calm river bends and cove shallows. Its nibbles are briefer.
- **Golden Koi:** Rare, gold-and-pearl. It appears near shimmering ripples off the Fishing Pier during Golden Hour, its shadow glints, and its bite window is brisker.

**Bugs**
- **Meadow Butterfly:** Pastel-winged, drifting lazily over Flower Patches.
- **Emerald Beetle:** Glossy green, scuttling near shaded Orchard Trees and grassy edges. It startles easily.
- **Moonlight Moth:** Rare, glowing cream-and-lavender. It appears around blooming Flower Patches during Golden Hour.

**Pickups**
- **Orchard Apple:** Glossy red with a tiny leaf.
- **Honey Peach:** Plump, pink-and-gold. Found in the orchard.
- **Golden Pear:** Gleaming gold, dropped only by the glowing lucky tree. Worth extra.
- **Tree Twig:** A small forked twig, used for crafting.
- **Bell Coin Pouch:** A drawstring pouch with a star emblem. It pops with golden coins when Tom pays.

**World objects**
- **Orchard Tree:** Round canopy that sways in the breeze. It drops fruit and twigs, rests bare, then regrows. The lucky tree glows softly.
- **Flower Patch:** Bright swaying wildflowers that attract butterflies and moths.
- **Wooden Bridge:** A plank-and-rope bridge arching over the river.
- **Fishing Pier:** A weathered dock into deep cove water.
- **Camp Tent:** Tom's striped green-and-cream shop with a wooden counter and warm lantern light.
- **Workbench:** A timber crafting table beside the Camp Tent.
- **Loan Kiosk:** A carved wooden post with a Bell slot and ledger beside the Camp Tent.
- **Player Tent:** A cosy starter canvas tent in the meadow.
- **Cosy Cottage:** Timber and thatch, with flowerboxes, a round door and glowing windows.
- **Wooden Signpost:** A carved trail marker that shows hints and points to the other zones.
- **Pebble & Bush:** River stones and leafy hedges forming soft, readable boundaries.

**Tiles**
- **Lush Grass Tile:** Sunlit green with clover and grass tufts.
- **Sandy Beach Tile:** Cream-gold with tiny seashells.
- **River & Cove Water Tile:** Clear turquoise, animated white-foam shorelines and ripples.
- **Dirt Path Tile:** Warm packed earth linking camp, orchards, bridges and cove.

**HUD icons**
- **Fishing Rod Icon:** A bamboo rod with a red-and-white bobber.
- **Bug Net Icon:** A wooden-handled mesh net.
- **Hand/Shake Icon:** An open palm.
- **Bell Coin Icon:** The current Bells.
- **Pocket Bag Icon:** A satchel that opens the pocket slots.
- **Save/Journal Icon:** A stitched notebook showing save status and opening the save slots.
- **Loan Progress Bar Icon:** A cottage-shaped meter that fills toward the loan.

### Places
One seamless island in three connected zones, linked by Dirt Path Tiles, framed by Pebble & Bush, and all open from the start.

**Sunny Meadow & Camp (centre, home base)**
- Sunlit Lush Grass with neat paths.
- The Camp Tent sits near the centre, with the Workbench and Loan Kiosk beside it.
- Also here: the Player Tent (later the Cosy Cottage), starter Orchard Trees, Flower Patches and the Wooden Signpost.
- The Island Villager Friend strolls the paths.
- Wildlife and fruit:
  - Orchard Apples and Tree Twigs from the trees;
  - Meadow Butterflies over the flowers;
  - River Carp at the waterside edge.
- Mood: bright, open, safe. Cheerful acoustic strumming, a soft breeze and distant songbirds.

**Whispering Orchard & Riverbank (past the Signpost)**
- Dense Orchard Trees cast dappled shade over grass and Flower Patches.
- A winding river crosses the zone with Wooden Bridges over it.
- Wildlife and fruit:
  - Orchard Apples, Honey Peaches and Tree Twigs from the trees;
  - lucky trees with Golden Pears;
  - Emerald Beetles by shaded trunks;
  - Meadow Butterflies, and Moonlight Moths during Golden Hour;
  - River Carp and Sunny Goldfish in the river bends.
- Palette: dappled greens, peach blossoms, turquoise water.
- Sound: playful woodwind, rustling leaves, river babble.

**Golden Cove & Shoreline (the island's edge)**
- A crescent of Sandy Beach meets foam shorelines, cove water and tidepools.
- Flower Patches line the dunes, and Pebble & Bush frames the headlands.
- The Fishing Pier juts into deep water.
- Wildlife:
  - Sunny Goldfish in the shallows;
  - Golden Koi off the pier during Golden Hour;
  - Meadow Butterflies and Moonlight Moths over the shoreline flowers.
- Palette: cream-gold sand, aqua shallows, sun-bleached timber.
- Sound: breezy maritime chimes, lapping waves, warm sunset pads.
- This zone has the highest-value catches and is the final stretch toward the loan.

### Screens and flow
1. **Title Screen:** A sunny island backdrop with the Togetherwood logo, Play, Save Slots and a Sound toggle.
   - Play starts a new island or continues.
   - Save Slots loads from one of several slots.
2. **Island Play Screen:** The live island. The HUD shows the active tool button, Pocket Bag Icon, Bell Coin Icon, Loan Progress Bar Icon, Save/Journal Icon, a Pause button and a Mute button. Mute is one press and is remembered next time.
3. **Shop & Sell Modal:** Opens on talking to Tom. Shows his dialogue and your pockets, and lets you sell items for Bells. Close it to return to play.
4. **Pause / Save & Load Menu:** Opened by the Pause button or the pause key. Offers Resume, save-slot management (save or load any time), an Audio toggle, a Controls reminder and Return to Title.
5. **Cottage Upgrade Celebration Screen:** Shown after the loan is paid. Confetti, the Cosy Cottage unveiled, the elapsed time, and two choices: keep exploring this island, or start anew.

Progress also autosaves at key moments, such as sales, deposits and the upgrade. A save records:
- Bells held;
- the Loan Kiosk balance;
- pocket contents;
- tools;
- the current zone;
- the cottage once it is built.

### Controls

| Action | Desktop | Touch | Gamepad |
| --- | --- | --- | --- |
| Move | Arrow keys / WASD | Virtual stick (left) | Left stick |
| Sprint (hold) | Shift | Sprint button (right) | B |
| Action (cast, swing, shake, talk, pick up, deposit, craft) | Space | Button A (right) | A |
| Cycle tool | Q | Tool button (right) | Y |
| Pockets / drop item | Click a pocket slot | Tap a pocket slot | — |
| Pause | Escape / P | On-screen Pause button | Start |

- On-screen controls appear only on touch screens.
- The on-screen Pause and Mute buttons work on every device.

### How a new player learns
The first minutes teach by doing, not by reading.
1. Tom greets the Island Explorer at the Camp Tent and hands over the starter tools.
2. With gentle visual prompts, the player:
   - shakes a nearby Orchard Tree with Bare Hands;
   - nets a calm Meadow Butterfly;
   - casts a line into the water;
   - sells the finds back to Tom.
3. The Wooden Signpost gives short hints afterwards and points the way to the other zones.

## Difficulty & Feel

### Targets
The pages give these targets in words:
- **A careless player:** Someone who sprints through Flower Patches or past shaded trees scares the bugs away. Someone who pulls the rod before the dip loses the fish. They never lose Bells, items or progress and never see a game over. They just miss that catch and earn more slowly until they slow down and watch the cues.
- **A new or young player:** Within their first moments by the Camp Tent, they shake a tree, net a butterfly and sell both to Tom without failing.
- **A good run:** An observant player walks gently near wildlife, watches ripples and the bobber, keeps twigs ready, and uses all three zones, Golden Hour and the lucky trees. They pay the loan down steadily over a relaxed multi-session arc, so every deposit and the final cottage feel earned. Nothing ever comes close to "losing". The only pressure is pace.

### What gets harder
Challenge grows through patience and observation, never punishment.
- **Sunny Meadow & Camp:** Forgiving. Butterflies drift lazily, trees stand steps from the camp, and River Carp bite steadily with generous timing.
- **Whispering Orchard & Riverbank:** Livelier. Emerald Beetles startle easily if sprinted at, and Sunny Goldfish give briefer nibbles before the dip.
- **Golden Cove & Shoreline:** A steadier eye is needed. Golden Koi show only near shimmering ripples, with a brisker bite window than river fish.
- **Golden Hour and lucky trees:** Rare Moonlight Moths, Golden Koi and Golden Pears reward players who notice subtle glows and shimmers.
- **Tool wear:** Keeping spare twigs for the Workbench becomes part of playing well.

### Feel
Warm, unhurried, tactile, welcoming, with crisp gentle feedback on every action:
- a bouncy walk, and dust puffs when sprinting;
- canopy wobble and leaf rustle before fruit bounces onto the grass;
- clean bobber landings, teaser nibbles, then a bright splash ring and chime;
- generous, smooth net swings with a sparkle burst;
- caught fish and bugs pop up while the explorer holds them proudly;
- coins jingle into the pouch, and the Loan Progress Bar visibly fills;
- confetti and a bouncing tent-to-cottage transformation at the end.

## The look

- **Style:** 2D chibi, cosy pastoral with a fairy-tale touch. Soft rounded silhouettes, gentle outlines, a tilted top-down three-quarter view.
- **Palette:** Sunny pastels: sunlit meadow greens, cream canvas and warm wood, dappled leafy greens and peach blossom, clear turquoise water, cream-gold sand and aqua shallows. Warm golden light at Golden Hour.
- **Key words:** Togetherwood, sunny, cosy, gentle, tactile, welcoming.

---

## A prototype

This build is a prototype: the design's whole game, playable from the title to the win and lose screens, made quickly to find out whether it is fun. No art, sounds or music were made for it. `assets.json` loads nothing and the contact sheet is blank: everything the game shows and plays is made in code, with the engine, by this build. Wherever the briefs speak of the art, the art is what you draw.

![Concept art](https://cdn.phaser.games/projects/ucbpV8MFR9T/concept/944ec9cc9845d2e2.jpg) (reference picture: look at it, it is not a game asset)

The concept art: one picture of how the game could look in play. Open it before you plan. Use it for the look, the layout and how much is on screen; the design decides what is in the game.

- **The look.** Draw the game the way The look describes and the concept art shows: its palette, its shapes, its mood. Keep one style throughout. Give every entity a clear silhouette and a color of its own, so a player tells everything apart at a glance, at phone size.
- **Pictures.** Paint each entity, tile, background, button and panel once, as the game starts, with `game.paint(name, width, height, ctx => …)` and the Canvas 2D API (an animation is `{ frames }`, drawn with `(ctx, i)`); a sprite shows it with `texture: name`, at its size. Name each picture for what it is (`player`, `enemy-bat`, `tile-grass`, `button-play`), as a full build's Assets section names its files: when real art is made later, it replaces your pictures by those names. `game.background` gives a scene its color, gradient or stars; `game.graphics()` draws what changes while the game runs (trails, glows, meters).
- **Words.** The title and every word on screen are `game.text`, with a stroke or shadow where they sit over the scene. The title screen is the game's name over a scene drawn like the rest of the game.
- **Effects.** `game.particles` (its shapes are `particle:spark`, `particle:soft` and more, or your own pictures), `game.tween` and `game.feel` add the juice the guides ask for.
- **Sound.** Define every sound effect by name as a synthesized sound with `game.sound.defineAll`, and play it by name. Where the design has music, it is a short chiptune in the audio pack's notation, played with `game.sound.loop`.
- **What stays whole.** Everything in the design above: every rule, entity, level, screen and control. A prototype is plain in its art, never in its game.

---

## Debug controls

These let the team and the designer reach any part of Togetherwood at once, without spending hours gathering, selling and saving toward the loan.

| Control | Takes | Does |
| --- | --- | --- |
| zone | name: meadow, orchard or cove | Jumps to that zone of the island and places the Island Explorer there as a player would find it, with current Bells, pockets, tools and loan balance kept as they are. |
| screen | name: title, shop, pause or celebration | Opens that screen. The celebration screen shows the Cosy Cottage unveiled, as if the loan had just been paid, with the elapsed time. |
| give | item: apple, peach, golden-pear, twig, fishing-rod, bug-net, carp, goldfish, golden-koi, butterfly, beetle or moonlight-moth | Puts the item in the pockets. Stops when the pockets are full, as in play. |
| bells | amount: a whole number to add to the Bells held | Adds Bells to the Bell Coin Pouch, with the usual coin feedback. |
| loan | amount: a whole number of Bells to pay toward the loan | Deposits that amount at the Loan Kiosk's own path. The Loan Progress Bar fills and autosave runs, as in play. |
| golden-hour | state: on or off | Forces Golden Hour on or off, so Moonlight Moths and Golden Koi can be tested at once. |
| lucky-tree | nothing | Makes a random Orchard Tree glow now, so the Golden Pear drop can be tried. |
| regrow | nothing | Regrows every bare Orchard Tree, and repopulates fish and bugs at once. |
| infinite-tools | state: on or off | Fishing Rod and Bug Net never wear out while on. |
| easy-catch | state: on or off | While on, every fish bite window stays open and bugs never startle from sprinting. |
| fast-sprint | state: on or off | Greatly speeds travel across the island while on. |
| pay-loan | nothing | Pays the loan in full through the game's own path: confetti, the tent becoming the Cosy Cottage with a bounce, the celebration screen, the time record, sounds and autosave. |

In the engine each is added once at boot with `game.cheats.add({ name, does, args, run })` (the kernel manual says how); `bake play` lists them with `cheat` and runs one with `cheat <name> [args]`; a person opens them in a panel with the backquote key (`), or with `?cheats` in the address.

---

## Recommended packs

| Pack | For | Notes |
| --- | --- | --- |
| `tiles-2d` | The island's tile layers: Lush Grass, Sandy Beach, animated River & Cove Water, Dirt Path, and the camera culling for the scrolling map. | It needs `world:2d`. Check that this works with the `world-screen` that `core-2d` already provides. Water and Pebble & Bush need collision. The game's own code places objects, zones and the Golden Hour mood. |
| `inventory` | The pockets, with a limited number of slots. It stacks fish, bugs and fruit, drops an item from a slot, and handles selling to Tom and Loan Kiosk deposits as currency transactions. | It leaves prices, pocket size and the loan amount to the game's tuning. The game's own code handles the "pockets full, can't pick up" message and the save format. |
| `controls-2d` | Named intents for Move, Sprint, Action, Cycle Tool and Pause, from keyboard, gamepad and touch. | The game's code maps the keys: Shift, Q, Space, Escape and P. |
| `controls-touch` | The on-screen virtual stick and the Sprint, A and Tool buttons. They show on touch screens only. | They press key codes, so they feed `controls-2d`. The Pause and Mute buttons stay on screen on every device. |
| `dialogue` | Tom's speech boxes, his greetings and tutorial guidance, and the Wooden Signpost hints. | The game's code handles the Shop & Sell Modal's sell list. |
| `steering` | The wandering bugs, which flutter away when the player sprints close, and the Island Villager Friend's stroll along the paths. | Use its wander and flee behaviours. The sprint-only startle rule is the game's own code. The fish bite timing is also the game's own code. |

From a search of the pack library for this design, made before the build: recommendations for the lead, who checks each (`packs.mjs get <id>`), chooses, and adds what fits. A pack that doesn't fit the game is left out. `core-2d` and the packs it brings (maths, color, typography, audio, ui, tween, save, backdrops, backdrop-sky, backdrop-stars, feel, render-auto, world-screen, world-side, rig-follow, render-texture, particle-textures, particles-2d, collision, pointer) are in the game already.