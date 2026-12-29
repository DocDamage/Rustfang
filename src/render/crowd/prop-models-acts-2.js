// Instruments and gear of Last Rites FM, Curb Voltage and Iron Vesper. Set out like prop-models-acts-1.js.
import { box, lathe, plate, ring, rod, tube, twin } from '../../parts/pieces.js';
import { GEAR_3 } from './prop-models-acts-3.js';
import { ball, legs } from './prop-models-night.js';
import { BOLT, drumKit, fretted, metal, mic, micStand, paint, pegs, rigLegs, stick, turntable, vintage, wider,
} from './prop-parts-acts.js';

export const GEAR_2_COLORS = { acid: { hex: 0x9dff2e, shine: 0.2, wear: 0 }, marrow: paint(0xd9cdae),
  coffin: paint(0x3a342f), volt: paint(0x2456d6), bolt: paint(0xf7cf24), slate: metal(0x625d68),
    blood: paint(0xb3141f),
  candy: paint(0xf2318d), teal: paint(0x1fc3b8), violet: paint(0x6a2fa8), spotted: paint(0xd99a3e),
  midnight: paint(0x232860), tusk: metal(0xc4beb4), ember: paint(0xe8641f), holo: metal(0xb8f0d6),
  lilac: metal(0xb58ae0), mint: { hex: 0x5df2b0, shine: 0.2, wear: 0 } };

const lit = { glow: true };
const bolt = (color, k, at, turn = -0.2, thick = 0.012) => plate(color, wider(BOLT, k), [thick, 0, 'z'], at,
  { turn: [0, 0, turn] });

// Last Rites FM
/** Ribs in pairs from a spine at the back, `y` up the handle. */
const ribs = (y, k = 1) => [0, 1, 2].flatMap((i) => twin(tube('marrow', [[0, y + i * 0.04 * k, -0.03 * k],
  [(0.05 - i * 0.004) * k, y + (i * 0.04 + 0.012) * k, -0.02 * k], [(0.056 - i * 0.004) * k, y + i * 0.04 * k,
    0.024 * k], [0.02 * k, y + (i * 0.04 - 0.022) * k, 0.046 * k]], 0.006 * k)));
const spine = (from, to, r) => Array.from({ length: Math.round((to - from) / (r * 1.5)) }, (_, i) => {
  const y = from + (i + 0.5) * r * 1.5;
  return [rod('marrow', [r * 0.8, r, r * 1.2, 'y', 8], [0, y, 0]), box('marrow', [r * 3, r * 0.5, r * 0.8], [0, y,
    -r * 0.5], { cut: r * 0.2 })];
});
const candle = (x, y, z) => [rod('marrow', [0.03, 0.034, 0.12, 'y', 9], [x, y + 0.06, z]), ball('acid', 0.022, [x,
  y + 0.15, z], 7)].map((piece, i) => (i ? { ...piece, ...lit } : piece));
const SKULL = [[-0.05, 0.1], [0.05, 0.1], [0.075, 0.05], [0.05, -0.02], [0.03, -0.13], [-0.03, -0.13], [-0.05, -0.02],
  [-0.075, 0.05]];
const ram = (at, k = 1) => [plate('marrow', wider(SKULL, k), [0.05 * k, 0.01 * k, 'z'], at), ...[-1,
  1].flatMap((s) => [
  tube('marrow', [[0.04, 0.09], [0.12, 0.13], [0.2, 0.08], [0.21, -0.02], [0.27, -0.05]].map(([x, y], i) => [
    at[0] + s * x * k, at[1] + y * k, at[2] + (i > 2 ? 0.02 : 0)]), 0.02 * k),
  ball('coal', 0.017 * k, [at[0] + s * 0.036 * k, at[1] + 0.04 * k, at[2] + 0.022 * k], 7)]),
box('coal', [0.014 * k, 0.05 * k, 0.012], [at[0], at[1] - 0.07 * k, at[2] + 0.024 * k])];
const COFFIN = [[-0.68, 0.02], [-0.42, 0.34], [0.42, 0.34], [0.68, 0.02], [0.6, -0.3], [-0.6, -0.3]];
const wave = (color, w, h, at, n = 13) => Array.from({ length: n }, (_, i) => box(color, [(w / n) * 0.55,
  h * (0.2 + 0.8 * Math.abs(Math.sin(i * 2.3) * Math.cos(i * 0.7))), 0.008], [at[0] + (i - (n - 1) / 2) * (w / n),
  at[1], at[2]], lit));
