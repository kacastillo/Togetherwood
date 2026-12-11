import { game, type Sprite } from '../engine.js';
import {
    DEFAULT_PROFILE,
    OUTFIT_LABELS,
    PALETTE,
    SPECIES_LABELS,
    TONE_LABELS,
    getProfile,
    nextIn,
    OUTFITS,
    SPECIES,
    TONES,
    saveProfile,
    textureFor,
    type CharacterProfile,
} from '../profile.js';

const TITLE = 'Create your villager';
const SUBTITLE = 'First visit? Let\'s design who you\'ll be in Togetherwood.';

export const Create = {
    name: 'create',
    enter(): void {
        const W = game.screen.width;
        const H = game.screen.height;
        game.background.color(PALETTE.cream);

        game.ui.panel({ anchor: 'center', w: W - 56, h: H - 56, style: { fill: '#F5EBDD', border: 6, borderColor: '#70543E', radius: 28, shadow: 0 } });
        game.ui.panel({ anchor: 'top-left', x: 36, y: 36, w: 365, h: H - 72, style: { fill: '#fffaf4', border: 4, borderColor: '#C2A4D8', radius: 24, shadow: 0 } });
        game.ui.panel({ anchor: 'top-right', x: -36, y: 36, w: 825, h: H - 72, style: { fill: '#fffcf8', border: 4, borderColor: '#A9BA7D', radius: 24, shadow: 0 } });

        game.spawn({ id: 'mascot-turnip', texture: 'mascot-turnip', x: 180, y: 184, layer: 'hud', scale: 0.82 });
        game.text('Togetherwood mascot', 183, 318, { size: 22, color: PALETTE.bark });
        game.text('Cozy, playful, handmade.', 183, 346, { size: 19, color: PALETTE.cocoa });
        game.text('Palette', 183, 420, { size: 26, color: PALETTE.plum, font: 'sans-bold' });
        drawPaletteSwatches();

        game.text(TITLE, 806, 70, { size: 42, color: PALETTE.bark, font: 'sans-bold' });
        game.text(SUBTITLE, 806, 112, { size: 22, color: PALETTE.cocoa });

        const profile: CharacterProfile = { ...DEFAULT_PROFILE, ...getProfile(), firstVisitComplete: false };
        const preview = game.spawn({ id: 'villager-preview', texture: textureFor(profile), x: 620, y: 365, layer: 'hud', scale: 1.95 }) as Sprite;
        const card = game.ui.panel({ anchor: 'top-left', x: 455, y: 148, w: 330, h: 430, style: { fill: '#fff9ef', border: 4, borderColor: '#C2A4D8', radius: 24, shadow: 0 } });
        card.z = -1;
        game.text('Preview', 620, 180, { size: 28, color: PALETTE.plum, font: 'sans-bold' });
        game.text('Styled after your cute references, with a cozy chibi feel.', 620, 535, { size: 18, color: PALETTE.cocoa });

        const speciesValue = game.text('', 960, 215, { size: 28, color: PALETTE.bark, font: 'sans-bold' });
        const toneValue = game.text('', 960, 325, { size: 28, color: PALETTE.bark, font: 'sans-bold' });
        const outfitValue = game.text('', 960, 435, { size: 28, color: PALETTE.bark, font: 'sans-bold' });
        const helperText = game.text('', 960, 512, { size: 18, color: PALETTE.cocoa });

        const render = (): void => {
            preview.texture = textureFor(profile);
            speciesValue.text = SPECIES_LABELS[profile.species];
            toneValue.text = TONE_LABELS[profile.tone];
            outfitValue.text = OUTFIT_LABELS[profile.outfit];
            helperText.text = `${SPECIES_LABELS[profile.species]} • ${TONE_LABELS[profile.tone]} • ${OUTFIT_LABELS[profile.outfit]}`;
        };
        render();

        selectorRow('Species', 215, () => {
            profile.species = nextIn(SPECIES, profile.species, -1);
            render();
        }, () => {
            profile.species = nextIn(SPECIES, profile.species, 1);
            render();
        });
        selectorRow('Tone', 325, () => {
            profile.tone = nextIn(TONES, profile.tone, -1);
            render();
        }, () => {
            profile.tone = nextIn(TONES, profile.tone, 1);
            render();
        });
        selectorRow('Outfit', 435, () => {
            profile.outfit = nextIn(OUTFITS, profile.outfit, -1);
            render();
        }, () => {
            profile.outfit = nextIn(OUTFITS, profile.outfit, 1);
            render();
        });

        game.ui.button({ anchor: 'bottom-right', x: -255, y: -54, h: 82, text: 'Back', icon: 'back', style: 'flat', onClick: () => game.scenes.go('title') });
        game.ui.button({ anchor: 'bottom-right', x: -54, y: -54, h: 90, text: 'Begin Adventure', icon: 'play', style: 'good', onClick: () => {
            saveProfile({ ...profile, firstVisitComplete: true });
            game.scenes.go('play');
        } });

        game.step('create', () => {
            if (game.input.keyPressed('Escape')) game.scenes.go('title');
            if (game.input.keyPressed('Enter') || game.input.keyPressed('Space')) {
                saveProfile({ ...profile, firstVisitComplete: true });
                game.scenes.go('play');
            }
        });

        function selectorRow(label: string, y: number, previous: () => void, next: () => void): void
        {
            game.text(label, 860, y, { size: 25, color: PALETTE.plum, font: 'sans-bold' });
            game.ui.button({ anchor: 'top-left', x: 815, y: y - 34, h: 66, icon: 'arrow-left', style: 'icon', onClick: previous });
            game.ui.button({ anchor: 'top-left', x: 1080, y: y - 34, h: 66, icon: 'arrow-right', style: 'icon', onClick: next });
        }

        function drawPaletteSwatches(): void
        {
            const swatches = [
                [PALETTE.moss, PALETTE.sage],
                [PALETTE.apricot, PALETTE.blush],
                [PALETTE.lavender, PALETTE.plum],
                [PALETTE.linen, PALETTE.honey],
            ];
            swatches.forEach((pair, row) => {
                pair.forEach((color, column) => {
                    game.ui.panel({ anchor: 'top-left', x: 102 + column * 78, y: 460 + row * 54, w: 58, h: 34, style: { fill: color, border: 3, borderColor: '#70543E', radius: 10, shadow: 0 } });
                });
            });
        }
    },
};
