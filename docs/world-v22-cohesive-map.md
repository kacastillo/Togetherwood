# Togetherwood v22 — Cohesive village refinement

Apply on top of v21, on the world-building branch.

- Plaza: removed duplicate checkerboard paving, reused detailed stone tile, and added alpha-masked fountain and gazebo illustrations cropped from the approved mountain-village concept.
- Streets: shared dirt paths and subdued ground texture, with stone reserved for the civic square.
- House/shop lots: removed random lawn rings and flowers; paired planters and residential fences follow clearance checks. Existing seeded building lots, entrances and routes stay in place.
- Trees: consistent species-specific sprite sizes, shared tree art, planned planting zones, and clearance around building footprints, plaza, crossings and waterfront; reduced incidental shrub/mushroom placement. Deep Woods uses staggered border planting and valid shared tree asset names; swamp uses the same tree art.
- Waterfront: removed redundant creek-side ponds and their collision, matched the creek to the main river palette, reduced the waterfall footprint, narrowed bridge art, and suppressed waterfall drawing near bridge crossings. Recolored cliff tile to cooler stone.

The existing collision model and all saved seeds are retained; the minor creek-side pond obstacles are removed with their artwork. Existing lot coordinates have not been moved. The waterfall and pond are still illustrated setpieces, not a fully rebuilt terrain mesh. The updated sprites are not independently animated. Live browser screenshot capture timed out; visual seams, depth sorting and exact art/collision alignment still require manual playtesting.

Run `node --test tests/landscape-v14.test.cjs tests/world-crossings.test.cjs` from the project root.
