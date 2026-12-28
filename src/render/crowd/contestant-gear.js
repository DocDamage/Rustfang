// Weapon shapes are hand-local, with the strike edge or muzzle in the direction of the forearm.
import { box, rod, ring, twin } from '../../parts/pieces.js';

const grip = box('shoe', [0.093, 0.174, 0.088], [0, -0.055, 0], { cut: 0.013 });
const steel = (size, at) => box('white', size, at, { cut: 0.018 });
const core = (size, at) => box('shade', size, at, { cut: 0.025 });
const muzzle = (outer, y) => ring('shoe', [outer, 0.019, 'y', 8], [0, y, 0]);
const barrel = (size, long, y) => rod('shade', [size, size, long, 'y', 8], [0, y, 0]);

export const CONTESTANT_WEAPON_MODELS = {
  ropeMitts: [grip, steel([0.181, 0.156, 0.147], [0, -0.104, 0.028]), core([0.19, 0.078, 0.128], [0, -0.174, 0])],
  bellClapper: [grip, barrel(0.038, 0.58, -0.32), steel([0.298, 0.21, 0.21], [0, -0.59, 0]),
    core([0.325, 0.107, 0.22], [0, -0.64, 0])],
  countNine: [grip, core([0.12, 0.31, 0.15], [0, -0.22, 0.06]), barrel(0.044, 0.29, -0.34), muzzle(0.052, -0.49)],
  lastCall: [grip, core([0.181, 0.37, 0.18], [0, -0.25, 0.065]), ...twin(
    rod('shade', [0.041, 0.055, 0.29, 'y', 8], [0.051, -0.36, 0]),
    ring('shoe', [0.047, 0.019, 'y', 8], [0.051, -0.505, 0]))],
  railBlades: [grip, ...twin(box('white', [0.059, 0.49, 0.098],
    [0.082, -0.35, 0.027], { cut: 0.027, turn: [0, 0, 0.15] }))],
  hairpinHook: [grip, barrel(0.034, 0.48, -0.26), steel([0.33, 0.091, 0.086], [0.095, -0.53, 0]),
    box('white', [0.086, 0.22, 0.088], [0.222, -0.455, 0], { cut: 0.02, turn: [0, 0, -0.32] })],
  laneLaser: [grip, core([0.092, 0.342, 0.106], [0, -0.25, 0.051]), steel([0.056, 0.31, 0.029], [0, -0.29, 0.115]),
    muzzle(0.052, -0.43)],
  slipstream: [grip, core([0.124, 0.31, 0.14], [0, -0.229, 0.01]), ...twin(
    box('white', [0.039, 0.42, 0.064], [0.093, -0.31, 0.021], { cut: 0.011, turn: [0, 0, -0.1] }))],
  bumperBar: [grip, steel([0.075, 0.64, 0.1], [0, -0.355, 0]),
    core([0.2, 0.105, 0.105], [0.056, -0.665, 0])],
  signalBuckler: [grip, rod('white', [0.23, 0.21, 0.058, 'z', 10], [0, -0.146, 0.079]),
    ring('shade', [0.189, 0.018, 'z', 10], [0, -0.146, 0.114])],
  pitStinger: [grip, core([0.103, 0.258, 0.131], [0, -0.18, 0.065]), barrel(0.032, 0.21, -0.31)],
  flarePopper: [grip, core([0.133, 0.201, 0.136], [0, -0.17, 0.056]), barrel(0.062, 0.197, -0.324),
    muzzle(0.065, -0.406)],
};
