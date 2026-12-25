// Builds a city from its plan: collision shapes, and a plain description that the renderer can draw.
import { FERRIS } from '../config/city.js';
import { createShaper } from '../arena/shaping.js';
import { PIECES, tidyPiece } from '../arena/pieces.js';
import { addBlock, addBox, addRamp, createColliders } from '../physics/colliders.js';
import { CITY } from '../config/city.js';
import { PAVEMENT_HEIGHT } from './layout.js';

const DECK = 1; // thickness of a road over a pit
const LOOSE = ['fuel', 'tent']; // round things that come down
const PYLON = 1.2;

function box(x0, y0, z0, x1, y1, z1, kind, style = 0) {
  return { x0, y0, z0, x1, y1, z1, kind, style };
}

/** Cuts small buildings into sections that can come down one at a time. */
function cutUp([x0, z0, x1, z1, h, style, name, sections = [1, 1]]) {
  const [across, deep] = sections;
  if (across * deep === 1) return [[x0, z0, x1, z1, h, style, name]];
  const w = (x1 - x0) / across;
  const d = (z1 - z0) / deep;
  return Array.from({ length: across * deep }, (_, i) => {
    const x = x0 + (i % across) * w;
    const z = z0 + Math.floor(i / across) * d;
    return [x, z, x + w, z + d, h, style, `${name}/${i}`];
  });
}

/** `plan` is a layout in world coordinates. Returns everything a match needs to know about the place. */
export function buildCity(plan) {
  const land = plan.land && { drops: new Float64Array(plan.land.drops.length), pits: plan.land.pits };
  const colliders = createColliders(plan.limit, land);
  const groups = []; // each group fades as one building
  const byName = new Map();
  const place = { kind: 'city', name: plan.name, plan, colliders, zones: [], parts: [], spawn: plan.spawn,
    perches: { bars: [...plan.perches.bars], ropes: [...plan.perches.ropes] }, homes: homesOf(plan),
    flares: plan.drums.filter((drum) => drum[4] === 'flare').map(([x, z, , h]) => ({ x, z, top: h + 1.2 })) };

  const groupFor = (name, style) => {
    if (name && byName.has(name)) return byName.get(name);
    const group = { id: groups.length, name, style, boxes: [], ramps: [] };
    groups.push(group);
    if (name) byName.set(name, group);
    return group;
  };

  const addSolid = (group, b) => {
    group.boxes.push(b);
    b.shape = addBox(colliders, b.x0, b.y0, b.z0, b.x1, b.y1, b.z1, group.id);
  };

  /** Eight-sided, out of four crossed blocks. */
  const addDrum = ([x, z, r, h, kind, name]) => {
    const group = groupFor(LOOSE.includes(kind) ? `${name}/0` : name, 0);
    const b = { ...box(x - r, 0, z - r, x + r, h, z + r, kind), round: { x, z, r } };
    group.boxes.push(b);
    const [hx, hz] = [r * Math.sin(Math.PI / 8), r * Math.cos(Math.PI / 8)];
    for (let i = 0; i < 4; i++) {
      const shape = addBlock(colliders, { x, z, y0: 0, y1: h, hx, hz, yaw: (i * Math.PI) / 4, group: group.id });
      b.shape ??= shape;
    }
  };

  for (const [x0, z0, x1, z1] of plan.pavements) {
    addSolid(groupFor('', 0), box(x0, 0, z0, x1, PAVEMENT_HEIGHT, z1, 'pavement'));
  }
  for (const [x0, z0, x1, z1, h, style, name] of plan.buildings.flatMap(cutUp)) {
    const group = groupFor(name, style);
    addSolid(group, box(x0, footOf(group, x0, z0, x1, z1), z0, x1, h, z1, 'building', style));
  }
  for (const [x0, z0, x1, z1, low, h, style, name] of plan.over) {
    addSolid(groupFor(name, style), box(x0, low, z0, x1, h, z1, 'building', style));
  }
  for (const drum of plan.drums) addDrum(drum);
  for (const [x0, z0, x1, z1, h] of plan.roof) {
    const host = roofUnder(groups, (x0 + x1) / 2, (z0 + z1) / 2);
    addSolid(host.group, box(x0, host.y, z0, x1, host.y + h, z1, h > 4 ? 'tank' : 'unit'));
  }
  for (const [x0, y0, z0, x1, y1, z1] of plan.bridges) {
    addSolid(groupFor('', 4), box(x0, y0, z0, x1, y1, z1, 'bridge', 4));
  }
  for (const [x0, z0, x1, z1, deep] of plan.quays) addSolid(groupFor('', 0), box(x0, -deep, z0, x1, 0, z1, 'quay'));
  for (const [x0, z0, x1, z1] of plan.decks) {
    addSolid(groupFor('', 0), box(x0, -DECK, z0, x1, PAVEMENT_HEIGHT, z1, 'deck'));
  }
  if (land) addFloodWall((b) => addSolid(groupFor('', 0), b));
  const cutNames = new Set(plan.buildings.filter((row) => row[7]).map((row) => row[6]));
  for (const [x0, y0, z0, x1, y1, z1, rise, name] of plan.ramps) {
    const loose = cutNames.has(name);
    const group = groupFor(loose ? '' : name, 0);
    group.loose = loose; // comes down with the section under it
    group.ramps.push({ x0, y0, z0, x1, y1, z1, rise });
    addRamp(colliders, x0, y0, z0, x1, y1, z1, rise, group.id);
  }
  if (plan.ferris) {
    const { x, z } = plan.ferris;
    const group = groupFor('ferris', 0);
    for (const side of [-1, 1]) {
      const [near, far] = [z + side * 3.6, z + side * 6].sort((a, b) => a - b);
      addSolid(group, box(x - PYLON, 0, near, x + PYLON, FERRIS.axle + 2, far, 'pylon'));
    }
    addSolid(group, box(x - PYLON, FERRIS.axle - 1.3, z - 3.6, x + PYLON, FERRIS.axle + 1.3, z + 3.6, 'pylon'));
    place.ferris = { x, z };
  }
  for (const raw of plan.rides) {
    const piece = tidyPiece(raw, CITY.reach);
    const group = groupFor('', 0);
    const shaper = createShaper(place, piece, group.id);
    PIECES[piece.k].build(shaper, piece);
    group.ride = shaper.part;
    place.parts.push(shaper.part);
  }
  for (const group of groups) measure(group);
  place.city = { colliders, groups };
  return place;
}

