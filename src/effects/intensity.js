// Adjust decoration without changing gameplay, weapon paths, controller feedback or physical debris.
export const intensity = (options) => Math.min(options.reducedMotion ? 0.25 : 1, options.impactFX ?? 0.25);

export function tuneImpacts(options, kit, rings, words) {
  for (const key of ['sparks', 'chunks', 'walls']) {
    const emit = kit[key];
    if(!emit)continue;
    kit[key] = (count, ...args) => {
      const scale = intensity(options);
      if (scale > 0) emit(Math.ceil(count * scale), ...args);
    };
  }
  const { star, ring } = rings;
  rings.star = (x, y, z, size, span, hex, roll) => {
    const scale = intensity(options);
    if (scale > 0.3) star(x, y, z, size * scale, span * scale, hex, roll);
  };
  rings.ring = (x, y, z, nx, ny, nz, size, span, hex) => {
    const scale = intensity(options);
    if (scale > 0) ring(x, y, z, nx, ny, nz, size * Math.sqrt(scale), span * Math.sqrt(scale), hex);
  };
  const say = words.say;
  words.say = (word, x, y, z, size = 0.2, roll = 0) => {
    const scale = intensity(options);
    if (options.comicWords && scale > 0) say(word, x, y, z, size * Math.sqrt(scale), roll);
  };
}
