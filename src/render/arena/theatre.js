// Four instanced batches per venue. Clearing a match reuses the buffers and forgets its actors.
import { BoxGeometry, Color, CylinderGeometry, Group, InstancedMesh, MeshBasicMaterial, Object3D } from 'three';
import { inked } from '../ink/shared.js';
import { extras } from './visitors.js';

const SAND = 0xd1a062;
const INK = 0x302430;
const BRASS = 0xffbc36;
const STONE = 0xd2b28c;
const BANNER = 0x921e39;
const RAD = Math.PI / 180;

function batch(root, capacity) {
  const mat = inked(new MeshBasicMaterial(), { line: 0.8 });
  const box = new InstancedMesh(new BoxGeometry(), mat, capacity);
  const round = new InstancedMesh(new CylinderGeometry(0.5, 0.5, 1, 12), mat, capacity);
  const color = new Color();
  const pose = new Object3D();
  for (const m of [box, round]) {
    m.frustumCulled = false;
    m.receiveShadow = true;
    m.count = 0;
    root.add(m);
  }
  function draw(x, y, z, w, h, l, hex, yaw = 0, tilt = 0, roll = 0, cylinder = false) {
    const m = cylinder ? round : box;
    if (m.count >= capacity) return;
    pose.position.set(x, y, z);
    pose.rotation.set(tilt, yaw, roll, 'YXZ');
    pose.scale.set(w, h, l);
    pose.updateMatrix();
    m.setMatrixAt(m.count, pose.matrix);
    m.setColorAt(m.count++, color.setHex(hex));
  }
  draw.clear = () => { box.count = round.count = 0; };
  draw.flush = () => {
    for (const m of [box, round]) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  };
  return draw;
}

function ring(draw, course, rome) {
  for (let i = 0; i < course.length; i++) {
    const p = course[i];
    const q = course[(i + 1) % course.length];
    const x = (p.x + q.x) / 2;
    const z = (p.z + q.z) / 2;
    const angle = Math.atan2(q.x - p.x, q.z - p.z);
    const length = Math.hypot(q.x - p.x, q.z - p.z);
    draw(x, 0.025, z, 16, 0.035, length * 1.13, rome ? 0xad7546 : 0x99522d, angle);
    for (const s of [-1, 1]) {
      const dx = s * Math.cos(angle);
      const dz = -s * Math.sin(angle);
      draw(x + dx * 7.8, 0.06, z + dz * 7.8, 0.65, 0.05, length, i % 2 ? BRASS : INK, angle);
      draw(x + dx * 2, 0.06, z + dz * 2, 0.48, 0.02, length * 0.9, 0x663d2d, angle);
    }
    draw(x, 0.07, z, 0.28, 0.02, 4, SAND, angle);
  }
}

function marble(draw) {
  for (let i = 0; i < 64; i++) {
    const a = i * Math.PI / 32;
    const x = Math.sin(a);
    const z = Math.cos(a);
    const at = (r, y, w, h, l, hue) => draw(x * r, y, z * (r - 11), w, h, l, hue, a);
    at(128, 13, 2.6, 26, 3, STONE);
    at(128, 25, 13, 4, 4, STONE);
    at(128, 27.5, 13, 1, 5, BRASS);
    at(128, 20, 4, 1.1, 4, 0x876449);
    at(128, 14.7, 13, 1.1, 4, 0x876449);
    if (i % 2 === 0) {
      at(125.5, 23, 4.8, 12, 0.32, BANNER);
      at(125.25, 23, 0.45, 9, 0.35, BRASS);
      at(125.2, 24, 3.6, 0.58, 0.4, BRASS);
    }
    if (i % 16 !== 0) {
      for (let j = 0; j < 5; j++) at(111 + j * 3, 10 + 1.24 * j, 10, 0.8, 2, j % 2 ? INK : 0x885433);
    }
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      draw(s * 33, 3.2, (i - 5.5) * 1.2, 0.26, 6.4, 0.26, INK);
    }
    draw(0, 8.04, s * 23, 12, 0.08, 6, INK);
    draw(s * 34, 8.1, 0, 5, 0.28, 5, 0x572b17, 0, 0, 0, true);
    draw(s * 7, 23, 114, 1, 14, 1, BRASS);
    draw(s * 20, 24, 109, 5, 14, 0.45, BANNER);
    draw(s * 20, 26, 108.6, 3.6, 3.6, 0.4, BRASS, 0, 0, Math.PI / 4);
  }
  draw(0, 27, 113.6, 9, 1, 1, BRASS);
}

