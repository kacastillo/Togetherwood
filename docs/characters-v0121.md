# Shared characters v0.12.1

The shared `studio/world/pixel-actors.js` generates layered 48×64 raster poses, arranged as a 144×256 sheet. Rows: down, left, right, up. Columns: idle, step A, step B. Walking plays A, idle, B, idle. Player animation follows actual displacement; Finn retains his authored sheet but uses the same animation drawing function. The village, woods, shops, home and studio preview all use this contract. The original Finn portrait is untouched.

Legacy species IDs are retained for compatibility, but the resident and player renderer uses human faces. Legacy generic Hybrid is interpreted as Fox. Sheep and Goat are new options. Existing storage keys are unchanged. Character Studio retains the scalable illustration preview for facial/customization details and provides a live pixel walking preview. Fine-grained options (some hats, hairstyles, eye and accessory variants) remain simplified at sprite resolution. Seven neighbor sprite designs are procedural prototypes, not final hand-drawn assets. Randomized residents and rare recruitment are not part of this update.

Install over the current project root. This ZIP includes studio/index.html, studio/js, studio/css, studio/assets and studio/world, not studio/home. Keep your reusable external backup. No dependencies are added.
