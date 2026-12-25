// Bare materials every machine shares. `shine` runs from flat paint to mirror chrome, `wear` is how chipped and
// grubby the surface is, and `skin` is the painted detail it carries unless a piece asks for something else.
export const METALS = {
  seam: { hex: 0x17131a, shine: 0, wear: 0 },
  steel: { hex: 0x7b7a80, shine: 0.45, wear: 0.7, skin: 'machined' },
  iron: { hex: 0x4c4950, shine: 0.25, wear: 0.8, skin: 'cast' },
  dark: { hex: 0x322e38, shine: 0.15, wear: 0.5, skin: 'works' },
  chrome: { hex: 0xd6d2c6, shine: 1, wear: 0.3, skin: 'polish' },
  rubber: { hex: 0x211e25, shine: 0, wear: 0.4, skin: 'grit' },
  glass: { hex: 0x2c3a40, shine: 0.85, wear: 0.1 },
  brass: { hex: 0xb58d43, shine: 0.7, wear: 0.6, skin: 'cast' },
  copper: { hex: 0xa35f38, shine: 0.6, wear: 0.7, skin: 'scuffs' },
  leather: { hex: 0x57445e, shine: 0.15, wear: 0.5, skin: 'quilt' },
  cable: { hex: 0xd89a3a, shine: 0.15, wear: 0.3 },
  spring: { hex: 0xe0912f, shine: 0.3, wear: 0.5 },
  cream: { hex: 0xe9dfc3, shine: 0.1, wear: 0.4 },
  lamp: { hex: 0xfff0c0 },
  amber: { hex: 0xffb03a },
  ember: { hex: 0xff8a2a },
};
