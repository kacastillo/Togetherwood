# Pixel walking sprite (all players and villagers)

`walk.png` is the shared four-direction walk, 24x34 pixels per frame, 3 columns by 4 rows.

- Rows: down, left, right, up.
- Columns: standing, step A, step B. The game plays step A, standing, step B, standing while walking.

`palette-mask.png` has the same layout and marks what the game recolors:
red = hair, green = skin or fur, blue = clothes, cyan = eyes. Black outlines and unmarked pixels are never recolored.

`PixelActors.sheet()` in `../../../pixel-actors.js` builds each character from these two files at 2x, then adds ears, horns,
tails and long-hair accents. Replace both PNGs (same layout) to change everyone's base sprite.
