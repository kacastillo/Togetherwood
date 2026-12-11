import { game } from './engine.js';
import { clearProfile, saveProfile, DEFAULT_PROFILE } from './profile.js';

export function addDebugControls(): void
{
    game.cheats.add({
        name: 'screen',
        does: 'Go straight to a screen: title, create, play or gameover',
        args: 'name',
        run: name => { game.scenes.go(name ?? 'title'); return `screen ${name ?? 'title'}`; },
    });
    game.cheats.add({
        name: 'fresh-player',
        does: 'Clear the saved villager so the first-time creator opens again',
        run: () => { clearProfile(); game.scenes.go('title'); return 'first-time flow reset'; },
    });
    game.cheats.add({
        name: 'sample-player',
        does: 'Create a sample villager save and jump into play',
        run: () => {
            saveProfile({ ...DEFAULT_PROFILE, species: 'rabbit', outfit: 'lavender', firstVisitComplete: true });
            game.scenes.go('play');
            return 'sample villager ready';
        },
    });
}
