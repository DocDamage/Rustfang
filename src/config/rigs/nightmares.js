// The Nightmares' proportions, after the robots on their sheets. Legs are given as hip height, thigh and calf.
import { arm, makeRig } from './make-rig.js';

function build([hip, apart, thigh, calf, ankle], [across, up, upper, fore], neck, stance, look) {
  const [ahead, width] = stance;
  return makeRig({
    hipHeight: hip, hipJoint: [apart, -0.05, 0], thigh, calf, ankle, waist: 0.3, chestRise: 0.6, neck,
    centre: hip * 0.96, arms: { L: arm([across, up, 0], upper, fore), R: arm([-across, up, 0], upper, fore) },
    stance: [{ x: apart * width, z: ahead, yaw: 0.2 }, { x: -apart * width, z: -ahead, yaw: -0.4 }],
    runWidth: apart * 0.8, ...look, flip: { tip: 0.42, hop: 0.72, bulge: 0.56, lift: 0.5, stagger: 0.27, ...look.flip },
  });
}

const HOUND = build([2.3, 0.42, 0.86, 0.92, 0.47], [1, 0.16, 0.78, 0.76], [0, 0.5, 0.12], [0.46, 1.5],
  { strideSlow: 2.8, strideFast: 6.9, stepLift: 0.6, carLean: 0.7, landDip: 0.06, flip: { tip: 0.5, hop: 0.9 } });
const BEAR = build([2.05, 0.54, 0.72, 0.78, 0.5], [1.2, 0.2, 0.8, 0.72], [0, 0.54, 0.1], [0.3, 1.35],
  { strideSlow: 2.3, strideFast: 5.4, stepLift: 0.4, carLean: 1.1, landDip: 0.09, flip: { tip: 0.3, hop: 0.5 } });

export const RIGS = {
  whistlestop: build([2.3, 0.42, 0.86, 0.93, 0.46], [1, 0.2, 0.78, 0.74], [0, 0.5, 0.06], [0.4, 1.5],
    { strideSlow: 2.6, strideFast: 6.2, stepLift: 0.46, carLean: 0.95, flip: { tip: 0.36, hop: 0.6 } }),
  mayfly: build([2.6, 0.3, 1, 1.1, 0.45], [0.72, 0.08, 0.78, 0.8], [0, 0.36, 0.05], [0.44, 1.2],
    { strideSlow: 2.9, strideFast: 7.4, stepLift: 0.5, carLean: -0.8, flip: { tip: -0.46, hop: 0.78, bulge: 0.4 } }),
  'dock-brawler': build([2.25, 0.5, 0.82, 0.86, 0.52], [1.2, 0.22, 0.8, 0.74], [0, 0.52, 0.12], [0.34, 1.5],
    { strideSlow: 2.4, strideFast: 5.7, stepLift: 0.44, carLean: 1.1, landDip: 0.08, flip: { tip: 0.3, hop: 0.52 } }),
  'tall-order': build([2.65, 0.36, 1.02, 1.1, 0.48], [0.92, 0.12, 0.9, 0.86], [0, 0.5, 0.08], [0.5, 1.4],
    { strideSlow: 3.1, strideFast: 7.1, stepLift: 0.62, carLean: 1, flip: { tip: 0.4, hop: 0.56, stagger: 0.36 } }),
  'blue-note': build([2.6, 0.3, 1, 1.09, 0.46], [0.8, 0.1, 0.8, 0.78], [0, 0.4, 0.06], [0.42, 1.25],
    { strideSlow: 2.8, strideFast: 7, stepLift: 0.5, carLean: 0.7, flip: { tip: -0.4, hop: 0.7, bulge: 0.44 } }),
  'scent-trail': HOUND,
  'honey-run': BEAR,
  vesper: build([2.6, 0.34, 0.98, 1.1, 0.47], [0.88, 0.12, 0.84, 0.82], [0, 0.42, 0.06], [0.4, 1.3],
    { strideSlow: 2.8, strideFast: 6.7, stepLift: 0.42, carLean: 0.85, flip: { tip: 0.5, hop: 0.86, bulge: 0.5 } }),
  prometheus: build([2.5, 0.38, 0.94, 1.04, 0.47], [0.96, 0.14, 0.84, 0.8], [0, 0.46, 0.06], [0.36, 1.45],
    { strideSlow: 2.5, strideFast: 6, stepLift: 0.36, carLean: 1.05, landDip: 0.07, flip: { tip: 0.34, hop: 0.58 } }),
  'baker-street': build([2.6, 0.32, 0.98, 1.1, 0.47], [0.84, 0.1, 0.84, 0.82], [0, 0.42, 0.06], [0.42, 1.25],
    { strideSlow: 2.8, strideFast: 6.9, stepLift: 0.48, carLean: 1.15, flip: { tip: 0.38, hop: 0.66 } }),
  'whistlestop-ii': build([2.1, 0.5, 0.74, 0.8, 0.51], [1.2, 0.22, 0.76, 0.72], [0, 0.54, 0.1], [0.34, 1.4],
    { strideSlow: 2.3, strideFast: 5.6, stepLift: 0.42, carLean: 1.05, landDip: 0.08, flip: { tip: 0.32, hop: 0.54 } }),
  'mayfly-ii': build([2.65, 0.3, 1.02, 1.12, 0.46], [0.74, 0.08, 0.8, 0.82], [0, 0.36, 0.05], [0.4, 1.15],
    { strideSlow: 2.9, strideFast: 7.5, stepLift: 0.52, carLean: -0.86, flip: { tip: -0.5, hop: 0.8, bulge: 0.4 } }),
  ranger: HOUND,
  bramble: BEAR,
};
