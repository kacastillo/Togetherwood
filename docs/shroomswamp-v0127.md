# Shroomswamp and Crystal Cavern — v0.12.7

Shroomswamp replaces the former Mossveil Swamp display name; the existing `swamp/` route is retained. The village entrance is now north of the campground. A wetland fringe, isolated gateway island and timber crossing replace the old roadside arch. Water blocks walking outside the bridge. Hannah's existing cottage and research/brewing progress are unchanged.

After Finn's tutorial, speak to Hannah at the cottage and select **Lost necklace** to accept the quest. The ruin on the eastern swamp island leads into Crystal Cavern. Find three spore guardians in the fixed stone maze, defeat them using nonviolent counter-response puzzles, align the four colored crystals, and retrieve the necklace. Return it to Hannah for two Stardust Compost. Progress persists in the existing Nature save; no daily reset or duplicate reward. Developer and climate previews cannot grant rewards.

Movement uses WASD/arrows or touch controls; E or the contextual action button interacts. The cavern is a first playable procedural-art prototype, not the detailed illustrated concept. Guardian encounters are stationary puzzle duels, not free-roaming action combat. There are no health or inventory penalties for wrong answers. Browser checks used inlined source and simulated storage, with direct placement at challenge coordinates; a continuous navigation playthrough is still required.

Run `node tests/cavern.test.cjs`, `node tests/hannah.test.cjs` and `node tests/neighbors.test.cjs` from the project root.
