import {waterSession} from '../stages/coco/session.js';
import {sportsSession} from '../stages/sports/session.js';
import {createRiverSession} from '../stages/river/session.js';
import {createClubSession} from '../stages/clubs/session.js';
import {createDebris} from '../physics/debris.js';
import {followPassengers} from '../stages/world/grift-passengers.js';
import { atmosphere, tickAir } from '../physics/atmosphere.js';
import {tickTransit} from '../stages/crossroads/traffic.js';
import { watchObjectives, filterCommand } from '../modes/objectives.js';
import { forceForm, formLock } from '../modes/state.js';
import { tickPublicLifts } from '../stages/elm-city/upper-public.js';
// The match simulation. It never touches rendering, UI or audio; those listen to its events.
import { directBoss, leaveBoss } from '../story/encounter.js';
import { updateTour, credit } from '../car-moves/tour-resources.js';
import { tournament, watchShow, tickShow } from '../arena/venues/director.js';
import { ARENA } from '../config/arena.js';
import { FIGHTERS } from '../config/fighters.js';
import { SIM } from '../config/sim.js';
import { tickChain } from '../signature/industry.js';
import { tickFields } from '../signature/fields.js';
import { watchCharge } from '../signature/resources.js';
import { createProps, watchWreckage } from '../city/props.js';
import { createFerris } from '../city/ferris.js';
import { createFuel, tickFuel, watchFuel } from '../city/fuel.js';
import { createRuin, watchKnocks } from '../city/ruin.js';
import { createSinking } from '../city/sinking.js';
import { createCrowd, crowdOf, watchPeople } from '../crowd/crowd.js';
import { tickWater } from '../city/water.js';
import { bodyImpact } from '../combat/body-impact.js';
import { separate } from '../combat/crowd.js';
import { createDummy, stepDummy } from '../combat/dummy.js';
import { watchRivalries } from '../combat/rivalries.js';
import { watchRage } from '../ultimates/rage.js';
import { watchGasp } from '../combat/gasp.js';
import { watchStyle } from '../combat/style.js';
import { tickBleed } from '../combat/bleed.js';
import { tickSalvage } from '../combat/salvage.js';
import { tickMending } from '../combat/mending.js';
import { makeTarget } from '../combat/victim.js';
import { createFires, tickFires } from '../weapons/napalm.js';
import { createPickups, tickPickups } from '../weapons/pickups.js';
import { createShots, tickShots } from '../weapons/shots.js';
import { createFlyers, tickFlyers } from '../supers/flyers.js';
import { FLYERS } from '../supers/registry.js';
import { createTyres, tickTyres } from '../combat/tyres.js';
import { groundAt } from '../physics/queries.js';
import { isHeldBack, tickBout, watchBout } from './bout.js';
import { createEvents } from './events.js';
import { clearCommand, createCommand } from './input/actions.js';
import { stepFighter } from './fighter-step.js';
import { BOT, createFighter, shapeBody } from './fighter.js';
import { tickReturns } from './comeback.js';
import { placeFighter } from './place-fighter.js';
import { createRng } from './rng.js';
import { createSlow } from './slow.js';
import { cityPlan } from './places.js';
import { tickZones } from './zones.js';

const ground = { y: 0, slopeX: 0, slopeZ: 0 };

