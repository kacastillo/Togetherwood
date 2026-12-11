# Togetherwood 🌿

Togetherwood is a cozy life simulation game about finding a home in a charming woodland village, meeting neighbors, discovering magical places, and growing at your own pace. Explore a pixel-art world, customize a chibi character, tend a garden, collect rare resources, play shop-themed mini-games, and gradually become a Woodland Keeper.

**Current version:** v0.10.6 — Shop Redesign & Activities  
**Status:** Early playable beta · Single-player · Active development

## Features

- **Character customization:** Eight playable species (Human, Cat, Dog, Rabbit, Fox, Bear, Deer, and Hybrid), customizable hair, facial features, body proportions, clothing, accessories, and colors.
- **Village exploration:** Walkable village with neighbors, shops, a campground, a fishing pond, waterways, bridges, Willow Falls, and an interactive map.
- **Real-time world:** Local device time, calendar-based seasons, changing daylight, fictional seasonal weather, and daily resets at local midnight.
- **Story and progression:** Meet Maple, follow an introductory village tour, earn story tools, and complete tasks and dailies. The rank system starts at one star and is designed to reach five; the current chapter supports progression to two stars.
- **Growing affinities:** Each save receives a persistent affinity with its own signature fantasy fruit and common produce.
- **Gardening:** Prepare plots, plant seeds, water plants, harvest crops, and earn fertilizer through nursery challenges. Growth follows real-world calendar days.
- **Deep Woods:** Eleven rotating destinations with distinct terrain layouts, daily discoveries, treasure, honey, gems, and survival challenges.
- **Village economy:** Earn coins, buy and sell items, claim task rewards, and exchange shop activity rewards.
- **Village journal:** Story objectives, permanent tasks, daily tasks, mailbox, sortable inventory, and placeholders for Events and Friends.
- **Home:** An enterable illustrated bedroom. Additional rooms and furniture placement are planned.

## Getting started

### Requirements

- Node.js and npm
- A modern browser with Canvas, SVG, and local storage support
- The Togetherwood repository with the `studio/` directory and its assets installed

From the project root:

```bash
npm install
npm run studio
```

Open <http://localhost:5173/home/> to start from the animated title screen. If the `studio` script is missing from an older checkout, add `"studio": "serve studio -l 5173"` to the existing `scripts` object in `package.json` and install `serve` as a development dependency:

```bash
npm install --save-dev serve
```

Alternatively, run `npx serve studio -l 5173` from the project root.

