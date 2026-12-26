// Whether a bot is after somebody or has had enough for a moment, whom it likes least, and what it remembers.
import { exchange } from './rivalry-lines.js';
import { BOTS } from '../config/bots.js';
import { MOOD, NATURES } from '../config/bots-roster.js';
import { patience } from './repairs.js';
import { waterNear } from './shore.js';

export const createMood = (f) => ({
  nature: NATURES[f.def.id], resting: false, until: 0, fought: 0, enough: 0, seen: -100, hitAt: -100,
  sore: new Map(), // how much it holds against each of the others, and since when
  prey: null, preyAt: -100, // whom it last landed something on
  goal: null, goalAt: -100,
});

function soreAt(mood, t, now) {
  const s = mood.sore.get(t);
  return s ? s.much * 0.5 ** ((now - s.at) / MOOD.forget) : 0;
}

export function resent(mood, t, now, much = MOOD.grudge) {
  mood.sore.set(t, { much: Math.min(MOOD.most, soreAt(mood, t, now) + much), at: now });
}

/** Fights spoiled by a third party and kills taken by one are remembered. */
function remember(brain, world) {
  const { f, mood, target } = brain;
  const now = world.time;
  if (f.combo.hits > 0 && target) Object.assign(mood, { prey: target, preyAt: now });
  const { by, at } = f.credit;
  if (by && by !== f && at > mood.seen) {
    mood.seen = at;
    mood.hitAt = now;
    if (mood.prey && by !== mood.prey && now - mood.preyAt < MOOD.spoiled) resent(mood, by, now);
  }
  const { prey } = mood;
  if (!prey || prey.alive) return;
  const thief = prey.fate?.by ?? prey.credit.by;
  if (thief && thief !== f && now - mood.preyAt < MOOD.spoiled * 2) resent(mood, thief, now);
  mood.prey = null;
}

/** A slight preference is enough to break ties. Safety and the search for repairs come first. */
export function rivalryBias({ f, mood, errand }, t, world) {
  if (!exchange(f.def.id, t.def.id) || mood.resting || errand || f.gasp.on || f.swims) return 0;
  if (f.armor < f.def.armor * BOTS.hurt || t.swims || t.gasp.on || f.state !== 'ok') return 0;
  const shore = world.sinking;
  if (shore && [f, t].some(({ body: b }) => !shore.isSafe(b.x, b.z) || shore.soon(b.x, b.z))) return 0;
  return 7;
}

/** Somebody this bot would rather go after seems this many metres closer. */
export function taste(brain, t, world) {
  const { f, mood } = brain;
  const { nature } = mood;
  let near = soreAt(mood, t, world.time) + nature.weak * (1 - t.armor / t.def.armor);
  if (t === f.credit.by) near += nature.last;
  if (nature.busy && (t.combo.hits > 0 || world.time - t.hurtAt < 2) && t.credit.by !== f) near += nature.busy;
  if (nature.spare === 'shore' && waterNear(world, t.body.x, t.body.z, nature.shove)) near += 30;
  return near + rivalryBias(brain, t, world);
}

const between = ([a, b], rng) => rng.range(a, b);

/** Call whenever a bot makes a plan. `dt` is how long it has been since the last one. */
export function feel(brain, world, dt) {
  const { f, mood, target } = brain;
  const { nature } = mood;
  const now = world.time;
  remember(brain, world);
  if (f.gasp.on || !target) {
    mood.resting = false;
    return;
  }
  const gap = Math.hypot(target.body.x - f.body.x, target.body.z - f.body.z);
  if (mood.resting) {
    const struck = now - mood.hitAt < dt * 1.5 && world.rng.next() > nature.calm;
    const { hero } = world;
    const bored = hero?.alive && !brain.brains.some((b) => b !== brain && b.target === hero && !b.mood.resting
      && b.f.alive)
      && Math.hypot(hero.body.x - f.body.x, hero.body.z - f.body.z) < MOOD.hero;
    if (now < mood.until && !struck && !bored) return;
    Object.assign(mood, { resting: false, fought: 0, goal: null });
    if (struck) brain.targetAt = -100; // free to turn on whoever did it
    return;
  }
  if (gap < MOOD.near) mood.fought += dt;
  mood.enough ||= between(nature.stay, world.rng);
  if (mood.fought < mood.enough || target.armor < target.def.armor * MOOD.prey || brain.string) return;
  const short = (world.bout.left <= 2 ? MOOD.duel : 1) * patience(f);
  Object.assign(mood, { resting: true, until: now + between(nature.rest, world.rng) * short, enough: 0, goal: null,
    goalAt: -100 });
}
