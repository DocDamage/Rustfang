// Crowd extras stay in the same coordinates as the base civilian parts.
import { box, lathe, rod, twin } from '../../parts/pieces.js';

const bevel = (color, size, at, cut = 0.025) => box(color, size, at, { cut });
const band = (color, width, y, depth, z = 0.142) => bevel(color, [width, 0.06, depth], [0, y, z], 0.014);
const ends = (color, outline) => lathe(color, outline, 'y', [0, 0, 0], { sides: 9 });

export function extraHeads(face) {
  const crown = (color, width, height, depth, x = 0, y = 0.3) =>
    bevel(color, [width, height, depth], [x, y, -0.014], 0.043);
  const cap = (color) => rod(color, [0.147, 0.18, 0.097, 'y', 10], [0, 0.321, -0.014]);
  const bill = (color, z = 0.132) => bevel(color, [0.282, 0.04, 0.211], [0, 0.283, z], 0.017);
  const side = (color, x, y, z, height) => bevel(color, [0.08, height, 0.13], [x, y, z], 0.031);
  return {
    buzz: [...face, crown('shade', 0.276, 0.053, 0.27, 0, 0.306)],
    flattop: [...face, crown('hair', 0.303, 0.149, 0.298, 0, 0.335)],
    pompadour: [...face, crown('hair', 0.32, 0.125, 0.307),
      bevel('hairLight', [0.259, 0.145, 0.206], [-0.033, 0.357, 0.06], 0.04)],
    mohawk: [...face, bevel('badge', [0.084, 0.139, 0.307], [0, 0.343, 0.005], 0.035)],
    undercut: [...face, crown('hair', 0.214, 0.1, 0.298, -0.045),
      bevel('hairLight', [0.191, 0.079, 0.143], [-0.074, 0.275, 0.087], 0.027)],
    frizz: [...face, crown('hairLight', 0.406, 0.168, 0.346, 0, 0.331),
      ...twin(side('hairLight', 0.166, 0.276, 0.016, 0.105))],
    topknot: [...face, crown('hair', 0.32, 0.094, 0.298),
      rod('hair', [0.063, 0.07, 0.116, 'y', 8], [0.025, 0.406, -0.064])],
    braids: [...face, crown('hair', 0.318, 0.101, 0.305),
      ...twin(rod('hairLight', [0.043, 0.028, 0.295, 'y', 7], [0.161, 0.139, -0.022],
        { turn: [-0.23, 0, -0.16] }), bevel('badge', [0.057, 0.032, 0.063], [0.181, 0.03, -0.017], 0.009))],
    twinBuns: [...face, crown('hair', 0.32, 0.108, 0.309),
      ...twin(bevel('hairLight', [0.117, 0.103, 0.126], [0.136, 0.353, -0.058], 0.042))],
    visorCap: [...face, cap('visor'), bill('shade'), band('trim', 0.09, 0.32, 0.031)],
    backwardsCap: [...face, cap('badge'), bill('shade', -0.153)],
    flatCap: [...face, crown('shade', 0.356, 0.089, 0.325), bill('seam', 0.088)],
    trilby: [...face, cap('hair'), rod('hair', [0.238, 0.225, 0.031, 'y', 10], [0, 0.267, 0]), capBand()],
    bucketHat: [...face, cap('shade'), ends('trim', [[0.195, 0.306], [0.212, 0.28], [0.254, 0.207],
      [0.24, 0.206], [0.193, 0.27]])],
    earmuffs: [...face, crown('hair', 0.31, 0.071, 0.28),
      ...twin(side('badge', 0.169, 0.175, 0.002, 0.117))],
    bandana: [...face, crown('hair', 0.32, 0.1, 0.296),
      rod('badge', [0.163, 0.172, 0.047, 'y', 9], [0, 0.247, -0.006])],
    safetyGlasses: [...face, crown('shade', 0.29, 0.071, 0.293),
      bevel('visor', [0.298, 0.078, 0.038], [0, 0.203, 0.165], 0.022)],
    scarf: [...face, crown('hairLight', 0.331, 0.132, 0.33),
      ...twin(side('trim', 0.149, 0.15, -0.033, 0.27)), band('trim', 0.21, 0.086, 0.061, 0.118)],
    respirator: [...face, crown('hair', 0.301, 0.091, 0.292),
      bevel('visor', [0.197, 0.112, 0.082], [0, 0.12, 0.162], 0.03),
      ...twin(rod('shade', [0.052, 0.053, 0.05, 'z', 8], [0.077, 0.115, 0.205]))],
    moustache: [...face, crown('hairLight', 0.307, 0.072, 0.291),
      ...twin(box('hair', [0.077, 0.043, 0.033], [0.034, 0.118, 0.161], { cut: 0.013, turn: [0, 0, -0.18] }))],
  };
}

function capBand() {
  return rod('trim', [0.157, 0.162, 0.033, 'y', 10], [0, 0.289, -0.01]);
}

const zip = (color, y = 0.31) => bevel(color, [0.025, 0.422, 0.019], [0, y, 0.153], 0.007);
const pockets = (color, y = 0.23) => twin(bevel(color, [0.116, 0.06, 0.024], [0.128, y, 0.142], 0.012));
const straps = (color) => twin(box(color, [0.061, 0.326, 0.036], [0.128, 0.367, 0.144],
  { cut: 0.009, turn: [0, 0, -0.12] }));
const hem = (length = 0.32, width = 0.49) => bevel('white', [width, length, 0.315], [0, -length * 0.34, -0.007]);

