// Ink thrown up behind the machines: speed lines while one changes shape, a burst when its parts lock, and two splashes
// in two colours that meet while fighters are locked together.
import { CanvasTexture, DoubleSide, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, Vector3 } from 'three';
import { BACKDROP } from '../config/effects.js';
import { MARK } from '../config/ink.js';
import { createRng } from '../core/rng.js';
import { traceSplat } from '../lettering/splat.js';
import { inked } from '../render/ink/shared.js';
import { createPool } from './pool.js';

const CELL = 512;
const ACROSS = 3;
const DOWN = 3;
const LINES = 0; // first drawing of each kind; there are three of each
const BURST = 3;
const WAVE = 6;
const INK = '#17131c';
const right = new Vector3();

/** Strokes that all point at the middle, fat outside and gone before they reach it. */
function drawLines(c, rng) {
  for (let i = 0; i < 58; i++) {
    const a = rng.range(0, Math.PI * 2);
    const [near, far] = [rng.range(96, 150), rng.range(205, 252)];
    const wide = rng.range(0.008, 0.03);
    c.fillStyle = rng.next() < 0.3 ? '#fff' : INK;
    c.beginPath();
    c.moveTo(Math.cos(a) * near, Math.sin(a) * near);
    c.lineTo(Math.cos(a - wide) * far, Math.sin(a - wide) * far);
    c.lineTo(Math.cos(a + wide) * far * 0.97, Math.sin(a + wide) * far * 0.97);
    c.fill();
  }
}

/** Black ink with the machine's own colour inside it. */
function drawBurst(c, rng, i) {
  c.save();
  traceSplat(c, 104, rng, { arms: 17, reach: 2.3, drops: 14 });
  c.fillStyle = INK;
  c.fill();
  c.restore();
  c.rotate(i);
  traceSplat(c, 78, rng, { arms: 11, reach: 1.9, drops: 5 });
  c.fillStyle = '#fff';
  c.fill();
}

/** A wave of ink rushing to the right, edged in black. */
function drawWave(c, rng) {
  const lobes = Array.from({ length: 8 }, (_, i) => {
    const y = -160 + i * 46;
    return [70 + Math.cos((i - 3.5) * 0.42) * 100 + rng.range(-24, 24), y, rng.range(24, 44)];
  });
  // Its back end is a fan of ragged streaks.
  const tail = Array.from({ length: 11 }, (_, i) => (
    [i % 2 ? rng.range(-150, -70) : rng.range(-246, -196), 78 - i * 14.6 + rng.range(-4, 4)]));
  const trace = (grow) => {
    c.beginPath();
    c.moveTo(-205, -76 - grow);
    c.quadraticCurveTo(-60, -170 - grow, lobes[0][0], lobes[0][1] - grow);
    for (const [x, y] of lobes) c.lineTo(x + grow, y);
    c.lineTo(lobes.at(-1)[0], lobes.at(-1)[1] + grow);
    c.quadraticCurveTo(-60, 190 + grow, -205, 86 + grow);
    for (const [x, y] of tail) c.lineTo(x - grow * (x < -180 ? 1.6 : 0.4), y);
    c.closePath();
    for (const [x, y, r] of lobes) {
      c.moveTo(x + r + grow, y);
      c.arc(x, y, r + grow, 0, 7);
    }
  };
  trace(13);
  c.fillStyle = INK;
  c.fill();
  trace(0);
  c.fillStyle = '#fff';
  c.fill();
  for (let i = 0; i < 16; i++) {
    const r = rng.range(5, 19);
    const [x, y] = [rng.range(190, 238), rng.range(-200, 200)];
    for (const [grow, color] of [[6, INK], [0, '#fff']]) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(x, y, r + grow, 0, 7);
      c.fill();
    }
  }
  c.strokeStyle = INK;
  c.lineCap = 'round';
  for (let i = 0; i < 13; i++) {
    const y = rng.range(-120, 130);
    c.lineWidth = rng.range(4, 11);
    c.beginPath();
    c.moveTo(-236, y * 0.5);
    c.quadraticCurveTo(-60, y * 1.1, rng.range(10, 110), y * 1.15);
    c.stroke();
  }
}

