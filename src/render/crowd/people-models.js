// Civilians are built in joint-local pieces so their outfits follow their stride and their gestures.
import { box, lathe, rod, twin } from '../../parts/pieces.js';
import { BACK_EXTRAS, EXTRA_BAGS, extraHeads, extraOutfits } from './more-people.js';

const paint = (hex, shine = 0) => ({ hex, shine, wear: 0 });

export const PEOPLE_COLORS = {
  white: paint(0xffffff), shade: paint(0xaaa0ae), seam: paint(0x665966), trim: paint(0xf5dfb9),
  hair: paint(0x3e2830), hairLight: paint(0x744336), eye: paint(0x211822), sclera: paint(0xfff1d8),
  mouth: paint(0x834445), badge: paint(0xf59f4c), visor: paint(0x7195b0, 0.26),
  sole: paint(0x18151d), shoe: paint(0x514651, 0.18),
};

const head = [
  lathe('white', [[0, 0], [0.095, 0.025], [0.143, 0.075], [0.163, 0.19],
    [0.147, 0.28], [0.102, 0.33], [0, 0.345]], 'y', [0, 0.025, 0], { sides: 10 }),
  box('white', [0.08, 0.10, 0.10], [0, 0.146, 0.15], { cut: 0.028 }),
  box('mouth', [0.087, 0.023, 0.021], [0, 0.102, 0.146], { cut: 0.006 }),
  ...twin(
    box('white', [0.069, 0.102, 0.074], [0.15, 0.159, -0.005], { cut: 0.025 }),
    box('sclera', [0.065, 0.038, 0.027], [0.064, 0.207, 0.149], { cut: 0.009 }),
    box('eye', [0.025, 0.031, 0.014], [0.063, 0.207, 0.164], { cut: 0.005 }),
    box('hair', [0.073, 0.017, 0.025], [0.069, 0.243, 0.144], { turn: [0, 0, 0.12] }),
  ),
];
const swept = [
  box('hair', [0.324, 0.147, 0.32], [0, 0.298, -0.015], { cut: 0.055 }),
  box('hairLight', [0.264, 0.069, 0.103], [-0.026, 0.303, 0.106], { cut: 0.024, turn: [0, 0, -0.17] }),
  box('hair', [0.298, 0.156, 0.085], [0, 0.203, -0.122], { cut: 0.029 }),
];
const torso = (size, taper) => box('white', size, [0, 0.292, 0], { cut: 0.075, taper });
const chest = [
  box('shade', [0.12, 0.205, 0.03], [0, 0.469, 0.15], { cut: 0.012 }),
  box('shade', [0.405, 0.076, 0.27], [0, 0.028, 0], { cut: 0.02 }),
];
const lapels = twin(box('trim', [0.059, 0.16, 0.035], [0.093, 0.50, 0.129], { turn: [0, 0, -0.54] }));

const newHeads = extraHeads(head);
const newOutfits = extraOutfits(torso);
const crowdParts = (entries) => Object.fromEntries(Object.entries(entries).map(([key, pieces]) =>
  [key, { count: 150, pieces }]));

