// Putting parts on a fighter, and working out what it can do with the ones it has left.
import { FIGHTERS } from '../config/fighters.js';
import { FACTORY } from '../config/paint.js';
import { PARTS } from '../config/parts.js';
import { STOCK, tidyParts } from './builds.js';
import { tidySign } from './signature.js';
import { PLAIN, defWith, tuneOf } from './tune.js';

const NEVER = -100;

/** What battle has taken. `side` is where the missing wheel was: 1 left, -1 right. `spare` is what replaced things. */
export const createLoss = () => ({ frame: 0, bent: 0, arm: false, wheel: false,
  armTorn: false, wheelTorn: false, side: 1, at: NEVER,
  looseAt: NEVER, spare: { arm: null, wheel: null }, sign: {}, signAt: NEVER });

/**
 * `build` is what a fighter brought, `stolen` what it has taken off others in this match, `fit` what is on it right
 * now, and `lost` which slots have had something knocked out of them. `loss.sign` says the same of signature sockets.
 */
export const createOutfit = () => ({ build: STOCK, paint: FACTORY, stolen: {}, fit: { ...STOCK }, lost: {}, tune: PLAIN,
  loss: createLoss(), bleed: { left: 0, rate: 0, by: null } });

/** Works everything out again. Call whenever something was put on or came off. */
export function refit(f) {
  f.tune = tuneOf(f.fit);
  f.def = defWith(f.def.id, f.tune, f.loss.wheel);
  f.armor = Math.min(f.armor, f.def.armor);
}

/** Everything back where it belongs, stolen parts included. */
export function makeWhole(f) {
  f.loss = createLoss();
  f.lost = {};
  f.bleed.left = 0;
  f.fit = { ...f.build, ...f.stolen };
  refit(f);
  f.armor = f.def.armor;
}

/** Turns a fighter into `id` with these parts and this paint on it, and `sign` as the socket of its signature part. */
export function dress(f, id, parts = STOCK, paint = FACTORY, sign = undefined) {
  f.def = FIGHTERS[id];
  f.build = Object.freeze(tidyParts(parts));
  f.paint = paint;
  f.signed = tidySign(id, sign);
  f.stolen = {};
  makeWhole(f);
}

/** Bolts a part on. Returns what it had to make room for, if anything. */
export function putOn(f, id) {
  const { slot } = PARTS[id];
  const old = f.fit[slot];
  f.fit[slot] = id;
  f.lost[slot] = false;
  if (id === f.build[slot]) delete f.stolen[slot];
  else f.stolen[slot] = id;
  refit(f);
  return old;
}

/** Breaks or mends the signature part in a socket. It is always the owner's own. */
export function markSign(f, socket, broken) {
  f.loss.sign = { ...f.loss.sign, [socket]: broken };
}

/** Takes the part out of a slot. Returns it. */
export function takeOff(f, slot) {
  const id = f.fit[slot];
  f.fit[slot] = null;
  f.lost[slot] = true;
  delete f.stolen[slot];
  refit(f);
  return id;
}
