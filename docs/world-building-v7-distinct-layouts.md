# Togetherwood World Building v7 — Distinct Shop Layouts

This patch is designed to be applied **on top of v5**.

## Goal
Make each shop interior feel like a different place rather than a reused template.

## Design direction by location
- **Hearth & Hollow**: apothecary / consultation room with a central cauldron.
- **Nursery**: greenhouse boutique with seed storage, display table, and potting station.
- **Grocery**: aisle-based market with back-wall cold storage, bakery shelves, center produce islands, and a front checkout.
- **Restaurant**: bakery café with a service counter, oven wall, dining tables, and a cozy booth zone.
- **Library**: reading hall with perimeter shelves and central reading desks.
- **Hotel**: cozy inn room / lounge with beds, wardrobe, sitting area, and luggage.
- **General Store**: rustic mercantile with tools, stock crates, sales counter, and a lounge nook.
- **Arcade**: retained as the dedicated game room.

## What changed
- Rebuilt `interior-v5-data.js` so each shop has a different object arrangement.
- Updated `shop-decor.js` plans so collision, interaction footprints, and hover regions match the new layouts.
- Expanded `shops.js` fixture labels for new hotel / apothecary fixtures.
- Preserved the PNG-based reconstructed interiors and larger character scale from v5.
- Preserved sitting interactions where seating exists.

## Files changed
- `studio/world/shops/interior-v5-data.js`
- `studio/world/shops/shop-decor.js`
- `studio/world/shops/shops.js`
