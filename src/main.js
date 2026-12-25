// Starts the game.
import { createGame } from './core/game.js';
import { installFont } from './lettering/font.js';

await installFont();

createGame(document.getElementById('view'), document.getElementById('ui')).start();
