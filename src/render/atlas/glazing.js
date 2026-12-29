import {CanvasTexture, LinearMipmapLinearFilter} from 'three';
import {BARS} from './windows.js';
import {UV} from './atlas.js';

// Glass coverage and interior light share a second, half-resolution atlas. Keep frames dry.
let cached;
export function glazingMap() {
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1024;
  const c = canvas.getContext('2d');
  c.fillStyle = '#000';
  c.fillRect(0, 0, 1024, 1024);
  function cell([u, v, s, t], paint) {
    c.setTransform((s - u) * 4, 0, 0, (t - v) * 4, u * 1024, (1 - t) * 1024);
    paint();
  }
  for (const [style, [vertical, horizontal]] of BARS.entries()) {
    for (let mood = 0; mood < 3; mood++) {
      cell(UV.window(style, mood), () => {
        c.fillStyle = mood === 2 ? '#ff0' : '#f00';
        c.fillRect(13, 13, 230, 230);
        c.fillStyle = '#000';
        for (const x of vertical) c.fillRect(256 * x - 6, 12, 12, 232);
        for (const y of horizontal) c.fillRect(12, 256 * y - 6, 232, 12);
      });
    }
  }
  c.fillStyle = '#df0000';
  for (const k of ['goods', 'diner']) cell(UV.shop(k), () => c.fillRect(9, 9, 238, 183));
  cell(UV.shop('door'), () => c.fillRect(60, 24, 136, 74));
  cell(UV.shop('glassDoor'), () => c.fillRect(12, 12, 232, 232));
  cached = new CanvasTexture(canvas);
  cached.minFilter = LinearMipmapLinearFilter;
  cached.anisotropy = 4;
  return cached;
}
