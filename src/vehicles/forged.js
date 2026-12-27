// Machines modelled in Blender 5.3 from their turnaround sheets (tools/turnaround/forge.py). One file holds every
// part, with its place on the vehicle and on the robot, and the sheet's flames and scratches as see-through paint.
import { assemble } from '../parts/assemble.js';
import { MOUNTS } from '../garage/mounts.js';
import { legScale } from '../robots/adapt.js';
import { FORGED } from './forged/index.js';
import { sheetLayer } from './sheet-layer.js';

const HEADER = 0x52464d31; // RFM1
const text = new TextDecoder();
const looks = new Map();
const pending = new Map();

/** `name` is whose machine it is to be when the file is shared, so that each has pictures of its own. */
export function decodeMachine(buffer, name) {
  const data = new DataView(buffer);
  if (data.getUint32(0) !== HEADER) throw new Error('Not a machine');
  const size = data.getUint32(4, true);
  const { id: from, parts, art, colors, mounts, rig, shift } = JSON.parse(text.decode(new Uint8Array(buffer, 8, size)));
  const id = name ?? from;
  let at = 8 + size;
  const take = (Type, length) => {
    const part = new Type(buffer.slice(at, at + length * Type.BYTES_PER_ELEMENT));
    at += part.byteLength;
    return part;
  };
  const list = parts.map(({ pieces, ...part }) => ({ ...part, shape: pieces.map(([color, points, faces, painted, glow,
    soft]) => {
    const positions = Float32Array.from(take(Int16Array, points * 3), (v) => v / 8000);
    const indices = take(Uint16Array, faces * 3);
    if (indices.some((i) => i >= points)) throw new Error(`Bad corner in ${id} ${part.name}`);
    const paint = painted ? take(Uint16Array, faces * 9) : null;
    const normals = take(Int8Array, faces * 9);
    at += faces % 2;
    return { kind: 'forged', color, at: [0, 0, 0], positions, indices, normals, ...(glow && { glow: true }),
      ...(soft && { cut: 0 }), ...(paint && { paint, sheet: id }) };
  }) }));
  const pictures = art.map((length) => take(Uint8Array, length));
  if (at !== buffer.byteLength) throw new Error('Unexpected machine bytes');
  return { id, parts: assemble([list], shift), pictures, colors, mounts, rig };
}

/** The sheet's paint as pictures for the skins. Without a browser there is nothing to unpack them with. */
async function picturesOf({ id, pictures }) {
  const unpack = globalThis.createImageBitmap && globalThis.document;
  const images = await Promise.all(pictures.map((bytes) => (unpack
    ? createImageBitmap(new Blob([bytes], { type: 'image/webp' }), { colorSpaceConversion: 'none' }) : null)));
  return Object.fromEntries(images.map((image, i) => [sheetLayer(id, i),
    { aspect: 1, paint: (c, rng, w, h) => image && c.drawImage(image, 0, 0, w, h) }]));
}

async function load(key) {
  const id = key.replace(/-alt$/, '');
  const file = FORGED[key].file ?? key;
  const embedded = globalThis.RUSTFANG_MACHINES?.[file];
  const response = embedded ? new Response(Uint8Array.from(atob(embedded), (c) => c.charCodeAt(0)))
    : await fetch(new URL(`assets/machines/${file}.rfm`, document.baseURI));
  if (!response.ok) throw new Error(`${key} ${response.status}`);
  const body = response.body.pipeThrough(new DecompressionStream('gzip'));
  const machine = decodeMachine(await new Response(body).arrayBuffer(), key);
  const [first, ...rest] = machine.parts;
  looks.set(key, { ...machine, decals: await picturesOf(machine),
    parts: [{ ...first, mounts: { ...MOUNTS[id], ...machine.mounts, ...FORGED[key].mounts },
      blenderArmorKey: `${key}-forged` }, ...rest] });
}

/** Fetches a machine that has been rebuilt: a fighter's id, or that with -alt. If that fails, the older model stays. */
export function prepareForged(id) {
  if (!FORGED[id] || (typeof document === 'undefined' && !globalThis.RUSTFANG_MACHINES)) return null;
  if (!pending.has(id)) {
    pending.set(id, load(id).catch((error) => {
      console.warn('Using the older machine for', id, error);
      pending.delete(id);
    }));
  }
  return pending.get(id);
}

/** The same moves on longer or shorter legs, with the chest higher or lower over them. */
function stand(style, own) {
  if (!own) return style;
  const rig = { ...style.rig, ...own };
  return { ...style, rig, legs: legScale(rig) };
}

/** The rebuilt machine in place of `look`, or null. */
export function forgedLook(id, look, alt = false) {
  const key = alt ? `${id}-alt` : id;
  const { model } = look;
  const machine = looks.get(key);
  if (!machine) return null;
  const { style, colors } = FORGED[key];
  return { style: style ?? stand(look.style, machine.rig), model: { ...model, parts: machine.parts,
    colors: { ...model.colors, ...machine.colors, ...colors },
    decals: machine.decals, painted: `${key}-sheet` } };
}