function grandstand(draw) {
  for (const s of [-1, 1]) {
    for (let i = 0; i < 18; i++) {
      draw(s * 70, 0.05, i * 4 - 36, 3, 0.07, 2, i % 2 ? BRASS : INK, 0.32);
    }
    for (let i = 0; i < 9; i++) {
      draw(s * 124, 1.5, i * 6 - 20, 3.5, 3, 5.8, i % 2 ? 0x254b57 : 0x963722);
    }
    for (let i = 0; i < 7; i++) {
      draw(s * (70 + i * 5), 0.18, 50, 3, 0.36, 1.2, i % 2 ? INK : BRASS);
    }
    draw(s * 24, 6, -114, 1, 12, 1, INK);
    draw(s * 24, 6, -88, 1, 12, 1, INK);
    draw(s * 24, 12, -101, 1, 2, 27, BRASS);
    for (let i = 0; i < 13; i++) draw(s * 24, 12, -113 + i * 2, 1.2, 1.2, 1.2, i % 2 ? INK : 0xeee8d2);
  }
}

function moving(draw, world, items) {
  const { show: s, place } = world;
  const { rome, nodes, course } = place.show;
  const t = s.clock;
  const cycle = t % 12;
  const alert = cycle > 6 && cycle < 11 && s.enabled;
  for (const node of nodes) {
    const { x, y, z, r, h } = node.part.piece;
    const mesh = items[node.group]?.mesh;
    if (mesh) {
      mesh.visible = node.active;
      mesh.position.y = node.offset;
    }
    if (!node.active) continue;
    if (node.pending || s.target === node) draw(x, y + h + 2, z, 4, 4, 4, 0xf02b18, t * 3, 0, Math.PI / 4);
    switch (node.role) {
      case 'column':
        draw(x, y + h, z, 5, 1.1, 5, STONE);
        draw(x, y + h - 1, z, 4.5, 1, 4.5, BRASS);
        draw(x, y + 0.7, z, 5.3, 1.4, 5.3, STONE);
        break;
      case 'gate':
        draw(x, 4 + node.offset, z, 16, 6, 2.2, BANNER, r * RAD);
        draw(x, 4 + node.offset, z, 3.5, 3.5, 2.4, BRASS, r * RAD, 0, Math.PI / 4);
        break;
      case 'crane': {
        const swing = Math.sin(t) * 10;
        draw(x, 22, z, 3, 2, 26, BRASS);
        draw(x, 12, z + swing, 0.25, 19, 0.25, INK);
        draw(x, alert ? 2 : 8, z + swing, 6, 4, 6, alert ? 0xf25a15 : 0x485e62);
        break;
      }
      case 'scoreboard':
        draw(x, 23, z, 9, 7, 30, INK);
        for (let j = -3; j <= 3; j++) draw(x, 23, z + j * 4, 9.2, j % 2 ? 3 : 5, 2, BRASS);
        break;
      case 'fuel': draw(x, 3, z, 6, 13, 6, BANNER, 0, Math.PI / 2, 0, true); break;
    }
  }
  if (rome) {
    for (const k of [-1, 1]) {
      for (let i = -5; i <= 5; i += 2) {
        draw(i, 8.02, 23 * k, 0.6, alert && cycle > 9 ? 5 : 0.28, 0.6, alert ? 0xff531e : BRASS);
      }
      draw(k * 34, 8.3, 0, 3, alert ? 3 : 0.7, 3, alert ? 0xff6122 : BRASS, t);
    }
  }
  const goal = s.scores.get(world.hero);
  if (goal && ['Time trial', 'Chariot competition'].includes(s.mode)) {
    const p = course[goal.checkpoint];
    draw(p.x, 6 + Math.sin(t * 3), p.z, 2, 2, 2, 0x80f8bf, t, 0, Math.PI / 4);
  }
  for (const a of s.actors) if (a.active) extras(draw, a, t);
}

export function createTheatre(world) {
  const root = new Group();
  const still = batch(root, 1600);
  const live = batch(root, 720);
  return {
    root,
    show(plan) {
      root.visible = Boolean(plan.show);
      still.clear();
      live.clear();
      if (!plan.show) return;
      ring(still, plan.show.course, plan.show.rome);
      if (plan.show.rome) marble(still);
      else grandstand(still);
      still.flush();
    },
    update(items) {
      if (!world.show) return;
      live.clear();
      moving(live, world, items);
      live.flush();
    },
  };
}
