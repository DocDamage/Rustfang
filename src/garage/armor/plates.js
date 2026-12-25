// Armor is bolted over a fighter's own panels, one plate for each place it has for one. A plate lies in X and Y with
// its outside facing +Z.
/** `build(w, h, i)` makes the plate for a panel that size; `i` counts them,
  for things that should not look the same. */
export function plates({ panels }, build, more = {}) {
  return { ...more, pieces: panels.map(({ on, p, r, w, h, single }, i) => (
    { name: `armor-${i}`, mirror: !single, on, at: { p, r }, shape: build(w, h, i) })) };
}
