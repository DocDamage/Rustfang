import {waterHud} from './water-hud.js';
import {sportsHud} from './sports-hud.js';
import {riverHud} from './river-hud.js';
import {clubHud} from './club-hud.js';
import { vegasPlayback } from '../render/world/vegas-media.js';
import { vegasHud } from './vegas.js';
import { createModeHud } from './mode-hud.js';
// Puts the interface together and keeps it in step with the game.
import { classSetter, fill, make } from './dom.js';
import { equipped } from '../contestants/weapons.js';
import { createWeaponWheelView } from './weapon-wheel-view.js';
import { createQuickWheelView } from './quick-wheel-view.js';
import { createSplitStatus } from './split-status.js';
import { createSportHud } from './sport-hud.js';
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

export function createUi(root, input, match, act, radio, display) {
  const { world } = match;
  const vegas = vegasHud(root);
  const clubs=clubHud(root,input);
  const river=riverHud(root,input);
  const sports=sportsHud(root,input);
  const water=waterHud(root,input);
  const source=make('span','tokyo-credit',
    '© OpenStreetMap contributors · ODbL  |  GSI Japan  |  MLIT PLATEAU · Indigo');
  source.hidden=true;
  root.append(source);
  world.events.on('place',p=>{source.hidden=!p.tokyo;});
  const ticker = createTicker(world);
  root.append(ticker.root);
  const hud = createHud(world, input);
  const objectives = createModeHud();
  const ballGame = createSportHud(input);
  const pilot = make('p', 'contestant-hud');
  const pilotHint = make('p', 'contestant-hint');
  pilot.hidden = pilotHint.hidden = true;
  root.append(pilot, pilotHint);
  const split = createSplitStatus();
  const wheel = createWeaponWheelView(input);
  const quick = createQuickWheelView(input, radio);
  let secondWheel, secondQuick, secondInput;
  const hideSecond = () => { secondWheel?.hide(); secondQuick?.hide(); };
  const practice = createPracticePanel(input);
  const prompts = createPrompts(input);
  const moves = createMoveList(input, world.events, match.player);
  const moveListActor = () => match.partnership.active ? match.partnership.human.spec : match.player.def;
  const scores = createScores();
  const training = createTraining(match, input, act);
  training.stop();
  const refresh = () => {
    apply();
    input.bindingVersion = (input.bindingVersion ?? 0) + 1;
    act.configure();
    prompts.refresh();
    ballGame.refresh();
    moves.refresh();
  };
  const pause = createPauseMenu(input, { ...act, world, optionsChanged: refresh,
    showMoves: (open) => {
      moves.refresh();
      moves.show(open, moveListActor());
    },
    turnMoves: moves.turn });
  const title = createTitleScreen(act, input, pause);
  moves.root.onclick = () => moves.turn(1);
  const card = createTitleCard(world, () => (match.watch.away ? match.watch.target : world.hero));
  const wayBack = make('span');
  const setPanels = classSetter(root, 'panels');
  root.append(card.root, hud.root, objectives.root, ballGame.root,
    practice.root, prompts.root, testNote(wayBack), moves.root,
    scores.root, pause.root,
    training.root, title.root, wheel.root, quick.root, split.root);
  const apply = preferences(input.options, { ...hud.groups, practice: [practice.root],
    trials: [training.root],
    titles: [card.root], events: [ticker.root], prompts: [prompts.root], scores: [scores.root] });
  apply();
  root.dataset.testing = false;
  root.dataset.phase = 'title';
  const showList = classSetter(root, 'list-open');
  const testingActive = () => root.dataset.testing !== 'false';

  return {
    pause, title, training,
    landed: moves.landed,
    turnMoves: moves.turn,
    showFps: hud.showFps,
    setPhase(phase, testing) {
      root.dataset.phase = phase;
      if (world.sport) root.dataset.sport = world.sport.kind;
      else delete root.dataset.sport;
      vegasPlayback(world.place.vegas ? phase : 'off');
      vegas(world, phase === 'playing');
      clubs(world,phase==="playing");
      river(world,phase==="playing");
      sports(world,phase==="playing");
      water(world,phase==="playing");
      objectives.root.hidden = phase !== 'playing' || !world.bout?.mode;
      split.update(match, phase === 'playing' && Boolean(match.local));
      root.dataset.testing = testing;
      root.dataset.mode = world.bout ? 'fight' : 'practice';
      wayBack.textContent = testing === 'garage' ? 'Back to the garage' : 'Keep building';
      title.show(phase === 'title');
      if (phase !== 'playing') {
        pilot.hidden = pilotHint.hidden = true;
        wheel.hide();
        quick.hide();
        hideSecond();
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
      clubs(world,true);
      // The club panel covers the other HUD layers for this interaction.
      if(world.clubs?.panel&&!current.local)return;
      vegas(world, true);
      river(world,phase==="playing");
      sports(world,phase==="playing");
      water(world,phase==="playing");
      if(world.sports?.match)return;
      card.update(dt);
      objectives.update(world, current.player);
      ballGame.update(world, current.cast, camera);
      ticker.update();
      setPanels(current.panels.on || current.player.tie.kind === 'finish');
      const { player } = current;
      hud.root.hidden = Boolean(current.local);
      split.update(current, Boolean(current.local), display.active());
      if (!current.local) hud.update(current, aiming, camera, dt);
      const local = current.local;
      const overlays = display.overlays;
      wheel.root.style.right = quick.root.style.right = local && !overlays ? '50%' : '0';
      if (local) {
        if (secondInput !== local.input) {
          secondWheel?.root.remove(); secondQuick?.root.remove();
          secondInput = local.input;
          secondWheel = createWeaponWheelView(secondInput);
          secondQuick = createQuickWheelView(secondInput, radio);
        }
        const parent = overlays ?? root;
        secondWheel.root.style.left = secondQuick.root.style.left = overlays ? '0' : '50%';
        if (secondWheel.root.parentNode !== parent) parent.append(secondWheel.root, secondQuick.root);
        secondWheel.update(local.fighter);
        secondQuick.update();
      } else hideSecond();
      wheel.update(player);
      quick.update();
      const { partnership } = match;
      const human = partnership.human;
      pilot.hidden = !partnership.active;
      pilotHint.hidden = !partnership.available || testingActive();
      if (human && partnership.active) {
        const bonus = human.spec.id === 'mara' ? human.readUntil : human.carryUntil;
        const status = human.move?.move.name ?? (bonus > world.time ? human.spec.badge : '');
        const key = equipped(human);
        const tool = human.armory.items[key];
        const ammo = tool?.cells ? ' ' + human.armory.cells[key] + '/' + tool.cells : '';
        const action = status || (tool ? tool.name + ammo : 'Unarmed');
        const rival = world.rivalPartnership?.human;
        const opponent = rival ? ' / ' + rival.spec.short + ' ' + Math.ceil(rival.armor) : '';
        pilot.textContent = human.spec.short + ' · ' + Math.ceil(human.armor) + ' health' + opponent + ' · ' + action;
      }
      if (!pilotHint.hidden) {
        const pad = input.device === 'pad';
        const exit = pad ? 'Trigger + Transform' : 'U';
        const recall = pad ? 'Aim + D-pad up' : 'I';
        pilotHint.textContent = partnership.message || (partnership.active
          ? exit + ' Board  ·  ' + recall + ' Recall' : exit + ' Exit as ' + human.spec.short);
      }
      if (world.bout) scores.show(listOpen, world, dt);
      else {
        practice.update(player);
        training.update(dt);
        moves.show(listOpen, moveListActor());
      }
      prompts.update(player, world);
      showList(listOpen);
    },
  };
}
