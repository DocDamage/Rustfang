// Not every pickup can be reached, and a bot has to know when to stop trying.
import { BOTS } from '../config/bots.js';

/** Gives up on whatever it was fetching, for a while. */
export function shun(brain, world) {
  brain.shunned = brain.errand;
  brain.shunUntil = world.time + BOTS.shun;
  brain.errand = null;
}
