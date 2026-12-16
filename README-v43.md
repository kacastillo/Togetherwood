# Togetherwood v43 — Orchard stone stairs
Install over v42 on world-building. Replaces only the orchard crossing artwork in the existing map with a composited stone stairway using the map's own lantern-topped staircase artwork. Narrows the walkable crossing to the steps and blocks the adjacent sides. Three river bridges remain unchanged. No gameplay modules or saves intentionally changed. Eight existing offline integration tests passed; live browser play has not been verified.

Install: unzip -o ~/Downloads/togetherwood-v43-orchard-stairs.zip -d . from the project root, then npm run studio and open http://localhost:5173/world/ (hard refresh). Test: node --test tests/custom-main-world.test.cjs.
