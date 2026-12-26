// One painted sheet per venue. Signs face traffic on both sides of the gantry.
import { CanvasTexture, DoubleSide, Mesh, MeshBasicMaterial, SRGBColorSpace } from 'three';
import { createRng } from '../../core/rng.js';
import { station } from '../../config/track.js';
import { inked } from '../ink/shared.js';
import { createMeshBuilder } from './mesh-builder.js';

const CREAM = '#fff0be';
const BLACK = '#2b202d';
const GOLD = '#ffb02c';
const RED = '#ba291c';
const TEAL = '#0d5763';

function crowd(c, rng) {
  c.fillStyle = BLACK;
  c.fillRect(0, 0, 1024, 256);
  for (let row = 0; row < 6; row++) {
    for (let i = 0; i < 43; i++) {
      const x = i * 24 + rng.range(-4, 4);
      const y = 9 + row * 43 + rng.range(-5, 6);
      c.fillStyle = rng.pick(['#a47149', '#cb9e7c', '#ffe2a2', '#dd8a52']);
      c.fillRect(x + 3, y, 14, 17);
      c.fillStyle = BLACK;
      c.fillRect(x + 2, y, 15, 5);
      c.fillRect(x + 6, y + 8, 11, 2);
      c.fillStyle = rng.pick(['#651929', '#4b5669', '#883846', '#277a83', '#b89b67', '#aa5533', '#f2c08d']);
      c.fillRect(x, y + 17, 20, 23);
      if (rng.next() < 0.35) c.fillRect(x + 16, y - 4, 5, 29);
    }
  }
}

function artwork(rome) {
  const el = document.createElement('canvas');
  el.width = el.height = 1024;
  const c = el.getContext('2d');
  const rng = createRng(86);
  crowd(c, rng);
  const words = rome ? ['BLOOD AND GLORY', 'VICTORIA', 'ARENA  •  XII']
    : ['WASTELAND GP', 'FULL THROTTLE', 'PIT LANE'];
  for (const [i, label] of words.entries()) {
    c.save();
    c.translate(0, 256 * (i + 1));
    c.fillStyle = [BLACK, RED, TEAL][i];
    c.fillRect(0, 0, 1024, 256);
    c.strokeStyle = i === 0 ? GOLD : CREAM;
    c.lineWidth = 9;
    c.strokeRect(12, 12, 1000, 232);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = rome ? 'bold 145px Georgia, serif' : '176px Rustfang, Impact, sans-serif';
    c.fillStyle = CREAM;
    c.fillText(label, 512, 142, 795);
    for (const s of [-1, 1]) {
      c.save();
      c.translate(512 + 444 * s, 128);
      c.rotate(Math.PI / 4);
      c.fillStyle = GOLD;
      c.fillRect(-25, -25, 50, 50);
      c.restore();
    }
    for (let j = 0; j < 800; j++) {
      c.fillStyle = '#3a1a2142';
      c.fillRect(rng.range(0, 1024), rng.range(0, 256), rng.range(1, 5), rng.range(0.5, 3));
    }
    c.restore();
  }
  const map = new CanvasTexture(el);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export function createBoards(rome) {
  const q = createMeshBuilder();
  const sign = (x, y, z, w, h, yaw, row, lean = 0) => {
    const a = Math.cos(yaw);
    const b = Math.sin(yaw);
    const corner = (s, k) => [x + s * w / 2 * a - b * k * lean, y + k * h / 2, z - b * s * w / 2 - a * k * lean];
    const uv = [0, 0.752 - row / 4, 1, 0.998 - row / 4];
    q.quad([corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)], 0xffffff, { uv });
  };
  if (rome) {
    for (let i = 1; i < 32; i++) {
      if (i % 8 === 0 || i === 1 || i === 31) continue;
      const a = i * Math.PI / 16;
      for (const j of [0, 1]) {
        const r = 103.5 + j * 8;
        sign(Math.sin(a) * r, 7.85 + j * 5, Math.cos(a) * (r - 11), 16.8, 4.6, a + Math.PI, 0, 1.3);
      }
    }
    sign(0, 36.5, 100, 26, 5.5, Math.PI, 1);
    for (let i = 1; i <= 3; i++) {
      const a = i * Math.PI / 2;
      sign(Math.sin(a) * 99, 21, Math.cos(a) * 88, 18, 4.3, a + Math.PI, i === 2 ? 3 : 2);
    }
  } else {
    for (const s of [-1, 1]) {
      for (const k of [-1, 1]) sign(-63 * s + k * 1.38, 19.7, s * 200, 29.9, 6.6, k * Math.PI / 2, 1);
      const yaw = s > 0 ? Math.PI : 0;
      for (let i = 0; i < 3; i++) {
        for (const x of [-15, 15]) sign(x, 13.5 + i * 7, s * (231 + i * 4), 29.9, 7, yaw, 0, 2);
      }
      sign(0, 32.2, 219 * s, 58, 4, yaw, 2);
      sign(s * 63, 8, s * -231.05, 28, 2, Math.PI + yaw, 3);
      for (const i of [22, 30, 46, 54]) {
        const p = station(i + (s > 0 ? 0 : 64), 38);
        sign(p.x, 3.2, p.z, 26, 5.3, p.yaw + Math.PI / 2, i % 3 === 0 ? 1 : 2);
      }
    }
  }
  const material = inked(new MeshBasicMaterial({ map: artwork(rome), side: DoubleSide }));
  return new Mesh(q.build(), material);
}