/** Each part starts at the joint that drives it. */
export const PEOPLE_MODELS = {
  ...crowdParts(newHeads),
  ...crowdParts(newOutfits),
  ...crowdParts(EXTRA_BAGS),
  torso: { count: 150, pieces: [torso([0.43, 0.61, 0.277], [1.16, 0.96, 0]), ...chest,
    box('seam', [0.021, 0.36, 0.018], [0, 0.246, 0.145]),
    box('trim', [0.096, 0.069, 0.024], [-0.125, 0.425, 0.143], { cut: 0.01 })] },
  coat: { count: 150, pieces: [torso([0.47, 0.60, 0.294], [1.12, 1, 0]), ...chest, ...lapels,
    box('white', [0.52, 0.33, 0.339], [0, -0.112, -0.008], { cut: 0.045, taper: [0.77, 0.82, 0] }),
    box('seam', [0.036, 0.62, 0.029], [0, 0.165, 0.161]),
    ...twin(box('shade', [0.123, 0.062, 0.029], [0.153, 0.106, 0.151], { turn: [0, 0, 0.19] }))] },
  hoodie: { count: 150, pieces: [torso([0.475, 0.593, 0.3], [1.12, 1, 0]),
    box('white', [0.284, 0.218, 0.219], [0, 0.531, -0.085], { cut: 0.066 }),
    box('shade', [0.277, 0.135, 0.059], [0, 0.185, 0.136], { cut: 0.032 }),
    ...twin(box('trim', [0.018, 0.173, 0.027], [0.046, 0.428, 0.149], { turn: [0, 0, 0.08] }))] },
  workwear: { count: 150, pieces: [torso([0.465, 0.596, 0.292], [1.12, 1, 0]),
    ...twin(
      box('badge', [0.074, 0.398, 0.043], [0.155, 0.375, 0.139], { cut: 0.014 }),
      box('trim', [0.15, 0.055, 0.039], [0.11, 0.163, 0.151], { cut: 0.009 })),
    box('shade', [0.409, 0.072, 0.291], [0, 0.052, 0], { cut: 0.02 })] },
  suit: { count: 150, pieces: [torso([0.435, 0.606, 0.275], [1.19, 1, 0]), ...lapels,
    box('trim', [0.145, 0.251, 0.026], [0, 0.438, 0.144], { cut: 0.009 }),
    box('seam', [0.043, 0.233, 0.028], [0, 0.415, 0.163], { cut: 0.008 }),
    box('shade', [0.029, 0.076, 0.024], [-0.037, 0.198, 0.142], { cut: 0.009 }),
    box('trim', [0.091, 0.033, 0.019], [-0.153, 0.364, 0.145], { cut: 0.008 })] },
  bomber: { count: 150, pieces: [torso([0.49, 0.551, 0.31], [1.04, 0.92, 0]), ...chest,
    box('seam', [0.429, 0.091, 0.307], [0, 0.045, 0], { cut: 0.025 }),
    box('trim', [0.056, 0.34, 0.021], [0, 0.298, 0.162], { cut: 0.01 }),
    ...twin(box('shade', [0.099, 0.129, 0.039], [0.147, 0.234, 0.151], { turn: [0, 0, 0.37] }))] },
  raincoat: { count: 150, pieces: [torso([0.46, 0.6, 0.309], [1.12, 1, 0]),
    box('white', [0.57, 0.411, 0.343], [0, -0.13, -0.014], { cut: 0.04, taper: [0.75, 0.88, 0] }),
    box('shade', [0.366, 0.123, 0.273], [0, 0.532, -0.013], { cut: 0.04 }),
    ...[0.11, 0.24, 0.37].map((y) => box('trim', [0.042, 0.041, 0.029], [0.043, y, 0.161],
      { cut: 0.009 }))] },
  striped: { count: 150, pieces: [torso([0.441, 0.6, 0.286], [1.12, 0.99, 0]),
    ...[0.17, 0.29, 0.41].map((y) => box('shade', [0.405, 0.052, 0.303], [0, y, 0],
      { cut: 0.017, taper: [1.06, 1, 0] })),
    box('trim', [0.209, 0.078, 0.203], [0, 0.572, 0], { cut: 0.025 })] },
  overalls: { count: 150, pieces: [torso([0.459, 0.6, 0.288], [1.1, 1, 0]),
    box('shade', [0.358, 0.32, 0.062], [0, 0.265, 0.131], { cut: 0.022 }),
    box('seam', [0.145, 0.10, 0.033], [0, 0.292, 0.176], { cut: 0.015 }),
    ...twin(
      box('shade', [0.058, 0.187, 0.058], [0.108, 0.491, 0.13], { cut: 0.01 }),
      box('badge', [0.048, 0.047, 0.022], [0.108, 0.424, 0.162], { cut: 0.009 }))] },
  neck: { count: 150, pieces: [rod('white', [0.079, 0.09, 0.13, 'y', 8], [0, 0, 0])] },
  short: { count: 150, pieces: [...head, ...swept] },
  long: { count: 150, pieces: [...head, ...swept,
    box('hair', [0.329, 0.34, 0.128], [0, 0.123, -0.146], { cut: 0.042 }),
    ...twin(box('hair', [0.079, 0.259, 0.115], [0.138, 0.145, -0.066], { cut: 0.031 }))] },
  curls: { count: 150, pieces: [...head,
    lathe('hair', [[0, 0.22], [0.148, 0.225], [0.175, 0.283], [0.141, 0.357], [0.08, 0.395], [0, 0.4]],
      'y', [0, 0, -0.015], { sides: 9 }),
    ...twin(box('hairLight', [0.097, 0.083, 0.066], [0.079, 0.303, 0.134], { cut: 0.031 }))] },
  hat: { count: 150, pieces: [...head,
    rod('hair', [0.166, 0.181, 0.101, 'y', 10], [0, 0.308, -0.024]),
    box('shade', [0.303, 0.033, 0.199], [0, 0.277, 0.099], { cut: 0.013, turn: [-0.14, 0, 0] }),
    box('trim', [0.107, 0.051, 0.022], [0, 0.32, 0.146], { cut: 0.008 })] },
  shaved: { count: 150, pieces: [...head,
    box('shade', [0.234, 0.106, 0.1], [0, 0.101, 0.096], { cut: 0.039 }),
    box('mouth', [0.068, 0.018, 0.015], [0, 0.106, 0.149], { cut: 0.005 })] },
  bob: { count: 150, pieces: [...head,
    box('hairLight', [0.351, 0.126, 0.345], [0, 0.306, -0.013], { cut: 0.046 }),
    box('hairLight', [0.328, 0.254, 0.123], [0, 0.174, -0.142], { cut: 0.037 }),
    ...twin(box('hairLight', [0.089, 0.237, 0.158], [0.133, 0.188, -0.029], { cut: 0.032 }))] },
  beanie: { count: 150, pieces: [...head,
    lathe('hairLight', [[0, 0.241], [0.165, 0.243], [0.177, 0.29], [0.147, 0.375], [0, 0.395]],
      'y', [0, 0, -0.008], { sides: 10 }),
    rod('hair', [0.169, 0.168, 0.056, 'y', 10], [0, 0.248, -0.008]),
    box('trim', [0.06, 0.036, 0.016], [0.07, 0.252, 0.156], { cut: 0.006 })] },
  glasses: { count: 150, pieces: [...head, ...swept,
    ...twin(
      box('eye', [0.13, 0.076, 0.025], [0.071, 0.203, 0.171], { cut: 0.011 }),
      box('visor', [0.104, 0.051, 0.015], [0.071, 0.204, 0.189], { cut: 0.009 })),
    box('eye', [0.051, 0.021, 0.022], [0, 0.21, 0.171], { cut: 0.005 })] },
  hardhat: { count: 150, pieces: [...head,
    lathe('badge', [[0, 0.247], [0.204, 0.247], [0.186, 0.285], [0.151, 0.351], [0.084, 0.378], [0, 0.388]],
      'y', [0, 0, 0], { sides: 10 }),
    box('trim', [0.056, 0.044, 0.263], [0, 0.366, 0], { cut: 0.02 }),
    box('badge', [0.324, 0.038, 0.202], [0, 0.264, 0.127], { cut: 0.013 })] },
  ponytail: { count: 150, pieces: [...head, ...swept,
    rod('trim', [0.054, 0.059, 0.057, 'z', 8], [0, 0.279, -0.164]),
    box('hairLight', [0.104, 0.234, 0.126], [0.027, 0.175, -0.195], { cut: 0.036, turn: [0.31, 0, 0.24] })] },
  arm: { count: 300, pieces: [box('white', [0.16, 0.324, 0.171], [0, -0.133, 0],
    { cut: 0.033, taper: [1.12, 1.12, 0] })] },
  sleeve: { count: 300, pieces: [box('white', [0.132, 0.285, 0.134], [0, -0.105, 0], { cut: 0.025 }),
    box('shade', [0.124, 0.051, 0.127], [0, -0.223, 0], { cut: 0.012 })] },
  hand: { count: 300, pieces: [box('white', [0.092, 0.125, 0.071], [0, -0.047, 0], { cut: 0.022 }),
    box('white', [0.036, 0.063, 0.054], [0.042, -0.034, 0.005], { cut: 0.012, turn: [0, 0, -0.26] })] },
  leg: { count: 300, pieces: [box('white', [0.196, 0.466, 0.21], [0, -0.203, 0], { cut: 0.04 }),
    box('shade', [0.106, 0.074, 0.023], [0, -0.373, 0.092], { cut: 0.009 })] },
  shin: { count: 300, pieces: [
    box('white', [0.146, 0.369, 0.157], [0, -0.164, 0], { cut: 0.034, taper: [1.12, 1.1, 0] }),
    box('shoe', [0.155, 0.113, 0.269], [0, -0.372, 0.05], { cut: 0.032 }),
    box('sole', [0.16, 0.037, 0.273], [0, -0.422, 0.05], { cut: 0.011 }),
    box('trim', [0.092, 0.018, 0.073], [0, -0.324, 0.077], { cut: 0.008 })] },
  bag: { count: 150, pieces: [
    box('shade', [0.153, 0.319, 0.367], [0, -0.2, 0.025], { cut: 0.048 }),
    box('seam', [0.157, 0.117, 0.346], [0, -0.127, 0.025], { cut: 0.025 }),
    box('trim', [0.163, 0.055, 0.077], [0, -0.165, 0.047], { cut: 0.012 }),
    rod('seam', [0.028, 0.028, 0.172, 'z', 7], [0, 0.011, 0.025])] },
  case: { count: 150, pieces: [
    box('seam', [0.138, 0.27, 0.427], [0, -0.199, 0.019], { cut: 0.028 }),
    box('shade', [0.145, 0.096, 0.415], [0, -0.12, 0.019], { cut: 0.013 }),
    box('trim', [0.151, 0.042, 0.089], [0, -0.146, 0.039], { cut: 0.008 }),
    rod('shoe', [0.024, 0.024, 0.146, 'z', 7], [0, -0.011, 0.021])] },
  parcel: { count: 150, pieces: [
    box('trim', [0.182, 0.268, 0.297], [0, -0.218, 0.016], { cut: 0.018, taper: [1.18, 1, 0] }),
    box('shade', [0.193, 0.035, 0.304], [0, -0.091, 0.017], { cut: 0.009 }),
    ...twin(box('seam', [0.03, 0.123, 0.03], [0.067, -0.054, 0.043], { cut: 0.006 }))] },
  backpack: { count: 150, pieces: [
    box('seam', [0.317, 0.379, 0.211], [0, 0.319, -0.215], { cut: 0.051 }),
    box('shade', [0.26, 0.146, 0.072], [0, 0.225, -0.329], { cut: 0.022 }),
    ...twin(box('seam', [0.043, 0.42, 0.027], [0.153, 0.347, 0.15], { turn: [0, 0, 0.095] }))] },
};