/** `town` decides who lives in the city, and nothing else. */
export function createWorld(seed = SIM.seed, place = cityPlan(), town = seed) {
  const world = {
    air:atmosphere(seed),sprays:[],
    time: 0, tick: 0, place, colliders: null, events: createEvents(), rng: createRng(seed),
    fighters: [], dummies: [], targets: [], tyres: createTyres(), slow: createSlow(), perches: null,
    zones: [], shots: createShots(), flyers: createFlyers(), fires: createFires(), pickups: [],
    hero: null, // the fighter a person is playing: only their near misses slow time down
    bout: null, // the match being fought, or null while practising
    sport: null, // the ball game being played in it, which then moves everybody (see sports/play/session.js)
    props: null, // everything lying about that can be picked up
    ruin: null, // the towers that can fall and the small buildings that can be driven through
    sinking: null, // which blocks of the city go under, and when
    ferris: null, // the big wheel
    fuel: createFuel(),
    crowd: null, // the people in the streets
    cast: crowdOf(town), // and which of the 668 who live here they are
    /** While set, dummies leave everyone alone. */
    calm: false,
  };
  watchShow(world);
  watchRivalries(world);
  watchCharge(world);
  world.events.on('parry', ({ by, from }) => {
    if (from?.def && from !== by) credit(world, by);
  });
  watchStyle(world);
  watchBout(world);
  watchObjectives(world);
  watchGasp(world);
  watchRage(world);
  watchKnocks(world);
  watchWreckage(world);
  watchFuel(world);
  watchPeople(world);
  world.debris=createDebris(world);
  setPlace(world, place);
  return world;
}

/** Swaps the scenery and its dummies for another place's. Fighters stay, and have to be moved by the caller. */
export function setPlace(world, place) {
  world.debris?.clear();
  world.rings = [];
  world.fluid = null;
  world.ruts=null;
  world.sprays.length=0;
  leaveBoss(world);
  world.rivalPartnership?.reset(null);
  world.rivalPartnership = null;
  Object.assign(world, { place, colliders: place.colliders, perches: place.perches, zones: place.zones });
  world.coco=waterSession(place);
  world.sports=sportsSession(place);
  world.clubs = createClubSession(place);
  world.river?.close();world.river=createRiverSession(place);
  world.dummies.length = 0;
  world.targets.length = 0;
  clearShots(world);
  world.sinking = createSinking(world);
  world.ferris = createFerris(world);
  world.fuel = createFuel();
  world.ruin = createRuin(world);
  world.props = createProps(world);
  world.pickups = createPickups(world);
  world.crowd = createCrowd(world);
  if (world.bout) world.targets.push(...world.fighters);
  else {
    world.fighters.forEach(resetPractice);
    place.homes.slice(0, ARENA.dummies).forEach((home, i) => {
      world.dummies.push(createDummy(world, i, home));
    });
    world.targets.push(...world.dummies);
  }
  world.tyres.forEach((tyre) => {
    tyre.life = 0;
  });
  world.show = world.bout?.setup ? null : tournament(world);
  world.events.emit('place', place);
}

// Drop actions and references to actors in the previous venue. The camera follows the same body.
function resetPractice(f) {
  const { def, body, yaw, form, build, paint, signed } = f;
  const fresh = createFighter(def, body.x, body.y, body.z, yaw);
  Object.assign(body, fresh.body);
  Object.assign(f, fresh, { body, form, build, paint, signed, kills: 0 });
  f.flip.p = f.prev.p = form === BOT ? 1 : 0;
  shapeBody(f);
}

function clearShots(world) {
  for (const thing of [...world.shots, ...world.fires, ...world.flyers]) thing.life = 0;
}

export function addFighter(world, name, spot = world.place.spawn) {
  const { x, z, yaw } = spot;
  const y = world.colliders.land?.startAt?.(x,z) ?? groundAt(world.colliders, x, z, 200, 0, 0.5, ground).y;
  const f = makeTarget(createFighter(FIGHTERS[name], x, y, z, yaw), world);
  // Only the first fighter defaults to the player. Bot-only matches can clear that slot before adding rivals.
  if (!world.fighters.length) world.hero = f;
  world.fighters.push(f);
  return f;
}

const waiting = createCommand();

/** Before the bell, fighters may look around and nothing else. */
function holdBack(cmd) {
  clearCommand(waiting);
  waiting.aimYaw = cmd.aimYaw;
  waiting.aimPitch = cmd.aimPitch;
  return waiting;
}

