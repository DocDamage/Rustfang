// Four instanced batches per venue. Clearing a match reuses the buffers and forgets its actors.
import { BoxGeometry, Color, CylinderGeometry, Group, InstancedMesh, MeshLambertMaterial, Object3D } from 'three';
import { inked } from '../ink/shared.js';
import { createBoards } from './boards.js';
import { spectators } from './speedway-crowd.js';
import { raceWorks } from './race-works.js';
import { badlands } from './badlands.js';
import { grandstand } from './canyon.js';
import { marble } from './forum.js';
import { station } from '../../config/track.js';
import { extras } from './visitors.js';

const INK = 0x302430;
const BRASS = 0xffbc36;
const STONE = 0xd2b28c;
const BANNER = 0x921e39;
const RAD = Math.PI / 180;

function batch(root, capacity) {
  const mat = inked(new MeshLambertMaterial(), { line: 0.8 });
  const box = new InstancedMesh(new BoxGeometry(), mat, capacity);
  const round = new InstancedMesh(new CylinderGeometry(0.5, 0.5, 1, 12), mat, capacity);
  const color = new Color();
  const pose = new Object3D();
  for (const m of [box, round]) {
    m.frustumCulled = false;
    m.receiveShadow = true;
    m.castShadow = true;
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
      case 'bridge':
        if (Math.abs(z) === 136) {
          for (let i = -3; i <= 3; i++) draw(x + i * 4.2, 14, z, 4.2, 1.8, 22.4, i % 2 ? INK : BRASS);
        }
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
  if (s.event === 'night_race') {
    for (let i = 0; i < course.length; i++) {
      for (const s of [-1, 1]) {
        const { x, z } = station(i, s * 19);
        draw(x, 0.55, z, 0.38, 1.1, 0.38, s > 0 ? 0xffb324 : 0xa5ffed);
      }
    }
    for (const f of world.fighters) {
      if (!f.alive || f.form !== 'car') continue;
      const { x, y, z } = f.body;
      const a = Math.sin(f.yaw);
      const b = Math.cos(f.yaw);
      for (const side of [-0.7, 0.7]) {
        draw(x + 2.5 * a + b * side, y + 0.68, z + 2.5 * b - a * side, 0.48, 0.26, 0.25, 0xfff6bf, f.yaw);
      }
    }
  }
  const goal = s.scores.get(world.hero);
  if (goal && ['Time trial', 'Chariot competition'].includes(s.mode)) {
    const p = course[goal.checkpoint];
    const next=course[(goal.checkpoint+1)%course.length];
    const yaw=Math.atan2(next.x-p.x,next.z-p.z);
    const c=Math.cos(yaw),d=-Math.sin(yaw);
    for(const side of [-1,1]){
      const x=p.x+c*side*(rome?8:18),z=p.z+d*side*(rome?8:18);
      draw(x,.17,z,.82,.34,.82,0x34353a,yaw,0,0,true);
      draw(x,1.54,z,.125,2.76,.125,0x77787d,yaw,0,0,true);
      draw(x,2.62,z,1.06,1.36,.085,0x192321,yaw);
      for(const k of [-1,1])for(const j of [-1,1]){
        const off=k*.167;
        draw(x+c*off,2.62+j*.26,z+d*off,.49,.134,.114,0x76dfac,yaw,0,k*.76);
      }
    }
  }
  for (const a of s.actors) if (a.active) extras(draw, a, t);
}

export function createTheatre(world) {
  const root = new Group();
  const boards = new Map();
  const still = batch(root, 3400);
  const live = batch(root, 720);
  return {
    root,
    show(plan) {
      root.visible = Boolean(plan.show);
      still.clear();
      live.clear();
      if (!plan.show) return;
      if (!boards.has(plan.show.rome)) {
        const board = createBoards(plan.show.rome);
        if(!plan.show.rome)board.add(badlands(),raceWorks(),spectators());
        root.add(board);
        boards.set(plan.show.rome, board);
      }
      for (const [rome, mesh] of boards) mesh.visible = rome === plan.show.rome;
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
