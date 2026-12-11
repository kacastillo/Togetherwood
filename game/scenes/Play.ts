import { game, type Sprite } from '../engine.js';
import { listen, swiped, tapped } from '../input.js';
import { PALETTE, SPECIES_LABELS, getProfile, textureFor } from '../profile.js';

const WALK_SPEED = 240;
let stopListening = (): void => {};

export const Play = {
    name: 'play',
    enter(): void {
        const W = game.screen.width;
        const H = game.screen.height;
        const profile = getProfile();
        if (!profile.firstVisitComplete) {
            game.scenes.go('create');
            return;
        }

        game.background.color('#CFE4B6');
        stopListening = listen();

        // Map decorations.
        spawnGround();
        game.spawn({ id: 'pond', texture: 'pond', x: 890, y: 240, layer: 'back' });
        game.spawn({ id: 'tree-1', texture: 'tree-round', x: 190, y: 216, layer: 'world' });
        game.spawn({ id: 'tree-2', texture: 'tree-round', x: 315, y: 170, layer: 'world' });
        game.spawn({ id: 'tree-3', texture: 'tree-lucky', x: 1040, y: 495, layer: 'world' });
        game.spawn({ id: 'tree-4', texture: 'tree-round', x: 1130, y: 255, layer: 'world' });
        game.spawn({ id: 'flowers-1', texture: 'flower-patch', x: 523, y: 200, layer: 'world' });
        game.spawn({ id: 'flowers-2', texture: 'flower-patch', x: 939, y: 535, layer: 'world' });
        game.spawn({ id: 'sign', texture: 'camp-sign', x: 617, y: 110, layer: 'world' });
        game.spawn({ id: 'tent', texture: 'tent-home', x: 235, y: 500, layer: 'world' });
        const tom = game.spawn({ id: 'tom', texture: 'npc-raccoon', x: 630, y: 450, layer: 'world' });
        const ruby = game.spawn({ id: 'ruby', texture: 'npc-rabbit', x: 825, y: 470, layer: 'world' });
        const player = game.spawn({ id: 'player', texture: textureFor(profile), x: 380, y: 420, layer: 'world' }) as Sprite;

        const header = game.text('Togetherwood Meadow', W / 2, 34, { size: 28, color: PALETTE.bark, font: 'sans-bold' });
        const sub = game.text(`${SPECIES_LABELS[profile.species]} adventurer • ${profile.outfit} outfit`, W / 2, 62, { size: 19, color: PALETTE.plum });
        const hint = game.text('Move with WASD/arrow keys. Tap or swipe if you are testing touch. Press P or Esc to pause.', W / 2, H - 26, { size: 18, color: PALETTE.darkSoil });
        const speech = game.text('Tom: Welcome to Togetherwood! Your full gameplay loop comes next.', W / 530, 120, { size: 20, color: PALETTE.bark, align: 'left', baseline: 'top' });
        speech.x = 26; speech.y = 112;

        game.ui.pauseButton();
        game.ui.muteButton();

        game.step('play', dt => {
            if (game.input.keyPressed('Escape') || game.input.keyPressed('KeyP')) {
                game.scenes.push('pause');
                return;
            }
            let dx = 0;
            let dy = 0;
            if (game.input.keyDown('ArrowLeft') || game.input.keyDown('KeyA')) dx -= 1;
            if (game.input.keyDown('ArrowRight') || game.input.keyDown('KeyD')) dx += 1;
            if (game.input.keyDown('ArrowUp') || game.input.keyDown('KeyW')) dy -= 1;
            if (game.input.keyDown('ArrowDown') || game.input.keyDown('KeyS')) dy += 1;

            const tap = tapped();
            const swipe = swiped();
            if (tap) {
                player.x += Math.sign(tap.x - player.x) * 42;
                player.y += Math.sign(tap.y - player.y) * 42;
            }
            if (swipe === 'left') dx -= 1;
            if (swipe === 'right') dx += 1;
            if (swipe === 'up') dy -= 1;
            if (swipe === 'down') dy += 1;

            if (dx !== 0 || dy !== 0) {
                const length = Math.hypot(dx, dy) || 1;
                player.x += (dx / length) * WALK_SPEED * dt;
                player.y += (dy / length) * WALK_SPEED * dt;
            }
            player.x = Math.max(80, Math.min(W - 80, player.x));
            player.y = Math.max(110, Math.min(H - 88, player.y));

            if (near(player, tom, 110)) speech.text = 'Tom: Sell fish and bugs here once we add the shop screen.';
            else if (near(player, ruby, 105)) speech.text = 'Ruby: I love how your character creator turned out!';
            else speech.text = 'Explore the starter meadow. Next we can add gardening, fishing, bug catching, and inventory.';

            header.x = W / 2; sub.x = W / 2; hint.x = W / 2;
        });

        function spawnGround(): void
        {
            game.background.picture('meadow-ground', 'stretch');
            game.ui.panel({ anchor: 'top-left', x: 0, y: 0, w: W, h: 80, style: { fill: '#ffffffb8', radius: 0, border: 0, shadow: 0 } });
            game.ui.panel({ anchor: 'bottom-left', x: 0, y: 0, w: W, h: 44, style: { fill: '#ffffffaa', radius: 0, border: 0, shadow: 0 } });
        }

        function near(a: Sprite, b: Sprite, distance: number): boolean
        {
            return Math.hypot(a.x - b.x, a.y - b.y) < distance;
        }
    },
    exit(): void {
        stopListening();
    },
};
