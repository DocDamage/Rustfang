// Shared combat rules.
export const COMBAT = {
  light: 6,
  heavy: 15,
  charged: 26,
  fullHits: 3, // hits before damage starts to fall
  falloff: 0.1,
  minFactor: 0.2,
  comboCap: 40,
  comboTimeout: 1.3,
  stringTimeout: 0.45, // pause allowed between presses of one combo
  pause: 0.2, // hanging fire this long after a move could go on counts as a pause
  skipWindow: 0.8, // how long Sawtooth has to press light after going over the top
  jumpTimeout: 0.9, // the same, for strings that go on in the air
  answer: 0.7, // how long an answer to a blow that was blocked or parried may take
  buffer: 0.12,
  queueSize: 2,
  chargeTime: 0.75,
  seekRange: 11,
  diveRange: 19, // falling slams reach further, since they already carry speed
  seekCone: -0.1,
  seekHeight: 9,
  contact: 2.5, // lunges stop this far from the target
  lungeMax: 44,
  airHover: 0.12, // gravity share while attacking in the air
  wallDamage: 10,
  wallHitsMax: 2,
  wallHitSpeed: 13,
  ramMin: 10,
  ramMax: 30,
  ramMinSpeed: 9,
  ramFullSpeed: 58, // a ram at this speed does the most, before the weight of the car counts
  ramFloor: 5.5, // lift of a boosted ram
  ramCooldown: 1.2, // seconds before the same target can be rammed again
  ramReach: 1.6,
  ramRadius: 2.0,
  scoopWindow: 0.6,
  scoopRange: 9,
  holdTime: 1.0,
  burstSpeed: 42,
  burstTime: 0.32,
  airRamTime: 0.32,
  airRamWindow: 1.0,
  juggleGravity: 24,
  chaseRange: 14,
};
