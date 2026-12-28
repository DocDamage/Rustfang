import { bossRivals, newBoss } from '../modes/bosses.js';
import { initPatrol } from '../modes/patrol.js';
import { initMode } from '../modes/state.js';
import { startSport } from '../sports/play/session.js';
// Starting and ending matches: who fights, where they stand, and going back to practice afterwards.
import { applyForm, chooseRule } from './form-rules.js';
import { dress } from '../build/dress.js';
import { BOUT } from '../config/bout.js';
import { FIGHTER_IDS, FIGHTERS } from '../config/fighters.js';
import { NIGHTMARE_IDS } from '../config/nightmares.js';
import { spawnHeight } from '../physics/queries.js';
import { createBout } from './bout.js';
import { createFighter } from './fighter.js';
import { addFighter, placeFighter, setPlace } from './sim.js';

function startOf(world, i) {
  if (world.fighters.length === 1) { const {x,z,yaw}=world.place.spawn; return [x,z,yaw]; }
  const starts = world.bout.stageStarts ?? world.place.plan?.starts ?? world.place.starts;
  if (starts) return starts[i % starts.length];
  const angle = (i / world.fighters.length) * Math.PI * 2;
  const [x, z] = [Math.sin(angle) * BOUT.spread, Math.cos(angle) * BOUT.spread];
  return [x, z, angle + Math.PI];
}

/** Puts everyone at a starting spot, whole and with a full tank. */
function lineUp(world) {
  const { bout } = world;
  const turn = Math.floor(world.rng.next() * world.fighters.length);
  world.fighters.forEach((f, i) => {
    const [x, z, yaw] = startOf(world, (i + turn) % world.fighters.length);
    const y = spawnHeight(world.colliders, x, z);
    const { build, paint, signed } = f;
    // Nothing carries over from before, and everybody has their own parts back.
    Object.assign(f, createFighter(f.def, x, y, z, yaw), { kills: 0, lives: BOUT.lives, build, paint, signed });
    placeFighter(world, f, x, y, z, yaw);
    f.super.charge = 0;
  });
  Object.assign(bout, { phase: 'countdown', clock: 0, left: world.fighters.length, winner: null, order: [] });
}

const DRAW = [...FIGHTER_IDS, ...NIGHTMARE_IDS]; // the clowns and Mister Till only come when chosen

/** Everyone the first fighter has to beat: a handful of the others, never two of the same. `rng` shuffles them. */
export function rivalsOf(id, rng = null) {
  const others = DRAW.filter((other) => other !== id && !FIGHTERS[other].secret);
  if (rng) {
    for (let i = others.length - 1; i > 0; i--) {
      const j = Math.floor(rng.next() * (i + 1));
      [others[i], others[j]] = [others[j], others[i]];
    }
  }
  return others.slice(0, BOUT.rivals);
}

/**
 * Starts a match in `place` between the fighter already here and one of each of `rivals`. `partsFor` picks what each
 * of those brings and `signFor` the signature part it uses; without them they come as they are.
 */
export function startBout(world, place, rivals, level, partsFor = () => undefined, signFor = () => undefined,
  rule = 'hybrid', modeRules = null) {
  leaveSport(world);
  if (signFor && typeof signFor === 'object') { modeRules = signFor; signFor = () => undefined; }
  world.fighters.length = 1;
  if (world.hero) world.hero.driver = null;
  world.bout = createBout(level);
  world.bout.setup = modeRules;
  if (modeRules) place.sinkOff = !modeRules.hazards;
  for (const id of rivals) {
    dress(addFighter(world, id, { x: 0, z: 0, yaw: 0 }), id, partsFor(id), undefined, signFor(id));
  }
  setPlace(world, place);
  world.bout.rule = modeRules ? (['car','robot'].includes(modeRules.form) ? modeRules.form : 'hybrid')
    : chooseRule(world.show?.mode, rule);
  if (world.bout.rule === 'race') world.pickups.length = 0;
  if (place.plan?.startDistricts?.length) world.bout.stageStarts = world.rng.pick(place.plan.startDistricts);
  lineUp(world);
  for (const f of world.fighters) applyForm(f, world.bout);
  if (modeRules) {
    const m = initMode(world,['boss-rush','kaijus'].includes(modeRules.id) && modeRules.goal===6 ? {...modeRules,
      goal:bossRivals(world.hero.def.id,modeRules).length} : modeRules);
    if (modeRules.boss) newBoss(world,m);
    if (modeRules.objective === 'patrol') initPatrol(world,m);
    if (!modeRules.pickups) world.pickups.length = 0;
    if (modeRules.sport && place.venue) world.sport = startSport(world,modeRules.sport);
  }
  world.events.emit('bout', world.bout);
}

function leaveSport(world) {
  world.sport?.leave();
  world.sport = null;
}

/** Back to one fighter and the dummies. */
export function endBout(world, place = world.place) {
  leaveSport(world);
  if (world.hero) world.hero.driver = null;
  world.bout = null;
  world.fighters.length = 1;
  setPlace(world, place);
}
