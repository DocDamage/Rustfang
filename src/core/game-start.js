import { QUALITY } from '../config/look.js';

export function startGame(game, canvas, controls, smallTest) {
  const { match, stage, input, pause, shop, loop, ui, audio, act, arenas, rounds } = game;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.phase === 'playing') pause('');
  });
  addEventListener('blur', controls.blur);
  addEventListener('pagehide', () => shop.keep());
  // Capture only on a canvas click. Locking during level load can queue mouse events behind a slow first frame.
  canvas.addEventListener('mousedown', () => {
    if (game.phase === 'playing' && !input.keys.locked) input.keys.lock();
  });
  input.keys.onLockChange = (locked) => {
    if (!locked && game.phase === 'playing' && !controls.display.hasFocus()) pause('');
  };
  // A window in the background is slowed down by the browser, so its frame rate says nothing.
  loop.onSecond = (fps) => {
    ui.showFps(fps);
    if (!controls.focused()) return;
    stage.watchFrameRate(fps);
    match.scenery.weather.rain.thin(QUALITY.steps[stage.quality.step].rain);
  };
  loop.start();
  if (!smallTest) audio.load();
  const wants = new URLSearchParams(location.search);
  if (wants.has('fighter')) act.pick(wants.get('fighter'));
  if (arenas.names().includes(wants.get('arena'))) act.pickArena(wants.get('arena'));
  if (wants.get('mode') === 'practice') rounds.mode = 'practice';
  if (act.modes().includes(wants.get('rules'))) arenas.rules = wants.get('rules');
  if (wants.has('hook')) import('./test-hook.js').then((hook) => hook.installHook(game));
}
