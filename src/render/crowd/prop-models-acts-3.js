// Instruments and gear of Sugar Circuit, Velvet Venom and the rappers in solo-2.js. The colours are in
// prop-models-acts-2.js.
import { box, lathe, plate, ring, rod, tube, twin } from '../../parts/pieces.js';
import { ball } from './prop-models-night.js';
import { drumKit, five, fretted, mic, micStand, pegs, planed, rigLegs, stick, vintage,
  wider } from './prop-parts-acts.js';
import { RUBY_PEDALS } from './stage/venom-ruby.js';

const lit = { glow: true };
const flat = (color, outline, thick, at, turn = 0) => plate(color, outline, [thick, 0, 'z'], at, { turn: [0, 0,
  turn] });
const knobs = (color, list) => list.map(([x, y]) => rod(color, [0.013, 0.013, 0.068, 'z', 8], [x, y, 0]));
const hardware = (y, color, wide = 0.08) => [box('coal', [wide, 0.034, 0.066], [0, y + 0.02, 0]), box('coal', [wide,
  0.034,
  0.066], [0, y + 0.11, 0]), box(color, [wide * 1.05, 0.036, 0.07], [0, y - 0.07, 0])];

// Sugar Circuit
const STAR = wider(five(0.34, 0.45), 1).map(([x, y]) => [x * Math.cos(0.3) - y * Math.sin(0.3) - 0.01,
  (x * Math.sin(0.3) + y * Math.cos(0.3)) * 0.98 - 0.08]);
/** Slanting stripes, `n` of them from `y` down, `w` wide. */
const zebra = (color, n, [x, y], w, step, z = 0.0295, lean = 0.5) => Array.from({ length: n }, (_, i) => box(color, [
  w * (0.7 + 0.3 * Math.sin(i * 2.1 + 1)), step * 0.42, 0.003], [x + Math.sin(i * 1.7) * 0.012, y - i * step, z],
    { turn: [
  0, 0, lean + Math.sin(i * 2.7) * 0.12] }));
const scarf = (color, a, long) => [box(color, [0.07, long, 0.014], [Math.sin(a) * 0.06, 1.3 - long / 2, Math.cos(a)
  * 0.06], { turn: [Math.cos(a) * -0.16, a, Math.sin(a) * 0.16], taper: [0.35, 1, 0] }), box(color, [0.1, long * 0.6,
  0.012], [Math.sin(a + 0.4) * 0.07, 1.27 - long * 0.4, Math.cos(a + 0.4) * 0.07], { turn: [0, a + 0.6, Math.sin(a)
  * 0.24], taper: [0.3, 1, 0] })];
const PBASS = [[-0.03, 0.1], [0.05, 0.08], [0.1, 0.16], [0.16, 0.17], [0.15, 0.05], [0.12, -0.04], [0.2, -0.16], [0.15,
  -0.3], [0, -0.33], [-0.16, -0.29], [-0.2, -0.15], [-0.13, -0.02], [-0.17, 0.12], [-0.16, 0.26], [-0.1, 0.25]];
const inline = (color) => plate(color, [[-0.03, 0], [0.03, 0], [0.05, 0.05], [0.02, 0.1], [0.04, 0.2], [-0.02, 0.22],
  [-0.05, 0.14], [-0.03, 0.06]], [0.026, 0, 'z'], [0, 0.91, 0.014]);
const tuners = (color) => [0, 1, 2, 3].map((i) => [rod(color, [0.006, 0.006, 0.05, 'x', 6], [-0.06, 0.95 + i * 0.045,
  0.01]), rod(color, [0.018, 0.018, 0.008, 'z', 9], [-0.092, 0.95 + i * 0.045, 0.01])]);

// Velvet Venom
/** A cobra with its hood up: `at` is the middle of the hood. */
const cobra = (k, [x, y, z]) => [plate('gold', [[-0.02, 0.1], [0.02, 0.1], [0.07, 0.04], [0.06, -0.05], [0.02, -0.11],
  [-0.02, -0.11], [-0.06, -0.05], [-0.07, 0.04]].map(([a, b]) => [a * k, b * k]), [0.018 * k, 0.004 * k, 'z'], [x, y,
    z]),
...[-2, -1, 0, 1, 2].map((i) => box('coal', [0.05 * k, 0.004 * k, 0.024 * k], [x, y + (i * 0.026 - 0.01) * k, z])),
ball('gold', 0.026 * k, [x, y + 0.09 * k, z + 0.02 * k], 8), ...[-1, 1].map((s) => ball('blood', 0.006 * k, [
  x + s * 0.014 * k, y + 0.1 * k, z + 0.042 * k], 5)), tube('gold', [[0, -0.1], [0.05, -0.15], [-0.03, -0.2], [-0.05,
  -0.26], [0.04, -0.27], [0.1, -0.23]].map(([a, b]) => [x + a * k, y + b * k, z]), 0.017 * k)];
