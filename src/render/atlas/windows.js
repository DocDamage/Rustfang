// What sits inside a window opening. Four moods each: dark glass, blinds or curtains, lit, and smashed.
import { fill, frame, INK, shape, stroke } from './ink.js';

const FULL = 256;
const GLASS = ['#39434c', '#3b4644', '#40394d', '#333d49', '#434846', '#39404a'];
const FRAMES = ['#b9b2a0', '#c6c0ae', '#8d8794', '#a39a88', '#8f979a', '#a6a08c'];
const CLOTH = ['#8a8471', '#6f7a64', '#7a6c84', '#8b7f70', '#707779', '#7e7466'];

// Glazing bars as fractions of the opening: upright positions, then level ones.
export const BARS = [
  [[0.5], [0.45]], [[0.5], [0.5]], [[0.33, 0.67], []], [[0.25, 0.5, 0.75], [0.3]], [[0.5], [0.3, 0.6]],
  [[0.25, 0.5, 0.75], [0.25, 0.5, 0.75]],
];

function curtains(c, rng, style) {
  if (style % 2) {
    // Slatted blind, hung crooked.
    for (let y = 10; y < 196; y += 13) {
      shape(c, CLOTH[style], [[10, y], [246, y + 5], [246, y + 14], [10, y + 9]]);
      stroke(c, rng, 10, y + 10, 246, y + 15, 2.5, '#00000066');
    }
    return;
  }
  for (const side of [0, 1]) {
    const x = (t) => (side ? FULL - t : t);
    shape(c, CLOTH[style], [[x(8), 8], [x(112), 8], [x(88), 120], [x(62), 248], [x(8), 248]]);
    for (const t of [30, 54, 78]) stroke(c, rng, x(t + 14), 12, x(t * 0.72 + 6), 244, 3, '#00000050');
  }
}

function lamplight(c, rng, style) {
  fill(c, '#d8bf73', 0, 0, FULL, FULL);
  fill(c, '#efdc97', 0, 0, FULL, 120);
  shape(c, '#fbf0c0', [[104, 0], [152, 0], [168, 40], [88, 40]]);
  // Someone's furniture, or someone.
  if (style % 2) {
    shape(c, '#4a3f4c', [[150, 256], [150, 190], [166, 170], [166, 128], [182, 108], [200, 128], [200, 170],
      [220, 190], [220, 256]]);
  } else {
    fill(c, '#5a4c50', 22, 150, 74, 106);
    fill(c, '#7a6a5c', 30, 162, 58, 20);
    fill(c, '#7a6a5c', 30, 194, 58, 20);
  }
}

function smashed(c, rng) {
  fill(c, '#17141c', 0, 0, FULL, FULL);
  const x = rng.range(90, 160);
  const y = rng.range(90, 150);
  const tips = 9;
  for (let i = 0; i < tips; i++) {
    const a = (i / tips) * Math.PI * 2;
    const b = ((i + 0.8) / tips) * Math.PI * 2;
    const reach = rng.range(24, 66);
    const far = 240;
    shape(c, '#4b565c', [[x + Math.cos(a) * far, y + Math.sin(a) * far], [x + Math.cos(b) * far, y + Math.sin(b) * far],
      [x + Math.cos((a + b) / 2) * reach, y + Math.sin((a + b) / 2) * reach]]);
  }
  // Planks nailed across.
  for (const [top, lean] of [[62, 16], [150, -20]]) {
    shape(c, '#8b7a5c', [[0, top], [FULL, top + lean], [FULL, top + lean + 38], [0, top + 38]]);
    stroke(c, rng, 0, top, FULL, top + lean, 4);
    stroke(c, rng, 0, top + 38, FULL, top + lean + 38, 4);
    stroke(c, rng, 20, top + 18, 210, top + 18 + lean * 0.8, 2, '#00000055');
    for (const at of [16, 236]) fill(c, INK, at, top + 14 + (lean * at) / FULL, 6, 6);
  }
}

export function paintWindow(c, rng, style, mood) {
  fill(c, GLASS[style], 0, 0, FULL, FULL);
  const shade = c.createLinearGradient(0, 0, 0, FULL);
  shade.addColorStop(0, '#000b');
  shade.addColorStop(.16, '#16191025');
  shade.addColorStop(.95, '#01080955');
  shade.addColorStop(1, '#0c1018aa');
  fill(c, shade, 0, 0, FULL, FULL);
  if (mood === 1) curtains(c, rng, style);
  if (mood === 2) lamplight(c, rng, style);
  if (mood === 3) smashed(c, rng);
  if (mood === 3) return frame(c, rng, 6, 6, 244, 244, 12, '#6b655b');
  const [uprights, levels] = BARS[style];
  const bar = (x, y, w, h) => {
    fill(c, '#080c10c9', x - 1, y - 1, w + 3, h + 4);
    fill(c, FRAMES[style], x, y, w, h);
    fill(c, '#fff6', x, y, w, 1);
    fill(c, '#14192780', x, y + h - 2, w, 2);
    fill(c, '#282d3566', x + w - 2, y, 2, h);
  };
  for (const at of levels) bar(0, at * FULL - 5, FULL, 9);
  for (const at of uprights) bar(at * FULL - 5, 0, 9, FULL);
  for (const [x, y, w, h] of [[0, 0, FULL, 12], [0, 244, FULL, 12], [0, 0, 12, FULL], [244, 0, 12, FULL]]) {
    bar(x, y, w, h);
  }
}