export function extraOutfits(torso) {
  const look = (width, ...pieces) => [torso([width, 0.596, 0.288], [1.1, 0.98, 0]), ...pieces.flat()];
  return {
    cardigan: look(0.445, zip('trim'), pockets('shade', 0.18), band('seam', 0.41, 0.06, 0.028)),
    quilted: look(0.495, ...[0.1, 0.23, 0.36, 0.49].map((y) => band('shade', 0.45, y, 0.047)), zip('seam')),
    nightVest: look(0.47, straps('trim'), band('trim', 0.448, 0.166, 0.043), zip('badge')),
    trench: look(0.475, hem(0.46, 0.526), straps('shade'), band('seam', 0.452, 0.081, 0.044),
      pockets('trim', 0.22)),
    poncho: look(0.521, hem(0.34, 0.62), band('shade', 0.499, 0.161, 0.055),
      band('trim', 0.392, 0.315, 0.036)),
    apron: look(0.447, hem(0.28, 0.382), straps('trim'),
      bevel('shade', [0.302, 0.349, 0.056], [0, 0.233, 0.148], 0.028), pockets('seam', 0.118)),
    uniform: look(0.479, straps('shade'), zip('seam'), pockets('trim', 0.43), band('badge', 0.121, 0.35, 0.036)),
    western: look(0.45, zip('trim'), pockets('seam', 0.366), band('badge', 0.415, 0.518, 0.059)),
    deckhand: look(0.468, hem(0.21, 0.42), straps('badge'), pockets('shade', 0.305),
      band('trim', 0.386, 0.119, 0.053)),
    teamJersey: look(0.465, band('trim', 0.457, 0.471, 0.058),
      bevel('badge', [0.167, 0.185, 0.034], [0, 0.328, 0.15], 0.018), band('shade', 0.433, 0.092, 0.038)),
    courier: look(0.45, box('badge', [0.067, 0.45, 0.029], [-0.016, 0.328, 0.15],
      { cut: 0.009, turn: [0, 0, 0.59] }), pockets('seam', 0.202)),
    labCoat: look(0.438, hem(0.36, 0.466), zip('shade'), pockets('shade', 0.095),
      band('visor', 0.13, 0.42, 0.044)),
    flannel: look(0.457, ...[0.16, 0.31, 0.463].map((y) => band('shade', 0.45, y, 0.029)),
      straps('seam'), pockets('trim', 0.378)),
    thermal: look(0.463, straps('seam'), zip('badge'), band('trim', 0.258, 0.568, 0.106)),
    shawl: look(0.492, hem(0.215, 0.482), box('shade', [0.265, 0.477, 0.047], [0.066, 0.387, 0.144],
      { cut: 0.036, turn: [0, 0, 0.38] }), pockets('trim', 0.175)),
    formalVest: look(0.42, straps('trim'), zip('shade'), band('seam', 0.416, 0.103, 0.056)),
    galaCoat: look(0.451, hem(0.425, 0.52), straps('trim'), zip('badge'), pockets('seam', 0.257)),
    paddedVest: look(0.52, ...[0.12, 0.29, 0.465].map((y) => band('trim', 0.487, y, 0.039)),
      zip('shade'), band('seam', 0.468, 0.057, 0.054)),
  };
}

export const BACK_EXTRAS = new Set(['backpack', 'daypack', 'bedroll']);
export const EXTRA_BAGS = {
  daypack: [
    bevel('visor', [0.278, 0.334, 0.164], [0, 0.317, -0.205], 0.045),
    bevel('badge', [0.22, 0.12, 0.083], [0, 0.22, -0.288]), ...straps('seam')],
  bedroll: [
    rod('trim', [0.102, 0.103, 0.388, 'x', 9], [0, 0.287, -0.236]),
    ...twin(rod('seam', [0.113, 0.113, 0.048, 'x', 9], [0.128, 0.287, -0.236])), ...straps('seam')],
  toolkit: [
    bevel('badge', [0.178, 0.21, 0.388], [0, -0.18, 0.023]), band('seam', 0.183, -0.132, 0.386, 0.02),
    rod('seam', [0.023, 0.023, 0.19, 'z', 7], [0, -0.03, 0.02])],
  marketTote: [
    bevel('trim', [0.17, 0.359, 0.299], [0, -0.217, 0.019], 0.039),
    bevel('badge', [0.185, 0.061, 0.249], [0, -0.225, 0.018]),
    rod('seam', [0.025, 0.025, 0.175, 'z', 7], [0, -0.028, 0.021])],
  umbrella: [
    rod('seam', [0.024, 0.024, 0.58, 'y', 7], [0, -0.246, 0.012]),
    rod('visor', [0.077, 0.039, 0.338, 'y', 8], [0, -0.255, 0.014]),
    rod('badge', [0.084, 0.084, 0.041, 'y', 8], [0, -0.145, 0.014])],
  lunchPail: [
    bevel('shade', [0.21, 0.212, 0.284], [0, -0.185, 0.014], 0.041),
    bevel('visor', [0.223, 0.05, 0.292], [0, -0.106, 0.015]),
    rod('trim', [0.024, 0.024, 0.13, 'z', 7], [0, -0.03, 0.016])],
  duffel: [
    rod('shade', [0.136, 0.137, 0.408, 'z', 9], [0, -0.205, 0.019]),
    rod('badge', [0.144, 0.144, 0.062, 'z', 9], [0, -0.205, 0.123]),
    rod('seam', [0.022, 0.023, 0.2, 'z', 7], [0, -0.041, 0.02])],
  cameraBag: [
    bevel('seam', [0.226, 0.229, 0.308], [0, -0.197, 0.015], 0.042),
    rod('visor', [0.071, 0.081, 0.078, 'x', 10], [-0.125, -0.18, 0.028]),
    rod('trim', [0.025, 0.025, 0.181, 'z', 7], [0, -0.041, 0.02])],
};
