// Starts the game.
import { firstLaunch } from './ui/first-launch.js';
import { createGame } from './core/game.js';
import { installFont } from './lettering/font.js';
import { loadElmWorld } from './stages/elm-city/world-data.js';
import { loadVegas } from './stages/vegas/map.js';
import { registerWorldLoaders } from './stages/world/registry.js';
import { loadLook } from './vehicles/roster.js';

const args = new URLSearchParams(location.search);
if (!(args.has('hook') && args.has('smallArenaTest'))) {
  registerWorldLoaders(loadElmWorld, loadVegas, async (name, load) => {
    const status = document.createElement('div');
    status.setAttribute('role', 'status');
    status.style.cssText = 'position:fixed;inset:0;display:grid;place-items:center;z-index:9999;' +
      'color:#ffedaa;background:#110e21e8;font:bold 22px sans-serif';
    status.textContent = 'Loading ' + name + '…';
    document.body.append(status);
    try {
      await load();
      status.remove();
      return true;
    } catch (error) {
      console.error('Could not load ' + name, error);
      status.textContent = name + ' could not load. Select another arena or try again.';
      setTimeout(() => status.remove(), 3000);
      return false;
    }
  });
}
await installFont();
// Hellblock is on stage from the first frame, so his model has to be here before the game is made.
const first = loadLook('hellblock');
const intro = await firstLaunch();
const ui = document.getElementById('ui');
await first;
ui.textContent = '';

const game = createGame(document.getElementById('view'), ui);
game.start();
if (intro) game.act.train(true);
