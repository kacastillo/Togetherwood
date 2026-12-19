# Togetherwood — Woodland Visuals

A visual refresh for Hannah’s Forest and Ancient Oak Grove, based on the Ancient Oak Grove and Hannah Dev fix updates.

Stop your dev server. From the Togetherwood project root, back up your current forest and grove files if you have customized them, and run:

```sh
unzip -o ~/Downloads/togetherwood-woodland-visuals.zip -d .
npm run studio
```

Then hard-refresh (Cmd + Shift + R) and use the Dev menu to visit each area.

The ZIP overlays only the two area entry pages, their two editable layout JSON files, and the shared forest renderer. It preserves the Dev gate bypass from the previous fix. It does not install the Dev menu itself, so apply the previous fix first if you have not done so. It does not replace any character, NPC, environment sprite, normal-game quest, saved data, or main village file. If you have independently edited the two maps or forest renderer, merge those changes rather than blindly overwriting.

Hannah’s Forest: landscaped meadow/flower shoulders, richer planting around the cottage, detailed stone arch, additional lamps, leaf and blossom accents, shaped pond islands, lily pads, and continuous water edges.

Ancient Oak Grove: a broader camera view of the oak, landscaped mossy island, detailed wishing well and stone paving, improved plank bridges, flowering shrubs, rocky lake outcrops, shoreline lights, trees and resting benches on the south/east banks, and new firefly effects.

The visual upgrade uses pre-existing Togetherwood sprite assets and deterministic pixel detailing. The previous map's interactions and entry coordinates are preserved; cosmetic landscaping and new solid furniture/trees modify some local walkable space. All three interaction targets in each area passed collision flood-fill checks. Local Dev and regular-game gates, simulated initialization, animated first frames, and actual Canvas raster previews passed. A live browser test was unavailable because Chromium's executable was missing. The mock player in the raster previews was only a placeholder; the actual PixelActors animation call is unchanged.
