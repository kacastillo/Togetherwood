import { game } from './engine.js';
import assets from './assets.json';
import { paintArt } from './art.js';
import { addDebugControls } from './debug.js';
import { Title } from './scenes/Title.js';
import { Create } from './scenes/Create.js';
import { Play } from './scenes/Play.js';
import { GameOver } from './scenes/GameOver.js';
import { Pause } from './scenes/Pause.js';

paintArt();
game.skins.use({
    material: 'candy',
    name: 'togetherwood',
    color: '#EFA96C',
    surface: '#F5EBDD',
    accent: '#6F4C7B',
    trim: '#FFF7B3',
    roles: {
        good: '#6B8E23',
        warn: '#EFA96C',
        bad: '#E74C3C',
        flat: '#A67B5B',
    },
    colors: {
        purple: '#6F4C7B',
        sage: '#A9BA7D',
        peach: '#EFA96C',
        cream: '#F5EBDD',
    },
});
game.ui.theme = 'togetherwood';
await game.assets.load(assets, { pack: 'title' });

game.scenes.register(Title);
game.scenes.register(Create);
game.scenes.register(Play);
game.scenes.register(GameOver);
game.scenes.register(Pause);
addDebugControls();

await game.start();
game.scenes.go('title');

game.assets.load(assets, { pack: 'game' });
