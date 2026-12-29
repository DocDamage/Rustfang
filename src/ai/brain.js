import { tacticalTravel, weatherPace } from './terrain-tactics.js';
import { objectiveFor } from '../modes/objectives.js';
// One bot: looks around, makes a plan, and works its controller. It knows nothing a player could not see.
import { BOTS, LEVEL } from '../config/bots.js';
import { CAR } from '../core/fighter.js';
import { pickErrand, pickTarget, pressing } from './choose.js';
import { fetch, wield } from './carry.js';
import { dodgeUltimate } from './dread.js';
import { brawl } from './fists.js';
import { flee } from './flee.js';
import { closeHands, createHands, openHands, tap } from './hands.js';
import { leaveRoom } from './indoors.js';
import { walkTo } from './legs.js';
import { createMood, feel } from './mood.js';
import { seizeChance } from './openings.js';
import { react } from './reflex.js';
import { createRoute, forget } from './route.js';
import { dryWay, evacuate, mindTheEdge } from './shore.js';
import { passTime } from './spare-time.js';
import { trySign } from './signature.js';
import { shoot } from './trigger.js';
import { createSnag, unstick } from './unstick.js';
import { answerTie } from './ties.js';
import { charge, driveTo } from './wheel.js';

const NEVER = -100;

export function createBrain(f, level, streets, rng) {
  f.aimError = LEVEL[level].aim;
  return {
    f, level: LEVEL[level], streets, hands: createHands(), route: createRoute(), snag: createSnag(),
    target: null, targetAt: NEVER, errand: null, shunned: null, shunUntil: NEVER, side: rng.next() < 0.5 ? -1 : 1,
    planAt: rng.next() * BOTS.rethink, flipAfter: NEVER, footSince: NEVER, hopAfter: NEVER,
    asideUntil: NEVER, asideYaw: 0, asides: 0, hang: { y: 0, at: 0, until: NEVER, way: 1 }, leapAfter: NEVER,
    string: '', beat: 0, nextKey: 0, landed: 0, restUntil: NEVER, lookAt: 0, fireAfter: 0, firing: false,
    threat: { kind: '', time: 0, vx: 0, vz: 0, by: null }, seen: null, seenKind: '', stamp: 0,
    seenAt: Infinity, pinned: 0, freeAt: Infinity,
    fleeAt: Infinity, goAt: Infinity, spot: { x: 0, y: 0, z: 0 }, way: { x: 0, y: 0, z: 0 }, brains: null,
    grip: { at: NEVER, next: 0 }, tool: { item: null, look: 0, until: 0, use: 0 },
    chance: { throwAt: NEVER, goAt: 0, wheels: false, mark: null, markAt: 0, graspAt: 0, wreck: null, bold: false,
      shyAt: 0, counter: null, answer: Infinity },
    exit: { room: null, last: null, lastAt: NEVER, nx: 0, nz: 0, tried: [], since: 0, dashAfter: 0 },
      dread: { by: null, at: 0, rolled: false },
    dare: { by: null, brave: false }, mood: createMood(f), planned: 0, returned: true,
  };
}

function plan(brain, world) {
  if (world.time < brain.planAt) return;
  brain.planAt = world.time + BOTS.rethink * world.rng.range(0.8, 1.2);
  feel(brain, world, Math.min(1, world.time - brain.planned));
  brain.planned = world.time;
  const loyal = brain.target?.alive && world.time - brain.targetAt < BOTS.loyal;
  const crowded = brain.target === world.hero && brain.f.credit.by !== world.hero;
  if (!loyal || crowded || brain.f.gasp.on || brain.target?.gasp.on) pickTarget(brain, brain.brains, world);
  brain.errand = brain.f.gasp.on ? null : pickErrand(brain, world);
  if (world.time > brain.shunUntil) brain.shunned = null;
  if (world.rng.next() < 0.18) brain.side = -brain.side;
}

function toRobot(brain, world) {
  if (world.bout?.rule === 'car' || world.time < brain.flipAfter) return;
  tap(brain.hands, 'transform');
  brain.flipAfter = world.time + 0.5;
  brain.footSince = world.time;
}

function toCar(brain, world) {
  if (world.bout?.rule === 'robot' || world.time < brain.flipAfter || brain.string) return;
  tap(brain.hands, 'transform');
  brain.flipAfter = world.time + 0.9;
}

/** Goes to a place at any height, by road where there is one and over the roofs where there is not. */
function travel(brain, world, goal) {
  if(tacticalTravel(brain,world,goal))return;
  const { f } = brain;
  const b = f.body;
  const gap = Math.hypot(goal.x - b.x, goal.z - b.z);
  const high = goal.y > b.y + 2.5;
  const onRoof = b.y > 5;
  const foot = f.form !== CAR;
  if (foot) {
    walkTo(brain, world, dryWay(brain, world, goal));
    if (!high && !f.climb.active && gap > (f.grab.item ? 45 : 24)) toCar(brain, world);
    return;
  }
  driveTo(brain, world, goal.x, goal.z);
  if (gap < 26 && high) toRobot(brain, world);
  else if (onRoof && b.grounded && !brain.route.direct) toRobot(brain, world);
  else if (!brain.route.found && gap < 40) toRobot(brain, world);
}

