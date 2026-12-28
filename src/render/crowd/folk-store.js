// Fetches the pedestrians built by tools/pedestrians and keeps them in two textures: where their points are, and
// what is painted on them. A row of the first and a layer of the second is one person.
import { DataArrayTexture, DataTexture, FloatType, LinearFilter, LinearMipmapLinearFilter, NearestFilter, RGBAFormat,
  SRGBColorSpace } from 'three';
import { ATLAS, HEM_POINT, POINTS, joinStrips } from './folk-layout.js';

const text = new TextDecoder();
const POINT = 16; // bytes
const BREATH = 4; // people unpacked between one frame and the next

async function unzip(bytes) {
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).arrayBuffer();
}

/** Takes a file apart: `info` holds joints and measures, `rows` two texels for every point, `webp` the paint. */
export async function decodeFolk(buffer) {
  const data = new DataView(buffer);
  if (text.decode(new Uint8Array(buffer, 0, 4)) !== 'RFP1') throw new Error('Not a pedestrian');
  const size = data.getUint32(4, true);
  const info = JSON.parse(text.decode(new Uint8Array(buffer, 8, size)));
  const from = 12 + size;
  const packed = data.getUint32(8 + size, true);
  const points = await unzip(new Uint8Array(buffer, from, packed));
  if (info.points !== POINTS || points.byteLength !== POINTS * POINT) throw new Error('Pedestrian of another shape');
  const view = new DataView(points);
  const rows = new Float32Array(POINTS * 8);
  for (let i = 0; i < POINTS; i++) {
    const at = i * POINT;
    const [n, b] = [at + 8, at + 10];
    for (let k = 0; k < 3; k++) rows[i * 8 + k] = view.getInt16(at + k * 2, true) / 16000;
    rows[i * 8 + 3] = view.getUint16(at + 6, true) / 65535;
    rows[i * 8 + 4] = (view.getInt8(n) + 127) * 256 + view.getInt8(n + 1) + 127;
    rows[i * 8 + 5] = view.getUint8(b) * 256 + view.getUint8(b + 1) * 16 + view.getUint8(b + 2);
    rows[i * 8 + 6] = view.getUint8(b + 3) / 255;
    rows[i * 8 + 7] = view.getUint8(b + 4) / 255;
  }
  info.hem = rows[HEM_POINT * 8 + 1];
  return { info, rows, webp: new Uint8Array(buffer, from + packed) };
}

async function fetchFolk(name) {
  const embedded = globalThis.RUSTFANG_FOLK?.[name];
  if (embedded) return Uint8Array.from(atob(embedded), (c) => c.charCodeAt(0)).buffer;
  const response = await fetch(new URL(`assets/pedestrians/${name}.rfp`, document.baseURI));
  if (!response.ok) throw new Error(`${name} ${response.status}`);
  return response.arrayBuffer();
}

/** `names` are the people wanted, one to a layer. `half` keeps their paint small, for phones. */
export function createFolkStore(names, half = false) {
  const count = names.length;
  const [wide, high] = ATLAS.map((size) => (half ? size / 2 : size));
  const points = new DataTexture(new Float32Array(POINTS * 8 * count), POINTS * 2, count, RGBAFormat, FloatType);
  Object.assign(points, { minFilter: NearestFilter, magFilter: NearestFilter });
  const paint = new DataArrayTexture(null, wide, high, count);
  Object.assign(paint, { colorSpace: SRGBColorSpace, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter,
    generateMipmaps: true, anisotropy: 4 });
  const infos = [];
  let started = null;

  async function load() {
    const canvas = new OffscreenCanvas(wide, high);
    const pen = canvas.getContext('2d', { willReadFrequently: true });
    const pixels = new Uint8Array(wide * high * 4 * count);
    const people = await Promise.all(names.map(async (name) => {
      const person = await decodeFolk(await fetchFolk(name));
      const image = await createImageBitmap(new Blob([person.webp], { type: 'image/webp' }),
        { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
      return { ...person, image };
    }));
    for (const [layer, { info, rows, image }] of people.entries()) {
      points.image.data.set(rows, layer * POINTS * 8);
      pen.drawImage(image, 0, 0, wide, high);
      image.close();
      const skin = pen.getImageData(0, 0, wide, high).data;
      joinStrips(skin, wide);
      pixels.set(skin, layer * wide * high * 4);
      infos[layer] = info;
      if (layer % BREATH === BREATH - 1) await new Promise((done) => { setTimeout(done, 8); });
    }
    paint.image.data = pixels;
    // The graphics card has its own copy from here on.
    paint.onUpdate = () => { paint.image.data = null; };
    paint.needsUpdate = points.needsUpdate = true;
    store.ready = true;
  }

  const store = {
    points, paint, infos, ready: false,
    /** Starts fetching, once. Until it is done, or if it cannot be, the crowd is drawn the plain way. */
    prepare() {
      if (typeof document === 'undefined' || typeof OffscreenCanvas === 'undefined') return Promise.resolve();
      started ??= load().catch((error) => console.warn('Pedestrians drawn plainly', error));
      return started;
    },
  };
  return store;
}
