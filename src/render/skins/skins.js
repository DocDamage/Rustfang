// Every painted surface stacked into one array texture, so a whole machine still draws in one call.
import { DataArrayTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, SRGBColorSpace } from 'three';
import { SKIN_LAYERS as ROOM } from '../../config/paint.js';
import { createRng } from '../../core/rng.js';
import { DECALS, paintDecal } from './decals.js';
import { SHEET } from './marks.js';
import { SURFACES } from './metal.js';
import { STICKERS } from './stickers.js';

const toLinear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toScreen = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const LINEAR = Float32Array.from({ length: 256 }, (_, i) => toLinear(i / 255));
const SCREEN = Uint8Array.from({ length: 4096 }, (_, i) => Math.round(toScreen(i / 4095) * 255));

/** Copies a canvas into a layer with colour already multiplied by coverage, so distant copies stay clean. */
function store(target, offset, pixels) {
  for (let i = 0; i < pixels.length; i += 4) {
    const alpha = pixels[i + 3] / 255;
    if (alpha === 0) continue;
    for (let k = 0; k < 3; k++) target[offset + i + k] = SCREEN[Math.round(LINEAR[pixels[i + k]] * alpha * 4095)];
    target[offset + i + 3] = pixels[i + 3];
  }
}

/** Points the painted corners of a finished piece at the layers its pictures have moved to. */
function repoint(geometry, moved) {
  const { skin } = geometry.attributes;
  for (let i = 2; i < skin.array.length; i += 3) skin.array[i] = moved.get(skin.array[i]) ?? skin.array[i];
  skin.needsUpdate = true;
}

/**
 * `map` is the texture, `layerOf` finds a painted surface or picture by name, and `add` paints more pictures.
 * Layer 0 is left clear for bare surfaces.
 * `lend` paints pictures only one machine uses. When the store is full, whoever was called for longest ago makes room;
 * lending to them again paints theirs afresh, and everything handed to `follow` is pointed at the new layers.
 */
export function createSkins(compact = false) {
  const el = document.createElement('canvas');
  const size = compact ? SHEET / 2 : SHEET;
  el.width = el.height = size;
  const c = el.getContext('2d', { willReadFrequently: true });
  const layer = size * size * 4;
  const data = new Uint8Array(layer * ROOM);
  const layers = new Map();
  const map = new DataArrayTexture(data, size, size, ROOM);
  map.colorSpace = SRGBColorSpace;
  map.wrapS = RepeatWrapping;
  map.wrapT = RepeatWrapping;
  map.minFilter = LinearMipmapLinearFilter;
  map.magFilter = LinearFilter;
  map.anisotropy = 8;
  map.generateMipmaps = true;
  // The booth can prepare additional decals before the first frame. Upload all base layers first.
  let uploaded = false;
  map.onUpdate = () => { uploaded = true; };

  const spare = Array.from({ length: ROOM - 1 }, (_, i) => ROOM - 1 - i);
  const loans = new Map(); // whose they are to { pictures, places, pieces }, the longest unused first

  function makeRoom() {
    for (const loan of loans.values()) {
      if (!loan.places) continue;
      for (const [name, at] of loan.places) {
        layers.delete(name);
        spare.push(at);
      }
      loan.old = loan.places;
      loan.places = null;
      return;
    }
    throw new Error('No room left for more pictures');
  }

  function draw(name, paint) {
    if (layers.has(name)) throw new Error(`Two pictures are called ${name}`);
    if (!spare.length) makeRoom();
    const at = spare.pop();
    c.clearRect(0, 0, SHEET, SHEET);
    c.save();
    c.scale(size / SHEET, size / SHEET);
    paint(c, createRng(500 + at));
    c.restore();
    data.fill(0, layer * at, layer * (at + 1));
    store(data, layer * at, c.getImageData(0, 0, size, size).data);
    layers.set(name, at);
    if (uploaded) map.addLayerUpdate(at);
    map.needsUpdate = true;
  }

  /** `pictures` maps names to { aspect, paint(c, rng, w, h) }. */
  function add(pictures) {
    for (const [name, picture] of Object.entries(pictures)) draw(name, (pen, rng) => paintDecal(pen, rng, picture));
  }

  function lend(owner, pictures) {
    const loan = loans.get(owner) ?? { pictures, places: null, old: null, pieces: new Set() };
    loans.delete(owner);
    loans.set(owner, loan);
    if (loan.places) return;
    loan.places = new Map();
    // Room is made from the front of the list, and this one has just gone to the back.
    add(loan.pictures);
    for (const name of Object.keys(loan.pictures)) loan.places.set(name, layers.get(name));
    if (!loan.old) return;
    const moved = new Map([...loan.old].map(([name, at]) => [at, loan.places.get(name)]));
    for (const geometry of loan.pieces) repoint(geometry, moved);
  }

  function follow(owner, geometry) {
    const pieces = loans.get(owner)?.pieces;
    if (!pieces) return;
    pieces.add(geometry);
    geometry.addEventListener('dispose', () => pieces.delete(geometry));
  }

  for (const [name, { paint }] of Object.entries(SURFACES)) draw(name, paint);
  add(DECALS);
  add(STICKERS);
  return {
    map, add, lend, follow,
    layerOf(name) {
      if (!layers.has(name)) throw new Error(`Unknown skin: ${name}`);
      return layers.get(name);
    },
  };
}
