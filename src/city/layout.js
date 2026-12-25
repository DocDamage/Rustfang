// Puts the nine blocks side by side into one plan of the city, in world coordinates.
import { CITY } from '../config/city.js';
import east from './blocks/east.js';
import north from './blocks/north.js';
import northEast from './blocks/north-east.js';
import northWest from './blocks/north-west.js';
import park from './blocks/park.js';
import south from './blocks/south.js';
import southEast from './blocks/south-east.js';
import southWest from './blocks/south-west.js';
import west from './blocks/west.js';
import { middleOf } from './grid.js';

const BLOCK_LIST = [southWest, south, southEast, west, park, east, northWest, north, northEast];
const FULL = [[-CITY.pave, -CITY.pave, CITY.pave, CITY.pave]];

export const PAVEMENT_HEIGHT = 0.15;

export const bar = (x0, z0, x1, z1, y) => {
  const half = Math.hypot(x1 - x0, z1 - z0) / 2;
  return { x: (x0 + x1) / 2, y, z: (z0 + z1) / 2, dx: (x1 - x0) / 2 / half, dz: (z1 - z0) / 2 / half, half };
};
export const rope = (x, y, z, length) => ({ x, y, z, length });

/** Moves a list of rows, given how each starts: 'xzxz' is two corners, 'xyzxyz' two with heights, 'xz' a point. */
function shifted(rows, starts, { x, z }) {
  const by = [...starts].map((c) => ({ x, z })[c] ?? 0);
  return (rows ?? []).map((row) => row.map((v, i) => (i < by.length ? v + by[i] : v)));
}

function layOut() {
  const plan = {
    name: CITY.name, limit: CITY.reach, towers: [], pavements: [], buildings: [], over: [], drums: [], quays: [],
    decks: [], ramps: [], bridges: [], roof: [], dumpsters: [], buses: [], health: [], weapons: [], rides: [],
    ferris: null, perches: { bars: [], ropes: [] }, land: { drops: new Float64Array(BLOCK_LIST.length), pits: [] },
    blocks: BLOCK_LIST.map(({ name, kind = 'streets' }, i) => ({ name, kind, ...middleOf(i) })),
  };
  BLOCK_LIST.forEach((b, i) => {
    const at = middleOf(i);
    const add = (name, starts, from = b[name]) => plan[name].push(...shifted(from, starts, at));
    add('pavements', 'xzxz', b.pave ?? FULL);
    for (const name of ['buildings', 'over', 'quays', 'decks', 'dumpsters', 'roof']) add(name, 'xzxz');
    for (const name of ['drums', 'health', 'weapons', 'buses']) add(name, 'xz');
    for (const name of ['ramps', 'bridges']) add(name, 'xyzxyz');
    plan.land.pits.push(...shifted(b.pits, 'xzxz', at).map(([x0, z0, x1, z1, deep]) => ({ x0, z0, x1, z1, deep })));
    plan.perches.bars.push(...shifted(b.bars, 'xzxz', at).map((row) => bar(...row)));
    plan.perches.ropes.push(...(b.ropes ?? []).map(([x, y, z, long]) => rope(x + at.x, y, z + at.z, long)));
    plan.rides.push(...(b.rides ?? []).map((ride) => ({ y: 0, ...ride, x: ride.x + at.x, z: ride.z + at.z })));
    if (b.ferris) plan.ferris = { x: b.ferris[0] + at.x, z: b.ferris[1] + at.z };
    plan.towers.push(...new Set(b.buildings.map((row) => row[6]).filter((name) => name.startsWith('tower-'))));
  });
  return plan;
}

const { PI } = Math;

/** Where people stand, which belongs to the city as a whole. */
const PEOPLE = {
  // Where fighters start: [x, z, facing]. Each is a hundred metres from its neighbours.
  starts: [
    [50, 100, -PI / 2], [-50, 100, PI / 2], [50, -100, -PI / 2], [-50, -100, PI / 2], [50, 0, -PI / 2],
    [-50, 0, PI / 2],
  ],
  spawn: { x: -50, z: -138, yaw: 0 },
  // Practice dummies: [x, z, facing], the last with what they fight back with, and [x, y, z, facing] on walls.
  homes: [[-53, -112, 3.1], [-46, -104, 3.1], [-51, -94, 3.4], [-54, -78, 3], [-46, -60, 3.1], [-100, -79, 0.5],
    [-20, -100, -1.6], [-66, -44, 2.4]],
  sparring: [[-50, -70, PI, 'swing'], [-44, -88, PI, 'swing'], [-56, -124, PI / 2, 'pitch'], [-40, -50, -2, 'pitch']],
  walls: [[-65.5, 7, -75, 1, 0], [-34, 9, -120, -1, 0]],
};

export const CITY_LAYOUT = { ...layOut(), ...PEOPLE };
