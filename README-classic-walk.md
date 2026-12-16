# Togetherwood — classic character art + walking

Overlay for the supplied current v46 world. Stop the server, back up any local changes, unzip at the project root, restart npm run studio, hard refresh.

- Illustrated player: original V23 48×64 source frames, four directions, three frames, recoloring and accessories. The exact earlier illustrated portrait was front-only; it remains in the HUD, not as the directional walking sheet.
- Other characters: original layered species-specific renderAvatar frames, four directions, three poses, using the existing walking cycle (140 ms cadence).
- Finn and Hannah dedicated assets unchanged.
- Latest draw anchoring, tracking, world-motion, map, plaza, collision, story and save data unchanged.
- Main index changes only the renderer cache query. Other pages may need a hard refresh.

This does not replace the entire project. Syntax and structural checks only; browser gameplay requires local verification.
