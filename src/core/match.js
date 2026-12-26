// One session, practice or a match: the simulation, everyone's controls, and everything that draws them.
import { tagPartner } from '../modes/tag.js';
import { addFighter, createWorld, placeFighter, setPlace, stepWorld } from './sim.js';
import { endBout, rivalsOf, startBout } from './line-up.js';
import { isHeldBack } from './bout.js';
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
import { createModeView } from '../render/mode-view.js';
import { createPanels } from '../render/panels.js';
import { createShowcase } from '../render/showcase.js';
import { createScenery } from '../render/scenery.js';
import { createSkins } from '../render/skins/skins.js';
import { warmUp } from '../render/warm-up.js';
import { SHOWCASE } from '../config/gestures.js';
import { loadLook } from '../vehicles/roster.js';
import { randomParts } from '../build/builds.js';
import { dress } from '../build/dress.js';
import { paceOf } from './slow.js';
import { createWatch } from './watch.js';

const FIRST = 'hellblock';
const SETTLE = 40; // frames the camera gets to settle after a change made from the menu

/** `buildOf` returns the parts and paint the player has chosen for a fighter. */
export function createMatch(stage, input, buildOf) {
  const world = createWorld();
  const player = addFighter(world, FIRST);
  let crew = null;
  let local = null;
  let commands = [input.command];
  const look = createLook(player.yaw);
  const skins = createSkins();
  const scenery = createScenery(stage.scene, world, skins, (items) => effects.watchFurniture(items),
    (f) => cast.viewOf(f));
  const cast = createCast(stage, world, skins);
  let wanted = FIRST;
  let buildTime = 0;
  let changed = 0;
  let booth = null; // while somebody is in the garage, what holds the camera
  const rig = createCameraRig(stage.camera, player);
  const rumble = createRumble(input);
  const flying = createFlyingView(world.tyres);
  stage.scene.add(flying.root);
  const arms = createArmsView(stage.scene, world, skins);
  const crowd = createCrowdView(stage.scene, world, skins);
  const effects = createEffects(stage, world, { cast, rig, rumble, options: input.options, scenery,
    getLocal: () => local });
  const showcase = createShowcase(world, cast, effects);
  const panels = createPanels(world, stage);
  const modeView = createModeView(stage.scene, world);
  const watch = createWatch(world, input);
  world.events.on('back', (f) => {
    if (f !== player) return;
    face(f.yaw);
    rig.snap(f.body);
  });
  scenery.show();
  show();
  prepare();

  /** Has the graphics card look at everything there is before the action starts. */
  function prepare() {
    cast.update(1, 0, world.time, stage.camera.position);
    while (arms.warm());
    scenery.warmUp(true);
    warmUp(stage);
    scenery.warmUp(false);
  }

  /** Puts everyone in the world on stage. */
  function show() {
    cast.show();
    effects.follow();
    changed = SETTLE;
  }

  /** Stands the player somewhere, at rest. Without a height they land on whatever is there. */
  function toSpot({ x, y, z, yaw }) {
    placeFighter(world, player, x, y, z, yaw);
    face(yaw);
  }

  function face(yaw) {
    look.yaw = yaw;
    look.turned = player.body.ride.turned;
    look.lock = null;
  }

  function steadyRumble() {
    if (!player.alive) return '';
    if (player.car.boosting) return 'boost';
    if (player.car.drifting) return 'drift';
    return player.jump.charging || player.attack.holding ? 'charge' : '';
  }

  const match = {
    world, player, look, rig, scenery, rumble, cast, watch, panels,
    /** How fast the world runs this frame: slower for the big moments, and not at all during an impact. */
    pace: (dt) => (effects.impact.on ? 0 : paceOf(world, dt)),
    get view() { return cast.viewOf(player); },
    get crew() { return crew; },
    get local() { return local; },
    /** Loads a fighter if needed, then puts the player in it,
      with the build made for it. The last one asked for wins. */
    async choose(id) {
      wanted = id;
      await loadLook(id);
      if (wanted !== id) return;
      const other = player.def.id !== id;
      match.wear(id);
      if (other) show();
    },
    /** Puts parts and paint on the player: the ones chosen in the garage, unless told otherwise. */
    wear(id = player.def.id, { parts, paint } = buildOf(id)) {
      dress(player, id, parts, paint);
    },
    /** Hands the camera to the garage: { frame(motion, dt) }, or null to have it back. */
    stand(next) {
      booth = next;
    },
    showcase,
    /** Starts a match in `place` against one of each other fighter. Models load first if they have to. */
    async fight(place, level, rules = null) {
      const rivals = rivalsOf(player.def.id).slice(0, rules ? rules.players - 1 : undefined);
      await cast.load(rivals);
      startBout(world, place, rivals, level, () => randomParts(world.rng), rules);
      local?.dispose();
      const useLocal = world.fighters.length > 1 && input.options.localPlayers === 2 && input.pad.devices.length >= 2;
      local = useLocal ? createLocalPlayer(input, null, world.fighters[1], world) : null;
      crew = createCrew(world, world.fighters.slice(local ? 2 : 1), level);
      commands = local ? [input.command, local.input.command, ...crew.commands] : [input.command, ...crew.commands];
      scenery.show();
      show();
      prepare();
      watch.reset();
      panels.clear();
      face(player.yaw);
      if(place.kind==='world')rig.snap(player.body);
    },
    tick() {
      input.beginTick();
      if (!local && tagPartner(world, input.command)) {
        show();
        face(player.yaw);
        rig.snap(player.body);
      }
      local?.tick();
      crew?.think();
      stepWorld(world, commands);
    },
    aim(dt) {
      updateLook(look, input, player, world, dt);
    },
    /** Moves to a place to practise in, ending any match. `stay` leaves the player where they are. */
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
      if(place.kind==='world')rig.snap(player.body);
      changed = SETTLE;
    },
    toSpot,
    /** Puts the player back at the start, for the pause menu. */
    reset: () => toSpot(world.place.spawn),
    isRobot: () => player.form === BOT,
    /** True for a moment after the fighter or place changed, so a paused game shows the new one. */
    settling: () => changed > 0 && changed-- > 0,
    /** Draws the place without the fighter, for the arena editor, which holds the camera itself. */
    drawEmpty(dt, middle) {
      const { view } = match;
      buildTime += dt;
      view.group.visible = false;
      scenery.update(1, 0, world.time, player, view.motion, stage.camera.position);
      effects.update(dt, world.time, stage.camera);
      scenery.clearView(stage.camera.position, [], dt, buildTime, -1);
      stage.follow(middle.x, 0, middle.z);
    },
    /** `flow` is simulated time since the last frame; `dt` is real time, which slow motion leaves alone. */
    draw(alpha, flow, dt, orbit) {
      modeView.update();
      const now = world.time - (1 - alpha) / 60;
      showcase.update(orbit ? (booth ? 'garage' : 'title') : '', orbit ? dt : flow);
      const eye = stage.camera.position;
      cast.update(alpha, flow, now, eye);
      const seen = watch.pick(cast.viewOf(player), cast, dt);
      const { ride } = seen.fighter.body;
      scenery.update(alpha, flow, now, player, seen.motion, eye);
      flying.update(alpha, cast.views.find((view) => view.cable.on)?.cable ?? seen.cable);
      arms.update(alpha, flow, now, cast.views, eye);
      crowd.update(alpha, now, cast.views, eye);
      if (booth) booth.frame(seen.motion, dt);
      else if (orbit) rig.orbit(seen.motion, dt, performance.now() / 1000);
      else if (watch.away) rig.circle(seen.motion, world, dt, performance.now() / 1000);
      else if (isHeldBack(world) && world.bout.clock < SHOWCASE.stand) rig.present(seen.motion, look, dt);
      else rig.update(seen.motion, look, world, dt, performance.now() / 1000);
      panels.release(stage.camera);
      if (!orbit && !local) panels.update(seen.fighter, dt, stage.camera);
      effects.impact.update(dt, stage.camera);
      effects.update(flow, now, stage.camera);
      scenery.clearView(eye, rig.points(seen.motion), dt, now, ride.on ? ride.curve.group : -1);
      if (booth) stage.follow(seen.motion.x, 0, seen.motion.z);
      else stage.follow(rig.focus.x, rig.focus.y, rig.focus.z);
      if (!orbit && !watch.winner) rumble.update(dt, steadyRumble());
      if (local && !orbit) {
        const second = cast.viewOf(local.fighter);
        local.camera.aspect = stage.aspect / 2;
        local.camera.updateProjectionMatrix();
        local.rig.update(second.motion, local.look, world, dt, performance.now() / 1000);
      }
    },
    drawSplit() {
      if (!local) return false;
      stage.camera.aspect = stage.aspect / 2;
      stage.camera.updateProjectionMatrix();
      stage.drawHalf(stage.camera, 0);
      const eye = local.camera.position;
      const seen = cast.viewOf(local.fighter);
      scenery.clearView(eye, local.rig.points(seen.motion), 0, world.time, -1);
      stage.follow(local.rig.focus.x, local.rig.focus.y, local.rig.focus.z, local.camera);
      stage.drawHalf(local.camera, 1);
      return true;
    },
  };
  return match;
}