| Screen | Local URL |
| --- | --- |
| Home screen | [Open home](http://localhost:5173/home/) |
| Character Studio | [Create character](http://localhost:5173/) |
| Village | [Explore village](http://localhost:5173/world/) |
| Bedroom | [Enter bedroom](http://localhost:5173/world/interiors/) |
| Deep Woods | [Explore woods](http://localhost:5173/world/woods/) |
| Nursery | [Enter nursery](http://localhost:5173/world/shops/?shop=Nursery) |

The direct interior and woodland URLs are useful for development; normal gameplay uses entrances in the village.

### Controls

| Control | Action |
| --- | --- |
| WASD / Arrow keys | Move |
| E | Interact with a nearby character, object, or entrance |
| Tools | Select an unlocked tool |
| Left sidebar | Open Mail, Events, Friends, Journal, Bag, or Map |
| Minimap | View your location; expand or minimize the map |
| Dev | Access local development previews |

On-screen directional controls are available in supported gameplay screens. Mini-games provide their own instructions and controls.

## Village shops and activities

Each shop has an individual floor plan, merchandise or service areas, and themed activities. The current beta contains 22 shop mini-games.

| Location | Activities | Rewards |
| --- | --- | --- |
| Blossom & Bloom — Nursery | Mole Patrol, Petal Match, Thirsty Sprouts, Seed Shuffle | Fertilizer |
| The Daily Basket — Grocery | Produce Picker, Basket Orders, Stock the Shelf | Market Coupons |
| The Little Hearth — Restaurant | Kitchen Rush, Boba Orders, Boba Bar | Meal Vouchers |
| Trinket & Timber — General Store | Parcel Patrol, Decor Memory, Delivery Day | Furniture Vouchers |
| Willowleaf Library | Book Rescue, Shelf Recall, Word Workshop | Knowledge Tokens |
| The Resting Robin — Hotel | Luggage Rush, Guest Requests, Room Service | Guest Souvenirs |
| Starcade — Arcade | Star Catch, Light Sequence, Star Maze | Arcade Tickets |

Challenges are selected randomly. Up to three successful reward-earning challenges per shop are available each day, with practice and retries supported. Reward exchanges are available for the six non-nursery shop currencies. Nursery fertilizer provides 6, 12, or 24 hours of growth credit depending on its type; watering requirements still apply.

## Deep Woods

Approach the wooden arch at the northern edge of the village and press **E** to enter. The destination rotates according to the local calendar and the world's affinity. Daily rewards cannot normally be claimed twice.

| Destination | Layout or activity |
| --- | --- |
| Petal Hollow | Flowering island |
| Amber Grove | Connected autumn terraces |
| Frostfern Glade | Twin islands with a bridge |
| Moonmoss Hollow | Central pond sanctuary |
| Honeybloom Woods | Winding meadow |
| Fernwhistle Grove | Woodland corridors |
| Mystery Wood | Square treasure clearing |
| Honeycomb Wood | Connected honey groves |
| Gem Grove | Rocky quarry |
| Timber Trouble | Avoid rolling logs for 10 seconds |
| Petal Parade | Reach the correct flower every five seconds for 30 seconds |

## Growing affinities

| Affinity | Signature fruit | Common fruits |
| --- | --- | --- |
| Blossom | Blushbell | Lychee, strawberry |
| Woodland | Bumbleberry | Mulberry, fig |
| Moonlight | Moonplum | Blueberry, blackberry |
| Sunshine | Sunpetal | Guava, apricot |
| Cloud | Cloudberry Puff | White strawberry, raspberry |
| Evergreen | Jadewisp | Kiwi, gooseberry |

Fruit trees regenerate after three calendar days. The nursery greenhouse and community garden provide dedicated growing plots for flowers, herbs, and vegetables.

## Technology and project structure

The current playable Studio beta uses HTML, CSS, vanilla JavaScript, Canvas 2D, SVG character rendering, and browser local storage. It runs independently of the existing Phaser/TypeScript scaffold. Phaser integration, a server-side save system, and mobile packaging are future development goals, not requirements for running the Studio beta.

```text
togetherwood/
├── package.json
├── studio/
│   ├── index.html           # Character Studio
│   ├── assets/              # Studio artwork
│   ├── css/                 # Studio styling
│   ├── js/                  # Character state, renderer, and interface
│   ├── home/                # Animated title screen
│   └── world/
│       ├── index.html       # Main village
│       ├── world.js         # Rendering, movement, interactions
│       ├── village.js       # Locations and NPC data
│       ├── world.css        # Village styling
│       ├── hud.js           # Sidebar and player HUD
│       ├── nature.js        # Affinity, inventory, shared save
│       ├── climate.js       # Local time, seasons, weather
│       ├── waterways.js     # Water and bridge geometry
│       ├── story.js         # Story, tools, rank progression
│       ├── gardening.js     # Planting and growth
│       ├── plant-care.js    # Plant care and fertilizer UI
│       ├── activities.js    # Mini-game definitions and rewards
│       ├── economy.js       # Coins, items, transactions
│       ├── economy-ui.js    # Shop and exchange interfaces
│       ├── journal.js       # Mail and task data
│       ├── journal-ui.js    # Journal and inventory interfaces
│       ├── developer*.js   # Local development previews
│       ├── interiors/       # Player bedroom
│       ├── shops/           # Shop layouts, decor, activity UI
│       └── woods/           # Daily destinations, layouts, trials
└── phaser/                  # Existing Phaser tooling (where installed)
```

## Development and testing

The localhost Dev menu supports climate previews, introductory story replay, and Deep Woods previews. For example:

- [Honeycomb Wood](http://localhost:5173/world/woods/?preview=7)
- [Gem Grove](http://localhost:5173/world/woods/?preview=8)
- [Timber Trouble](http://localhost:5173/world/woods/?preview=9)
- [Petal Parade](http://localhost:5173/world/woods/?preview=10)

Developer previews are intended to isolate temporary rewards from normal saves. These are development conveniences, not production security controls.

### Save data

Character profiles, world position, inventory, coins, journal, garden state, and story progress are stored locally in the browser. Use the same browser profile and local URL to retain progress. Clearing site data or using another browser may remove or separate saves. Git and source-code backups do not back up browser saves.

### Applying an update

Use a single reusable backup outside the repository to avoid committing version-specific backup directories. Stop the development server first.

```bash
mkdir -p ../togetherwood-backup
rsync -a --delete studio/ ../togetherwood-backup/studio/
unzip -o ~/Downloads/togetherwood-world-v0106.zip -d .
npm run studio
```

Run these commands from the project root. The `rsync --delete` command replaces the contents of the external Studio backup with the current Studio files. Verify the paths before running it. Versioned ZIP updates are intended to overlay the existing project, not serve as a complete standalone repository.

## Roadmap

- [x] Character Studio and animated home screen
- [x] Village exploration, real-world clock, and weather
- [x] Growing affinities, fruit harvesting, and gardening
- [x] Daily Deep Woods destinations and Woodland Trials
- [x] Mail, journal, tasks, daily objectives, and sortable inventory
- [x] Initial story tour, tool menu, and two-star progression
- [x] Seven enterable shops, 22 mini-games, and reward exchanges
- [ ] High-quality illustrated shop interiors and merchandise assets
- [ ] Fishing, bug catching, mining, and expanded tool mechanics
- [ ] Discovery encyclopedia, library puzzles, and hotel guest services
- [ ] Full crane, rhythm, racing, and cooking mini-games
- [ ] Home decorating, movable furniture, additional rooms, and exterior customization
- [ ] Neighbor relationships, requests, and bedroom decorating
- [ ] Remaining story chapters and five-star progression
- [ ] Original dialogue portraits and rare Sugahboba encounter
- [ ] Seasonal events, friends, multiplayer, and server-side saves
- [ ] Audio, mobile optimization, and final artwork polish

## Current limitations

Togetherwood is an early development prototype. Many visual assets are preliminary programmatically drawn artwork. Some mini-games share underlying mechanics; full playthroughs, cross-session saves, and all navigation paths require additional testing. The Events and Friends interfaces are placeholders. No online accounts, multiplayer, or live developer mail delivery are implemented yet.

The goal is a warm, original woodland world that rewards curiosity, creativity, and discovery without punishing players for taking a break.
