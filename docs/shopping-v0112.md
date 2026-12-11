# v0.11.2 — Walkable shopping and errands

## How to play
1. Finish Maple's village introduction and speak to Maple again. Accept the baking errand.
2. Visit Grocery. Walk toward the dairy refrigerator and press E when the browse prompt appears.
3. Select Milk and Butter, or try picture matching. Incorrect pictures do not cost coins or add products.
4. Walk to the checkout counter, review the basket, and pay 20 coins. Unpaid baskets are saved separately from inventory.
5. Return to Maple and deliver the items for 35 coins. The reward can only be claimed once.

The Journal's Errands tab shows progress. The four retail shops (Grocery, Nursery, Restaurant, General Store) use physical merchandise sections and a basket. Shop challenge stations remain accessible in the room. Selling and exchanges are available at the checkout counter. Library, Hotel, and Arcade keep their service counters. General Store merchandise still rotates; remove an unavailable item from the basket if its stock changes before checkout.

## Implementation
- `errands.js`: saved introductory quest and one-time delivery reward.
- `shops/shopping.js`: stock-to-fixture mapping, unpaid baskets and checkout.
- `shops/shops.js`: contextual interactions, shelf panels, optional dairy matching, checkout.
- `economy.js`: ingredient stock and validated multi-item purchase.
- `journal-ui.js`: errand progress.
- `shops/shop-decor.js`: identifiable dairy packages.

## Validation
Run `node tests/shopping.test.cjs` and `node tests/woodland-maze.test.cjs` from the repository root. The browser interaction smoke test used inlined actual source and simulated localStorage, because localhost navigation is restricted in the test environment. No full live-server end-to-end test was performed. Artwork is still preliminary; product cards currently use emoji icons. Additional neighbor-specific errands, more advanced shop puzzles, and full illustrated product assets remain future work.
