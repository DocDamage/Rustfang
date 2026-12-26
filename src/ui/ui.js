// Puts the interface together and keeps it in step with the game.
import { classSetter, fill, make } from './dom.js';
import { createWeaponWheelView } from './weapon-wheel-view.js';
import { createHud } from './hud.js';
import { createMoveList } from './move-list.js';
import { createPauseMenu } from './pause-menu.js';
import { createPracticePanel } from './practice-panel.js';
import { createPrompts } from './prompts.js';
import { createScores } from './scores.js';
import { createTitleCard } from './title-card.js';
import { createTitleScreen } from './title-screen.js';

const testNote = (way) => fill(make('p', 'testing'), make('b', '', 'TEST DRIVE'), make('span', 'icon', 'B'), way);

export function createUi(root, input, match, act) {
  const { world } = match;
  const hud = createHud(world, input);
  const wheel = createWeaponWheelView(input);
  const practice = createPracticePanel(input);
  const prompts = createPrompts(input);
  const moves = createMoveList(input, world.events);
  const scores = createScores();
  const refresh = () => {
    prompts.refresh();
    moves.refresh();
  };
  const pause = createPauseMenu(input, { ...act, world, optionsChanged: refresh,
    showMoves: (open) => {
      moves.refresh();
      moves.show(open, match.player.def);
    },
    turnMoves: moves.turn });
  const title = createTitleScreen(act, input);
  const card = createTitleCard(world, () => (match.watch.away ? match.watch.target : world.hero));
  const wayBack = make('span');
  const setPanels = classSetter(root, 'panels');
  root.append(card.root, hud.root, practice.root, prompts.root, testNote(wayBack), moves.root, scores.root, pause.root,
    title.root, wheel.root);
  root.dataset.testing = false;
  root.dataset.phase = 'title';
  const showList = classSetter(root, 'list-open');

  return {
    pause,
    landed: moves.landed,
    turnMoves: moves.turn,
    showFps: hud.showFps,
    setPhase(phase, testing) {
      root.dataset.phase = phase;
      root.dataset.testing = testing;
      root.dataset.mode = world.bout ? 'fight' : 'practice';
      wayBack.textContent = testing === 'garage' ? 'Back to the garage' : 'Keep building';
      title.show(phase === 'title');
      if (phase !== 'playing') {
        wheel.hide();
        moves.show(false);
        scores.show(false, world, 0);
        showList(false);
        card.hide();
        setPanels(false);
      }
    },
    deviceChanged() {
      refresh();
      pause.refresh();
    },
    update(current, aiming, listOpen, camera, dt) {
      const { phase } = root.dataset;
      if (phase === 'title') title.update();
      if (phase !== 'playing') return;
      card.update(dt);
      setPanels(current.panels.on);
      const { player } = current;
      hud.update(current, aiming, camera, dt);
      wheel.update(player);
      if (world.bout) scores.show(listOpen, world, dt);
      else {
        practice.update(player);
        moves.show(listOpen, player.def);
      }
      prompts.update(player, world);
      showList(listOpen);
    },
  };
}