const recorder = [box('coffin', [0.36, 0.26, 0.11], [0, 0, 0], { cut: 0.016 }), box('slate', [0.33, 0.23, 0.114]),
  box('black', [0.2, 0.1, 0.12], [0.02, -0.02, 0]), ...[-1, 1].flatMap((s) => [ring('acid', [0.026, 0.008, 'z', 12],
    [0.02 + s * 0.05, -0.02, 0.06], lit), ring('black', [0.036, 0.004, 'z', 12], [0.02 + s * 0.05, -0.02, 0.06])]),
  box('black', [0.13, 0.03, 0.118], [0.06, 0.075, 0]), ...wave('acid', 0.11, 0.024, [0.06, 0.075, 0.061], 9),
  ...[0, 1, 2, 3].map((i) => box('marrow', [0.03, 0.02, 0.124], [-0.04 + i * 0.04, -0.094, 0])),
  ...[0, 1, 2, 3].map((i) => box('black', [0.07, 0.006, 0.118], [-0.11, 0.05 + i * 0.014, 0])),
  tube('walnut', [[-0.18, 0.08, 0], [-0.13, 0.17, 0], [0.13, 0.17, 0], [0.18, 0.08, 0]], 0.011),
  rod('slate', [0.014, 0.014, 0.048, 'y', 8], [-0.147, 0.108, 0.045]),
  ring('slate', [0.018, 0.0038, 'z', 14], [-0.112, 0.137, -0.04])];

// Curb Voltage
const samplerPads = (y) => [box('volt', [0.46, 0.08, 0.34], [0, y, 0], { cut: 0.014 }), box('bolt', [0.465, 0.02,
  0.345],
  [0, y - 0.022, 0]), ...Array.from({ length: 12 }, (_, i) => box('bolt', [0.058, 0.018, 0.058],
    [0.02 + (i % 4) * 0.066,
  y + 0.045, -0.02 + Math.floor(i / 4) * 0.066], lit)), box('black', [0.15, 0.014, 0.06], [-0.02, y + 0.04, -0.11]),
...[0, 1, 2, 3, 4, 5].map((i) => box('bolt', [0.01, 0.018, 0.012 + (i % 3) * 0.012], [-0.07 + i * 0.02, y + 0.041,
  -0.11], lit)), rod('gun', [0.03, 0.03, 0.04, 'y', 12], [0.17, y + 0.05, -0.11]), ...[0, 1, 2,
    3].map((i) => rod('coal',
  [0.014, 0.014, 0.034, 'y', 9], [-0.19 + (i % 2) * 0.04, y + 0.05, -0.12 + Math.floor(i / 2) * 0.045])),
...[0, 1, 2, 3, 4, 5].map((i) => box(i % 2 ? 'white' : 'black', [0.022, 0.022, 0.35], [-0.2 + i * 0.022, y + 0.004
  + (i % 2) * 0.004, 0]))];
const EXPLORER = [[-0.1, 0.17], [0.05, 0.15], [0.13, 0.02], [0.27, -0.1], [0.24, -0.17], [0.06, -0.2], [-0.12, -0.36],
  [-0.2, -0.33], [-0.16, -0.06], [-0.22, 0.12], [-0.18, 0.18]];

