// The encounter owns the extra vault doors. Stock garage models keep their normal silhouette.
import {
  BoxGeometry, BufferGeometry, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial,
  MeshLambertMaterial, TorusGeometry,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const HONEY = 0xffbb46;
const VERMILION = 0xff4838;
const IVORY = 0xffefbb;
const OPEN = 0x8cf7ed;
const SHADE = 0x30212e;
const Q = Math.PI / 2;
const STEPS = 52;

const group = (parent) => {
  const node = new Group();
  parent.add(node);
  return node;
};

function add(parent, geometry, material, x = 0, y = 0, z = 0) {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function flat(color, opacity = 1) {
  return new MeshBasicMaterial({
    color, transparent: opacity < 1, depthWrite: opacity === 1, opacity, side: DoubleSide,
  });
}

// Combine repeating slats and bezels once. Only the groups turn during combat.
function bars(list) {
  const parts = list.map(([w, h, d, x, y, z, tilt = 0]) =>
    new BoxGeometry(w, h, d).rotateZ(tilt).translate(x, y, z));
  const merged = mergeGeometries(parts);
  for (const part of parts) part.dispose();
  return merged;
}

function vault(root) {
  const stand = group(root);
  const face = new MeshLambertMaterial({ color: SHADE });
  const rim = new MeshLambertMaterial({ color: HONEY });
  const seal = bars([
    [0.68, 0.071, 0.12, 0, 0.57, 0], [0.68, 0.071, 0.12, 0, -0.57, 0],
    [0.078, 1.15, 0.1, 0.33, 0, 0], [0.078, 1.15, 0.1, -0.33, 0, 0],
    [0.106, 0.34, 0.08, 0, -0.15, 0.13],
    [0.18, 0.18, 0.08, 0, 0.07, 0.13, Q * 0.5],
  ]);
  const slats = bars(Array.from({ length: 6 }, (_, i) => [0.61, 0.155, 0.12, 0, 0.44 - 0.176 * i, 0]));
  const steel = flat(IVORY);
  const bevel = new BufferGeometry();
  bevel.setAttribute('position', new Float32BufferAttribute([
    0.31, -0.58, 0, 0.51, -0.42, 0, 0.51, 0.67, 0,
    0.31, -0.58, 0, 0.51, 0.67, 0, 0.18, 0.58, 0,
    0.18, 0.58, 0, 0.51, 0.67, 0, 0.48, 0.86, 0,
  ], 3));
  const doors = [0, -1, 1].map((side) => {
    const hinge = group(stand);
    const door = group(hinge);
    add(door, seal, rim);
    add(door, slats, face);
    door.position.z = 2.05;
    const edge = add(door, bevel, steel);
    edge.scale.x = side || 1;
    return { hinge, door, edge, side };
  });
  const key = flat(OPEN);
  const lock = add(stand, new TorusGeometry(0.72, 0.064, 5, 24), key, 0, 2.99, 1.21);
  const clock = group(stand);
  const dot = new BoxGeometry(0.21, 0.124, 0.21);
  const marks = Array.from({ length: 12 }, (_, i) => {
    const yaw = i * Math.PI / 6;
    return add(clock, dot, key, Math.sin(yaw) * 2.49, 0.14, Math.cos(yaw) * 2.49);
  });

  return ({ boss, state: s, phase, elapsed, floor }) => {
    const { x, y, z } = boss.body;
    stand.position.set(x, y, z);
    stand.rotation.y = boss.yaw;
    const open = s.mode === 'open';
    lock.visible = clock.visible = open;
    if (open) {
      lock.scale.setScalar(1 + 0.06 * Math.sin(elapsed * 6));
      marks.forEach((mark, i) => { mark.visible = i / 12 < s.remaining; });
    }
    for (let i = 0; i < doors.length; i++) {
      const { hinge, door, edge, side } = doors[i];
      const paired = phase === 2 && side !== 0;
      hinge.visible = boss.armor > floor && (paired || (phase === 2 ? s.spokes === 3 : i < s.spokes));
      const fold = paired ? Math.min(1, elapsed / 0.72) : 0;
      const turning = paired && !open && (s.mode === 'warn' || s.mode === 'swing');
      const swing = turning ? s.sign * (2 * s.cut - s.wind) : 0;
      const angle = paired ? side * (0.55 + 0.29 * s.spokes / 3) + swing * 0.41
        : s.spokes === 2 ? (i ? -0.45 : 0.45) : side * 0.84;
      hinge.rotation.y = open ? Math.PI + side : angle;
      door.position.y = open ? 1.53 : 1.82 + 0.093 * Math.sin(elapsed * 2.6 + i);
      door.rotation.x = open ? Q * 0.84 : -0.23 + (turning ? s.cut * 1.24 : 0);
      door.rotation.z = fold * (-side * 0.45 + swing * 0.42);
      door.scale.set(1.28 - 0.56 * fold, 1.32 + 0.95 * fold, 1);
      edge.visible = paired && fold > 0.3;
    }
  };
}

// Each pair of vertices marks one spoke on the floor, measured from +Z like the simulation's yaw.
function fan(parent, color, opacity, inner, outer) {
  const points = new Float32Array((STEPS + 1) * 6);
  const index = [];
  for (let j = 0; j < STEPS * 2; j += 2) index.push(j, j + 1, j + 2, j + 1, j + 3, j + 2);
  const geometry = new BufferGeometry();
  const position = new Float32BufferAttribute(points, 3);
  geometry.setAttribute('position', position);
  geometry.setIndex(index);
  const area = add(parent, geometry, flat(color, opacity));
  area.frustumCulled = false;
  let previous = -1;
  return (arc) => {
    if (previous === arc) return;
    previous = arc;
    for (let i = 0; i <= STEPS; i++) {
      const theta = (2 * i / STEPS - 1) * arc;
      const x = Math.sin(theta);
      const z = Math.cos(theta);
      position.setXYZ(2 * i, inner * x, 0, inner * z);
      position.setXYZ(2 * i + 1, outer * x, 0, outer * z);
    }
    position.needsUpdate = true;
  };
}

function sweep(root) {
  const sector = group(root);
  const field = fan(sector, VERMILION, 0.31, 0.033, 1);
  const edge = fan(sector, HONEY, 0.92, 0.974, 1);
  const lines = [group(sector), group(sector)];
  const amber = flat(HONEY);
  const light = flat(IVORY);
  const line = new BoxGeometry(0.013, 0.043, 1);
  for (const side of lines) add(side, line, amber, 0, 0, 0.5);
  const blade = group(sector);
  const lower = add(blade, new BoxGeometry(0.028, 0.28, 0.96), light, 0, 1.15, 0.52);
  const upper = add(blade, new BoxGeometry(0.018, 0.34, 0.85), amber, 0, 1.49, 0.47);
  add(blade, new BoxGeometry(0.041, 0.082, 1), amber, 0, 0, 0.5);

  return (s, live) => {
    sector.visible = live && !s.shutter;
    if (!sector.visible) return;
    sector.position.set(s.x, s.floor + 0.12, s.z);
    sector.scale.set(s.range, 1, s.range);
    sector.rotation.y = s.yaw;
    field(s.arc);
    edge(s.arc);
    lines[0].rotation.y = -s.arc;
    lines[1].rotation.y = s.arc;
    const charging = s.mode === 'warn';
    blade.scale.z = charging ? 0.19 + 0.81 * s.wind : 1;
    blade.rotation.y = s.sign * (s.cut * 2 - 1) * s.arc;
    lower.position.y = charging ? 2.9 - s.wind * 1.75 : 1.15;
    upper.position.y = lower.position.y + 0.32;
  };
}

function shutter(root) {
  const lane = group(root);
  const ink = flat(VERMILION, 0.39);
  const gold = flat(HONEY);
  const white = flat(IVORY);
  const wood = new MeshLambertMaterial({ color: SHADE });
  const box = new BoxGeometry();
  const path = add(lane, box, ink);
  const sides = [-1, 1].map(() => add(lane, box, gold));
  const teeth = bars(Array.from({ length: 10 }, (_, i) => [-1, 1].map((sign) =>
    [3.18, 0.074, 0.21, sign * 1.42, 0.07, (i - 4.5) * 4.6, 0])).flat());
  add(lane, teeth, flat(HONEY, 0.82));
  const wall = group(lane);
  add(wall, bars(Array.from({ length: 5 }, (_, i) => [6.62, 0.42, 0.58, 0, 0.26 + i * 0.48, 0])), wood);
  add(wall, bars([-1, 1].map((sign) => [0.27, 2.54, 0.64, sign * 3.18, 1.23, 0])), gold);
  add(wall, box, white, 0, 2.49, 0).scale.set(6.7, 0.092, 0.68);

  return (s, live) => {
    lane.visible = live && s.shutter;
    if (!lane.visible) return;
    lane.position.set(s.x, s.floor + 0.088, s.z);
    lane.rotation.y = s.yaw;
    path.scale.set(s.width, 0.048, s.length);
    for (let i = 0; i < 2; i++) {
      sides[i].position.x = (i - 0.5) * s.width;
      sides[i].scale.set(0.135, 0.093, s.length);
    }
    wall.scale.y = 0.14 + 0.86 * s.wind;
    wall.position.z = (s.cut - 0.5) * s.sign * s.length;
  };
}

export function makeView(root) {
  const groupRoot = group(root);
  const armor = vault(groupRoot);
  const paintSweep = sweep(groupRoot);
  const paintLane = shutter(groupRoot);
  return (world, e) => {
    const s = e?.state;
    groupRoot.visible = Boolean(s?.mode && e.boss.alive && world.bout?.phase === 'fight');
    if (!groupRoot.visible) return;
    const live = s.mode === 'warn' || s.mode === 'swing';
    armor(e);
    paintSweep(s, live);
    paintLane(s, live);
  };
}
