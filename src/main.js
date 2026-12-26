// Starts the game.
import { createGame } from './core/game.js';
import { installFont } from './lettering/font.js';
import { loadElmWorld } from './stages/elm-city/world-data.js';

await installFont();
const ui=document.getElementById('ui');
ui.textContent='Loading Rustfang world maps…';
try { await loadElmWorld(); } catch(error) {
  console.error('New Haven geographic assets could not load; the map is unavailable.',error);
}
ui.textContent='';

createGame(document.getElementById('view'), document.getElementById('ui')).start();