/** The town goes about its business behind a ball game. */
function tickSurroundings(world, held, dt) {
  world.ferris?.tick(dt);
  world.crowd?.tick(dt);
  if (!held && world.place.transit) tickTransit(world, dt);
  tickWater(world, dt);
}

/** Advances every fighter by one tick. `commands[i]` drives `fighters[i]`. */
export function stepWorld(world, commands) {
  if(world.place.tokyo&&!world.place.tokyo.tick(world))return;
  const dt = SIM.tick;
  // Keep the parked hero and the surrounding traffic still during a team game.
  if(world.sports?.match){
    world.sports.tick(world.hero,commands[0],dt,!!commands[0]&&!world.calm);
    return;
  }
  world.time += dt;
  world.tick += 1;
  tickAir(world,dt);
  tickPublicLifts(world,dt);
  tickBout(world, dt);
  if (world.bout) tickReturns(world);
  const held = isHeldBack(world);
  if (world.sport) {
    world.sport.tick(commands, held, dt);
    tickSurroundings(world, held, dt);
    return;
  }
  const roam=!held&&!world.calm&&world.hero&&commands[0]&&(!world.bout||
    ['cruise','foot-roam','robot-roam'].includes(world.bout.mode?.rules?.id));
  const riding=world.coco?.tick(world.hero,commands[0],dt,roam);
  const club=world.clubs?.tick(world.hero,commands[0],dt,roam)??commands[0];
  const river=world.river?.tick(world.hero,club,dt,roam&&!world.clubs?.panel)??club;
  const local=world.sports?.tick(world.hero,river,dt,roam&&!world.clubs?.target&&!world.river?.target)??river;
  if(world.sports?.match)return;
  if (world.encounter) directBoss(world, commands[1], dt, commands[0]);
  for (let i = 0; i < world.fighters.length; i++) {
    if (world.encounter?.script && i === 1) continue;
    if(!i&&riding)continue;
    const f = world.fighters[i], lock = formLock(world, f);
    if (lock) forceForm(f, lock);
    if(!held&&f.alive&&commands[i])world.place.tokyo?.interact(f,commands[i]);
    const command = held ? holdBack(commands[i]) : filterCommand(world, f, i ? commands[i] : local);
    const pair = i === 0 ? world.partnership : i === 1 ? world.rivalPartnership : null;
    if (!pair?.step(command, dt, held)) stepFighter(f, command, dt, world);
    if (world.zones.length) tickZones(world.fighters[i], world);
    updateTour(world.fighters[i], world, dt);
    tickChain(world.fighters[i], world, dt);
    tickBleed(world.fighters[i], dt);
    if (world.bout?.mode?.rules.repair !== false) tickMending(world.fighters[i], dt, world);
  }
  for (const f of world.fighters) if (f.projectile) bodyImpact(f, world);
  for (const d of world.dummies) stepDummy(d, dt, world);
  tickTyres(dt, world);
  tickFields(world);
  tickShots(dt, world);
  tickFlyers(dt, world, FLYERS);
  tickFires(dt, world);
  world.props.tick(dt);
  tickSalvage(world);
  world.ruin?.tick(dt);
  world.debris?.tick(dt);
  world.ferris?.tick(dt);
  world.sinking?.tick(dt);
  world.crowd?.tick(dt);
  if (!held && world.hero && world.bout?.setup?.hazards!==false) {
    if(world.place.nyc)world.place.fleet.tick(world,dt);
    world.place.tickCity?.(world,dt);
  }
  if (!held && world.place.transit) tickTransit(world,dt);
  if(roam&&!riding)world.place.life?.tick(world,local,dt);
  tickWater(world, dt);
  tickFuel(dt, world);
  if (world.bout?.mode?.rules.pickups !== false) tickPickups(dt, world);
  tickShow(world, dt);
  separate(world);
  if(world.place.boarding)followPassengers(world,dt);
}

export { placeFighter };
