import { createTeamView } from "../render/sports/world-match.js";
import {prepareSculpt} from '../drivers/sculpts.js';
import { activeCinema } from '../modes/boss-cinema.js';
import { ACT } from './input/actions.js';
import { tagPartner } from '../modes/tag.js';
import { createModeView } from '../render/mode-view.js';
import { createSportView } from '../sports/view/sport-view.js';
import { FIGHTERS } from '../config/fighters.js';
import { spawnRules } from '../modes/state.js';
import { bossRivals } from '../modes/bosses.js';
import { duelArena, opponentOf, startContestantDuel } from '../contestants/duel.js';
import { CONTESTANTS } from '../contestants/roster.js';
import { createPartnership } from '../contestants/partnership.js';
import { addFighter, createWorld, placeFighter, setPlace, stepWorld } from './sim.js';
import { endBout, rivalsOf, startBout } from './line-up.js';
import { createLocalPlayer } from './local-player.js';
import { createLook, updateLook } from './look.js';
import { BOT } from './fighter.js';
import { createCrew } from '../ai/crew.js';
import { createEffects } from '../effects/effects.js';
import { createRumble } from '../effects/rumble.js';
import { createArmsView } from '../render/arms/arms-view.js';
import { createCameraRig } from '../render/camera-rig.js';
import { createCast } from '../render/cast.js';
import { createCrowdView } from '../render/crowd/crowd-view.js';
import { createFlyingView } from '../render/flying-view.js';
import { createPanels } from '../render/panels.js';
import { createShowcase } from '../render/showcase.js';
import { createScenery } from '../render/scenery.js';
import { createSkins } from '../render/skins/skins.js';
import { warmUp } from '../render/warm-up.js';
import { loadLook } from '../vehicles/roster.js';
import { randomParts } from '../build/builds.js';
import { randomSign } from '../build/signature.js';
import { dress } from '../build/dress.js';
import { variantOf } from '../modes/variants.js';
import { paceOf } from './slow.js';
import { createWatch } from './watch.js';
import { createMatchView } from './match-view.js';
// One session, practice or a match: the simulation, everyone's controls, and everything that draws them.

