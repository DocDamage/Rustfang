// Which of the people who live here are about today: somebody from every role before anybody from the same one twice.
import { ROLES, TRADES, firstOf } from '../config/folk.js';
import { ACTS } from '../config/musicians.js';
import { createRng } from '../core/rng.js';

const TOWN = ROLES.slice(0, TRADES);
const EVERYBODY = TOWN.reduce((n, { count }) => n + count, 0);
const OUT = 2; // acts in the street on any one day
const [SEAT, APART] = [17, 9]; // whose places they take: this one, and every so many after it

function shuffle(list, rng) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** Insert whole acts without displacing the roles due on the street today. */
function invite(cast, seed) {
  if (cast.length < SEAT + APART * OUT * 3) return cast;
  let seat = SEAT;
  let next = Math.floor(luck(seed, 71) * ACTS.length);
  for (let n = 0; n < Math.min(OUT, ACTS.length); n++) {
    let role = ACTS.slice(0, next).reduce((sum, { members }) => sum + members.length, TRADES);
    for (let i = 0; i < ACTS[next].members.length; i++, seat += APART) {
      cast.splice(seat, 0, firstOf(role++));
      cast.pop();
    }
    next = (next + 1 + Math.floor(luck(seed, 72) * (ACTS.length - 1))) % ACTS.length;
  }
  return cast;
}

/** `count` numbers into FOLK, none of them twice. Has its own randomness, so it changes nothing else about a match. */
export function castOf(seed, count) {
  const rng = createRng(seed ^ 0x5f01c);
  const cast = [];
  // Five days of 76 scheduled roles, with space for the bands and guests.
  // Rotate variants once per circuit, including all twelve stage dancers.
  const day = seed >>> 0;
  const circuit = Math.floor(day / 5);
  const order = shuffle(TOWN.map((_, i) => i), createRng(circuit ^ 0x6c35a));
  const start = Math.floor(day % 5 * TRADES / 5);
  const roles = order.slice(start).concat(order.slice(0, start));
  for (let round = 0; cast.length < Math.min(count, EVERYBODY); round++) {
    const next = roles.filter(i => round < TOWN[i].count).map(i => {
      const n = TOWN[i].count;
      return firstOf(i) + (Math.floor(luck(i, 39) * n) + circuit + round) % n;
    });
    const due = Math.floor((day % 5 + 1) * TRADES / 5) - start;
    cast.push(...shuffle(next.slice(0, due), rng), ...shuffle(next.slice(due), rng));
  }
  return invite(cast.slice(0, count), seed);
}

/** A number from 0 to 1 that is always the same for the same `a` and `b`. */
export function luck(a, b = 0) {
  let t = Math.imul(a + 0x9e37, 0x9e3779b1) ^ Math.imul(b + 0x7f4a, 0x85ebca6b);
  t = Math.imul(t ^ (t >>> 15), 0x2c1b3c6d);
  t = Math.imul(t ^ (t >>> 12), 0x297a2d39);
  return ((t ^ (t >>> 15)) >>> 0) / 4294967296;
}
