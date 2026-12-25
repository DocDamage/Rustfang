// Timing (seconds), damage, reach (metres) and knockback [away, up] for each of Hellblock's moves.
import { COMBAT } from './combat.js';

const L = COMBAT.light;
const H = COMBAT.heavy;

export const MOVES = {
  jab: { startup: 0.07, active: 0.07, recovery: 0.15, chain: 0.13, damage: L, reach: 2.4, radius: 1.7,
    knock: [3, 0], stop: 0.045 },
  cross: { startup: 0.08, active: 0.07, recovery: 0.16, chain: 0.14, damage: L, reach: 2.5, radius: 1.7,
    knock: [3, 0], stop: 0.05 },
  hook: { startup: 0.09, active: 0.08, recovery: 0.18, chain: 0.16, damage: L, reach: 2.3, radius: 2.0,
    knock: [3, 0], stop: 0.055 },
  rushEnder: { startup: 0.12, active: 0.09, recovery: 0.26, chain: 0.3, damage: L, reach: 2.7, radius: 2.0,
    knock: [30, 7], stop: 0.1, heavy: true },
  straight: { startup: 0.17, active: 0.09, recovery: 0.27, chain: 0.25, damage: H, reach: 2.7, radius: 1.9,
    knock: [15, 3], stop: 0.09, heavy: true },
  haymaker: { startup: 0.07, active: 0.12, recovery: 0.36, chain: 0.4, damage: H, reach: 3.0, radius: 2.3,
    knock: [52, 9], stop: 0.15, heavy: true },
  uppercut: { startup: 0.13, active: 0.11, recovery: 0.28, chain: 0.26, damage: H, reach: 2.3, radius: 2.0,
    knock: [2, 22], stop: 0.11, heavy: true },
  guardBreak: { startup: 0.13, active: 0.09, recovery: 0.24, chain: 0.2, damage: H, reach: 2.4, radius: 1.9,
    knock: [2, 0], stop: 0.08, heavy: true },
  groundSlam: { startup: 0.2, active: 0.12, recovery: 0.34, chain: 0.42, damage: H, reach: 2.2, radius: 4.2,
    knock: [7, 14], stop: 0.13, heavy: true },
  bodyHook: { startup: 0.08, active: 0.07, recovery: 0.18, chain: 0.15, damage: L, reach: 2.3, radius: 1.9,
    knock: [2, 0], stop: 0.055 },
  oldOneTwo: { startup: 0.15, active: 0.12, recovery: 0.36, chain: 0.4, damage: H, reach: 2.8, radius: 2.2,
    knock: [40, 12], stop: 0.15, heavy: true },
  bellRinger: { startup: 0.12, active: 0.14, recovery: 0.38, chain: 0.4, damage: H, reach: 2.6, radius: 2.4,
    knock: [26, 20], stop: 0.16, heavy: true },
  lunge: { startup: 0.06, active: 0.12, recovery: 0.18, chain: 0.15, damage: L, reach: 2.6, radius: 1.9,
    knock: [4, 0], stop: 0.06 },
  sweep: { startup: 0.14, active: 0.14, recovery: 0.3, chain: 0.32, damage: H, reach: 1.6, radius: 3.4,
    knock: [9, 12], stop: 0.1, heavy: true },
  airJab: { startup: 0.06, active: 0.08, recovery: 0.15, chain: 0.13, damage: L, reach: 2.4, radius: 2.1,
    knock: [1, 5], stop: 0.045 },
  airCross: { startup: 0.07, active: 0.08, recovery: 0.16, chain: 0.14, damage: L, reach: 2.4, radius: 2.1,
    knock: [1, 6], stop: 0.05 },
  spike: { startup: 0.14, active: 0.1, recovery: 0.26, chain: 0.3, damage: H, reach: 2.2, radius: 2.4,
    knock: [6, -46], stop: 0.13, heavy: true },
  fallingSlam: { startup: 0.12, active: 2.2, recovery: 0.32, chain: 9, damage: H, reach: 0, radius: 5.2,
    knock: [10, 17], stop: 0.14, heavy: true, dive: 58 },
  spinKick: { startup: 0.08, active: 0.24, recovery: 0.22, chain: 0.3, damage: H, reach: 0.4, radius: 3.8,
    knock: [24, 9], stop: 0.1, heavy: true },
  hoodSmash: { startup: 0.17, active: 0.1, recovery: 0.32, chain: 0.4, damage: H, reach: 2, radius: 3,
    knock: [4, -40], stop: 0.15, heavy: true },
  wallJab: { startup: 0.07, active: 0.08, recovery: 0.15, chain: 0.14, damage: L, reach: 1.6, radius: 3.0,
    knock: [2, 0], stop: 0.045 },
  tearDown: { startup: 0.14, active: 0.14, recovery: 0.28, chain: 0.34, damage: H, reach: 1.4, radius: 5.0,
    knock: [9, -48], stop: 0.14, heavy: true },
  // With something in hand. Damage and knockback come from whatever it is.
  swing: { contact: 3.1, startup: 0.16, active: 0.1, recovery: 0.22, chain: 0.27, damage: H, reach: 3, radius: 2.6,
    knock: [20, 7], stop: 0.1, heavy: true },
  swingBack: { contact: 3.1, startup: 0.14, active: 0.1, recovery: 0.24, chain: 0.27, damage: H, reach: 3, radius: 2.6,
    knock: [20, 7], stop: 0.1, heavy: true },
  smash: { startup: 0.24, active: 0.11, recovery: 0.3, chain: 0.4, damage: H, reach: 3, radius: 3,
    knock: [20, 7], stop: 0.14, heavy: true },
  hurl: { range: 46, still: true, startup: 0.19, active: 0.09, recovery: 0.24, chain: 0.3, damage: H, reach: 3,
    radius: 2, knock: [20, 7], stop: 0.1, heavy: true },
};

// Hits made in car form during flip combos.
export const CAR_HITS = {
  burst: { damage: H, reach: 1.4, radius: 2.6, knock: [28, 12], stop: 0.1 },
  airRam: { damage: H, reach: 1.2, radius: 3.2, knock: [44, 10], stop: 0.13 },
};
