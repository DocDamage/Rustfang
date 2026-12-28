import {rideView} from '../render/campus/water.js';
import {createTeamView,counterView} from "../render/sports/world-match.js";
import {sportsShot} from '../render/world/park-play.js';
import {riverShot} from '../render/world/river-cast.js';
import {clubShot} from '../render/world/club-show.js';
import {prepareSculpt} from '../drivers/sculpts.js';
import { bossShot } from '../render/boss-camera.js';
import { activeCinema } from '../modes/boss-cinema.js';
import { ACT } from './input/actions.js';
import { tagPartner } from '../modes/tag.js';
import { createModeView } from '../render/mode-view.js';
import { createSportView } from '../sports/view/sport-view.js';
import { FIGHTERS } from '../config/fighters.js';
import { spawnRules } from '../modes/state.js';
import { bossRivals } from '../modes/bosses.js';
import { Vector3 } from 'three';
import { duelArena, opponentOf, startContestantDuel } from '../contestants/duel.js';
import { CONTESTANTS } from '../contestants/roster.js';
import { createPartnership } from '../contestants/partnership.js';
import { clamp, damp } from './maths.js';
import { castSegment } from '../physics/queries.js';
import { reducedMotion } from './input/accessibility.js';
// One session, practice or a match: the simulation, everyone's controls, and everything that draws them.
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
import { createPanels } from '../render/panels.js';
import { createShowcase } from '../render/showcase.js';
import { createScenery } from '../render/scenery.js';
import { createSkins } from '../render/skins/skins.js';
import { warmUp } from '../render/warm-up.js';
import { SHOWCASE } from '../config/gestures.js';
import { loadLook } from '../vehicles/roster.js';
import { randomParts } from '../build/builds.js';
import { randomSign } from '../build/signature.js';
import { dress } from '../build/dress.js';
import { paceOf } from './slow.js';
import { createWatch } from './watch.js';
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
  const humanFocus = new Vector3();
  const humanCamera = new Vector3();
  let crew = null;
  let local = null;
  let commands = [input.command];
  const look = createLook(player.yaw);
  const skins = createSkins(stage.compact);
  const scenery = createScenery(stage.scene, world, skins, (items) => effects.watchFurniture(items),
    (f) => cast.viewOf(f), stage.quality);
  const cast = createCast(stage, world, skins);
  let wanted = FIRST;
  let buildTime = 0;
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
  function steadyRumble() {
    if (!player.alive) return '';
    if (player.car.boosting) return 'boost';
    if (player.car.drifting) return 'drift';
    return player.jump.charging || player.attack.holding ? 'charge' : '';
  }

  const match = {
    world, player, look, rig, teamView, scenery, partnership, rumble, cast, watch, panels, skipWarmUp: Boolean(testPlace),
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
      player.variant = player.badges?.altOwned && (alternate ?? player.badges.alt) ? id : null;
      dress(player, id, parts, paint, sign);
      if (before!==player.variant && cast.views.length) show();
    },
    stand(next) {
      booth = next;
    },
    showcase,
    async fight(place, level, bots = 5, story = null, rule = 'hybrid', modeRules = null, opponent = null) {
      const rivals = opponent ? [opponent] : story ? [story.rival] : modeRules?.boss ? bossRivals(player.def.id, modeRules).slice(0,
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
      const useLocal = !story && !opponent && world.fighters.length > 1 && !modeRules?.boss && modeRules?.id !== 'sandbox'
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
    drawEmpty(dt, middle) {
      stage.club=null;
      const { view } = match;
      buildTime += dt;
      view.group.visible = false;
      scenery.update(1, 0, world.time, player, view.motion, stage.camera.position);
      effects.update(dt, world.time, stage.camera);
      scenery.clearView(stage.camera.position, [], dt, buildTime, -1);
      stage.follow(middle.x, 0, middle.z);
    },
    draw(alpha, flow, dt, orbit) {
      if(!orbit&&!local&&!panels.on&&teamView.stationary(world.sports?.match,dt,alpha))return;
      modeView.update();
      if(orbit||!world.sports?.match)teamView.clear();
      const now = world.time - (1 - alpha) / 60;
      stage.club=null;
      if(!orbit&&!local&&world.clubs?.panel&&!world.river?.menu&&!panels.on){
        clubShot(world.clubs,stage.camera,input.options.reducedMotion||stage.compact);
        stage.club=scenery.view.focused?.(world.clubs,stage.camera.position,now);
        if(stage.club)return;
      }
      showcase.update(orbit ? (booth ? 'garage' : 'title') : '', orbit ? dt : flow);
      stage.page.blurring = input.options.blur && !reducedMotion(input.options)
        && player.car.boosting && !orbit;
      const eye = stage.camera.position;
      cast.update(alpha, flow, now, eye);
      sportView.update(alpha, flow, now);
      const seen = watch.pick(cast.viewOf(player), cast, dt);
      const { ride } = seen.fighter.body;
      scenery.update(alpha, flow, now, player, seen.motion, eye);
      flying.update(alpha, cast.views.find((view) => view.cable.on)?.cable ?? seen.cable);
      arms.update(alpha, flow, now, cast.views, eye, local?.camera.position);
      crowd.update(alpha, now, cast.views, eye);
      if (booth) booth.frame(seen.motion, dt);
      else if (orbit) rig.orbit(seen.motion, dt, performance.now() / 1000);
      else if (bossShot(world,stage.camera,rig,input.options)) { /* encounter camera */ }
      else if (watch.away) rig.circle(seen.motion, world, dt, performance.now() / 1000);
      else if (isHeldBack(world) && world.bout.clock < SHOWCASE.stand) rig.present(seen.motion, look, dt);
      else if (sportView.on) sportView.shoot(dt, input.options);
      else if (partnership.active) {
        const { body, prev } = partnership.human;
        humanFocus.set(prev.x + (body.x - prev.x) * alpha, prev.y + (body.y - prev.y) * alpha + 1.24,
          prev.z + (body.z - prev.z) * alpha);
        const distance = 6.8 * input.options.cameraDistance;
        const pitch = clamp(look.pitch + 0.11, -0.5, 0.75);
        humanCamera.set(-Math.sin(look.yaw) * distance * Math.cos(pitch), 0.8 + Math.sin(pitch) * distance,
          -Math.cos(look.yaw) * distance * Math.cos(pitch)).add(humanFocus);
        const clear = castSegment(world.colliders, humanFocus.x, humanFocus.y, humanFocus.z,
          humanCamera.x, humanCamera.y, humanCamera.z);
        humanCamera.lerp(humanFocus, clear < 1 ? 1 - Math.max(0.15, clear - 0.07) : 0);
        stage.camera.position.lerp(humanCamera, damp(17, dt));
        stage.camera.up.set(0, 1, 0);
        stage.camera.lookAt(humanFocus);
        rig.snap(humanFocus);
      } else rig.update(seen.motion, look, world, dt, performance.now() / 1000);
      if(!orbit&&!local&&world.coco?.active)rideView(world.coco,stage.camera);
      let park=null; // where a park challenge is, for its shadows
      if(!orbit&&!local&&(world.clubs?.panel||world.river?.menu||world.sports?.active)){
        if(world.sports?.match)teamView.update(world.sports.match,dt,alpha);
        else if(world.sports?.active){
          park=sportsShot(world.sports,stage.camera,input.options.reducedMotion,now-world.time);
        }
        else if(world.river?.menu)riverShot(world.river,stage.camera,input.options.reducedMotion);
        else clubShot(world.clubs,stage.camera,input.options.reducedMotion);
        seen.group.visible=false;
        if(seen.driverRig)seen.driverRig.root.visible=false;
        if(seen.damageRoot)seen.damageRoot.visible=false;
      }
      if(!orbit&&!local&&!panels.on&&world.sports?.desk?.near&&!world.clubs?.panel&&!world.river?.menu)
        counterView(world.sports,stage.camera);
      panels.release(stage.camera);
      if (!orbit && !local && input.options.comicPanels && !input.options.reducedMotion) {
        panels.update(seen.fighter, dt, stage.camera);
      } else if (panels.on) panels.clear();
      world.bout?.story?.draw?.(stage, cast, flow);
      effects.impact.update(dt, stage.camera);
      effects.update(flow, now, stage.camera);
      stage.atmosphere(world);
      const points = partnership.active ? [humanFocus] : rig.points(seen.motion);
      scenery.clearView(eye, points, dt, now, ride.on ? ride.curve.group : -1, local?.camera.position);
      if (booth) stage.follow(seen.motion.x, 0, seen.motion.z);
      else if (sportView.on && !orbit) stage.follow(sportView.focus.x, 0, sportView.focus.z);
      else if (park) stage.follow(park.x, park.y, park.z);
      else stage.follow(rig.focus.x, rig.focus.y, rig.focus.z);
      if (!orbit && !watch.winner) rumble.update(dt, steadyRumble());
      if (local && !orbit && !sportView.on) {
        const second = cast.viewOf(local.fighter);
        local.camera.aspect = stage.aspect / 2;
        local.camera.updateProjectionMatrix();
        local.rig.update(second.motion, local.look, world, dt, performance.now() / 1000);
      }
    },
    drawSplit(display) {
      if (!local || sportView.on) return false; // both players share the broadcast of a ball game
      const separate = display.active();
      stage.camera.aspect = separate ? stage.aspect : stage.aspect / 2;
      stage.camera.updateProjectionMatrix();
      if (!separate) stage.drawHalf(stage.camera, 0);
      const eye = local.camera.position;
      const seen = cast.viewOf(local.fighter);
      scenery.clearView(eye, local.rig.points(seen.motion), 0, world.time, -1, stage.camera.position);
      stage.follow(local.rig.focus.x, local.rig.focus.y, local.rig.focus.z, local.camera);
      if (separate) {
        local.camera.aspect = display.aspect;
        local.camera.updateProjectionMatrix();
        stage.draw(null, local.camera);
        display.present(stage.renderer.domElement, local.fighter);
        const focus = rig.focus;
        stage.follow(focus.x, focus.y, focus.z);
        stage.draw();
      } else stage.drawHalf(local.camera, 1);
      return true;
    },
  };
  return match;
}
