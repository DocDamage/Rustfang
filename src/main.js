// Starts the game.
import { firstLaunch } from './ui/first-launch.js';
import { createGame } from './core/game.js';
import { installFont } from './lettering/font.js';

await installFont();

const intro = await firstLaunch();
const game = createGame(document.getElementById('view'), document.getElementById('ui'));
game.start();
if (intro) game.act.train(true);
