// Turns the groups of a city plan into geometry: buildings, bridges, tanks and tents.
import { BufferAttribute, BufferGeometry } from 'three';
import { drawBuilding } from '../building/building.js';
import { drawProp } from '../building/props.js';
import { drawRamp } from '../building/ramp.js';
import { drawDrum } from './drums.js';
import { deck, flood, pylon, quay } from './works.js';

const WORKS = { quay, deck, flood, pylon };
const homeOf = (group) => (group.name.includes('/') ? group.name.split('/')[0] : '');

/** The other sections of the same small building. */
export function joinedTo(group, groups) {
  const home = homeOf(group);
  return home ? groups.filter((g) => g !== group && homeOf(g) === home).map((g) => g.boxes[0]) : [];
}

export function drawGroup(q, group, joined = []) {
  for (const b of group.boxes) {
    if (b.kind === 'building') {
      drawBuilding(q, b, [...group.boxes.filter((o) => o.kind === 'building'), ...joined], joined);
    } else if (b.round) drawDrum(q, b);
    else if (WORKS[b.kind]) WORKS[b.kind](q, b);
    else drawProp(q, b);
  }
  for (const r of group.ramps) drawRamp(q, r);
}

/** What is left of a building on the page while it is thinned out. */
export function outlineOf(boxes) {
  const points = [];
  const line = (a, b) => points.push(...a, ...b);
  for (const { x0, x1, y0, y1, z0, z1 } of boxes) {
    for (const y of [y0, y1]) {
      line([x0, y, z0], [x1, y, z0]);
      line([x1, y, z0], [x1, y, z1]);
      line([x1, y, z1], [x0, y, z1]);
      line([x0, y, z1], [x0, y, z0]);
    }
    for (const x of [x0, x1]) for (const z of [z0, z1]) line([x, y0, z], [x, y1, z]);
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
  return geo;
}

const FADES = ['building', 'bridge', 'fuel', 'column', 'flare', 'tent', 'carousel', 'pylon'];
export const canFade = (group) => group.loose || Boolean(group.ride) || group.boxes.some((b) => FADES.includes(b.kind));
