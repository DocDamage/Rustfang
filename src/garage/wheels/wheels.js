// Wheels take the places of a fighter's own. Built like those: the axle along X, the outside facing +X.
/** `build(radius, width, front)` returns { shape, extras }, and `extras` ride on the wheel's place. */
export function wheels({ wheels: sizes }, parts, { grow = 1, widen = 1, fold, ...stance }, build) {
  const pieces = [];
  const hides = [];
  let rise = 0;
  for (const part of parts) {
    if (!part.axle) continue;
    hides.push(part.name);
    const size = sizes[part.name] ?? sizes[part.name.replace(/[LR]$/, '')];
    if (!size) continue; // the inner one of a pair makes room for something wide
    const { w, out = 0, bot } = size;
    const radius = part.radius * grow;
    const wide = w * widen;
    const way = part.name.endsWith('R') ? -1 : 1;
    // Wider wheels grow outward, away from the machine.
    const at = { p: [(out + (wide - w) / 2) * way, 0, 0] };
    rise = Math.max(rise, radius - part.radius);
    // `bot` moves a wheel clear of the limb it hangs on, on the robot alone. Big ones need all of that. `fold` is how
    // much of its size it keeps there.
    const slide = bot && [bot[0] * way * (sizes[part.name] ? way : 1), bot[1],
      bot[2]].map((v) => v * (grow > 1 ? 1 : 0.5));
    const made = build(radius, wide, part.axle === 'front');
    pieces.push({ name: `tyre-${part.name}`, on: part.name, at, way, slide, fold, shape: made.shape });
    (made.extras ?? []).forEach((extra, i) => pieces.push({ name: `tyre${i}-${part.name}`, on: `tyre-${part.name}`, way,
      at: { p: extra.p }, shape: extra.shape, whirl: extra.whirl, crawl: extra.crawl }));
  }
  return { pieces, hides, rise, lift: rise * 1.9, ...stance };
}
