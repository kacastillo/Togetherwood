# Togetherwood v46 — World foundation and Grand Market Plaza

Cumulative overlay for v45. Existing main-world art and geography remain intact. The approved wider plaza illustration is a connected, separately navigable market extension opened from the existing northern plaza arch with E after Finn's tour. F retains the entrance blessing. Community celebrations take precedence when pending. Return to village via either gateway or the return button. This extension uses the existing avatar and shop routes; shop exits return to the main world. It is not a seamless geographical enlargement, and its reference artwork contains a decorative fountain and well distinct from the removed original plaza fountain/gazebo.

The previously unfinished v46 work includes swept foot movement, added foreground shapes, nearest shop selection and a community farm dialog. Feeding costs coins, and daily egg/wool collection is stored in the existing bag. No animated animal sprites are added.

Install from project root after backing up local edits:
    git switch world-building
    unzip -o ~/Downloads/togetherwood-v46-grand-market.zip -d .
    npm run studio
Open http://localhost:5173/world/ and hard refresh. Complete Finn's tour, visit the existing arch, press E. WASD/arrows move; E interacts; Overview toggles the district view. The main village and existing saves are retained.

Tests: node --test tests/custom-main-world.test.cjs tests/living-world.test.cjs tests/v46-expansion.test.cjs

Limitations: new district collision polygons and foreground masks are manually authored. The full reference artwork is flattened; no live browser verification was completed. The district contains fixed scenery, two manually mapped foreground overlays, and existing shop links; not all objects have individual interactions. v47–v50 are not implemented by this package.