function attack(brain, world) {
  if (trySign(brain, world)) return;
  const { f, target: t } = brain;
  const gap = Math.hypot(t.body.x - f.body.x, t.body.z - f.body.z);
  const level = Math.abs(t.body.y - f.body.y);
  if(gap>12&&tacticalTravel(brain,world,t.body))return;
  if (f.form === CAR) {
    // A light car bogged down in front of a heavier rival cannot win a standing ram.
    const outmatched = f.def.mass < t.def.mass && (f.def.passAttack || f.def.mass < 1);
    if (outmatched && gap < 10 && level < 4 && f.body.grounded && world.time > brain.flipAfter
      && f.body.vx ** 2 + f.body.vz ** 2 < 11 ** 2) {
      toRobot(brain, world);
      return;
    }
    if (gap < BOTS.ram * 1.6 && charge(brain, world, t)) return;
    travel(brain, world, t.body);
    if (gap < BOTS.brawl && level < 5 && f.body.grounded) toRobot(brain, world);
    return;
  }
  if (gap < 45 && level < 8 && !f.climb.active && wield(brain, world, t)) return;
  if (!brain.string && gap > BOTS.free && gap < 40 && !f.gasp.on && fetch(brain, world, t)) return;
  const quiet = world.time - Math.max(brain.footSince, f.flip.lastHit);
  if (gap < BOTS.brawl + 3 && level < 6 && !f.climb.active) {
    brawl(brain, world, t);
    if (quiet > BOTS.bored && gap > 7 && !brain.string) toCar(brain, world);
    return;
  }
  brain.string = '';
  travel(brain, world, t.body);
}

/** A new life starts with a clear head. Grudges are kept. */
function renew(brain) {
  Object.assign(brain, { returned: true, target: null, errand: null, string: '', restUntil: NEVER, flipAfter: NEVER,
    goAt: Infinity, seen: null });
  Object.assign(brain.mood, { resting: false, fought: 0, goal: null });
  Object.assign(brain.exit, { room: null, tried: [] });
  brain.chance.counter = null;
  brain.snag = createSnag();
  brain.terrain=null;
  forget(brain.route);
}

/** Fills the bot's command for this tick. */
export function think(brain, world) {
  const { f, hands } = brain;
  brain.intent='';
  openHands(hands, world.time);
  if (!f.alive) Object.assign(brain, { returned: false, target: null });
  else if (!brain.returned) renew(brain);
  if (f.alive && world.bout.phase !== 'countdown') {
    const mode = world.bout.mode, dest = objectiveFor(world, f);
    if (mode?.rules.id === 'sandbox' && mode.peaceful || mode?.patrol && !['intercept',
      'secure'].includes(mode.patrol.kind)) {
      closeHands(hands); return;
    }
    if (dest && ['race','convoy','core','ball','territory','salvage','extraction'].includes(mode.rules.objective)
        && (['race','convoy'].includes(mode.rules.objective) || !brain.target?.alive || Math.hypot(f.body.x-dest.x,
          f.body.z-dest.z)>15)) {
      travel(brain,world,dest); unstick(brain,world); weatherPace(brain,world); closeHands(hands); return;
    }
    if (world.bout.rule === 'race') {
      const progress = world.show.scores.get(f);
      travel(brain, world, world.place.show.course[progress?.checkpoint ?? 0]);
      unstick(brain, world);
      weatherPace(brain,world);
      closeHands(hands);
      return;
    }
    // See a committed attack through. Steering still follows the target during a barrage or a pass.
    if (f.super.on && f.state === 'ok' && !f.tie.kind && brain.target?.alive) {
      const { x, z } = brain.target.body;
      const angle = Math.atan2(x - f.body.x, z - f.body.z);
      const off = angle - f.yaw;
      hands.cmd.aimYaw = angle;
      hands.cmd.moveX = -Math.sin(off);
      hands.cmd.moveY = Math.cos(off);
      mindTheEdge(brain, world);
      closeHands(hands);
      return;
    }
    if (answerTie(brain, world)) {
      closeHands(hands);
      return;
    }
    plan(brain, world);
    const goal = brain.errand ?? brain.target?.body;
    const escaping = evacuate(brain, world);
    const defending = !escaping && (dodgeUltimate(brain, world) || react(brain, world));
    const taken = escaping || defending || flee(brain, world)
      || seizeChance(brain, world) || leaveRoom(brain, world, goal);
    if (!taken) {
      const duel = (world.show && world.bout.left <= 2) || pressing(world);
      const spare = !duel && brain.mood.resting && brain.target && !brain.string && !brain.errand;
      const place = spare ? passTime(brain, world) : null;
      const race = world.show?.scores.get(f);
      const racing = race && ['Time trial', 'Chariot competition'].includes(world.show.mode);
      if (racing && f.armor > f.def.armor * 0.18) {
        const path = world.place.show.course;
        travel(brain, world, path[race.checkpoint]);
      } else if (brain.errand) travel(brain, world, brain.errand);
      else if (place) travel(brain, world, place);
      else if (spare) hands.cmd.throttle = 0;
      else if (brain.target) attack(brain, world);
    }
    // A new car move or super would take steering away on the way off a sinking block.
    if (!['breach','cutoff'].includes(brain.intent) && !escaping && !defending &&
      !f.sign.on && !(hands.until.signature > world.time)) shoot(brain, world);
    unstick(brain, world);
    mindTheEdge(brain, world);
    if(!escaping&&!defending)weatherPace(brain,world);
  }
  closeHands(hands);
}

/** After the city changed shape. */
export const lookAgain = (brain) => forget(brain.route);
