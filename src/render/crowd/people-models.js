// The public, in a few chunky pieces each. Everything white is painted per person: skin, shirt or trousers.
import { box, rod } from '../../parts/pieces.js';

export const PEOPLE_COLORS = {
  white: { hex: 0xffffff, shine: 0, wear: 0 }, shade: { hex: 0xb9b4bd, shine: 0, wear: 0 },
  hair: { hex: 0x2a2028, shine: 0, wear: 0 }, eye: { hex: 0x17131c, shine: 0, wear: 0 },
  mouth: { hex: 0x5a1a22, shine: 0, wear: 0 }, shoe: { hex: 0x2b2731, shine: 0.2, wear: 0 },
};

const eyes = [-1, 1].flatMap((side) => [box('eye', [0.06, 0.09, 0.03], [side * 0.075, 0.2, 0.165])]);
const face = [box('white', [0.3, 0.36, 0.3], [0, 0.18, 0], { cut: 0.06 }), box('white', [0.07, 0.08, 0.07],
  [0, 0.13, 0.17], { cut: 0.02 }), ...eyes, box('mouth', [0.12, 0.07, 0.03], [0, 0.05, 0.155])];

/** Every model hangs from the joint it turns about. */
export const PEOPLE_MODELS = {
  // From the hips up to the neck.
  torso: { count: 150, pieces: [box('white', [0.46, 0.56, 0.27], [0, 0.32, 0], { cut: 0.08, taper: [1.12, 1, 0] }),
    box('shade', [0.42, 0.1, 0.28], [0, 0.03, 0], { cut: 0.03 }), box('shade', [0.05, 0.44, 0.02], [0, 0.34, 0.14]),
    box('shade', [0.22, 0.07, 0.2], [0, 0.6, 0], { cut: 0.03 })] },
  // A coat down to the knees.
  coat: { count: 150, pieces: [box('white', [0.48, 0.58, 0.3], [0, 0.32, 0], { cut: 0.08, taper: [1.1, 1, 0] }),
    box('white', [0.52, 0.42, 0.36], [0, -0.14, 0], { cut: 0.05, taper: [0.84, 0.8, 0] }),
    box('shade', [0.5, 0.07, 0.33], [0, 0.08, 0], { cut: 0.02 }), box('shade', [0.05, 0.9, 0.02], [0.03, 0.14, 0.17]),
    box('shade', [0.34, 0.1, 0.28], [0, 0.58, 0], { cut: 0.04 })] },
  short: { count: 150, pieces: [...face, box('hair', [0.33, 0.13, 0.33], [0, 0.36, -0.015], { cut: 0.05 }),
    box('hair', [0.32, 0.22, 0.09], [0, 0.24, -0.14], { cut: 0.03 })] },
  long: { count: 150, pieces: [...face, box('hair', [0.36, 0.15, 0.36], [0, 0.36, -0.01], { cut: 0.06 }),
    box('hair', [0.36, 0.44, 0.13], [0, 0.14, -0.15], { cut: 0.05 }),
    rod('hair', [0.09, 0.1, 0.16, 'y', 8], [0, 0.5, -0.06])] },
  // A hat with a brim, which nobody has had time to hold on to.
  hat: { count: 150, pieces: [...face, rod('hair', [0.27, 0.27, 0.035, 'y', 12], [0, 0.35, 0]),
    rod('hair', [0.15, 0.18, 0.17, 'y', 10], [0, 0.44, 0])] },
  // Hangs from the shoulder.
  arm: { count: 300, pieces: [box('white', [0.14, 0.34, 0.15], [0, -0.15, 0], { cut: 0.04 }),
    box('white', [0.12, 0.3, 0.13], [0, -0.42, 0.02], { cut: 0.04 })] },
  hand: { count: 300, pieces: [box('white', [0.11, 0.13, 0.12], [0, -0.62, 0.02], { cut: 0.03 })] },
  // Hangs from the hip.
  leg: { count: 300, pieces: [box('white', [0.18, 0.44, 0.2], [0, -0.2, 0], { cut: 0.05 }),
    box('white', [0.15, 0.4, 0.17], [0, -0.58, 0], { cut: 0.04 }),
    box('shoe', [0.16, 0.12, 0.3], [0, -0.83, 0.06], { cut: 0.03 })] },
  bag: { count: 150, pieces: [box('shade', [0.1, 0.28, 0.4], [0, -0.84, 0.02], { cut: 0.03 }),
    box('eye', [0.04, 0.06, 0.16], [0, -0.68, 0.02])] },
};

const SKINS = [0xf2c9a4, 0xd9a27c, 0xb87a52, 0x8a5638, 0x5f3a28];
const TOPS = [0x3f6f9f, 0xc9503a, 0xe0b23a, 0x5f8a4a, 0x8a5a9a, 0xe6dfca, 0x4a4752, 0xd98a9a, 0x4f8f8a];
const LEGS = [0x3a4258, 0x5a4a3a, 0x2f2b35, 0x7a7668, 0x4a3a52];
const HEADS = ['short', 'long', 'short', 'hat', 'long'];

/** Always the same person for the same number. */
export function lookFor(id) {
  const pick = (list, k) => list[Math.floor((((id + 1) * k) % 1) * list.length)];
  return { skin: pick(SKINS, 0.618), top: pick(TOPS, 0.7548), legs: pick(LEGS, 0.5698), head: pick(HEADS, 0.381),
    body: (id * 0.4142) % 1 < 0.35 ? 'coat' : 'torso', bag: (id * 0.7321) % 1 < 0.3,
      tall: 0.92 + ((id * 0.236) % 1) * 0.17,
  };
}
