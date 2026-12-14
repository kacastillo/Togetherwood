# v17 — Seeded village districts
Apply after the Plaza Expansion and v16. This cumulative terrain patch preserves the v16 crossing geometry.
A locally stored seed (`togetherwood.world.layout.v17`) determines which neighbor occupies each existing residential lot, which plaza business occupies each of three existing commercial lots, and grove planting patterns. It is generated once per browser save, not per day or outfit. Tutorial-critical sites, the player's house, terrain and roads remain fixed. A different seed can produce the same arrangement; this is curated variation, not infinite terrain generation or account synchronization.
The central plaza has a connected stone courtyard, gazebo and a fountain outside the travel corridors. Grove-based planting replaces broad random tree, shrub and mushroom placement. Existing collision checks filter unsafe planting points.
Run `node --test tests/*.cjs` for the included terrain and seeded layout tests. Browser rendering is not tested.
