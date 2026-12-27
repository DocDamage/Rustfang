import { withPuddles } from '../ink/puddles.js';
// The arena floor: worn concrete up close, and one big painted picture of slabs, stains, tyre marks and lettering.
import {
  CanvasTexture, Group, Mesh, MeshLambertMaterial, PlaneGeometry, RepeatWrapping, SRGBColorSpace,
} from 'three';
import { ARENA } from '../../config/arena.js';
import { ARENA_LOOK as HUE } from '../../config/arena-look.js';
import { createRng } from '../../core/rng.js';
import { inked } from '../ink/shared.js';

const WIDE = 2048;
const REACH = ARENA.reach + 2;
const SCALE = WIDE / (REACH * 2); // pixels per metre
const INK = '40,34,46';
const PALE = '235,222,190';

function canvasOf(size) {
  const el = document.createElement('canvas');
  el.width = size;
  el.height = size;
  return [el, el.getContext('2d')];
}

function textureOf(el) {
  const map = new CanvasTexture(el);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

function wornConcrete(rng) {
  const size = 512;
  const [el, c] = canvasOf(size);
  c.fillStyle = '#ffffff';
  c.fillRect(0, 0, size, size);
  for (let i = 0; i < 1500; i++) {
    c.fillStyle = rng.next() < 0.55 ? `rgba(${INK},${rng.range(0.05, 0.2)})` : 'rgba(255,250,235,0.9)';
    const s = rng.range(1, 5);
    c.fillRect(rng.range(0, size), rng.range(0, size), s * rng.range(0.7, 2.2), s);
  }
  // Hairline cracks.
  c.lineWidth = 1.6;
  for (let i = 0; i < 6; i++) {
    c.strokeStyle = `rgba(${INK},0.32)`;
    c.beginPath();
    let x = rng.range(60, 450);
    let y = rng.range(60, 450);
    c.moveTo(x, y);
    for (let k = 0; k < 6; k++) c.lineTo(x += rng.range(-26, 26), y += rng.range(-26, 26));
    c.stroke();
  }
  const map = textureOf(el);
  map.wrapS = RepeatWrapping;
  map.wrapT = RepeatWrapping;
  return map;
}

/** Draws in metres, with z running up the picture as it does on the map. */
function bigPicture(rng) {
  const [el, c] = canvasOf(WIDE);
  c.setTransform(-SCALE, 0, 0, SCALE, WIDE / 2, WIDE / 2);
  for (let x = -REACH; x < REACH; x += 14) {
    for (let z = -REACH; z < REACH; z += 14) {
      c.fillStyle = rng.next() < 0.5 ? `rgba(${INK},${rng.range(0, 0.13)})` : `rgba(${PALE},${rng.range(0, 0.14)})`;
      c.fillRect(x, z, 13.8, 13.8);
      c.fillStyle = `rgba(${INK},0.4)`;
      c.fillRect(x, z, 14, 0.22);
      c.fillRect(x, z, 0.22, 14);
    }
  }
  for (let i = 0; i < 60; i++) {
    c.fillStyle = `rgba(${INK},${rng.range(0.05, 0.16)})`;
    c.beginPath();
    c.ellipse(rng.range(-REACH, REACH), rng.range(-REACH, REACH), rng.range(1, 6), rng.range(0.8, 4), rng.range(0, 3),
    0,
      7);
    c.fill();
  }
  tyreMarks(c, rng);
  emblem(c);
  return textureOf(el);
}

function tyreMarks(c, rng) {
  c.lineCap = 'butt';
  for (let i = 0; i < 34; i++) {
    const x = rng.range(-120, 120);
    const z = rng.range(-120, 120);
    const radius = rng.range(5, 26);
    const from = rng.range(0, 6);
    const sweep = rng.next() < 0.3 ? 6.3 : rng.range(0.8, 3.4);
    c.strokeStyle = `rgba(${INK},${rng.range(0.16, 0.36)})`;
    c.lineWidth = 0.42;
    for (const side of [-0.85, 0.85]) {
      c.beginPath();
      c.arc(x, z, radius + side, from, from + sweep);
      c.stroke();
    }
  }
}

/** A snarling hubcap in the centre ring, half scrubbed away by tyres. */
function emblem(c) {
  c.save();
  c.fillStyle = `rgba(${PALE},0.55)`;
  c.beginPath();
  c.arc(0, 0, 17, 0, 7);
  c.arc(0, 0, 15.4, 0, 7, true);
  c.fill();
  // Two rows of teeth, closing on the middle.
  for (const [way, count] of [[1, 7], [-1, 6]]) {
    for (let i = 0; i < count; i++) {
      const x = (i - (count - 1) / 2) * 3.5;
      const base = Math.sqrt(Math.max(0, 14.2 ** 2 - x * x)) * way;
      const long = (8.6 - Math.abs(x) * 0.42) * way;
      c.beginPath();
      c.moveTo(x - 1.6, base * 0.92);
      c.lineTo(x + 1.6, base * 0.92);
      c.lineTo(x, base * 0.92 - long);
      c.fill();
    }
  }
  c.restore();
}

export function createYardGround() {
  const rng = createRng(31);
  const root = new Group();
  const map = wornConcrete(rng);
  map.repeat.set(75, 75);
  const flat = (size, material, y) => {
    const mesh = new Mesh(new PlaneGeometry(size, size), material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = y;
    mesh.receiveShadow = true;
    root.add(mesh);
  };
  flat(600, inked(withPuddles(new MeshLambertMaterial({ map, color: HUE.ground }))), 0);
  flat(REACH * 2, inked(new MeshLambertMaterial({ map: bigPicture(rng), transparent: true, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })), 0);
  return root;
}
