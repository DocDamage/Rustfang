// Shock rings brushed onto the ground or a wall, and the comic stars that mark a hit.
import {
  BufferAttribute, BufferGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, Quaternion, Vector3,
} from 'three';
import { EFFECTS } from '../config/effects.js';
import { MARK } from '../config/ink.js';
import { createRng } from '../core/rng.js';
import { inked } from '../render/ink/shared.js';

const UP = new Vector3(0, 0, 1);
const normal = new Vector3();
const turn = new Quaternion();
const view = new Vector3();
const STAR_FORWARD = 0.9; // metres a small star sits in front of what was hit
const BIG = 4.5; // larger ones go behind every machine instead, and stop growing at MOST
const MOST = 7;
const AROUND = 44;

function starShape(points, inner, rng) {
  const rim = Array.from({ length: points * 2 }, (_, i) => {
    const a = ((i + rng.range(-0.25, 0.25)) / (points * 2)) * Math.PI * 2;
    const r = i % 2 ? inner * rng.range(0.85, 1.15) : rng.range(0.66, 1);
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
  const verts = rim.flatMap(([x, y], i) => {
    const [x1, y1] = rim[(i + 1) % rim.length];
    return [0, 0, 0, x, y, 0, x1, y1, 0];
  });
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(new Float32Array(verts), 3));
  return geo;
}

/** A band whose inner edge is ragged. `rim` runs from 0 inside to 1 outside, and the shader thins it as it spreads. */
function ringShape(rng) {
  const [position, rim, index] = [[], [], []];
  for (let i = 0; i <= AROUND; i++) {
    const a = ((i % AROUND) / AROUND) * Math.PI * 2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    position.push(c, s, 0, c, s, 0);
    rim.push(-rng.range(0.35, 1.2) * (i % 2 ? 1 : 0.55), rng.range(-0.06, 0.06));
    if (i < AROUND) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geo.setAttribute('rim', new BufferAttribute(new Float32Array(rim), 1));
  geo.setIndex(index);
  return geo;
}

function ringMaterial() {
  const material = new MeshBasicMaterial({ side: DoubleSide });
  const thick = { value: 1 };
  material.userData.thick = thick;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.thick = thick;
    shader.vertexShader = `attribute float rim;\nuniform float thick;\n${shader.vertexShader}`
      .replace('#include <begin_vertex>', 'vec3 transformed = position * (1.0 + rim * thick);');
  };
  material.customProgramCacheKey = () => 'ring';
  return inked(material, { mark: MARK.effects });
}

export function createRings(scene) {
  const rng = createRng(12);
  const band = ringShape(rng);
  const rings = Array.from({ length: EFFECTS.rings }, () => {
    const mesh = new Mesh(band, ringMaterial());
    return { mesh, life: 0, span: 1, size: 1 };
  });
  const outer = [0, 1, 2].map(() => starShape(9, 0.36, rng));
  const heart = [0, 1, 2].map(() => starShape(9, 0.2, rng));
  const pale = [true, false].map((depth) => inked(new MeshBasicMaterial({ color: EFFECTS.starHeart, depthTest: depth,
    depthWrite: depth }), { mark: MARK.effects + 4, line: depth ? 1 : 0 }));
  const stars = Array.from({ length: EFFECTS.stars }, () => {
    const mesh = new Group();
    const rim = new Mesh(outer[0], inked(new MeshBasicMaterial(), { mark: MARK.effects }));
    const core = new Mesh(heart[0], pale[0]);
    core.position.z = 0.02;
    core.scale.setScalar(0.66);
    mesh.add(rim, core);
    return { mesh, rim, core, life: 0, span: 1, size: 1, roll: 0, fresh: false, big: false };
  });
  for (const { mesh } of [...rings, ...stars]) {
    mesh.visible = false;
    mesh.traverse((part) => { part.renderOrder = 2; });
    scene.add(mesh);
  }
  let nextRing = 0;
  let nextStar = 0;

  function show(item, x, y, z, size, span) {
    Object.assign(item, { life: span, span, size });
    item.mesh.visible = true;
    item.mesh.position.set(x, y, z);
  }

  return {
    ring(x, y, z, nx, ny, nz, size, span, hex) {
      const item = rings[nextRing];
      nextRing = (nextRing + 1) % rings.length;
      show(item, x + nx * 0.08, y + ny * 0.08, z + nz * 0.08, size, span);
      item.mesh.material.color.setHex(hex);
      item.mesh.quaternion.copy(turn.setFromUnitVectors(UP, normal.set(nx, ny, nz)));
    },
    star(x, y, z, size, span, hex, roll) {
      const item = stars[nextStar];
      nextStar = (nextStar + 1) % stars.length;
      const big = size > BIG;
      item.rim.material.userData.ink.inkLine.value = big ? 0 : 1; // no lines from whatever they cover
      show(item, x, y, z, big ? Math.min(MOST, BIG + (size - BIG) * 0.4) : size, span);
      item.rim.material.color.setHex(hex);
      Object.assign(item.rim.material, { depthTest: !big, depthWrite: !big });
      item.core.material = pale[big ? 1 : 0];
      item.rim.renderOrder = big ? 0.5 : 2;
      item.core.renderOrder = big ? 0.6 : 2;
      item.big = big;
      item.roll = roll;
      item.fresh = true;
    },
    update(dt, camera) {
      for (const item of rings) {
        if (item.life <= 0) continue;
        item.life -= dt;
        const k = Math.max(0, item.life / item.span);
        item.mesh.visible = k > 0;
        item.mesh.scale.setScalar(0.3 + item.size * (1 - k * k));
        item.mesh.material.userData.thick.value = 0.3 * k * k + 0.015;
      }
      for (const item of stars) {
        if (item.life <= 0) continue;
        item.life -= dt;
        const k = Math.max(0, item.life / item.span);
        const { mesh } = item;
        mesh.visible = k > 0;
        // Three drawings, each a different size and turn.
        const frame = Math.floor((item.span - item.life) / EFFECTS.hold.star);
        item.rim.geometry = outer[frame % 3];
        item.core.geometry = heart[frame % 3];
        mesh.scale.setScalar(item.size * (frame === 0 ? 0.7 : 0.55 + 0.5 * Math.sin(k * Math.PI)));
        if (item.fresh && !item.big) {
          mesh.position.addScaledVector(view.subVectors(camera.position, mesh.position).normalize(), STAR_FORWARD);
        }
        item.fresh = false;
        mesh.quaternion.copy(camera.quaternion);
        mesh.rotateZ(item.roll + frame * 0.9);
      }
    },
  };
}
