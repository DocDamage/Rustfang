// Coupler links, steering racks and suspension shared by the wheeled duelists.
import { assemble } from '../../parts/assemble.js';
import { limb, thrifty } from '../../parts/fittings.js';
import { fist } from '../../parts/mechanics.js';
import { METALS } from '../../parts/metals.js';
import { box, lathe, orbit, plate, ring, rod, row, scaled, twin } from '../../parts/pieces.js';

export const Q = Math.PI / 2;
export const metal = (hex, shine = 0.58, wear = 0.26, skin = 'scuffs') => ({ hex, shine, wear, skin });

export function machine(colors, ...parts) {
  return { colors: { ...METALS, ...colors }, decals: {}, parts: assemble(parts).map(thrifty) };
}

export function part(name, shape, p, bone, at, { car, bot, delay = 0.16, ...options } = {}) {
  return { name, shape, bone, delay, car: { p, r: car }, bot: { p: at, r: bot }, ...options };
}

export const pair = (name, shape, p, bone, at, options) =>
  part(name, shape, p, bone, at, { mirror: true, ...options });

export function wheel(name, radius, width, x, z, bone, at, { axle = 'rear', bot, spokes = 6, ...extra } = {}) {
  const half = width / 2;
  const rim = radius * 0.7;
  const tire = [
    lathe('rubber', [[0, half], [rim, half], [radius * 0.94, half * 0.92], [radius, half * 0.68],
      [radius, -half * 0.68], [radius * 0.9, -half], [0, -half]], 'x', [0, 0, 0], { sides: 22 }),
    ring('chrome', [rim, radius * 0.055, 'x', 20], [half, 0, 0]),
    rod('shade', [rim, rim, width * 1.02, 'x', 20]),
    orbit(spokes, 'x', box('trim', [0.032, rim * 0.72, radius * 0.1], [half + 0.012, rim * 0.58, 0])),
    rod('chrome', [rim * 0.42, rim * 0.48, 0.07, 'x', 10], [half + 0.022, 0, 0]),
    rod('iron', [rim * 0.23, rim * 0.22, 0.03, 'x', 6], [half + 0.065, 0, 0]),
  ];
  return pair(name, tire, [x, radius, z], bone, at, { axle, radius, bot, delay: 0.2, ...extra });
}

// In a boost the local +Z axis of the exhaust is also the flame direction.
export function jets(r, bumper, bone, at, gear) {
  return pair('jetPipe', scaled(r,
    lathe('iron', [[0, -1.8], [0.63, -1.8], [0.97, -0.28], [1, 0.41], [0.86, 0.41],
      [0.61, -0.29], [0, -0.29]], 'z', [0, 0, 0], { sides: 12 }),
    ring('trim', [0.94, 0.074, 'z', 12], [0, 0, 0.381]),
    ring('steel', [0.887, 0.12, 'z', 12], [0, 0, -0.45]),
    rod('signal', [0.661, 0.67, 0.074, 'z', 12], [0, 0, -0.18], { glow: true }),
  ), bumper, bone, at, { car: [0, Math.PI, 0], bot: [0.082, Math.PI, 0], burns: 'gear', gear });
}

