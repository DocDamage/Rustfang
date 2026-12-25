// Repeating grit for the road surface, painted in code.
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';
import { createRng } from '../core/rng.js';

const SIZE = 256;

export function gritTexture(seed, dark, light) {
  const el = document.createElement('canvas');
  el.width = SIZE;
  el.height = SIZE;
  const c = el.getContext('2d');
  const rng = createRng(seed);
  c.fillStyle = '#ffffff';
  c.fillRect(0, 0, SIZE, SIZE);
  for (let i = 0; i < 900; i++) {
    c.fillStyle = rng.next() < 0.5 ? dark : light;
    const size = rng.range(1, 4);
    c.fillRect(rng.range(0, SIZE), rng.range(0, SIZE), size, size);
  }
  for (let i = 0; i < 7; i++) {
    c.fillStyle = '#0000000f';
    c.beginPath();
    c.ellipse(rng.range(20, 236), rng.range(20, 236), rng.range(10, 40), rng.range(8, 22), rng.range(0, 3), 0, 7);
    c.fill();
  }
  const map = new CanvasTexture(el);
  map.wrapS = RepeatWrapping;
  map.wrapT = RepeatWrapping;
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}