function homesOf({ homes, walls, sparring }) {
  return [
    ...homes.map(([x, z, yaw]) => ({ x, z, yaw })),
    ...walls.map(([x, y, z, nx, nz]) => ({ x, y, z, yaw: Math.atan2(nx, nz), wall: { nx, nz } })),
    ...sparring.map(([x, z, yaw, spar]) => ({ x, z, yaw, spar })),
  ];
}

/** The wall that keeps the water out, for now. */
function addFloodWall(add) {
  const { reach, wall } = CITY;
  const far = reach + 3;
  for (const side of [-1, 1]) {
    const [near, end] = side > 0 ? [reach, far] : [-far, -reach];
    add(box(near, -14, -far, end, wall, far, 'flood'));
    add(box(-reach, -14, near, reach, wall, end, 'flood'));
  }
}

/** A narrower box on top of a wider one starts at its roof. */
function footOf(group, x0, z0, x1, z1) {
  const under = group.boxes.filter((b) => b.x0 <= x0 && b.x1 >= x1 && b.z0 <= z0 && b.z1 >= z1);
  return Math.max(0, ...under.map((b) => b.y1));
}

function roofUnder(groups, x, z) {
  let best = null;
  for (const group of groups) {
    for (const b of group.boxes) {
      if (b.kind !== 'building' || x < b.x0 || x > b.x1 || z < b.z0 || z > b.z1) continue;
      if (!best || b.y1 > best.y) best = { group, y: b.y1 };
    }
  }
  return best;
}

/** Bounding box used for the camera's see-through test. */
function measure(group) {
  const all = [...group.boxes, ...group.ramps];
  if (group.ride) {
    all.push(...group.ride.blocks.map((b) => ({ x0: b.x - b.hx, x1: b.x + b.hx, y0: b.y0, y1: b.y1, z0: b.z - b.hz,
      z1: b.z + b.hz })), { x0: group.ride.piece.x, x1: group.ride.piece.x, y0: 0, y1: 0, z0: group.ride.piece.z,
      z1: group.ride.piece.z });
  }
  group.minX = Math.min(...all.map((b) => b.x0));
  group.minY = Math.min(...all.map((b) => b.y0));
  group.minZ = Math.min(...all.map((b) => b.z0));
  group.maxX = Math.max(...all.map((b) => b.x1));
  group.maxY = Math.max(...all.map((b) => b.y1));
  group.maxZ = Math.max(...all.map((b) => b.z1));
}
