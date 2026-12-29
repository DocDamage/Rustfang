// Machines modelled in Blender 5.3 from their turnaround sheets (tools/turnaround/forge.py). One file holds every
// part, with its place on the vehicle and on the robot, and the sheet's flames and scratches as see-through paint.
import { LinearMipmapLinearFilter, NoColorSpace, SRGBColorSpace, Texture } from 'three';
import { clearHelmet } from './helmet-clearance.js';
import { assemble } from '../parts/assemble.js';
import { MOUNTS } from '../garage/mounts.js';
import { legScale } from '../robots/adapt.js';
import { FORGED } from './forged/index.js';
import { sheetLayer } from './sheet-layer.js';
import { isSculpted } from '../sculpted/switch.js';
import { sculptColours } from '../sculpted/machine.js';

const HEADER = 0x52464d31; // RFM1
const text = new TextDecoder();
const looks = new Map();
const pending = new Map();

// Very small bevel triangles can have sub-unit or zero corner normals after quantization.
// Preserve the split normal direction and use another corner or the facet for a missing one.
function restoreNormals(n, points, indices) {
  for (let i = 0; i < n.length; i += 3) {
    let x = n[i], y = n[i+1], z = n[i+2];
    const length2 = x*x + y*y + z*z;
    if (length2 >= 126*126 && length2 <= 128*128) continue;
    if (!length2) {
      const start = i - i%9;
      for (let j = start; j < start+9 && !(x || y || z); j += 3) {
        x = n[j]; y = n[j+1]; z = n[j+2];
      }
      if (!(x || y || z)) {
        const k = start/3, a = indices[k]*3, b = indices[k+1]*3, c = indices[k+2]*3;
        const u = points[b]-points[a], v = points[b+1]-points[a+1], w = points[b+2]-points[a+2];
        const r = points[c]-points[a], s = points[c+1]-points[a+1], t = points[c+2]-points[a+2];
        x = v*t-w*s; y = w*r-u*t; z = u*s-v*r;
        if (!(x || y || z)) y = 1; // The triangle collapsed to a line on the 1/8000 m grid.
      }
    }
    const scale = 127/Math.hypot(x, y, z);
    n[i] = Math.round(x*scale); n[i+1] = Math.round(y*scale); n[i+2] = Math.round(z*scale);
  }
}

/** `name` is whose machine it is to be when the file is shared, so that each has pictures of its own. */
export function decodeMachine(buffer, name) {
  const data = new DataView(buffer);
  if (data.getUint32(0) !== HEADER) throw new Error('Not a machine');
  const size = data.getUint32(4, true);
  const { id: from, parts, art, relief, colors, mounts, rig, shift } =
    JSON.parse(text.decode(new Uint8Array(buffer, 8, size)));
  const id = name ?? from;
  let at = 8 + size;
  const take = (Type, length) => {
    const part = new Type(buffer.slice(at, at + length * Type.BYTES_PER_ELEMENT));
    at += part.byteLength;
    return part;
  };
  const list = parts.map(({ pieces, ...part }) => ({ ...part, shape: pieces.map(([color, points, faces, painted, glow,
    soft, shaded]) => {
    const positions = Float32Array.from(take(Int16Array, points * 3), (v) => v / 8000);
    const indices = take(Uint16Array, faces * 3);
    if (indices.some((i) => i >= points)) throw new Error(`Bad corner in ${id} ${part.name}`);
    const paint = painted ? take(Uint16Array, faces * 9) : null;
    const normals = take(Int8Array, faces * 9);
    if (relief) restoreNormals(normals, positions, indices);
    at += faces % 2;
    const open = shaded ? take(Uint8Array, faces * 3) : null;
    if (open) at += faces % 2;
    return { kind: 'forged', color, at: [0, 0, 0], positions, indices, normals, ...(glow && { glow: true }),
      ...(soft && { cut: 0 }), ...(paint && (relief ? { paint, relief: true } : { paint, sheet: id })),
      ...(open && { open }) };
  }) }));
  const pictures = art.map((length) => take(Uint8Array, length));
  if (at !== buffer.byteLength) throw new Error('Unexpected machine bytes');
  clearHelmet(from, list);
  return { id, parts: assemble([list], shift), pictures, relief: Boolean(relief), colors, mounts, rig };
}

/** The baked colour and tangent-space relief maps for a Clay-sculpted machine. */
async function unpackSculptMaps(pictures) {
  if (!globalThis.createImageBitmap || !globalThis.document || pictures.length < 2) return null;
  const [colour, relief] = await Promise.all(pictures.slice(0, 2).map(async (bytes, i) => {
    const image = await createImageBitmap(new Blob([bytes], { type: 'image/webp' }),
      { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    return Object.assign(new Texture(image), { flipY: false, colorSpace: i ? NoColorSpace : SRGBColorSpace,
      minFilter: LinearMipmapLinearFilter, anisotropy: 8, needsUpdate: true });
  }));
  return { colour, relief };
}

/** The sheet's paint as pictures for the skins. Without a browser there is nothing to unpack them with. */
async function picturesOf({ id, pictures }) {
  const unpack = globalThis.createImageBitmap && globalThis.document;
  const images = await Promise.all(pictures.map((bytes) => (unpack
    ? createImageBitmap(new Blob([bytes], { type: 'image/webp' }), { colorSpaceConversion: 'none' }) : null)));
  return Object.fromEntries(images.map((image, i) => [sheetLayer(id, i),
    { aspect: 1, paint: (c, rng, w, h) => image && c.drawImage(image, 0, 0, w, h) }]));
}

/** The machine's file: its sculpt when that is switched on and there, or the usual one. */
async function fetchMachine(key, file) {
  if (isSculpted('machines', file)) {
    const sculpt = await fetch(new URL(`assets/sculpted/${file}.rfm`, document.baseURI)).catch(() => null);
    if (sculpt?.ok) return sculpt;
  }
  return fetch(new URL(`assets/machines/${file}.rfm`, document.baseURI));
}

async function load(key) {
  const id = key.replace(/-alt$/, '');
  const file = FORGED[key].file ?? key;
  const embedded = await globalThis.RUSTFANG_MACHINES?.[file];
  const response = embedded ? new Response(Uint8Array.from(atob(embedded), (c) => c.charCodeAt(0)))
    : await fetchMachine(key, file);
  if (!response.ok) throw new Error(`${key} ${response.status}`);
  const body = response.body.pipeThrough(new DecompressionStream('gzip'));
  const machine = decodeMachine(await new Response(body).arrayBuffer(), key);
  const [first, ...rest] = machine.parts;
  const sculptMaps = machine.relief ? await unpackSculptMaps(machine.pictures) : null;
  const decals = machine.relief ? {} : await picturesOf(machine);
  looks.set(key, { ...machine, decals,
    parts: [{ ...first, mounts: { ...MOUNTS[id], ...machine.mounts, ...FORGED[key].mounts },
      blenderArmorKey: `${key}-forged`, ...(sculptMaps && { sculptMaps }) }, ...rest] });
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
  const painted = { ...model.colors, ...machine.colors, ...colors };
  return { style: style ?? stand(look.style, machine.rig), model: { ...model, parts: machine.parts,
    colors: machine.relief ? sculptColours(FORGED[key].file ?? key, painted) : painted,
    decals: machine.decals, painted: `${key}-sheet` } };
}
