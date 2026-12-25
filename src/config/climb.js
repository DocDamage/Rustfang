// Wall climbing.
export const CLIMB = {
  speedUp: 14,
  speedDown: 17,
  speedSide: 12,
  accel: 110,
  momentumDecel: 21, // how slowly a fast wall hit loses its upward rush
  slideDecel: 46, // digging in after a near miss
  impactLift: 0.78, // share of impact speed turned into climb speed
  minLift: 13,
  maxLift: 46,
  runDot: 0.45, // how directly a running robot must face the wall
  airDot: 0.1,
  autoStick: 9, // impacts this fast stick without holding a direction
  relatchTime: 0.16,
  impactMemory: 0.28, // a flip this soon after a crash still uses the crash speed
  hop: 25, // rocket hop up the wall
  sideLeap: 24,
  kickOut: 17,
  kickUp: 16,
  chargedOut: 33,
  chargedUp: 27,
  dash: 34,
  dashTime: 0.2,
  vaultForward: 11,
  vaultKeep: 0.55,
  vaultMaxUp: 17,
  carKickUp: 9,
  probeFeet: 0.35,
  probeChest: 2.5,
};
