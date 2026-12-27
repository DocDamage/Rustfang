// Which of the people who live here are about today: somebody from every role before anybody from the same one twice.
import { FOLK, ROLES, firstOf } from '../config/folk.js';
import { createRng } from '../core/rng.js';

function shuffle(list, rng) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** `count` numbers into FOLK, none of them twice. Has its own randomness, so it changes nothing else about a match. */
export function castOf(seed, count) {
  const rng = createRng(seed ^ 0x5f01c);
  const cast = [];
  const turns = ROLES.map(({ count: n }) => shuffle(Array.from({ length: n }, (_, i) => i), rng));
  for (let round = 0; cast.length < Math.min(count, FOLK.length); round++) {
    const next = turns.flatMap((turn, i) => (round < turn.length ? [firstOf(i) + turn[round]] : []));
    cast.push(...shuffle(next, rng));
  }
  return cast.slice(0, count);
}

/** A number from 0 to 1 that is always the same for the same `a` and `b`. */
export function luck(a, b = 0) {
  let t = Math.imul(a + 0x9e37, 0x9e3779b1) ^ Math.imul(b + 0x7f4a, 0x85ebca6b);
  t = Math.imul(t ^ (t >>> 15), 0x2c1b3c6d);
  t = Math.imul(t ^ (t >>> 12), 0x297a2d39);
  return ((t ^ (t >>> 15)) >>> 0) / 4294967296;
}
