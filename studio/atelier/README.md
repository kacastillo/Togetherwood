# Togetherwood · Illustrated Atelier V11 / artwork pack 01

This branch-only module is independent of the playable Character Studio. It adds files exclusively under `studio/atelier/`; it does not modify the village, quest, home-screen, or existing character-save code.

## Run

From the repository root, start the existing `npm run studio` server. Open `http://localhost:5173/atelier/` (not `/`, which still serves the classic studio). No new dependencies or build steps are required.

## Current features

- Original illustrated raster artwork: separate head, two full hairstyles, two full starter outfits, left/right eyes and facial marks. Transparent PNGs are assembled with a shared coordinate system on a 600 × 800 canvas.
- Hair, skin, and garment color controls. Color changes use selective pixel masks and preserve much of the source shading; masks are approximate and may need further art cleanup.
- Three eye-shape proportions, seven pupil choices (the source pupil plus six raster stamps), separate iris colors, original/soft/bold lash contrast and lash coloring. These are edits of one illustrated eye pair, not seven separately painted eyes or independent lash silhouettes.
- Face zoom, undo, redo, randomization, eight isolated appearance slots, transparent PNG export.
- Two starter outfit selections only; future collections show chapter locks and artwork-pending status. The demo preview bypasses the displayed progression requirements, but cannot expose assets that have not yet been drawn.
- The existing world chapter and localhost demo flag are read without modifying gameplay saves. The local preview toggle has no effect on actual game progression.

## Source structure

- `index.html`: accessible page structure.
- `css/atelier.css`: responsive interface and room backdrop.
- `js/atelier.js`: state, composition, color masks and controls.
- `assets/`: transparent raster layers, original full body study, pupil stamps and room backdrop.
- `source-art/asset-pack-01.png`: original generated asset sheet used to prepare the layers. The user-provided reference artists' characters were not used as source assets.

Appearance slots use the new browser key `togetherwood.illustrated.atelier.v1`. They are not loaded by the current gameplay renderer. The standalone HTML and the served `/atelier/` page may have different browser storage origins.

## Not yet implemented

Additional illustrated body proportions, independently painted eye shapes and lash silhouettes, separate front/back/add-on hair, separately layered clothing pieces, animal ears, tails, horns, wings, held items, directional walking artwork, and actual world integration. The small preview is a front artwork scale check, not a directional sprite system. Existing game artwork is untouched.

## V12 — hybrid and facial customization
Adds independently composited illustrated hybrid features, proportion controls, raster hair variants, ombré, decorative clips, iris treatments, nose/lip and face-paint stamps. Existing appearance slots migrate automatically. Body width/height use proportional scaling with automatic fit; independent fitted body poses are not yet available. Hair variants derive from pack 01, not five independent illustrations. Eyes use scaling and recoloring, not five independently painted shapes. The overworld preview remains front-only. This module does not change gameplay or unlock additional outfits.

## V13
Six new original illustrated hairstyles, organized in masculine-inspired, feminine-inspired, and shared groups. All are available to all characters. Individual ear placement and horn layer order revised. Existing saves and starter outfit rules retained. No gameplay integration or directional sprites in this update.

V14: calibrated hairstyle bounds, per-style fit adjustments saved with appearance, and fit-aware framing.

## V18
Hybrid layers share body/head transforms, use root-based fitting, and contribute to full-body and face framing. Per-artwork adjustment controls are stored with appearance slots. Existing root redirect is not replaced. Classic studio link assumes the legacy backup from the routing instructions.

## V19 home and play integration
Eight appearance slots are shared with the home collection. Let's Start saves and activates the selected appearance, then opens ../world/. Older saves without thumbnails open the editor first. The game uses the actual front portrait as a temporary repeated walking sprite (not authored directional art). World progress remains shared; the eight slots are appearances, not independent game saves. Demo uses legacy player rendering. Root redirect is not overwritten.

## V20
Elf ear layers inherit the selected skin color using the head recolor pipeline, retaining texture and shading. Eyes tab includes live horizontal/vertical placement, spacing, width, height and mirrored tilt, with reset and undo/redo. Settings persist in existing appearance slots; older slots default to neutral fit. V19 home and world integration files are unchanged.

## V21 — world sprite scale
The selected illustrated player portrait is cropped to its alpha bounds at runtime and fitted to Finn’s 58-pixel visible height in a 64-pixel frame, with the same foot baseline. Wide artwork receives a wider frame. Existing saved portraits work without re-saving. NPC artwork and game progression are unchanged. Directional artwork remains pending.
