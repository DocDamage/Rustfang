// Keep both players on the same input frame, including while a menu owns the camera.
import { ACT } from './input/actions.js';
import { createNativeEffects } from './input/native-effects.js';
import { createPlayerDisplay } from '../ui/player-display.js';
import { createPhotoMode } from '../ui/photo-mode.js';

export function createMatchControls(game, act, audio, canvas, root, setPhase) {
  const { input, stage, match } = game;
  const nativeEffects = createNativeEffects();
  const blur = () => {
    if (!display.active()) return game.pause('');
    setTimeout(() => { if (!focused()) game.pause(''); }, 150);
  };
  const display = createPlayerDisplay(blur);
  const focused = () => document.hasFocus() || display.hasFocus();
  input.hasFocus = focused;
  act.playerDisplay = display;
  act.hasLocalPlayer = () => Boolean(match.local);
  const photo = createPhotoMode(stage, input, canvas, root);
  act.photo = () => {
    if (game.phase !== 'paused' || game.from !== 'playing') return;
    game.ui.pause.hide();
    photo.start();
    setPhase('photo');
  };

  return {
    display, focused, blur,
    phase(phase) {
      if (!['playing', 'paused'].includes(phase) || !match.local) display.close();
      else display.phase(phase);
    },
    poll(dt) {
      display.checkWindow();
      const { player, local } = match;
      input.stationCount = audio.radio.stations.length;
      const driver = match.partnership?.active ? match.partnership.human : player;
      if (input.poll(driver, dt, game.phase)) game.ui.deviceChanged();
      nativeEffects.update(input, player, game.phase, dt);
      local?.poll(dt, game.phase, input.stationCount);
      const wantsPause = Boolean((input.latched | local?.input.latched) & ACT.pause);
      if (local && game.phase !== 'playing') local.input.latched = 0;
      return { wantsPause, lost: input.pad.takeLost(), secondLost: local?.lost() };
    },
    photo(dt) {
      input.latched = 0;
      if (photo.update(dt)) {
        photo.exit();
        setPhase('paused');
        game.ui.pause.show('');
      }
    },
    drawPhoto: photo.draw,
  };
}
