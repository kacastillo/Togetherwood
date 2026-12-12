# v0.12.5 — Hannah artwork update

Hannah's dialogue now loads the user's IMG_4322.PNG, copied without modification to portrait.png and portrait-original.png. The square portrait is positioned behind the existing bounded dialogue card, with room for the face above it. The source illustration already reaches its top and right edges; no missing artwork is synthesized.

The approved pixel sprite sheet has been segmented, its paper background and detached shadows removed, and its frames normalized to 48×64 transparent pixels with a shared foot anchor. walk.png is 144×256, ordered down, left, right, up; each row is idle, step A, step B (approximate pose selection from the concept). idle.png is the first frame and is used in Witch Cottage. Hannah remains stationary; walking frames are supplied for future animation, not enabled in gameplay.

Hannah's quest and recipes are unchanged. Existing tests pass. Browser checks used inlined assets and simulated storage after local navigation was blocked; four viewport sizes and the first-to-second dialogue page transition passed. Full navigation and persistent save testing on the user's Mac remain pending.
