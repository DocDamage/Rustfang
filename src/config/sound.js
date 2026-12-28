// How the game sounds overall. Loudness is 0 to 1 before the player's own volume settings.
import { nightly } from './nightmares.js';

export const SOUND = {
  voices: 30, // sounds in the world at once; the quietest gives way
  flat: 10, // sounds without a place: menus, signals, the player's own machine
  far: 170, // metres beyond which nothing is played
  fade: 1.15, // how quickly sound drops with distance
  indoors: 1500, // Hz left of the street once inside a building
  slowed: 900, // Hz left of everything in deep slow motion
  slowPitch: 0.62, // how much of slow motion is heard as pitch
};

export const MIX = {
  effects: 0.62, engines: 1.25, ambience: 0.36, menu: 0.6, music: 0.58,
  paused: 0.4, // music behind the pause menu
  duck: 0.45, // music under an ultimate or a finisher
  duckTime: 1.6,
};

// Which recordings a machine drives on. `pitch` lets two machines share a set.
export const ENGINES = {
  muscle_car: { idle: 700, redline: 6000, loops: { idle: 690, low: 1770, mid: 3090, high: 4410, redline: 5730 },
    decel: 3630 },
  truck: { idle: 600, redline: 2400, loops: { idle: 600, low: 960, mid: 1410, high: 1860, redline: 2310 },
    decel: 1590 },
  chopper: { idle: 850, redline: 5500, loops: { idle: 840, low: 1770, mid: 2940, high: 4110, redline: 5280 },
    decel: 3420 },
  van: { idle: 800, redline: 4500, loops: { idle: 810, low: 1530, mid: 2460, high: 3390, redline: 4320 },
    decel: 2820 },
};

// `weight` lowers footsteps, servos and roars; `horn` is what the horn button plays on the road.
export const VOICES = {
  ...nightly((row) => row.drive),
  'punchline': { engine: 'van', pitch: 1.04, weight: 1.12, horn: 'hornGreasetrap',
    gear: 'rollLoop' },
  'highwire': { engine: 'chopper', pitch: 1.26, weight: 0.82, horn: 'hornSkyreaver',
    gear: '' },
  'till': { engine: 'truck', pitch: 1.22, weight: 0.85, horn: 'hornTombhaul',
    gear: 'rollLoop' },
  'earthmover': { engine: 'truck', pitch: 0.70, weight: 1.48, horn: 'hornTombhaul',
    gear: 'rollLoop' },
  'railreaper': { engine: 'van', pitch: 0.98, weight: 1.15, horn: 'hornGallows',
    gear: 'grindLoop' },
  'frostbite': { engine: 'van', pitch: 0.97, weight: 1.17, horn: 'hornSkyreaver',
    gear: 'grindLoop' },
  'backdraft': { engine: 'truck', pitch: 0.81, weight: 1.35, horn: 'hornWarbringer',
    gear: 'jetLoop' },
  'skyhook': { engine: 'van', pitch: 1.11, weight: 1, horn: 'hornSawtooth',
    gear: '' },
  'undertow': { engine: 'van', pitch: 1.06, weight: 1.06, horn: 'hornGuttermaw',
    gear: 'hoverLoop' },
  'lowblow': { engine: 'muscle_car', pitch: 1.25, weight: 0.84, horn: 'hornBlacktop',
    gear: 'grindLoop' },
  'graveworm': { engine: 'truck', pitch: 0.74, weight: 1.44, horn: 'hornGreasetrap',
    gear: 'rollLoop' },
  'iron-tithe': { engine: 'truck', pitch: 0.79, weight: 1.38, horn: 'hornPallbearer',
    gear: 'jetLoop' },
  'prismwrit': { engine: 'chopper', pitch: 1.21, weight: 0.88, horn: 'hornMachwraith',
    gear: 'hoverLoop' },
  hellblock: { engine: 'muscle_car', pitch: 1, weight: 1, horn: 'hornHellblock', gear: 'jetLoop' },
  sawtooth: { engine: 'chopper', pitch: 1.08, weight: 1.22, horn: 'hornSawtooth', gear: 'grindLoop' },
  pallbearer: { engine: 'van', pitch: 1.05, weight: 0.94, horn: 'hornPallbearer', gear: 'windLoop' },
  gallows: { engine: 'truck', pitch: 1, weight: 0.88, horn: 'hornGallows', gear: '' },
  guttermaw: { engine: 'truck', pitch: 1.18, weight: 0.84, horn: 'hornGuttermaw', gear: 'hoverLoop' },
  greasetrap: { engine: 'van', pitch: 0.84, weight: 0.78, horn: 'hornGreasetrap', gear: 'rollLoop' },
  blacktop: { engine: 'muscle_car', pitch: 1.15, weight: 0.67, horn: 'hornBlacktop', gear: 'rollLoop' },
  tombhaul: { engine: 'muscle_car', pitch: 0.74, weight: 0.8, horn: 'hornTombhaul', gear: 'rollLoop' },
  skidrift: { engine: 'chopper', pitch: 1.3, weight: 1.3, horn: 'hornSkidrift', gear: 'grindLoop' },
  skyreaver: { engine: 'chopper', pitch: 1.5, weight: 1.12, horn: 'hornSkyreaver', gear: 'jetLoop' },
  machwraith: { engine: 'chopper', pitch: 1.34, weight: 1.3, horn: 'hornMachwraith', gear: 'hoverLoop' },
  warbringer: { engine: 'truck', pitch: 0.82, weight: 0.8, horn: 'hornWarbringer', gear: 'jetLoop' },
};

export const GEARBOX = {
  tops: [0.2, 0.38, 0.58, 0.8, 1.06], // share of top speed each gear reaches
  up: 0.96, down: 0.55, // where it changes, as a share of the gear
  shift: 0.13, // seconds without power
  rise: 7, fall: 4.5, // how quickly the revs follow
};

export const DRIVING = {
  heard: 3, // machines whose engines run at once: the player's and the nearest
  swap: 14, // metres nearer another machine has to be to take over
  idle: 0.4, low: 0.62, full: 1, // engine loudness at rest, off the throttle and flat out
  robot: 0.17, // the engine still turns over inside a robot
  road: 0.35, drift: 0.75, boost: 0.7, fire: 0.6, gear: 0.5,
};

export const AMBIENCE = { street: 0.8, traffic: 0.3, rain: 0.34, roof: 0.7, arena: 0.25, siren: 1.1, sinking: 1.5 };

// Five adaptive music cues. The track numbers for each cue live in albums.js.
export const MUSIC = {
  tracks: ['menu', 'match-calm', 'match-heavy', 'boss', 'ending'],
  fade: 1.8, // seconds from one to another
  heavyAt: 0.55, calmAt: 0.22, // how heated a fight has to be to switch up, and to switch back
  hold: 9, // least seconds between switches
  cool: 0.045, // how fast a fight calms down by itself, a second
  hit: 0.05, heavyHit: 0.1, blast: 0.08, big: 0.35, // what each moment adds
  close: 0.05, near: 32, // added a second while rivals are within this many metres
  hurt: 0.3, // share of armor below which it never calms down
};

export const PULSE = {
  low: 45, high: 150, // Hz listened to for the beat
  rest: 0.72, beat: 0.95, // how bright the signs are between beats, and what a beat adds
  fall: 5.2,
};