// Iron Vesper
const rose = (r, at, n = 6) => [rod('blood', [r * 0.94, r * 0.94, 0.012, 'z', 20], at), ring('slate', [r, r * 0.09,
  'z',
  20], at), ring('slate', [r * 0.3, r * 0.08, 'z', 12], at), ...Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2;
  return [box('slate', [r * 0.09, r * 0.72, 0.02], [at[0] + Math.sin(a) * r * 0.6, at[1] + Math.cos(a) * r * 0.6,
    at[2]], { turn: [0, 0, -a] }), ring('slate', [r * 0.2, r * 0.05, 'z', 9], [at[0] + Math.sin(a + 0.52) * r * 0.68,
    at[1] + Math.cos(a + 0.52) * r * 0.68, at[2]])];
}).flat()];
/** A window with a point at the top. */
const lancet = (w, h, at, turn = 0) => [plate('slate', [[-w, -h], [w, -h], [w, h * 0.3], [0, h], [-w, h * 0.3]], [0.02,
  0,
  'z'], at, { turn: [0, 0, turn] }), plate('blood', [[-w * 0.68, -h * 0.85], [w * 0.68, -h * 0.85], [w * 0.68,
    h * 0.25],
  [0, h * 0.78], [-w * 0.68, h * 0.25]], [0.026, 0, 'z'], at, { turn: [0, 0, turn] })];
const WINGED = [[-0.05, 0.15], [0.05, 0.15], [0.09, 0.12], [0.17, 0.19], [0.13, 0.05], [0.2, -0.02], [0.14, -0.1],
  [0.18, -0.24], [0.11, -0.2], [0.03, -0.33], [-0.02, -0.22], [-0.17, -0.38], [-0.21, -0.14], [-0.15, 0.0],
  [-0.24, 0.2], [-0.1, 0.13]];
const DRAGON_BODY = [[-0.04, 0.12], [0.05, 0.1], [0.1, 0.16], [0.16, 0.13], [0.12, 0.02], [0.2, 0], [0.15, -0.08],
  [0.2, -0.17], [0.13, -0.2], [0.09, -0.3], [0, -0.27], [-0.08, -0.31], [-0.17, -0.24], [-0.2, -0.08], [-0.15, 0.04],
  [-0.21, 0.24], [-0.12, 0.13]];
const spire = (x, z, y, high, r) => [rod('slate', [r, r * 1.3, high, 'y', 6], [x, y + high / 2, z]), rod('slate',
  [0.001,
  r * 2, high * 0.5, 'y', 6], [x, y + high * 1.25, z])];
const bridge = (y, color = 'gun', wide = 0.08) => [-0.02, 0.07].map((dy) => box('coal', [wide, 0.034, 0.066], [0,
  y + dy + 0.02, 0])).concat(box(color, [wide * 1.05, 0.03, 0.07], [0, y - 0.07, 0]));

