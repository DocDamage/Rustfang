// Signs drawn on top of the existing floor. Only the simulation owns the live strip and its timing.
import {
  BoxGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, OctahedronGeometry, PlaneGeometry, RingGeometry,
  Shape, ShapeGeometry, TorusGeometry,
} from 'three';
import { HALF_ARC } from '../story/prismwrit.js';

const Q = Math.PI * 0.5;
const INK = 0x241a38;
const PAPER = 0xfff2c9;
const LAVENDER = 0xc592ff;
const HOT = 0xfa287f;
const OPEN = 0x5ffee1;
const RULES = [0x83e4ff, 0xffd375, LAVENDER];

function mesh(root, geometry, color, opacity = 1) {
  const material = new MeshBasicMaterial({
    color, side: DoubleSide, fog: false, transparent: opacity < 1, opacity, depthWrite: opacity === 1,
  });
  const object = new Mesh(geometry, material);
  root.add(object);
  return object;
}

function floor(root, geometry, color, opacity = 1) {
  const tile = mesh(root, geometry, color, opacity);
  tile.rotation.x = -Q;
  return tile;
}

// Dashed, dotted and solid rules are separate silhouettes, even on monochrome displays.
function rule(index) {
  const paths = [];
  const count = [1, 9, 19][index];
  for (let i = 0; i < count; i++) {
    const line = new Shape();
    const a = -i / count;
    const b = a - [1, 0.58, 0.25][index] / count;
    const w = index === 2 ? 0.34 : 0.183;
    line.moveTo(w, a);
    line.lineTo(-w, a);
    line.lineTo(-w, b);
    line.lineTo(w, b);
    line.closePath();
    paths.push(line);
  }
  return new ShapeGeometry(paths);
}

function strip(root, index) {
  const group = new Group();
  root.add(group);
  const base = floor(group, new PlaneGeometry(2, 1), LAVENDER, 0.22);
  base.position.z = 0.5;
  const stripe = floor(group, rule(index), PAPER);
  stripe.position.y = 0.042;
  const side = new Group();
  group.add(side);
  for (const sign of [-1, 1]) {
    for (const [x, w, color] of [[1, 0.089, INK], [0.98, 0.056, PAPER], [0.82, 0.062, HOT]]) {
      const line = floor(side, new PlaneGeometry(w, 1), color);
      line.position.set(sign * x, color === INK ? 0.014 : 0.026, 0.5);
    }
  }
  return (a, active, phase) => {
    group.visible = phase === 1 || active;
    if (!group.visible) return;
    group.position.x = (index - a.lane) * 7.15;
    group.scale.set(a.width, 1, a.range);
    stripe.material.color.setHex(phase === 1 ? RULES[index] : PAPER);
    base.material.color.setHex(active ? HOT : INK);
    base.material.opacity = active ? 0.42 : 0.26;
    side.visible = active;
  };
}

function marker(root) {
  const group = new Group();
  root.add(group);
  const gem = mesh(group, new OctahedronGeometry(0.475), PAPER);
  const crown = mesh(group, new TorusGeometry(0.647, 0.052, 4, 6), HOT);
  const halo = Array.from({ length: 3 }, (_, i) => {
    const ring = mesh(group, new TorusGeometry(2.554, 0.046, 4, 42, Math.PI * 1.52), i === 2 ? PAPER : LAVENDER);
    ring.position.y = -2.84;
    return ring;
  });
  return (b, t, open, tokens) => {
    group.position.set(b.x, b.y + 5.32, b.z);
    gem.rotation.y = t * 1.76;
    gem.scale.y = open ? 0.55 : 1.2;
    gem.material.color.setHex(open ? OPEN : PAPER);
    crown.rotation.set(Q, 0, t);
    crown.material.color.setHex(open ? OPEN : HOT);
    for (let i = 0; i < halo.length; i++) {
      halo[i].visible = !open && i <= tokens;
      halo[i].rotation.set(Q + 0.64 * Math.cos(t + i * 2.1), t * 0.72 + i * 2.1, t * 1.26);
    }
  };
}

