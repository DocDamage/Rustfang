// The people of the city, and what each car does with the ones it catches.
import { nightly } from './nightmares.js';

export const CROWD = {
  count: 84, // in the streets at once
  spare: 12, // kept back for those who get thrown out of a wreck
  fewest: 26, // the same once only one block is left
  lane: [36, 39.2], // metres from the middle of their block, on the pavement
  out: 49, // how far from the middle of it they run
  walk: [1.1, 1.9],
  run: [4.8, 6.4],
  fear: 15, // somebody at speed scares them from this far off
  still: 5.5, // and somebody standing about from this far
  calm: 3.5, // seconds to get over it
  look: 0.2, // seconds between looks over the shoulder
  far: 45, // metres from the player at which new ones turn the corner
  back: [4, 12], // seconds until somebody takes the place of one who has gone
  scoop: 3.5, // metres a second a car needs to take anybody along
  stomp: 6, // and a robot, to kick them down the road
  lie: 7, // seconds they are left lying there
  tall: 1.8,
  turbo: 5, // turbo for each one caught or run over
  blast: 1.3, // how far past the edge of an explosion it still throws people
};

// `carry` is how many fit on board and `wait` the seconds between two shots. `nose` is how far ahead of its middle a
// car catches people, and `wide` half the width it sweeps. Damage is in armor points, each time somebody lands.
export const MEAT = {
  ...nightly(({ meat }) => ({ wait: 1, wide: 1.5, damage: 7, knock: [13, 6], stop: 0.05, life: 1.6, radius: 1.5,
    spread: 0.07, blast: 2.4, wall: 4, kick: 8, ...meat })),
  'punchline': { name: 'Human Cannonball', carry: 4, wait: 1, nose: 2.4, wide: 1.5, damage: 7, speed: 46,
    knock: [13, 6], stop: 0.05, life: 1.6, radius: 1.5, gravity: 8, spread: 0.07, blast: 2.4, wall: 4, kick: 8 },
  'highwire': { name: 'Flying Family', carry: 2, wait: 1, nose: 3.2, wide: 1.5, damage: 7, speed: 54,
    knock: [13, 6], stop: 0.05, life: 1.6, radius: 1.5, gravity: 6, spread: 0.07, blast: 2.4, wall: 4, kick: 8 },
  'till': { name: 'Gate Crashers', carry: 2, wait: 1, nose: 2.6, wide: 1.5, damage: 7, speed: 44,
    knock: [13, 6], stop: 0.05, life: 1.6, radius: 1.5, gravity: 4, spread: 0.07, blast: 2.4, wall: 4, kick: 8 },
  'earthmover': { name: 'Overburden', carry: 4, wait: 1, nose: 2.6, wide: 1.5, damage: 7, speed: 44,
    knock: [13, 6], stop: 0.05, life: 1.6, radius: 1.5, gravity: 4, spread: 0.07, blast: 2.4, wall: 4, kick: 8 },
  'railreaper': { name: 'Platform Edge', carry: 4, wait: 1, nose: 2.6, wide: 1.5, damage: 7, speed: 45,
    knock: [13, 6], stop: 0.05, life: 1.6, radius: 1.5, gravity: 5, spread: 0.07, blast: 2.4, wall: 4, kick: 8 },
  'frostbite': { name: 'Snowball', carry: 4, wait: 1, nose: 2.6, wide: 1.5, damage: 7, speed: 46,
    knock: [13, 6], stop: 0.05, life: 1.6, radius: 1.5, gravity: 6, spread: 0.07, blast: 2.4, wall: 4, kick: 8 },
  'backdraft': { name: 'Water Cannon', carry: 4, wait: 1, nose: 2.6, wide: 1.5, damage: 7, speed: 47,
    knock: [13, 6], stop: 0.05, life: 1.6, radius: 1.5, gravity: 7, spread: 0.07, blast: 2.4, wall: 4, kick: 8 },
  'skyhook': { name: 'Sling Load', carry: 4, wait: 1, nose: 2.6, wide: 1.5, damage: 7, speed: 48,
    knock: [13, 6], stop: 0.05, life: 1.6, radius: 1.5, gravity: 8, spread: 0.07, blast: 2.4, wall: 4, kick: 8 },
  'undertow': { name: 'Rip Tide', carry: 4, wait: 1, nose: 2.6, wide: 1.5, damage: 7, speed: 49,
    knock: [13, 6], stop: 0.05, life: 1.6, radius: 1.5, gravity: 9, spread: 0.07, blast: 2.4, wall: 4, kick: 8 },
  'lowblow': { name: 'Pop Fly', carry: 4, wait: 1, nose: 2.6, wide: 1.5, damage: 7, speed: 50,
    knock: [13, 6], stop: 0.05, life: 1.6, radius: 1.5, gravity: 10, spread: 0.07, blast: 2.4, wall: 4, kick: 8 },
  'graveworm': { name: 'Tailings', carry: 4, wait: 1, nose: 2.6, wide: 1.5, damage: 7, speed: 51,
    knock: [13, 6], stop: 0.05, life: 1.6, radius: 1.5, gravity: 11, spread: 0.07, blast: 2.4, wall: 4, kick: 8 },
  'iron-tithe': { name: 'Change Due', carry: 4, wait: 1, nose: 2.6, wide: 1.5, damage: 7, speed: 52,
    knock: [13, 6], stop: 0.05, life: 1.6, radius: 1.5, gravity: 12, spread: 0.07, blast: 2.4, wall: 4, kick: 8 },
  'prismwrit': { name: 'Misprint', carry: 4, wait: 1, nose: 2.6, wide: 1.5, damage: 7, speed: 53,
    knock: [13, 6], stop: 0.05, life: 1.6, radius: 1.5, gravity: 13, spread: 0.07, blast: 2.4, wall: 4, kick: 8 },
  hellblock: { name: 'Hood Rockets', carry: 4, wait: 1, nose: 2.6, wide: 1.5, damage: 7, speed: 52, knock: [13, 6],
    stop: 0.05, life: 1.6, radius: 1.5, gravity: 5, spread: 0.075, blast: 2.4, wall: 4, kick: 9 },
  sawtooth: { name: 'Sidecar Sling', carry: 4, wait: 0.4, nose: 2.2, wide: 1.5, damage: 9, speed: 58, knock: [12, 5],
    stop: 0.05, life: 3, radius: 1.5, gravity: 9, bounces: 3, turn: 1.5, wall: 2 },
  pallbearer: { name: 'Express Burial', carry: 4, wait: 0.75, nose: 2.7, wide: 1.5, damage: 13, speed: 36,
    knock: [11, 7], stop: 0.07, life: 3.4, radius: 1.7, turn: 3, blast: 3, wall: 5 },
  gallows: { name: 'Meat Flail', carry: 5, wait: 1, nose: 1.5, wide: 3.4, damage: 6, speed: 46, knock: [15, 7],
    stop: 0.05, life: 1.6, radius: 1.5, gravity: 8, wall: 3, time: 2.2, out: 6.4, rate: 9, again: 0.7, spread: 0.12 },
  guttermaw: { name: 'People Cannon', carry: 9, wait: 0.17, nose: 2.6, wide: 2.7, damage: 5, speed: 60, knock: [7, 3],
    stop: 0.03, life: 1.5, radius: 1.5, gravity: 4, spread: 0.03, wall: 2 },
  greasetrap: { name: 'Deep-Fried Passerby', carry: 4, wait: 0.9, nose: 3, wide: 1.7, damage: 15, speed: 30,
    knock: [14, 10], stop: 0.08, life: 3.5, radius: 1.6, gravity: 24, blast: 5, wall: 9 },
  // `bounces` is how many it goes over before it comes apart.
  tombhaul: { name: 'Roll Call', carry: 4, wait: 0.9, nose: 3, wide: 1.9, damage: 11, speed: 38, knock: [13, 13],
    stop: 0.07, life: 2.8, radius: 1.8, gravity: 32, turn: 1.1, bounces: 3, blast: 3.4, wall: 6 },
  // `bow` is how far to one side it leaves, `turn` and `home` how sharply it comes round, `past` how far beyond them.
  skidrift: { name: 'Round Trip', carry: 4, wait: 0.8, nose: 2.2, wide: 1.6, damage: 8, speed: 42, knock: [11, 6],
    stop: 0.05, life: 3.4, radius: 1.7, bow: 0.55, turn: 1.9, home: 3.6, past: 5, near: 3, range: 26, reach: 1.5,
    wall: 3 },
  // Taken up `high` metres over somebody at `speed`, for no longer than `carried`, and let go.
  skyreaver: { name: 'Supply Drop', carry: 4, wait: 1.1, nose: 2.9, wide: 1.6, damage: 13, speed: 27, knock: [9, 14],
    stop: 0.06, life: 6, lift: 26, high: 12, carried: 2.6, gravity: 36, blast: 3.6, wall: 5 },
  blacktop: { name: 'Hot Seat', carry: 4, wait: 1, nose: 2.5, wide: 1.25, damage: 10, speed: 48, knock: [14, 6],
    stop: 0.06, life: 1.3, radius: 1.7, wall: 8, hot: 0.45 },
  // Nothing stops them but a wall. `wake` is how near somebody has to be to feel them go by, and `shove` what that
  // does.
  machwraith: { name: 'Nonstop Flight', carry: 4, wait: 0.6, nose: 2.4, wide: 1.4, damage: 9, speed: 112,
    knock: [16, 8],
    stop: 0.06, life: 0.5, radius: 1.5, wake: 4.2, through: 3, blast: 2.6, wall: 8,
    shove: { damage: 3, knock: [11, 7], stop: 0.03, free: true, shot: true, kind: 'blast' } },
  warbringer: { name: 'Conscription', carry: 4, wait: 1.1, nose: 3, wide: 1.8, damage: 12, speed: 26, knock: [9, 15],
    stop: 0.08, life: 3, gravity: 40, blast: 3.6, wall: 14 },
};
export const MEAT_RANGE = 48; // how far away somebody can be aimed at
export const MEAT_CONE = 0.6; // and how far off the nose, in radians
