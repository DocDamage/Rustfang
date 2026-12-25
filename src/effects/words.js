// Hand-lettered sounds that hang in the street behind whatever made them. Only the biggest moments get one.
import {
  CanvasTexture, DoubleSide, Mesh, MeshBasicMaterial, PlaneGeometry, Quaternion, SRGBColorSpace, Vector3,
} from 'three';
import { WORDS as RULES } from '../config/effects.js';
import { MARK } from '../config/ink.js';
import { clamp } from '../core/maths.js';
import { burst, lengthOf, letter } from '../lettering/letter.js';
import { inked } from '../render/ink/shared.js';

// word: [fill, burst behind it or none, how it bends, how it grows]
const LOOKS = {
  'KRANG!': ['#ffc62e', null, 0.1, 0.18],
  'WHAM!': ['#ff7a1a', '#fff1c9', 0.14, 0],
  'BOOM!': ['#ff5a1f', '#ffd24a', 0.22, 0.05],
  'KAPOW!': ['#ffc62e', '#ff5a1f', 0.18, 0],
  'WHOOSH!': ['#cfe9f5', null, 0.05, 0.32],
  'CLANG!': ['#e9e2cf', null, 0.1, -0.14],
  'KRUNCH!': ['#ff8a1c', null, 0.12, -0.12],
  'BOING!': ['#ff9fcf', null, 0.3, 0],
  'FWIP!': ['#e9e2cf', null, 0.04, 0.3],
  'VROOM!': ['#ffc62e', null, 0.02, 0.36],
  'SKRAANG!': ['#cfe9f5', '#7c5f9e', 0.12, 0.1],
  'KRAKOOM!': ['#ff5a1f', '#ffd24a', 0.2, 0.1],
  'SPLOOSH!': ['#8fd0e8', null, 0.24, 0.1],
  'SPLAT!': ['#e0402e', '#f2ecd8', 0.08, 0.12],
};
const NAMES = Object.keys(LOOKS);
const WIDE = 768;
const TALL = 384;
const COLUMNS = 2;
const ROWS = NAMES.length / COLUMNS;
const { pool: POOL, least, life: LIFE, quiet: QUIET, behind } = RULES;

const away = new Vector3();
const tilt = new Quaternion();
const AHEAD = new Vector3(0, 0, 1);
const UP = new Vector3(0, 1, 0);

function drawWord(c, word, i) {
  const [fill, back, arc, swell] = LOOKS[word];
  c.save();
  c.translate((i % COLUMNS + 0.5) * WIDE, (Math.floor(i / COLUMNS) + 0.5) * TALL);
  if (back) burst(c, WIDE * 0.49, TALL * 0.48, 17, i + 3, back);
  c.transform(1, -0.07, -0.13, 1, 0, 0);
  const size = Math.min(back ? 150 : 178, (WIDE * (back ? 0.72 : 0.84)) / lengthOf(word));
  letter(c, word, { size, fill, arc, swell, seed: i + 5 });
  c.restore();
}

function drawAtlas() {
  const canvas = document.createElement('canvas');
  canvas.width = WIDE * COLUMNS;
  canvas.height = TALL * ROWS;
  const c = canvas.getContext('2d');
  NAMES.forEach((word, i) => drawWord(c, word, i));
  return canvas;
}

export function createWords(scene) {
  const canvas = drawAtlas();
  const card = new PlaneGeometry(1, TALL / WIDE);
  const items = Array.from({ length: POOL }, () => {
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    map.repeat.set(1 / COLUMNS, 1 / ROWS);
    // Drawn over the buildings but under the machines, so a fight is never hidden behind its own noise.
    const mesh = new Mesh(card, inked(new MeshBasicMaterial({ map, depthTest: false, depthWrite: false, alphaTest: 0.5,
      fog: false, side: DoubleSide }), { mark: MARK.plain, line: 0 }));
    mesh.renderOrder = 1;
    mesh.visible = false;
    scene.add(mesh);
    return { mesh, life: 0, size: 1, wide: 0, roll: 0, fresh: false };
  });
  let next = 0;
  let quiet = 0;

  return {
    /** `size` is the share of the view it fills as it appears. Small moments stay silent. */
    say(word, x, y, z, size = 0.2, roll = 0) {
      if (size < least || (quiet > 0 && size < 0.32)) return;
      quiet = QUIET;
      const i = NAMES.indexOf(word);
      const item = items[next];
      next = (next + 1) % items.length;
      item.mesh.material.map.offset.set((i % COLUMNS) / COLUMNS, 1 - (Math.floor(i / COLUMNS) + 1) / ROWS);
      item.mesh.position.set(x, y, z);
      Object.assign(item, { life: LIFE, size, roll, fresh: true });
    },
    update(dt, camera) {
      quiet -= dt;
      for (const item of items) {
        const { mesh } = item;
        item.life -= dt;
        mesh.visible = item.life > 0;
        if (!mesh.visible) continue;
        if (item.fresh) {
          // It takes its place in the world here and then stays there.
          item.fresh = false;
          away.subVectors(mesh.position, camera.position);
          item.wide = Math.max(7, away.length()) * item.size * 1.75;
          mesh.position.addScaledVector(away.normalize(), behind);
          mesh.position.y += item.wide * 0.12;
          mesh.position.project(camera);
          // Kept whole on the screen, clear of the radar.
          const half = (item.size * 0.96) / Math.tan((camera.fov * Math.PI) / 360);
          const [sideways, up] = [Math.max(0, 0.78 - half / camera.aspect), Math.max(0, 0.86 - half / 2)];
          mesh.position.set(clamp(mesh.position.x, -sideways, sideways), clamp(mesh.position.y, -up, up),
            mesh.position.z).unproject(camera);
          mesh.quaternion.copy(camera.quaternion).multiply(tilt.setFromAxisAngle(UP, item.roll > 0 ? 0.36 : -0.36))
            .multiply(tilt.setFromAxisAngle(AHEAD, item.roll));
        }
        const k = 1 - item.life / LIFE;
        const frame = Math.floor(k * LIFE * 14);
        const pop = frame === 0 ? 0.62 : frame === 1 ? 1.24 : frame === 2 ? 0.95 : 1;
        const shake = k < 0.45 ? 1 + ((frame * 7) % 3 - 1) * 0.02 : 1;
        const gone = k > 0.86 ? 1 - (k - 0.86) / 0.14 : 1;
        mesh.scale.set(item.wide * pop * shake, item.wide * pop * shake * gone, 1);
      }
    },
  };
}