export const GEAR_2 = {
  ...GEAR_3,
  'rites-mic': [...spine(-0.09, 0.07, 0.016), rod('acid', [0.013, 0.013, 0.05, 'y', 8], [0, 0.08, 0], lit),
    ...vintage('slate', 'coal', 0.16), ...ribs(0.09)],
  'rites-stand': [box('coffin', [0.42, 0.07, 0.3], [0, 0.035, 0], { cut: 0.02 }), box('slate', [0.32, 0.07, 0.22], [0,
    0.1, 0], { cut: 0.02 }), box('black', [0.16, 0.045, 0.226], [0, 0.1, 0]), ...wave('acid', 0.14, 0.036, [0, 0.1,
    0.116], 9), ...spine(0.13, 1.28, 0.03), rod('acid', [0.022, 0.022, 0.12, 'y', 8], [0, 1.33, 0], lit),
  ...vintage('slate', 'coal', 1.46), ...ribs(1.33, 1.7)],
  'rites-spine-mic': [...spine(-0.1, 0.08, 0.017), ...vintage('gun', 'acid', 0.14), tube('acid', [[0.02, 0.07, 0.02],
    [-0.024, 0.03, 0.022], [0.024, -0.02, 0.022], [-0.02, -0.07, 0.02], [0, -0.1, 0]], 0.005)],
  'rites-cord': [rod('acid', [0.008, 0.008, 1, 'y', 7], [0, 0.5, 0])],
  'rites-belt-strap': [box('walnut', [0.038, 1, 0.014], [0, 0.5, 0], { cut: 0.005 }),
    box('marrow', [0.041, 0.09, 0.015], [0, 0.06, 0]),
    box('slate', [0.038, 0.07, 0.017], [0, 0.94, 0])],
  'rites-recorder': recorder,
  'rites-decks': [box('coffin', [1.36, 0.07, 0.5], [0, 0.93, 0], { cut: 0.012 }), box('slate', [1.38, 0.018, 0.52], [0,
    0.94, 0]), ...legs('coal', 0.56, 0.16, 0.9), plate('coffin', COFFIN, [0.06, 0, 'z'], [0, 0.56, 0.2]),
  plate('slate', wider(COFFIN, 1.05), [0.04, 0, 'z'], [0, 0.56, 0.19]), plate('black', wider(COFFIN, 0.9), [0.07, 0,
    'z'],
    [0, 0.56, 0.2]), ...wave('acid', 0.36, 0.2, [-0.36, 0.5, 0.24]), ...wave('acid', 0.36, 0.2, [0.36, 0.5, 0.24]),
  ...ram([0, 0.58, 0.25], 1.15), ...turntable(-0.42, 0.985), ...turntable(0.42, 0.985), box('coal', [0.34, 0.08, 0.4],
    [0, 0.99, 0], { cut: 0.01 }), ...[-1, 0, 1].flatMap((i) => [box('acid', [0.02, 0.012, 0.12], [i * 0.07, 1.034,
    -0.06], lit), box('marrow', [0.03, 0.02, 0.02], [i * 0.08, 1.036, 0.08 + i * 0.02])]), ...candle(-0.64, 0.95, 0.2),
  ...candle(-0.55, 0.95, 0.22), ...candle(0.64, 0.95, 0.2), ...candle(0.55, 0.95, 0.22)],
  // The records travel the way everything of theirs does. Held by the handle.
  'rites-case': [plate('coffin', [[-0.13, -0.5], [0.13, -0.5], [0.2, -0.16], [0.13, -0.04], [-0.13, -0.04], [-0.2,
    -0.16]], [0.15, 0.01, 'z']), plate('slate', [[-0.14, -0.51], [0.14, -0.51], [0.21, -0.16], [0.14, -0.03], [-0.14,
    -0.03], [-0.21, -0.16]], [0.03, 0, 'z']), tube('gun', [[-0.06, -0.04, 0], [-0.05, 0.01, 0], [0.05, 0.01, 0], [0.06,
    -0.04, 0]], 0.012), ...ram([0, -0.24, 0.08], 0.7)],
  'rites-lantern': [rod('slate', [0.05, 0.055, 0.02, 'y', 10], [0, -0.2, 0]), rod('acid', [0.034, 0.034, 0.1, 'y', 10],
    [0, -0.13, 0], lit), rod('slate', [0.02, 0.05, 0.03, 'y', 10], [0, -0.06, 0]), ...[0, 1, 2,
      3].map((i) => box('slate',
    [0.008, 0.12, 0.008], [Math.cos(i * 1.571) * 0.045, -0.13, Math.sin(i * 1.571) * 0.045])), ring('slate', [0.03,
      0.005,
    'z', 12], [0, -0.02, 0])],
  // Curb Voltage
  'curb-mic': [...mic('volt', 'bolt', 'gun', 0.037), rod('bolt', [0.017, 0.016, 0.06, 'y', 9], [0, -0.03, 0]),
    bolt('bolt', 0.12, [0, 0.045, 0.019])],
  'curb-sampler': samplerPads(0.03),
  'curb-rig': [...rigLegs(0.92), ...samplerPads(0.98)],
  'curb-guitar': [plate('volt', EXPLORER, [0.05, 0.008, 'z']), plate('bone', wider(EXPLORER, 1.04), [0.026, 0, 'z']),
    bolt('bolt', 1.2, [-0.09, -0.08, 0.026], 0.25), plate('bone', [[0.05, 0.02], [0.12, 0], [0.22, -0.1], [0.05,
      -0.14]],
      [0.056, 0, 'z']), ...bridge(-0.08), ...fretted(0.74, { head: [plate('volt', [[-0.03, 0], [0.03, 0], [0.06, 0.05],
      [0.02, 0.2], [-0.05, 0.18]], [0.026, 0, 'z'], [0, 0.73, 0.014]), bolt('bolt', 0.3, [0, 0.82, 0.028]),
    ...pegs('chrome', 0.77, 0.05)] })],
  'curb-pedal': [box('volt', [0.17, 0.07, 0.24], [0, 0.035, 0], { cut: 0.01 }), box('bolt', [0.16, 0.012, 0.22], [0,
    0.07,
    0]), box('black', [0.14, 0.014, 0.05], [0, 0.073, -0.02]), ...[-1, 0, 1].map((i) => rod('coal', [0.016, 0.018,
      0.03,
    'y', 9], [i * 0.05, 0.09, -0.08])), ...twin(rod('chrome', [0.014, 0.014, 0.04, 'y', 9], [0.045, 0.09, 0.07]))],
  'curb-kit': drumKit('volt', 'bolt', 'coal', [bolt('bolt', 0.95, [0, 0, 0.01])], { snare: 'gun' }),
  'curb-pad': [box('volt', [0.42, 0.06, 0.3], [0, 0, 0], { cut: 0.012 }), ...Array.from({ length: 6 }, (_, i) => box(
    i > 2 ? 'bolt' : 'coal', [0.115, 0.02, 0.09], [((i % 3) - 1) * 0.125, 0.034, -0.02 + Math.floor(i / 3) * 0.1],
    i > 2 ? lit : {})), box('black', [0.2, 0.014, 0.05], [0, 0.03, -0.11])],
  'curb-stick': stick('volt'),
  // Iron Vesper
  'iron-guitar': [plate('coal', WINGED, [0.05, 0.008, 'z']), plate('slate', wider(WINGED, 1.05), [0.03, 0, 'z']),
    ...rose(0.062, [-0.12, -0.08, 0.026]), ...lancet(0.026, 0.07, [-0.14, -0.24, 0.02], 0.2), ...lancet(0.024, 0.06,
      [0.1, -0.14, 0.02], -0.3), ...lancet(0.022, 0.05, [-0.15, 0.08, 0.02], 0.5), ...bridge(-0.1), ...fretted(0.74,
      { wood: 'coal', dots: 'blood', head: [plate('slate', [[-0.03, 0], [0.03, 0], [0.09, 0.03], [0.05, 0.1], [0.08,
        0.17], [0.02, 0.17], [-0.03, 0.29], [-0.04, 0.16], [-0.09, 0.15], [-0.05, 0.08]], [0.026, 0, 'z'], [0, 0.73,
        0.014]), ...rose(0.032, [0, 0.82, 0.03]), ...pegs('slate', 0.77, 0.06)] })],
  'iron-stand': [box('slate', [0.4, 0.05, 0.3], [0, 0.025, 0], { cut: 0.01 }), box('coal', [0.3, 0.12, 0.2], [0, 0.11,
    0],
    { taper: [0.6, 0.6, 0] }), ...rose(0.06, [0, 0.12, 0.09]), ...[[-0.17, 0.12], [0.17, 0.12], [-0.17, -0.12], [0.17,
    -0.12]].flatMap(([x, z]) => spire(x, z, 0.04, 0.16, 0.012)), ...[-0.07, 0.07].flatMap((x) => spire(x, 0, 0.1, 0.72,
    0.011)), ...lancet(0.045, 0.2, [0, 0.52, 0]), rod('slate', [0.014, 0.018, 1.3, 'y', 7], [0, 0.72, 0]), ...[-0.05,
    0.05].flatMap((x) => spire(x, 0, 1.02, 0.16, 0.008)), ...vintage('gun', 'coal', 1.47)],
  'iron-bass': [plate('coal', DRAGON_BODY, [0.05, 0.008, 'z']), plate('slate', wider(DRAGON_BODY, 1.06), [0.034, 0,
    'z']),
    ...lancet(0.026, 0.06, [-0.13, -0.02, 0.02], 0.15), ...lancet(0.022, 0.055, [0.1, -0.19, 0.02], -0.2), ...lancet(
      0.022, 0.055, [0.05, -0.23, 0.02]), ...bridge(-0.1, 'slate'), ...fretted(0.92, { wood: 'coal', dots: 'blood',
      n: 11, stringCount: 4,
      wide: 0.046, low: -0.18, head: [plate('slate', [[-0.03, 0], [0.03, 0], [0.05, 0.08], [0.12, 0.1], [0.13, 0.13],
        [0.06, 0.14], [0.12, 0.17], [0.06, 0.2], [0, 0.19], [-0.02, 0.26], [-0.05, 0.17]], [0.05, 0.006, 'z'], [0,
          0.91,
        0.014]), plate('slate', [[-0.03, 0.03], [-0.05, 0.12], [-0.12, 0.24], [-0.15, 0.13], [-0.19, 0.1], [-0.12,
          0.05]],
        [0.014, 0, 'z'], [0, 0.91, 0.0]), ball('blood', 0.011, [0.02, 1.07, 0.04], 6)] })],
  'iron-kit': [
    ...drumKit('blood', 'slate', 'coal', rose(0.24, [0, 0, 0.004]), { twice: true }),
    rod('coal', [.175,.19,.065,'y',24], [0,.565,-.708]),
    ring('slate', [.186,.006,'y',24], [0,.539,-.708]),
    rod('gun', [.018,.023,.514,'y',12], [0,.281,-.708]),
    ...[0,1,2].map(i=>rod('slate',[.013,.016,.22,'z',8],
      [.093*Math.sin(i*Math.PI*2/3),.02,-.708+.093*Math.cos(i*Math.PI*2/3)],
      {turn:[0,i*Math.PI*2/3,0]})),
    ...[-.27,.27].flatMap(x=>[
      box('gun',[.094,.012,.205],[x,.006,-.172],{cut:.008}),
      box('coal',[.081,.012,.137],[x,.018,-.195],{cut:.007,turn:[-.061,0,0]}),
      rod('slate',[.010,.010,.10,'x',10],[x,.027,-.102]),
      rod('gun',[.008,.009,.244,'y',8],[x,.151,-.094],{turn:[-.23,0,0]}),
      ball('coal',.027,[x,.27,-.069],10),
    ]),
  ],
  'iron-stick': stick('blood'),
  // On its side, on its way.
  'iron-keg': [rod('blood', [0.36, 0.36, 0.8, 'x', 20], [0, 0.36, 0]), rod('coal', [0.33, 0.33, 0.812, 'x', 20], [0,
    0.36,
    0]), ...[-0.39, -0.14, 0.14, 0.39].map((x) => ring('gun', [0.362, 0.014, 'x', 20], [x, 0.36, 0])), box('gun',
      [0.82, 0.06,
    0.2], [0, 0.36, 0])],
  // A barrel, a hub cap and a length of rail: all of it was going spare.
  'iron-barrel': [[-0.24, 0.8, 0.22], [0.25, 0.7, 0.2]].flatMap(([x, y, r], i) => [rod(i ? 'blood' : 'slate', [r, r, y,
    'y', 18], [x, y / 2, 0]), rod('coal', [r * 0.93, r * 0.93, y + 0.012, 'y', 18], [x, y / 2, 0]), ...[0.04, 0.35,
      0.65,
    0.97].map((k) => ring('gun', [r, 0.012, 'y', 18], [x, y * k, 0]))]).concat(cymbalOn(0.0, 1.12, 0.22)),
};

/** A hub cap on a bent pipe. */
function cymbalOn(x, y, z) {
  return [rod('gun', [0.012, 0.014, y, 'y', 6], [x, y / 2, z]), lathe('chrome', [[0.02, 0.03], [0.09, 0.02], [0.15,
    0]],
    'y', [x, y, z], { sides: 16, turn: [0.2, 0, 0] })];
}
