// Goo stuck to walls and streets. Rain eats it away from the edges in, and on walls it runs downward as it goes.
import {
  CanvasTexture, Color, DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshLambertMaterial,
  PlaneGeometry, Quaternion, Vector3,
} from 'three';
import { GORE } from '../config/marks.js';
import { createRng } from '../core/rng.js';
import { traceSplat } from '../lettering/splat.js';
import { blockAt } from '../physics/land.js';
import { groundAt, wallBehind } from '../physics/queries.js';
import { inked } from '../render/ink/shared.js';
import { GOO } from '../render/machine-material.js';

const CELL = 256;
const ACROSS = 4;
const DOWN = 2;
const FLAT = 3; // drawings 0 to 2 lie on the ground, 3 to 6 hang on walls, and 7 is confetti
const PAPER = 7;
const EVERY = 0.2; // seconds between looks at how much has washed off
const CORNERS = [[1, 1], [-1, 1], [1, -1], [-1, -1]];
const FORWARD = new Vector3(0, 0, 1);
const matrix = new Matrix4();
const pos = new Vector3();
const size = new Vector3();
const quat = new Quaternion();
const roll = new Quaternion();
const facing = new Vector3();
const color = new Color();
const ground = { y: 0, slopeX: 0, slopeZ: 0 };

const TOP = `
flat varying vec2 vState;
varying vec2 vOn;
uniform float gooParty;
`;

/** Blurred, so that the shader can choose how much of each shape is left. */
function drawSheet() {
  const rng = createRng(9);
  const el = document.createElement('canvas');
  Object.assign(el, { width: CELL * ACROSS, height: CELL * DOWN });
  const c = el.getContext('2d');
  c.filter = 'blur(6px)';
  c.fillStyle = '#fff';
  c.strokeStyle = '#fff';
  c.lineCap = 'round';
  for (let i = 0; i < ACROSS * DOWN; i++) {
    c.save();
    c.translate((i % ACROSS + 0.5) * CELL, (Math.floor(i / ACROSS) + 0.5) * CELL);
    if (i === PAPER) {
      for (let n = 0; n < 34; n++) {
        const [a, r] = [rng.range(0, 6.3), Math.sqrt(rng.next()) * 105];
        c.save();
        c.translate(Math.cos(a) * r, Math.sin(a) * r);
        c.rotate(rng.range(0, 3));
        c.fillRect(-9, -7, 19, 14);
        c.restore();
      }
    } else {
      const wall = i >= FLAT;
      if (wall) c.translate(0, -42);
      traceSplat(c, wall ? 40 : 52, rng, { arms: wall ? 9 : 13, reach: wall ? 1.9 : 2 });
      c.fill();
      for (let n = 0; wall && n < 6; n++) {
        const x = rng.range(-34, 34);
        const y = rng.range(40, 150);
        c.lineWidth = rng.range(7, 13);
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x + rng.range(-2, 2), y);
        c.stroke();
        c.beginPath();
        c.arc(x, y, c.lineWidth * 0.8, 0, 7);
        c.fill();
      }
    }
    c.restore();
  }
  return new CanvasTexture(el);
}

function splatMaterial() {
  const material = new MeshLambertMaterial({ map: drawSheet(), polygonOffset: true, polygonOffsetFactor: -3,
    polygonOffsetUnits: -6 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, GOO);
    shader.vertexShader = `attribute vec2 state;\nflat varying vec2 vState;\nvarying vec2 vOn;\n${shader.vertexShader}`
      .replace('#include <uv_vertex>', `
        #include <uv_vertex>
        vState = state;
        vOn = uv;
        vMapUv = (vec2(mod(state.x, 4.0), 1.0 - floor(state.x / 4.0)) + uv) / vec2(4.0, 2.0);`);
    shader.fragmentShader = `${TOP}${shader.fragmentShader}`
      .replace('#include <map_fragment>', `
        float thick = texture2D(map, vMapUv).a;
        float left = mix(0.42, 1.0, vState.y * vState.y);
        thick -= (texture2D(inkNoise, vOn * 0.7 + vState.x * 0.21).a - 0.5) * 0.5 * vState.y;
        if (thick < left) discard;
        float rim = 1.0 - smoothstep(left + 0.1, left + 0.17, thick);
        float shine = smoothstep(0.8, 0.84, thick) * step(0.63, texture2D(inkNoise, vOn * 0.9 + 0.3).a)
          * (1.0 - vState.y);`)
      .replace('#include <color_fragment>', `
        #include <color_fragment>
        if (gooParty > 0.5) diffuseColor.rgb = 0.5 + 0.5 * cos(6.2832 * (floor(vOn.x * 9.0) * 0.37
          + floor(vOn.y * 9.0) * 0.61 + vec3(0.0, 0.33, 0.67)));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.8, 0.72), shine * 0.8);
        diffuseColor.rgb = mix(diffuseColor.rgb, inkPen, rim * 0.85);`);
  };
  material.customProgramCacheKey = () => 'splat';
  return inked(material);
}

