// Reads what tools/sculpted/bake.py writes: a sculpt thinned out for the game, with its colours in one picture, and
// its relief and the shade in its corners in another.
import {
  BufferAttribute, BufferGeometry, LinearMipmapLinearFilter, NoColorSpace, SRGBColorSpace, Texture,
} from 'three';

const text = new TextDecoder();

export function decodeSculpted(buffer) {
  if (text.decode(new Uint8Array(buffer, 0, 4)) !== 'RFS1') throw new Error('Not a sculpt');
  const size = new DataView(buffer).getUint32(4, true);
  const info = JSON.parse(text.decode(new Uint8Array(buffer, 8, size)));
  const [low, high] = info.box;
  let at = 8 + size;
  const take = (Type, length) => {
    const part = new Type(buffer.slice(at, at + length * Type.BYTES_PER_ELEMENT));
    at += part.byteLength;
    return part;
  };
  const parts = {};
  for (const { name, vertices: n, indices, morphs } of info.parts) {
    const packed = take(Uint16Array, n * 3);
    at += (n % 2) * 2;
    const points = Float32Array.from(packed, (v, i) => low[i % 3] + v / 65535 * (high[i % 3] - low[i % 3]));
    const geo = parts[name] = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(points, 3));
    geo.setAttribute('normal', new BufferAttribute(take(Int8Array, n * 4), 4, true));
    geo.setAttribute('uv', new BufferAttribute(take(Uint16Array, n * 2), 2, true));
    const skin = take(Uint8Array, n * 8);
    const side = (from) => Uint8Array.from({ length: n * 4 }, (_, i) => skin[(i >> 2) * 8 + (i & 3) + from]);
    geo.setAttribute('skinIndex', new BufferAttribute(side(0), 4));
    geo.setAttribute('skinWeight', new BufferAttribute(side(4), 4, true));
    geo.setAttribute('finish', new BufferAttribute(take(Uint8Array, n * 4), 4, true));
    const index = take(Uint32Array, indices);
    if (index.some((i) => i >= n)) throw new Error('Bad sculpt corner');
    geo.setIndex(new BufferAttribute(n > 65535 ? index : Uint16Array.from(index), 1));
    if (!morphs.length) continue;
    geo.morphTargetsRelative = true;
    geo.morphAttributes.position = morphs.map(([key, rows]) => {
      const moved = take(Int16Array, rows * 4);
      const delta = new BufferAttribute(new Float32Array(n * 3), 3);
      delta.name = key;
      for (let i = 0; i < moved.length; i += 4) {
        for (let k = 0; k < 3; k++) delta.array[(moved[i] & 65535) * 3 + k] = moved[i + 1 + k] / 10000;
      }
      return delta;
    });
  }
  const pictures = info.images.map((length) => take(Uint8Array, length));
  if (at !== buffer.byteLength) throw new Error('Unexpected sculpt bytes');
  return { info, parts, pictures };
}

/** The two pictures as textures. Without a browser there is nothing to unpack them with. */
async function unpack(pictures) {
  if (!globalThis.createImageBitmap || !globalThis.document) return [null, null];
  return Promise.all(pictures.map(async (bytes, i) => {
    const image = await createImageBitmap(new Blob([bytes], { type: 'image/webp' }),
      { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    return Object.assign(new Texture(image), { flipY: false, colorSpace: i ? NoColorSpace : SRGBColorSpace,
      minFilter: LinearMipmapLinearFilter, anisotropy: 8, needsUpdate: true });
  }));
}

export async function fetchSculpted(name) {
  const response = await fetch(new URL(`assets/sculpted/${name}.rfs`, document.baseURI));
  if (!response.ok) throw new Error(`${name} ${response.status}`);
  const body = response.body.pipeThrough(new DecompressionStream('gzip'));
  return readSculpted(await new Response(body).arrayBuffer());
}

export async function readSculpted(buffer) {
  const { info, parts, pictures } = decodeSculpted(buffer);
  const [colour, relief] = await unpack(pictures);
  return { info, parts, colour, relief };
}