const SKINS = [0xf2c9a4, 0xd9a27c, 0xb87a52, 0x8a5638, 0x5f3a28];
const TOPS = [0x3378a3, 0xc9503a, 0xe0b23a, 0x668f55, 0x8a5a9a, 0xe6dfca, 0x525361, 0xd98a9a, 0x4f8f8a,
  0x506ab0, 0xbd7645, 0xb75268, 0x43765f, 0x8691a1, 0xb9a178, 0x7a5048, 0x559faf, 0x9a84bb,
  0x5f707b, 0xd09266, 0xce6b6b, 0x698f87, 0x68694b, 0xa35a72, 0x56728f, 0xd4be85, 0x9067a0];
const LEGS = [0x425979, 0x82634f, 0x555361, 0x8e887a, 0x5e4965];
const HEADS = ['short', 'long', 'curls', 'hat', 'shaved', 'bob', 'beanie', 'glasses', 'hardhat', 'ponytail',
  ...Object.keys(newHeads)];
const OUTFITS = ['torso', 'coat', 'hoodie', 'workwear', 'suit', 'bomber', 'raincoat', 'striped', 'overalls',
  ...Object.keys(newOutfits)];
const EXTRAS = [null, 'bag', 'case', 'backpack', 'parcel', ...Object.keys(EXTRA_BAGS), null, null, null];
const matching = { hardhat: 'workwear', beanie: 'hoodie' };

/** Always the same person for the same number. */
export function lookFor(id) {
  const pick = (list, k) => list[Math.floor((((id + 1) * k) % 1) * list.length)];
  const head = pick(HEADS, 0.381966);
  const extra = pick(EXTRAS, 0.7321);
  return {
    skin: pick(SKINS, 0.618), top: pick(TOPS, 0.7548), legs: pick(LEGS, 0.5698), head,
    body: matching[head] ?? pick(OUTFITS, 0.4142), extra, back: BACK_EXTRAS.has(extra),
    tall: 0.86 + ((id * 0.236) % 1) * 0.28, wide: 0.85 + ((id * 0.327) % 1) * 0.32,
  };
}