// Crossmembers stow in the floor, leaving the exterior panels free to split into plates and weapons.
export function frame(rig, height, bulk, [arms, legs, front, back], { mask = 'chrome', eye = 'signal' } = {}) {
  const hip = rig.hipJoint[0];
  const shoulder = rig.arms.L.shoulder[0];
  const girder = (name, bone, x, y, z, length, w, deep) =>
    pair(name, limb(length, w * bulk, deep * bulk), [x, y, z], bone, [0, -length / 2, 0],
      { bot: [Q, 0, 0], delay: bone.endsWith('Arm') ? 0.08 : 0.18 });
  return [
    girder('upperLink', 'upperArm', 0.24, height, arms, rig.arms.L.upper, 0.29, 0.29),
    girder('lowerLink', 'foreArm', 0.49, height + 0.13, arms, rig.arms.L.fore, 0.26, 0.27),
    girder('trackRod', 'thigh', 0.21, height + 0.11, legs, rig.thigh, 0.3, 0.31),
    girder('axleLink', 'calf', 0.44, height, legs, rig.calf, 0.3, 0.31),
    pair('knuckle', scaled(0.85 * bulk, fist('body')), [0.24, height, front],
      'hand', [0, -0.15, 0], { car: [Q, 0, 0] }),
    part('transmission', [
      box('iron', [hip * 2.24, 0.42, 0.49], [0, 0, 0], { cut: 0.08, taper: [1.16, 1, 0] }),
      box('shade', [hip * 2.6, 0.15, 0.58], [0, 0.14, 0], { cut: 0.035 }),
      box('trim', [0.29, 0.22, 0.08], [0, 0.13, 0.31], { cut: 0.022 }),
      rod('seam', [0.09, 0.09, 0.04, 'z', 8], [0, 0.13, 0.36]),
    ], [0, height + 0.12, back], 'pelvis', [0, 0, 0]),
    part('articulation', [
      rod('iron', [0.25, 0.19, rig.chestRise, 'y', 10], [0, 0.46, 0]),
      row(5, [0, 0.14, 0], rod('shade', [0.37, 0.28, 0.115, 'y', 8], [0, 0.53, 0])),
      twin(rod('chrome', [0.056, 0.056, 0.68, 'y', 8], [0.29, 0.48, 0.12], { turn: [0, 0, -0.19] })),
    ], [0, height, 0.42], 'pelvis', [0, 0.19, 0], { car: [-Q, 0, 0] }),
    part('subframe', [
      box('dark', [shoulder * 1.63, 0.79, 0.69], [0, 0.04, 0], { cut: 0.13, taper: [1.14, 1, 0] }),
      rod('steel', [0.17, 0.17, shoulder * 2.2, 'x', 10], [0, 0.34, 0]),
      twin(box('body', [0.21, 0.57, 0.19], [shoulder * 0.65, 0, -0.32], { cut: 0.04, turn: [0, 0, -0.21] })),
    ], [0, height + 0.276, arms], 'chest', [0, 0, 0], { car: [0, Q, 0], delay: 0.02 }),
    part('neck', [rod('iron', [0.18, 0.2, 0.42, 'y', 10])],
      [0, height, arms], 'chest', [0, 0.63, 0]),
    part('helmet', [
      lathe('shade', [[0, 0.54], [0.19, 0.49], [0.32, 0.33], [0.34, 0.23], [0.25, 0], [0, 0]], 'y'),
      twin(box('body', [0.12, 0.38, 0.43], [0.33, 0.13, -0.03], { cut: 0.05, turn: [-0.3, 0, 0.25] }),
        box('trim', [0.13, 0.04, 0.43], [0.37, -0.025, -0.07], { turn: [-0.3, 0, 0.25] }),
        box(eye, [0.18, 0.045, 0.05], [0.124, 0.25, 0.298], { glow: true, turn: [0, 0.2, 0.22] }),
        box('body', [0.39, 0.089, 0.18], [0.166, 0.345, 0.26], { cut: 0.018, turn: [0, 0.3, 0.24] })),
    ], [0, height + 0.32, legs], 'head', [0, 0.02, 0], { delay: 0.08 }),
    part('visor', [
      plate(mask, [[-0.21, 0.15], [0, 0.065], [0.21, 0.15], [0.11, -0.08], [0, -0.13], [-0.11, -0.08]],
        [0.12, 0.012, 'z'], [0, 0, 0.26]),
      row(5, [0.044, 0, 0], box('seam', [0.019, 0.098, 0.02], [0, 0, 0.32])),
    ], [0, height + 0.43, legs + 0.02], 'head', [0, 0.11, 0], { gapes: 0.14 }),
  ];
}

export function boot(bulk, home, ankle) {
  return pair('boot', scaled(bulk,
    box('shade', [0.41, 0.13, 0.78], [0, -0.15, 0.085], { cut: 0.032 }),
    box('body', [0.39, 0.28, 0.74], [0, 0.01, 0.085], { cut: 0.044, taper: [0.9, 0.64, -0.09] }),
    box('trim', [0.28, 0.16, 0.3], [0, -0.03, 0.35], { cut: 0.03, taper: [0.8, 0.78, -0.038] }),
    row(3, [0, 0, 0.12], box('iron', [0.41, 0.06, 0.065], [0, 0.14, 0.05])),
  ), home, 'foot', [0, bulk * 0.215 - ankle, 0], { delay: 0.27 });
}
