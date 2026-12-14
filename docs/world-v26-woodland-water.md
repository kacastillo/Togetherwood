# v26 Woodland Water & Terrain
Overlay for v25. Existing house scales, seed, and road geometry retained.
- Original raster water tile and cascade strip; no standalone waterfall scenery crop.
- Willow Falls map marker moved to the northern river/cliff crossing.
- Shared timber deck for main river, Fernbrook, and village wetland crossings.
- Raster masonry stairs at the existing collision openings.
- Sixteen additional candidate woodland pockets, checked against routes, buildings and terrain. Ground accents are non-solid.
- Existing river animation retained with flow-aligned waterfall highlights.
Tests: node --test tests/*.cjs (geometry and mocked rendering only). No live browser visual verification. Separate woods/swamp interiors and geography not reconstructed in this patch. New raster artwork is code-authored and has not been visually approved.