/** `isThin(group)` tells whether a building is see-through right now. */
export function createSplats(scene, world, isThin) {
  const rng = createRng(63);
  const count = GORE.splats;
  const card = new PlaneGeometry(1, 1);
  const state = new InstancedBufferAttribute(new Float32Array(count * 2), 2);
  state.setUsage(DynamicDrawUsage);
  card.setAttribute('state', state);
  const mesh = new InstancedMesh(card, splatMaterial(), count);
  mesh.count = 0;
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  mesh.setColorAt(0, color.setHex(0xffffff));
  scene.add(mesh);
  const items = [];
  let next = 0;
  let wait = 0;

  function draw(i) {
    const it = items[i];
    const shown = it.age < 1 && !it.hidden;
    quat.setFromUnitVectors(FORWARD, facing.set(it.nx, it.ny, it.nz)).multiply(roll.setFromAxisAngle(FORWARD, it.roll));
    size.set(it.size, it.size * (it.ny ? 1 : 1 + it.age * 0.5), 1).multiplyScalar(shown ? 1 : 0);
    pos.set(it.x, it.y - (it.ny ? 0 : it.size * it.age * 0.25), it.z);
    mesh.setMatrixAt(i, matrix.compose(pos, quat, size));
    state.setXY(i, it.cell, it.age);
    mesh.instanceMatrix.needsUpdate = true;
    state.needsUpdate = true;
  }

  function add(x, y, z, nx, ny, nz, wide, hex, group) {
    const i = next;
    next = (next + 1) % count;
    const cell = GOO.gooParty.value ? PAPER : ny ? i % FLAT : FLAT + (i % (PAPER - FLAT));
    items[i] = { x, y, z, nx, ny, nz, size: wide, group, cell, age: 0, hidden: false,
      roll: ny ? rng.range(0, 6.3) : rng.range(-0.12, 0.12),
      dry: Boolean(world.ruin?.hulls.roomAt(x + nx, y + 0.5, z + nz)) };
    mesh.count = Math.max(mesh.count, i + 1);
    mesh.setColorAt(i, color.setHex(hex));
    mesh.instanceColor.needsUpdate = true;
    draw(i);
  }

  const wallAt = (it, along, up) => wallBehind(world.colliders, it.x + it.nx * 0.05 + it.nz * along, it.y + up,
    it.z + it.nz * 0.05 - it.nx * along, it.nx, it.nz, 0.3);

  /** Is what it stuck to still there? */
  function holds(it) {
    if (!it.ny) return Boolean(wallAt(it, 0, 0));
    return Math.abs(groundAt(world.colliders, it.x, it.z, it.y + 0.3, 0, 0.1, ground).y - it.y) < 0.25;
  }

  const splats = {
    /** On whatever is under a point, unless it slopes. */
    floor(x, y, z, wide, hex) {
      groundAt(world.colliders, x, z, y + 0.6, 0, 0.1, ground);
      if (ground.slopeX || ground.slopeZ || Math.abs(ground.y - y) > 1) return;
      const high = ground.y < 0.02 && world.place.kind === 'city' ? 0.02 : ground.y + 0.015;
      add(x, high, z, 0, 1, 0, wide, hex, -1);
    },
    /** On a wall, made smaller until it does not hang over an edge. */
    wall(x, y, z, nx, nz, wide, hex) {
      const it = { x, y, z, nx, nz };
      const shape = wallAt(it, 0, 0);
      if (!shape || shape.turned) return;
      let fit = wide;
      for (; fit > 0.5; fit *= 0.7) {
        const half = fit * 0.36;
        if (CORNERS.every(([a, b]) => wallAt(it, a * half, b * half))) break;
      }
      if (fit > 0.5) add(x + nx * 0.03, y, z + nz * 0.03, nx, 0, nz, fit, hex, shape.group);
    },
    /** Something near a point has just been broken: drops whatever has nothing left to stick to. */
    check() {
      items.forEach((it, i) => {
        if (it.age >= 1 || holds(it)) return;
        it.age = 1;
        draw(i);
      });
    },
    clear() {
      items.length = 0;
      mesh.count = 0;
      next = 0;
    },
    update(dt) {
      wait -= dt;
      if (wait > 0) return;
      wait = EVERY;
      items.forEach((it, i) => {
        if (it.age >= 1) return;
        it.age = Math.min(1, it.age + EVERY / (GORE.life * (it.dry ? GORE.indoors : 1)));
        it.hidden = it.group >= 0 && isThin(it.group);
        draw(i);
      });
    },
  };
  for (const name of ['breach', 'punch', 'smashed', 'fell', 'towerBreaks', 'towerFalls']) {
    world.events.on(name, () => splats.check());
  }
  world.events.on('blockFalls', ({ i }) => items.forEach((it, n) => {
    if (it.age >= 1 || blockAt(it.x, it.z) !== i) return;
    it.age = 1;
    draw(n);
  }));
  for (const name of ['place', 'bout']) world.events.on(name, () => splats.clear());
  return splats;
}
