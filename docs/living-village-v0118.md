# Living Village v0.11.8

The original eight neighbors remain. Their destinations vary by local time and weather. In snow, storms, and overnight they gather near their own houses. Outside those conditions they walk toward scheduled locations via the existing village grid routing. They do not enter shop interiors yet. Purple map dots show their current positions.

After the tutorial, talk to neighbors to accept recurring grocery requests. Each neighbor has two alternating lists; these are deterministic by local date, not independent random rolls. Accepted requests persist until delivered, and rewards are limited to one delivery per neighbor per calendar day. Maple's introductory baking errand must be completed before recurring errands begin. Shopping lists combine all outstanding quantities; matching remains optional in the dairy section. Live weather and time are required for recurring errand progress.

Maple and Mochi have three-stage wishes combining two recurring deliveries, one non-consumed woodland field sample, and a material contribution. Maple unlocks Pollinator Seeds and a small flower border; Mochi unlocks Driftseed Tea in the restaurant. New completions queue a celebration interaction near the south plaza; older completed wishes remain completed. This is a dialogue milestone, not a full animated festival. All four wishes can contribute to existing Community Chapter milestones.

Originality: ecological fieldwork, collaborative errands, and personal business ambitions are combined with original dialogue and product names. This does not constitute legal clearance. No third-party artwork or music added.

Run `node tests/neighbors.test.cjs` from the project root. Unit tests use simulated local storage; browser movement, map rendering, and complete live gameplay still require testing.
