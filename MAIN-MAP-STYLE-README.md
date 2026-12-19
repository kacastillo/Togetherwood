# Togetherwood — Main Map Scenery Match

Apply after the woodland-visuals update and Hannah Dev fix. Stop your development server, open Terminal in the Togetherwood project root, and run:

```sh
unzip -o ~/Downloads/togetherwood-main-map-style.zip -d .
npm run studio
```

Hard refresh (Cmd + Shift + R) and enter Hannah’s Forest or Ancient Oak Grove in Dev.

This overlay replaces only the shared forest renderer and both area entry pages to bust the script cache. No layout, village map, quest, NPC sprite, animation sheet, or save file is overwritten. Player display dimensions now match the main village's 41×56 animated character. Back up these three files first if you have locally edited them.

The renderer reads the original main map's custom-map/approved-map.png (1448×1086) and the existing custom-map/assets bank at runtime, sampling the original grass, paths, river, paving, cliff, and flower artwork. Texture fallback uses matching village asset textures if the canonical illustration is absent or a different size. Stones, wooden rails, bridge decking, trees, plants, lamps, and cottage art are shared with the village asset bank; the irregular water edges and flowers follow the existing area grid. The actual main illustration remains untouched. The maps are still tile-based and editable, so they will not be pixel-identical to the hand-illustrated main village.

Validation: syntax; Dev entry, normal gating, first-frame simulation, actual Canvas raster previews from the canonical source, and flood-fill reachability of all six interaction points passed. Live browser playtesting is still recommended (the installed Chromium launcher has no browser executable).
