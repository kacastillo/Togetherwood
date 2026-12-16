# Togetherwood — Player Home Interior Patch (v48-safe)

This is a **surgical patch** for the public `kacastillo/Togetherwood` repository.

## What it changes

Only these paths are included:

- `studio/world/interiors/index.html`
- `studio/world/interiors/room.css`
- `studio/world/interiors/room.js`
- `studio/world/interiors/home-v48.png` (new artwork)

The interior uses the selected cozy cottage design and provides walk-up interaction points for the bed, dresser and vanity. It also includes collision footprints for the major furnishings, axis-separated movement, and a clear doorway approach. The `?resident=Name` route displays a neighbor-home heading while using the same shared cottage design.

## What it deliberately does NOT change

No NPC sprites, portraits, animations, profiles, dialogue, resident definitions, `world.js`, map assets, character creator files, or other game systems are included in this patch. Existing NPC character designs are therefore left untouched by the patch itself.

## Install

1. Back up your current project.
2. Extract this ZIP into the repository root and allow only the four listed paths to be added/replaced.
3. Run `npm run studio` from the repository root.
4. Open the world, enter Your Home, and use WASD / arrow keys. Press E near the bed, dresser, vanity, or other furnishings.

To test a neighbor route, use `studio/world/interiors/?resident=Maple`.

## Notes

The dresser and vanity currently provide interaction feedback only; they do not yet open a functional outfit editor. The bed gives a rest message without changing the real-world clock. This patch does not commit or push changes to GitHub.