const VEE = [[-0.05, 0.16], [0.05, 0.16], [0.24, -0.34], [0.16, -0.36], [0, -0.1], [-0.16, -0.36], [-0.24, -0.34]];
const spots = (list, z) => list.map(([x, y], i) => rod('coal', [0.011 + (i % 3) * 0.003, 0.011 + (i % 3) * 0.003,
  0.003, 'z',
  6], [x, y, z]));
const snake = (r, from, to, turns, thick) => tube('gold', Array.from({ length: turns * 8 + 1 }, (_, i) => {
  const [a, y] = [(i / 8) * Math.PI * 2, from + ((to - from) * i) / (turns * 8)];
  return [Math.cos(a) * r, y, Math.sin(a) * r];
}), thick);

// Gravel Jack
const boar = (x, y, z) => [lathe('tusk', [[0.075, 0], [0.066, 0.035], [0.04, 0.075], [0.036, 0.1]], 'z', [x, y, z],
  { sides: 10 }), rod('walnut', [0.036, 0.036, 0.008, 'z', 10], [x, y - 0.004, z + 0.104]), ...[-1, 1].flatMap((s) => [
  plate('tusk', [[0, 0], [0.035, 0.01], [0.03, 0.075]], [0.016, 0, 'z'], [x + s * 0.045 - (s < 0 ? 0.035 : 0), y + 0.05,
    z + 0.02]), tube('ivory', [[x + s * 0.03, y - 0.03, z + 0.08], [x + s * 0.062, y - 0.03, z + 0.09], [x + s * 0.066,
    y + 0.01, z + 0.1]], 0.008), ball('ember', 0.009, [x + s * 0.03, y + 0.03, z + 0.055], 6)])];
const speaker = (x, y, z, r) => [rod('ember', [r * 0.94, r * 0.94, 0.02, 'z', 20], [x, y, z]), ring('gun', [r, 0.016,
  'z',
  20], [x, y, z + 0.012]), ring('coal', [r * 0.66, 0.02, 'z', 18], [x, y, z + 0.008])];
const boxOf = (y) => [box('coal', [0.96, 0.5, 0.42], [0, y, 0], { cut: 0.02 }), ...[-0.05, 0.03].map((x) => box('ember',
  [0.05, 0.506, 0.426], [x - 0.36, y, 0])), ...[-1, 1].flatMap((s) => [...speaker(s * 0.225, y, 0.212, 0.2), ...boar(
  s * 0.225, y, 0.215)]), ...[-1, 1].flatMap((s) => [-1, 1].map((h) => box('gun', [0.07, 0.07, 0.44], [s * 0.455,
  y + h * 0.222, 0], { cut: 0.014 })))];

// Mothbyte
const WING = [[0, 0.004], [0.03, 0.026], [0.034, 0.008], [0.014, -0.002], [0.02, -0.024], [0.004, -0.012]];
const moth = (k, at, color = 'white') => [...[1, -1].map((s) => plate(color, WING.map(([x, y]) => [s * x * k, y * k]), [
  0.006 * k, 0, 'z'], at)), rod(color, [0.002 * k, 0.004 * k, 0.03 * k, 'y', 6], [at[0], at[1], at[2] + 0.002])];
const loopPad = [plate('lilac', planed([[-0.075, -0.14], [0.075, -0.14], [0.085, -0.1], [0.085, 0.1], [0.075, 0.14],
  [-0.075, 0.14], [-0.085, 0.1], [-0.085, -0.1]], 1), [0.03, 0.005, 'z']), ...Array.from({ length: 8 }, (_, i) => box(
  'mint', [0.05, 0.044, 0.016], [(i % 2 ? 1 : -1) * 0.032, -0.084 + Math.floor(i / 2) * 0.056, 0.014], lit)),
...[-0.1, 0.1].map((y) => ring('black', [0.056, 0.013, 'y', 12], [0, y, -0.045]))];