function afterimage(root, lag) {
  const group = new Group();
  root.add(group);
  for (const sign of [-1, 1]) {
    const ring = mesh(group, new TorusGeometry(0.91, 0.055, 4, 16), LAVENDER, 0.48);
    ring.position.set(sign * 1.157, 3.63, -0.59);
    const blade = mesh(group, new BoxGeometry(0.124, 1.41, 0.135), PAPER, 0.36);
    blade.position.set(sign * 1.65, 1.588, 0.73);
    blade.rotation.z = sign * 0.47;
  }
  const plate = mesh(group, new OctahedronGeometry(0.73), LAVENDER, 0.23);
  plate.position.y = 3.11;
  plate.scale.y = 1.56;
  return (path, tick, b) => {
    const p = path?.[(tick - lag + 48) % 48];
    group.visible = p?.tick === tick - lag && Math.hypot(b.x - p.x, b.z - p.z) > 1.62;
    if (!group.visible) return;
    group.position.set(p.x, p.y, p.z);
    group.rotation.y = p.yaw;
  };
}

export function makeView(root) {
  const group = new Group();
  root.add(group);
  const telegraph = new Group();
  const lanes = new Group();
  const sector = new Group();
  group.add(telegraph);
  telegraph.add(lanes, sector);
  const marks = marker(group);
  const echoes = [afterimage(group, 8), afterimage(group, 17)];
  const strips = [0, 1, 2].map((i) => strip(lanes, i));
  const arrow = new Shape();
  arrow.moveTo(0, -1.8);
  arrow.lineTo(-1.64, 0.05);
  arrow.lineTo(0, -0.958);
  arrow.lineTo(1.64, 0.05);
  arrow.closePath();
  const head = floor(lanes, new ShapeGeometry(arrow), PAPER);
  const arc = (inner) => new RingGeometry(inner, 1, 36, 1, 3 * Q - HALF_ARC, 2 * HALF_ARC);
  const wash = floor(sector, arc(0.016), HOT, 0.48);
  const edge = floor(sector, arc(0.96), PAPER);
  const cut = floor(group, arc(0.872), PAPER, 0.9);
  edge.position.y = 0.04;
  const blade = mesh(sector, new BoxGeometry(0.043, 0.077, 1), PAPER);

  return (world, e) => {
    group.visible = e.boss.alive && world.bout?.phase === 'fight';
    if (!group.visible) return;
    const { state, boss } = e;
    const a = state.live;
    marks(boss.body, e.elapsed, state.mode === 'open', boss.tour.tokens);
    for (const echo of echoes) echo(state.path, world.tick, boss.body);
    const stroke = state.stroke;
    cut.visible = Boolean(stroke && e.elapsed - stroke.at < 0.24);
    if (cut.visible) {
      const age = (e.elapsed - stroke.at) / 0.24;
      cut.position.set(stroke.x, stroke.y + 1.85 - age, stroke.z);
      cut.rotation.set(-Q, stroke.angle, 0, 'YXZ');
      cut.material.opacity = 0.92 * (1 - age);
      cut.scale.setScalar(stroke.range * (0.69 + age * 0.37));
    }
    telegraph.visible = Boolean(a);
    if (!a) return;
    telegraph.position.set(a.x, a.y + 0.078, a.z);
    telegraph.rotation.y = a.angle;
    sector.visible = a.sweep;
    lanes.visible = !a.sweep;
    const fraction = state.mode === 'draw' ? Math.min(1, 1 - state.left / state.warn) : 1;
    if (a.sweep) {
      sector.scale.set(a.range, 1, a.range);
      const turn = (fraction * 2 - 1) * a.halfArc;
      blade.rotation.y = turn;
      blade.position.set(0.5 * Math.sin(turn), 0.089, 0.5 * Math.cos(turn));
      wash.material.opacity = 0.26 + 0.32 * fraction;
    } else {
      strips.forEach((paint, i) => paint(a, i === a.lane, e.phase));
      head.position.set(0, 0.067, (a.range - 1.8) * fraction);
    }
  };
}
