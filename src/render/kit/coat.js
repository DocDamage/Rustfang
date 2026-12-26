// The paint on one machine: sprays over the colours that are for sale, and tells the shader about ink and filth.
import { Color } from 'three';
import { COATS, FACTORY, GRIME, PATTERNS, SPRAY } from '../../config/paint.js';

const color = new Color();
const PAINTED = 2; // added to the wear of signature paint, so the shader knows where the ink goes

export function createCoat(palette) {
  const uniforms = { inkMode: { value: 0 }, filth: { value: 1 } };
  const covered = [null, null]; // the machine's own mesh, and the one from the garage
  let job = FACTORY;
  let sprayed = {};

  function spray({ geometry, coats }) {
    const { color: colors, finish } = geometry.attributes;
    for (const { key, from, count } of coats) {
      if (key === 'body' && finish.getY(from) < PAINTED) {
        for (let i = from; i < from + count; i++) finish.setY(i, finish.getY(i) + PAINTED);
      }
      const look = palette[key];
      if (!look || !(key in sprayed)) continue;
      color.setHex(sprayed[key] ?? look.hex);
      for (let i = from; i < from + count; i++) color.toArray(colors.array, i * 3);
    }
    colors.needsUpdate = true;
    finish.needsUpdate = true;
  }

  return {
    uniforms,
    /** Takes charge of a mesh. `coats` says which stretch of it has which colour. */
    cover(geometry, coats, fromGarage = false) {
      covered[Number(fromGarage)] = { geometry, coats };
      spray(covered[Number(fromGarage)]);
    },
    paint(next) {
      if (next === job) return;
      const { main, trim } = COATS[palette.owner];
      const old = sprayed;
      sprayed = {};
      for (const [keys, can] of [[main, next.main], [trim, next.trim]]) {
        for (const key of keys) if (can || key in old) {
          sprayed[key] = typeof can === 'number' ? can : SPRAY[can]?.hex ?? null;
        }
      }
      uniforms.inkMode.value = PATTERNS[next.pattern].mode;
      uniforms.filth.value = GRIME[next.grime].wear;
      if (next.main !== job.main || next.trim !== job.trim) for (const mesh of covered) if (mesh) spray(mesh);
      job = next;
    },
  };
}
