# Togetherwood v45 — Plaza entrance
Overlay on v44, from the project root. The third approved timber/stone arch illustration is composited into the existing map at the northern plaza approach. Old fountain and gazebo landmarks are removed; the daily wish becomes an entrance blessing. New pillar foot collision, foreground pieces and lantern locations are authored against the composite. Other map areas are unchanged. The composite is flattened artwork with hand-traced overlays; live browser traversal and seasonal appearance remain unverified. Existing local saves are not intentionally reset.

Install: unzip -o ~/Downloads/togetherwood-v45-plaza-entrance.zip -d . ; npm run studio
Open http://localhost:5173/world/ and hard refresh.
Tests: node --test tests/custom-main-world.test.cjs tests/living-world.test.cjs
