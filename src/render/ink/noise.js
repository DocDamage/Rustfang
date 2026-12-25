// One small repeating picture of noise that everything hand-drawn leans on: r and g wander slowly for the wobble of the
// pen, b is paper fibre, and a is the pressure of the hand.
import { DataTexture, LinearFilter, RepeatWrapping, RGBAFormat } from 'three';
import { createRng } from '../../core/rng.js';
import { smooth } from '../../core/maths.js';

const SIZE = 256;

/** Smooth noise with `cells` bumps across, which meets itself at the edges. */
function layer(rng, cells) {
  const grid = Array.from({ length: cells * cells }, () => rng.next());
  const at = (x, y) => grid[(y % cells) * cells + (x % cells)];
  return (px, py) => {
    const [x, y] = [(px / SIZE) * cells, (py / SIZE) * cells];
    const [i, j] = [Math.floor(x), Math.floor(y)];
    const [u, v] = [smooth(x - i), smooth(y - j)];
    const top = at(i, j) + (at(i + 1, j) - at(i, j)) * u;
    const low = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * u;
    return top + (low - top) * v;
  };
}

export function createNoise() {
  const rng = createRng(88);
  const slow = [layer(rng, 9), layer(rng, 9)];
  const quick = [layer(rng, 27), layer(rng, 27)];
  const fibre = [layer(rng, 128), layer(rng, 48), layer(rng, 11)];
  const press = [layer(rng, 14), layer(rng, 40)];
  const data = new Uint8Array(SIZE * SIZE * 4);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const i = (y * SIZE + x) * 4;
      data[i] = (slow[0](x, y) * 0.68 + quick[0](x, y) * 0.32) * 255;
      data[i + 1] = (slow[1](x, y) * 0.68 + quick[1](x, y) * 0.32) * 255;
      data[i + 2] = (fibre[0](x, y) * 0.5 + fibre[1](x, y) * 0.3 + fibre[2](x, y) * 0.2) * 255;
      data[i + 3] = (press[0](x, y) * 0.7 + press[1](x, y) * 0.3) * 255;
    }
  }
  const map = new DataTexture(data, SIZE, SIZE, RGBAFormat);
  map.wrapS = RepeatWrapping;
  map.wrapT = RepeatWrapping;
  map.minFilter = LinearFilter;
  map.magFilter = LinearFilter;
  map.needsUpdate = true;
  return map;
}