const FIRST = 'hellblock';
const SETTLE = 40; // frames the camera gets to settle after a change made from the menu
/** `buildOf` returns the parts and paint the player has chosen for a fighter. */
export function createMatch(stage, input, buildOf, testPlace = undefined) {
  const world = createWorld(undefined, testPlace, testPlace ? undefined : Date.now() % 1e9);
  world.events.on('arenaStart', ({ id }) => stage.conditions(id));
  world.events.on('arenaEnd', () => stage.conditions(''));
  world.events.on('place', () => {stage.club=null;stage.conditions('');});
  const player = addFighter(world, FIRST);
  const teamView=createTeamView(stage,world);
  const partnership = createPartnership(world, player);
  let crew = null;
  let local = null;
  let commands = [input.command];
  const look = createLook(player.yaw);
  const skins = createSkins(stage.compact);
  const scenery = createScenery(stage.scene, world, skins, (items) => effects.watchFurniture(items),
    (f) => cast.viewOf(f), stage.quality);
  const cast = createCast(stage, world, skins, input.options);
  let wanted = FIRST;
  let changed = 0;
  let booth = null; // while somebody is in the garage, what holds the camera
  const rig = createCameraRig(stage.camera, player, input.options, world);
  const rumble = createRumble(input);
  const flying = createFlyingView(world.tyres);
  stage.scene.add(flying.root);
  const arms = createArmsView(stage.scene, world, skins, stage.quality);
  const crowd = createCrowdView(stage.scene, world, skins, stage.compact, input.options);
  const effects = createEffects(stage, world, { cast, rig, rumble, options: input.options, scenery,
    getLocal: () => local });
  const showcase = createShowcase(world, cast, effects);
  const panels = createPanels(world, stage);
  const modeView = createModeView(stage.scene, world);
  const sportView = createSportView(stage.scene, world, cast, stage.camera);
  const watch = createWatch(world, input);
  world.events.on('back', (f) => {
    if (f === local?.fighter) {
      local.look.yaw = f.yaw;
      local.look.turned = f.body.ride.turned;
      local.look.lock = null;
      local.rig.snap(f.body);
    }
    if (f !== player) return;
    face(f.yaw);
    rig.snap(f.body);
  });
  world.events.on('modeRoster', () => show());
  scenery.show();
  show();
  if (!testPlace) { crowd.folk.prepare(); prepare(); } // so nothing has to load once play begins
  function prepare() {
    cast.update(1, 0, world.time, stage.camera.position);
    while (arms.warm());
    scenery.warmUp(true);
    try { warmUp(stage); } finally { scenery.warmUp(false); }
  }
  function show() {
    cast.show();
    effects.follow();
    changed = SETTLE;
  }
  function toSpot({ x, y, z, yaw }) {
    placeFighter(world, player, x, y, z, yaw);
    partnership.reset();
    face(yaw);
  }
  function face(yaw) {
    look.yaw = yaw;
    look.turned = player.body.ride.turned;
    look.lock = null;
  }

  const match = {
    world, player, look, rig, teamView, scenery, partnership, rumble, cast, watch, panels,
      skipWarmUp: Boolean(testPlace),
    /** Reserve cinematic timing for the local driver's execution. */
    pace(dt) {
      if(world.sports?.match)return 1;
      const pace = paceOf(world, dt);
      const involved = player.tie.kind === 'finish' || world.time - player.finish.doneAt < 0.6;
      if (!involved || input.options.reducedMotion) return 1;
      return effects.impact.on ? 0 : pace;
    },
    get view() { return cast.viewOf(player); },
    get crew() { return crew; },
    get local() { return local; },
    /** Loads a fighter if needed, then puts the player in it,
      with the build made for it. The last one asked for wins. */
    async choose(id, alternate) {
      const request = wanted = { id, alternate };
      await loadLook(id);
      if (wanted !== request) return;
      const other = player.def.id !== id;
      match.wear(id,buildOf(id),alternate);
      if (other) {
        partnership.reset();
        show();
      }
    },
    wear(id = player.def.id, { parts, paint, sign, badges } = buildOf(id), alternate) {
      const before=player.variant;
      player.badges = badges ?? buildOf(id).badges;
      player.variant = (alternate ?? player.badges?.alt) && variantOf(id) ? id : null;
      dress(player, id, parts, paint, sign);
      if (before!==player.variant && cast.views.length) show();
    },
    stand(next) {
      booth = next;
    },
    showcase,
    async fight(place, level, bots = 5, story = null, rule = 'hybrid', modeRules = null, opponent = null) {
      const rivals = opponent ? [opponent] : story ? [story.rival] : modeRules?.boss ?
        bossRivals(player.def.id, modeRules).slice(0,
        modeRules.players-1)
        : rivalsOf(player.def.id, world.rng).slice(0, modeRules ? modeRules.players-1 : bots);
      if (modeRules?.boss) await cast.loadSkins(bossRivals(player.def.id,modeRules));
      else await cast.load(rivals);
      // Before the bout, so that the game never runs with new fighters and the old commands.
      if (modeRules?.foot) await Promise.all([prepareSculpt(player.def.id, !!player.variant),
        ...rivals.map((id) => prepareSculpt(id, false))]);
      startBout(world, place, rivals, level, () => story?.boss || modeRules?.boss ? undefined : randomParts(world.rng),
        (id) => story?.boss || modeRules?.boss ? '' : randomSign(id, world.rng), rule, modeRules);
      if(modeRules?.foot)await Promise.all(world.fighters.filter(f=>f.driver)
        .map(f=>prepareSculpt(f.def.id,!!f.variant)));
      if (story) {
        world.bout.story = story;
        for (const f of world.fighters) f.lives = 1;
        story.start?.(world);
      }
      local?.dispose();
      const useLocal = !story && !opponent && world.fighters.length > 1 && !modeRules?.boss &&
        modeRules?.id !== 'sandbox'
        && input.options.localPlayers === 2 && input.pad.devices.length >= 2;
      local = useLocal ? createLocalPlayer(input, null, world.fighters[1], world) : null;
      if (world.sport) world.sport.second = Boolean(local);
      crew = createCrew(world, world.sport ? [] : world.fighters.slice(local ? 2 : 1), level);
      commands = local ? [input.command, local.input.command, ...crew.commands] : [input.command, ...crew.commands];
      scenery.show();
      show();
      if (!match.skipWarmUp) prepare();
      watch.reset();
      panels.clear();
      face(player.yaw);
      if (place.kind === 'world') rig.snap(player.body);
    },
    async spawnSandboxFighter(id) {
      const m=world.bout?.mode;
      if (m?.rules.id!=='sandbox' || !FIGHTERS[id] || world.fighters.length>=6
        || world.fighters.some(f=>f.def.id===id)) return false;
      await cast.load([id]);
      if (world.bout?.mode!==m || world.fighters.length>=6 || world.fighters.some(f=>f.def.id===id)) return false;
      const b=player.body, yaw=player.yaw, f=addFighter(world,id,{x:b.x+Math.sin(yaw)*14,z:b.z+Math.cos(yaw)*14,
        yaw:yaw+Math.PI});
      dress(f,id,randomParts(world.rng)); f.lives=99;
      m.stats.set(f,{score:0,team:world.fighters.length-1,lock:null,flips:0,checkpoint:0,cargo:0});
      spawnRules(world,f); world.targets.push(f); world.bout.left=world.fighters.length;
      crew=createCrew(world,world.fighters.slice(1),world.bout.level);
      commands=[input.command,...crew.commands]; show(); return true;
    },
    removeSandboxFighter() {
      const m=world.bout?.mode;
      if(m?.rules.id!=='sandbox'||world.fighters.length<2)return false;
      const f=world.fighters.pop(); f.halt(); m.stats.delete(f);
      world.targets.splice(world.targets.indexOf(f),1); world.bout.left=world.fighters.length;
      if(look.lock===f)look.lock=null;
      crew=createCrew(world,world.fighters.slice(1),world.bout.level);
      commands=[input.command,...crew.commands]; show(); return true;
    },
    async duel(id, level) {
      const spec = CONTESTANTS[id];
      const other = opponentOf(id);
      await match.choose(spec.machine);
      const place = duelArena();
      await match.fight(place, level, 1, null, 'hybrid', null, other.machine);
      crew = startContestantDuel(world, partnership, world.fighters[1], spec);
      commands = [input.command, ...crew.commands];
      face(partnership.human.yaw);
    },
    tick() {
      input.beginTick();
      if(world.sports?.match){stepWorld(world,commands);return;}
      const cue=activeCinema(world);
      if(cue && input.command.pressed & ACT.jump) {cue.until=world.time;input.command.pressed &= ~ACT.jump;}
      if (!local && tagPartner(world,input.command)) { show(); face(player.yaw); rig.snap(player.body); }
      local?.tick();
      crew?.think();
      stepWorld(world, commands);
    },
    aim(dt) {
      updateLook(look, input, partnership.active ? partnership.human : player, world, dt);
    },
    go(place, stay = false) {
      if (world.bout) {
        crew = null;
        local?.dispose();
        local = null;
        commands = [input.command];
        endBout(world, place);
        show();
        watch.reset();
      } else setPlace(world, place);
      panels.clear();
      scenery.show();
      if (!stay) toSpot(place.spawn);
      if (place.kind === 'world') rig.snap(player.body);
      changed = SETTLE;
    },
    toSpot,
    reset: () => toSpot(world.place.spawn),
    isRobot: () => player.form === BOT,
    settling: () => changed > 0 && changed-- > 0,
  };
  Object.assign(match, createMatchView(match, stage, input, {
    modeView, showcase, flying, arms, crowd, effects, sportView,
  }, () => booth));
  return match;
}
