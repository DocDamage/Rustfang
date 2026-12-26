// Starts the game.
import { firstLaunch } from './ui/first-launch.js';
import { createGame } from './core/game.js';
import { installFont } from './lettering/font.js';
import { loadElmWorld } from './stages/elm-city/world-data.js';

// The explicit hook option skips loading unused external map layers for small-arena render tests.
const args = new URLSearchParams(location.search);
const loading = (args.has('hook') && args.has('smallArenaTest') ? Promise.resolve() : loadElmWorld()).catch(error => {
  console.error('Could not load Elm City. Other arenas are still available.', error);
});
await installFont();
const intro = await firstLaunch();
const ui = document.getElementById('ui');
ui.textContent = 'Loading Rustfang world maps...';
await loading;
ui.textContent = '';

const game = createGame(document.getElementById('view'), ui);
game.start();
if (intro) game.act.train(true);