export const GEAR_3 = {
  'sugar-guitar': [plate('candy', STAR, [0.05, 0.008, 'z']), plate('coal', wider(STAR, 1.03), [0.026, 0, 'z']),
    flat('teal',
    five(0.075), 0.06, [-0.12, -0.06, 0], 0.3), flat('ivory', [[0.04, -0.01], [0.17, -0.09], [0.16, -0.15], [0.05,
    -0.16]], 0.056, [0, 0, 0]), ...zebra('black', 5, [0.1, -0.045], 0.09, 0.026), ...hardware(-0.12, 'chrome'),
  ...knobs('chrome', [[0.08, -0.2], [0.05, -0.24]]), ...fretted(0.74, { wood: 'coal', dots: 'ivory', head: [
    plate('candy', [[-0.03, 0], [0.03, 0], [0.05, 0.06], [-0.02, 0.24], [-0.06, 0.1]], [0.026, 0, 'z'], [0, 0.73,
      0.014]),
    flat('teal', five(0.026), 0.034, [0, 0.8, 0.014]), ...pegs('chrome', 0.77, 0.05)] })],
  'sugar-stand': [...micStand('chrome', 'chrome', 'chrome', 'coal'), ...scarf('candy', 0.2, 0.7), ...scarf('teal', 1.8,
    0.6),
    ...scarf('bolt', 3.2, 0.64), ...scarf('candy', 4.9, 0.5), ring('bolt', [0.03, 0.018, 'y', 10], [0, 1.3, 0])],
  'sugar-bass': [plate('teal', planed(PBASS, 1), [0.05, 0.008, 'z']), flat('bolt', [[-0.13, 0.06], [0.03, 0.08], [0.11,
    -0.05], [0.15, -0.17], [0.02, -0.28], [-0.13, -0.24], [-0.1, -0.08]], 0.056, [0, 0, 0]), ...zebra('black', 9, [0.0,
    0.05], 0.17, 0.038), ...hardware(-0.12, 'chrome'), ...knobs('chrome', [[0.13, -0.2], [0.1, -0.25]]),
  ...fretted(0.92, { n: 11, wide: 0.046, low: -0.18, head: [inline('teal'), ...tuners('chrome')].flat(2) })],
  'sugar-kit': [
    ...drumKit('candy', 'chrome', 'candy', [flat('teal', five(0.22), 0.016, [0, 0, 0.004]),
      ring('ivory', [0.29,0.006,'z',22], [0,0,0])], { snare: 'pearl' }),
    rod('coal',[.175,.184,.069,'y',24],[0,.538,-.711]),
    ring('chrome',[.182,.008,'y',24],[0,.512,-.711]),
    rod('chrome',[.017,.026,.50,'y',10],[0,.263,-.711]),
    ...[0,1,2].map(i=>rod('chrome',[.011,.016,.208,'z',8],
      [.084*Math.sin(i*Math.PI*2/3),.024,-.711+.084*Math.cos(i*Math.PI*2/3)],
      {turn:[0,i*Math.PI*2/3,0]})),
    ...[.34,-.145].flatMap(x=>[
      box('chrome',[.092,.012,.19],[x,.006,-.134],{cut:.009}),
      box('coal',[.084,.010,.142],[x,.018,-.133],{cut:.006,turn:[-.05,0,0]}),
      ...[0,1,2].map(k=>box('teal',[.069,.002,.009],[x,.024,-.107-.026*k],{cut:.001})),
      rod('chrome',[.011,.011,.10,'x',10],[x,.027,-.055]),
    ]),
    rod('chrome',[.009,.011,.258,'y',9],[-.145,.153,-.052],{turn:[-.25,0,.26]}),
    ball('ivory',.023,[-.111,.273,-.046],10),
    tube('coal',[[.34,.024,-.047],[.414,.016,-.033],[.60,.014,-.122],[.78,.034,-.22]],.006),
  ],
  'sugar-stick': stick('candy'),
  'sugar-spray': [rod('candy', [0.032, 0.032, 0.16, 'y', 12], [0, 0.02, 0]), rod('teal', [0.033, 0.033, 0.04, 'y', 12],
    [0, 0,
    0]), rod('chrome', [0.018, 0.03, 0.02, 'y', 12], [0, 0.11, 0]), rod('ivory', [0.012, 0.012, 0.024, 'y', 8], [0,
      0.13, 0])],
  // Costumes for four towns. Empty, it is a very good snare.
  'sugar-case': [box('candy', [0.62, 0.42, 0.26], [0, 0.21, 0], { cut: 0.03 }), box('ivory', [0.63, 0.03, 0.27], [0,
    0.3,
    0]), flat('teal', five(0.1), 0.28, [0, 0.14, 0]), ...zebra('black', 3, [0.22, 0.24], 0.1, 0.04, 0.132),
      tube('chrome', [
    [-0.08, 0.42, 0], [-0.07, 0.46, 0], [0.07, 0.46, 0], [0.08, 0.42, 0]], 0.012)],
  // Velvet Venom
  'venom-guitar': [plate('violet', VEE, [0.05, 0.008, 'z']), plate('gold', wider(VEE, 1.04), [0.03, 0, 'z']),
    ...cobra(0.9,
    [-0.085, -0.1, 0.03]), ...hardware(-0.06, 'gold'), ...knobs('gold', [[0.12, -0.18], [0.145, -0.24]]),
      ...fretted(0.74,
    { wood: 'coal', dots: 'gold', head: [plate('violet', [[-0.03, 0], [0.03, 0], [0.07, 0.08], [0, 0.26], [-0.06,
      0.08]],
      [0.026, 0, 'z'], [0, 0.73, 0.014]), plate('gold', [[-0.034, 0], [0.034, 0], [0.077, 0.08], [0, 0.275], [-0.067,
      0.08]], [0.014, 0, 'z'], [0, 0.73, 0.012]), ...pegs('gold', 0.77, 0.055)] })],
  'venom-stand': [rod('gold', [0.09, 0.19, 0.05, 'y', 16], [0, 0.025, 0]), ...[0, 1, 2, 3, 4,
    5].map((i) => ball('violet',
    0.016, [Math.cos(i * 1.047) * 0.14, 0.045, Math.sin(i * 1.047) * 0.14], 6)), rod('coal', [0.013, 0.015, 1.36, 'y',
      8],
    [0, 0.72, 0]), snake(0.034, 0.12, 1.24, 6, 0.017), ...cobra(0.75, [0, 1.3, 0.05]).slice(0, 9), ...vintage('chrome',
    'coal', 1.47)],
  'venom-bass': [plate('black', planed(PBASS, 1), [0.05, 0.008, 'z']), plate('gold', wider(planed(PBASS, 1), 1.04),
    [0.022,
    0, 'z']), flat('spotted', [[-0.06, 0.07], [0.09, 0.08], [0.1, -0.05], [0.16, -0.18], [0.1, -0.28], [0.05, -0.2],
      [0.04,
    -0.06], [-0.05, -0.02]], 0.056, [0, 0, 0]), ...spots([[0.07, 0.05], [0.06, 0.0], [0.09, -0.02], [0.07, -0.06], [0.1,
    -0.1], [0.07, -0.12], [0.13, -0.15], [0.09, -0.17], [0.12, -0.21], [0.08, -0.23], [-0.04, 0.04], [0.04, 0.06]],
      0.0295),
  ...hardware(-0.12, 'gold'), ...knobs('gold', [[0.13, -0.18], [0.11, -0.235]]), ...fretted(0.92, { n: 11, wide: 0.046,
    low: -0.18, stringCount: 4, dots: 'gold', head: [inline('black'), ...tuners('gold')].flat(2) })],
  'venom-kit': [
    ...drumKit('violet', 'gold', 'coal', cobra(1.35, [0, 0.09, 0.012])),
    rod('coal',[.163,.176,.064,'y',24],[0,.532,-.715]),
    ring('gold',[.172,.007,'y',24],[0,.506,-.715]),
    rod('gun',[.017,.024,.50,'y',9],[0,.258,-.715]),
    ...[0,1,2].map(i=>rod('gold',[.011,.013,.211,'z',8],
      [.079*Math.sin(i*Math.PI*2/3),.019,-.715+.079*Math.cos(i*Math.PI*2/3)],
      {turn:[0,i*Math.PI*2/3,0]})),
    ...RUBY_PEDALS.flatMap(([x,y,z])=>[
      box('gold',[.090,.013,.186],[x,.008,z],{cut:.007}),
      box('coal',[.079,.012,.151],[x,y-.007,z],{cut:.005,turn:[-.052,0,0]}),
      ...[-.029,0,.029].map(d=>box('violet',[.068,.002,.008],[x,y,z+d],{cut:.001})),
      rod('gold',[.011,.011,.094,'x',10],[x,.031,z+.079]),
    ]),
    rod('gold',[.009,.011,.244,'y',8],[-.147,.153,-.050],{turn:[-.24,0,.30]}),
    ball('ivory',.023,[-.112,.269,-.049],9),
    tube('coal',[[.335,.023,-.054],[.415,.015,-.036],[.608,.014,-.119],[.781,.039,-.219]],.006),
  ],
  'venom-stick': stick('violet'),
  'venom-trunk': [[-0.23, 0.78, 0.38], [0.24, 0.66, 0.36]].flatMap(([x, y, w], i) => [box(i ? 'coal' : 'violet', [w, y,
    0.36],
    [x, y / 2, 0], { cut: 0.016 }), ...[-1, 1].flatMap((s) => [-1, 1].map((h) => box('gold', [0.05, 0.05, 0.37], [
      x + s * (w / 2 - 0.02), y / 2 + h * (y / 2 - 0.02), 0]))), box('gold', [w * 1.01, 0.016, 0.366], [x, y * 0.7,
        0])])
    .concat(cobra(1, [-0.23, 0.42, 0.19])),
  // Indigo Quill, Gravel Jack and Mothbyte
  'quill-mic': [rod('gold', [0.016, 0.014, 0.15, 'y', 9]), rod('midnight', [0.019, 0.019, 0.05, 'y', 9], [0, -0.02, 0]),
    ...vintage('brass', 'gold', 0.16), tube('gold', [[0.046, 0.16, 0], [0.046, 0.1, 0], [0, 0.075, 0], [-0.046, 0.1, 0],
      [-0.046, 0.16, 0]], 0.006), ...twin(rod('gold', [0.012, 0.012, 0.016, 'x', 8], [0.05, 0.16, 0]))],
  // Open in one hand, with something in it that is nearly finished.
  'quill-book': [...[-1, 1].flatMap((s) => [box('midnight', [0.17, 0.02, 0.24], [s * 0.084, 0.012, 0], { turn: [0, 0,
    s * 0.16] }), box('ivory', [0.155, 0.02, 0.22], [s * 0.08, 0.026, 0], { turn: [0, 0, s * 0.16] }), ...[0, 1, 2, 3,
    4].map((i) => box('midnight', [0.11 - (i % 2) * 0.03, 0.003, 0.006], [s * 0.08, 0.0375, -0.07 + i * 0.03],
      { turn: [0,
    0, s * 0.16] }))]), box('gold', [0.02, 0.006, 0.3], [0.01, 0.034, 0.03])],
  // The same one, shut.
  'quill-tome': [box('midnight', [0.18, 0.25, 0.05], [0, 0, 0], { cut: 0.008 }), box('ivory', [0.17, 0.254, 0.034],
    [0.008,
    0, 0]), ...[-1, 1].map((h) => box('gold', [0.04, 0.04, 0.056], [0.073, h * 0.107, 0])), plate('gold', [[-0.03,
      -0.09],
    [0, -0.03], [0.05, 0.04], [0.045, 0.09], [0, 0.06], [-0.025, 0]], [0.058, 0, 'z'], [-0.01, 0, 0]), box('gold',
      [0.016,
    0.07, 0.006], [-0.05, -0.15, 0])],
  'quill-pen': [rod('midnight', [0.009, 0.008, 0.1, 'y', 8], [0, 0.03, 0]), rod('gold', [0.0095, 0.0095, 0.014, 'y', 8],
    [0, 0.0, 0]), rod('gold', [0.007, 0.001, 0.035, 'y', 6], [0, -0.04, 0]), box('gold', [0.004, 0.05, 0.004], [0,
      0.055,
    0.01])],
  'quill-stand': micStand('brass', 'gold', 'gold', 'coal'),
  'jack-mic': [box('gun', [0.026, 0.12, 0.018], [0, -0.01, 0], { cut: 0.004 }), ring('gun', [0.026, 0.01, 'z', 14], [0,
    -0.095, 0]), rod('gun', [0.026, 0.02, 0.05, 'y', 12], [0, 0.066, 0]), ...[0, 1].map((i) => ring('coal', [0.026,
      0.003,
    'y', 12], [0, 0.06 + i * 0.014, 0])), rod('ember', [0.03, 0.03, 0.022, 'y', 12], [0, 0.1, 0]), ball('gun', 0.04, [0,
    0.142, 0], 10)],
  'jack-box': boxOf(0.25),
  'jack-boom': boxOf(0),
  'moth-mic': [...mic('holo', 'chrome', 'gun', 0.038), rod('lilac', [0.0195, 0.018, 0.03, 'y', 9], [0, 0.02, 0]),
    rod('coal',
    [0.012, 0.012, 0.03, 'y', 8], [0, -0.09, 0]), ...moth(0.8, [0, 0.13, 0.038])],
  'moth-pad': loopPad,
  'moth-rig': [...rigLegs(0.96), ...[-0.13, 0.13].flatMap((x) => loopPad.map((piece) => ({ ...piece,
    at: [piece.at[0] + x,
    piece.at[2] + 1.0, -piece.at[1]], turn: [-Math.PI / 2, 0, 0] })).filter(({ color }) => color !== 'black'))],
  'moth-moth': moth(2.4, [0, 0, 0], 'mint').map((piece) => ({ ...piece, ...lit })),
};
