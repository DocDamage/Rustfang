// Robot proportions in metres and how lively the body feels. Animation only; nothing here affects combat.
export const RIG = {
  hipHeight: 2.05,
  hipJoint: [0.44, -0.05, 0],
  waist: 0.34,
  chestRise: 0.8,
  neck: [0, 0.86, 0.16],
  shoulder: [1.06, 0.42, 0],
  upperArm: 0.92,
  foreArm: 0.95,
  thigh: 1.0,
  calf: 1.0,
  ankle: 0.25,
  centre: 2.2, // whole-body spins turn about this height
  headSteady: 0.8, // how much the head cancels body twist
  strideSlow: 2.8,
  strideFast: 6.6,
  stanceSlow: 0.6,
  stanceFast: 0.34,
  stepLift: 0.62,
  idleStep: 0.5, // feet re-step when this far out of place
  idleStepTime: 0.16,
  landDip: 0.035, // crouch per m/s of landing speed
  springRate: 210,
  springDamp: 19,
  baseBlend: 15, // how fast one body pose turns into another
  attackBlend: 75,
  climbBlend: 24,
  climbStep: 2.3, // metres climbed per punched handhold
};

export const FLIP_LOOK = {
  stagger: 0.3, // share of the flip that late parts wait for
  bulge: 0.5, // how far parts swing outward on the way
  lift: 0.42,
  hop: 0.5, // the whole machine hops while it changes on the ground
  carSquat: 0.05,
};
