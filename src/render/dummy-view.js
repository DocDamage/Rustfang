// Practice dummies: scrapyard sandbags on spikes, all drawn in one call.
import { Color, Euler, Group, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { ARENA } from '../config/arena.js';
import { DUMMY } from '../config/dummies.js';
import { clamp01, damp, lerp } from '../core/maths.js';
import { DUMMY_COLORS, DUMMY_PIECES, FAR_DUMMY_PIECES } from './dummy-model.js';
import { createMachineMaterial } from './machine-material.js';
import { buildPieces } from './shapes.js';

const matrix = new Matrix4();
const pos = new Vector3();
const size = new Vector3();
const quat = new Quaternion();
const euler = new Euler(0, 0, 0, 'YXZ');
const tilt = new Quaternion();
const axis = new Vector3();
const color = new Color();

export function createDummyView(skins) {
  const root = new Group();
  const material = createMachineMaterial(skins.map);
  const [close, far] = [DUMMY_PIECES, FAR_DUMMY_PIECES].map((pieces) => {
    const mesh = new InstancedMesh(buildPieces(pieces, DUMMY_COLORS, skins.layerOf), material, ARENA.dummies);
    mesh.count = 0;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    for (let i = 0; i < ARENA.dummies; i++) mesh.setColorAt(i, color.setScalar(1));
    root.add(mesh);
    return mesh;
  });
  let dummies = [];
  let looks = [];

  function update(d, look, i, alpha, dt, now, eye) {
    if (d.kickAt !== look.kick) {
      look.kick = d.kickAt;
      const speed = Math.hypot(d.kickX, d.kickZ) || 1;
      look.axisX = d.kickZ / speed;
      look.axisZ = -d.kickX / speed;
      look.leanSpeed += 9 + Math.min(9, speed * 0.3);
    }
    look.leanSpeed += (-look.lean * 190 - look.leanSpeed * 9) * dt;
    look.lean += look.leanSpeed * dt;
    const flying = d.state === 'air' || d.state === 'held';
    if (d.state === 'air') look.tumble += d.stop > 0 ? 0 : (4 + Math.hypot(d.body.vx, d.body.vz) * 0.16) * dt;
    else look.tumble *= 1 - damp(d.state === 'down' ? 4 : 16, dt);
    look.pop = lerp(look.pop, d.state === 'gone' ? 0 : 1, d.state === 'gone' ? 1 : damp(12, dt));
    // Leans back while winding up, then throws its weight into the blow.
    const wind = d.spar ? d.spar.wind * -0.42 + (d.spar.hit > 0 ? 1.1 : 0) : 0;
    look.wind += (wind - look.wind) * damp(wind > look.wind ? 40 : 14, dt);
    const angle = look.lean + (flying ? look.tumble : look.tumble % (Math.PI * 2));
    axis.set(look.axisX, 0, look.axisZ);
    tilt.setFromAxisAngle(axis, angle);
    quat.setFromEuler(euler.set(look.wind, d.yaw, 0)).premultiply(tilt);
    const { prev, body } = d;
    const shake = d.stop > 0 ? Math.sin(now * 160 + i) * 0.12 : 0;
    const middle = DUMMY.height * 0.5 * clamp01(Math.abs(look.tumble));
    pos.set(0, -middle, 0).applyQuaternion(quat);
    pos.x += lerp(prev.x, body.x, alpha) + shake;
    pos.y += lerp(prev.y, body.y, alpha) + middle;
    pos.z += lerp(prev.z, body.z, alpha) + shake;
    matrix.compose(pos, quat, size.setScalar(Math.max(0.0001, look.pop)));
    const mesh = Math.hypot(body.x - eye.x, body.z - eye.z) < DUMMY.closeUp ? close : far;
    const slot = mesh.count++;
    mesh.setMatrixAt(slot, matrix);
    const glow = 1 + clamp01(1 - (now - d.hurtAt) / 0.13) * 2.4;
    // Sparring dummies heat up as their blow comes.
    const heat = d.spar ? d.spar.wind * d.spar.wind : 0;
    mesh.setColorAt(slot, color.setRGB(glow + heat * 1.6, glow + heat * 0.25, glow - heat * 0.4));
  }

  return {
    root,
    /** Draws a new set of dummies from now on. */
    show(list) {
      dummies = list;
      looks = list.map(() => ({ lean: 0, leanSpeed: 0, tumble: 0, axisX: 1, axisZ: 0, pop: 1, kick: 0, wind: 0 }));
    },
    /** Dummies further than a few car lengths from `eye` are drawn in less detail. */
    update(alpha, dt, now, eye) {
      close.count = 0;
      far.count = 0;
      for (let i = 0; i < dummies.length; i++) update(dummies[i], looks[i], i, alpha, dt, now, eye);
      for (const mesh of [close, far]) {
        mesh.instanceMatrix.needsUpdate = true;
        mesh.instanceColor.needsUpdate = true;
      }
    },
  };
}
