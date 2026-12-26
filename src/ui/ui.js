// Puts the interface together and keeps it in step with the game.
import { classSetter, fill, make } from './dom.js';
import { preferences } from './preferences.js';
import { createTraining } from './training.js';
import { createTicker } from './ticker.js';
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
  const ticker = createTicker(world);
  root.append(ticker.root);
  const hud = createHud(world, input);
  const practice = createPracticePanel(input);
  const prompts = createPrompts(input);
  const moves = createMoveList(input, world.events, match.player);
  const scores = createScores();
  const training = createTraining(match, input, act);
  training.stop();
  const refresh = () => {
    apply();
    input.bindingVersion = (input.bindingVersion ?? 0) + 1;
    act.configure();
    prompts.refresh();
    moves.refresh();
  };
  const pause = createPauseMenu(input, { ...act, world, optionsChanged: refresh,
    showMoves: (open) => {
      moves.refresh();
      moves.show(open, match.player.def);
    },
    turnMoves: moves.turn });
  const title = createTitleScreen(act, input, pause);
  moves.root.onclick = () => moves.turn(1);
  const card = createTitleCard(world, () => (match.watch.away ? match.watch.target : world.hero));
  const wayBack = make('span');
  const setPanels = classSetter(root, 'panels');
  root.append(card.root, hud.root, practice.root, prompts.root, testNote(wayBack), moves.root, scores.root, pause.root,
    training.root, title.root);
  const apply = preferences(input.options, { ...hud.groups, practice: [practice.root],
    trials: [training.root],
    titles: [card.root], events: [ticker.root], prompts: [prompts.root], scores: [scores.root] });
  apply();
  root.dataset.testing = false;
  root.dataset.phase = 'title';
  const showList = classSetter(root, 'list-open');

  return {
    pause, title, training,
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
      ticker.update();
      setPanels(current.panels.on || current.player.tie.kind === 'finish');
      const { player } = current;
      hud.update(current, aiming, camera, dt);
      if (world.bout) scores.show(listOpen, world, dt);
      else {
        practice.update(player);
        training.update(dt);
        moves.show(listOpen, player.def);
      }
      prompts.update(player, world);
      showList(listOpen);
    },
  };
}
