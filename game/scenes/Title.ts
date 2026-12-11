import { game } from '../engine.js';
import assets from '../assets.json';
import { PALETTE, clearProfile, hasCharacter } from '../profile.js';

const NAME = 'Togetherwood';
const TAGLINE = 'Different roots. One community.';

interface TitlePlayer { play(file: unknown, options: { next: string; wait: () => unknown }): unknown }
const designed = (): TitlePlayer | null => {
    const player = (game as unknown as { titleScreen?: TitlePlayer }).titleScreen;
    return player && game.assets.has('title-screen') ? player : null;
};

export const Title = {
    name: 'title',
    enter(): void {
        const player = designed();
        if (player) {
            player.play(game.assets.get('title-screen'), { next: hasCharacter() ? 'play' : 'create', wait: () => game.assets.load(assets, { pack: 'game' }) });
            return;
        }
        const W = game.screen.width;
        const H = game.screen.height;
        game.background.gradient('#F9F6F0', '#F5EBDD');
        game.ui.panel({ anchor: 'center', w: W - 120, h: H - 120, style: { fill: '#fffaf4', border: 5, borderColor: '#A9BA7D', radius: 30, shadow: 0 } });
        game.spawn({ id: 'title-mascot', texture: 'mascot-turnip', x: 250, y: 360, layer: 'hud', scale: 1.1 });
        game.text(NAME, W * 0.63, 150, { size: 60, color: PALETTE.bark, font: 'sans-bold' });
        game.text(TAGLINE, W * 0.63, 200, { size: 24, color: PALETTE.plum });
        game.text('A cozy village adventure where humans and talking animals belong together.', W * 0.63, 250, { size: 22, color: PALETTE.cocoa });

        let starting = false;
        const start = (scene: 'play' | 'create'): void => {
            if (starting) return;
            starting = true;
            void game.assets.load(assets, { pack: 'game' }).then(() => game.scenes.go(scene));
        };

        const hasSave = hasCharacter();
        game.ui.button({ anchor: 'center', x: 160, y: 80, h: 96, text: hasSave ? 'Continue' : 'New Game', style: 'good', icon: 'play', onClick: () => start(hasSave ? 'play' : 'create') });
        game.ui.button({ anchor: 'center', x: 160, y: 190, h: 80, text: hasSave ? 'Change Character' : 'Create Character', style: 'purple', icon: 'palette', onClick: () => start('create') });
        if (hasSave) {
            game.ui.button({ anchor: 'center', x: 160, y: 286, h: 72, text: 'Start Fresh', style: 'warn', icon: 'restart', onClick: () => { clearProfile(); start('create'); } });
        }

        game.step('title', () => {
            if (game.input.keyPressed('Space') || game.input.keyPressed('Enter')) start(hasCharacter() ? 'play' : 'create');
        });
    },
};