function drawSheet() {
  const rng = createRng(52);
  const el = document.createElement('canvas');
  Object.assign(el, { width: CELL * ACROSS, height: CELL * DOWN });
  const c = el.getContext('2d');
  [drawLines, drawBurst, drawWave].forEach((draw, row) => {
    for (let i = 0; i < ACROSS; i++) {
      c.save();
      c.translate((i + 0.5) * CELL, (row + 0.5) * CELL);
      draw(c, rng, i);
      c.restore();
    }
  });
  const map = new CanvasTexture(el);
  map.colorSpace = SRGBColorSpace;
  return map;
}

function sheetMaterial() {
  const material = new MeshBasicMaterial({ map: drawSheet(), alphaTest: 0.5, depthTest: false, depthWrite: false,
    side: DoubleSide, fog: false });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = `attribute float cell;\n${shader.vertexShader}`.replace('#include <uv_vertex>', `
      #include <uv_vertex>
      vMapUv = (vec2(mod(cell, 3.0), 2.0 - floor(cell / 3.0)) + uv) / 3.0;`);
  };
  material.customProgramCacheKey = () => 'backdrop';
  return inked(material, { mark: MARK.plain, line: 0 });
}

const SIZE = {
  [LINES]: (k, frame) => 0.92 + 0.12 * (frame % 3),
  [BURST]: (k, frame) => (frame === 0 ? 0.6 : frame === 1 ? 1.15 : 1) * Math.min(1, k * 4),
  [WAVE]: (k, frame) => (0.96 + 0.05 * (frame % 3)) * Math.min(1, k * 6),
};

export function createBackdrops(scene) {
  const pool = createPool(new PlaneGeometry(1, 1), sheetMaterial(), BACKDROP.pool, { aim: 'eye', shy: false,
    hold: BACKDROP.hold,
    shape(k, b, s) {
      const wide = b.size * SIZE[b.kind](k, b.frame - b.first);
      s.set(wide * b.flipped, wide, 1);
    },
    cell: (k, b) => b.kind + (b.frame % ACROSS) });
  pool.mesh.renderOrder = 0.4; // over the city, under stars, words and machines
  scene.add(pool.mesh);
  const follows = []; // { bit, spot() } for whatever has to stay with somebody

  function put(kind, x, y, z, size, span, hex, turn = 0) {
    const bit = pool.take(hex, x, y, z, size, span);
    return Object.assign(bit, { kind, turn, spin: 0, flipped: 1, first: bit.frame });
  }

  return {
    /** Lines rushing in on a machine; `where(out)` says where it is. */
    lines(where, size, span, hex) {
      const bit = put(LINES, 0, 0, 0, size, span, hex);
      where(bit);
      follows.push({ bit, until: () => bit.life <= 0, move: () => where(bit) });
    },
    burst(x, y, z, size, hex, turn = 0) {
      put(BURST, x, y, z, size, BACKDROP.burst, hex, turn);
    },
    /** Two waves that slam into each other between `a` and `b` and stay for as long as `still()` says. */
    clash(a, b, still) {
      const bits = [a, b].map((f) => put(WAVE, 0, 0, 0, BACKDROP.wave, 9, f.def.signature));
      let time = 0;
      follows.push({
        until: () => !still(),
        end: () => { for (const bit of bits) bit.life = Math.min(bit.life, 0.1); },
        move(dt, camera) {
          time += dt;
          right.set(1, 0, 0).applyQuaternion(camera.quaternion);
          const side = (a.body.x - b.body.x) * right.x + (a.body.z - b.body.z) * right.z > 0 ? 1 : -1;
          const apart = BACKDROP.wave * (0.36 + 0.5 * Math.max(0, 1 - time / 0.12)) + Math.sin(time * 40) * 0.16;
          const [x, y, z] = [(a.body.x + b.body.x) / 2, a.body.y + 2.6, (a.body.z + b.body.z) / 2];
          bits.forEach((bit, i) => {
            const way = i ? -side : side;
            Object.assign(bit, { x: x + right.x * apart * way, y, z: z + right.z * apart * way, flipped: -way });
          });
        },
      });
    },
    update(dt, camera) {
      for (let i = follows.length - 1; i >= 0; i--) {
        const f = follows[i];
        if (f.until()) {
          f.end?.();
          follows.splice(i, 1);
        } else f.move(dt, camera);
      }
      pool.update(dt, camera);
    },
  };
}
