// The stunt arena and what its special pieces do.
export const ARENA = {
  reach: 140, // metres from the middle to the outer wall
  wall: 13,
  thick: 5,
  pieces: 160, // most pieces one layout may hold
  dummies: 24,
};

export const ZONES = {
  padForward: 14, // a launch pad also throws the fighter this fast the way it faces
  padRest: 0.4,
  stripSpeed: 62,
  stripRobot: 40,
  hoopTurbo: 45,
  hoopKick: 1.18,
  hoopRest: 1.2,
};

// Stunts are scored on landing. Longer and wilder is worth more.
export const STUNT = {
  bigAir: 1.5, // seconds off the ground that count without any trick
  perSecond: 220,
  perTurn: 500,
  loop: 750,
  upsideDown: 600, // driving over the top of a tunnel or loop
  praise: 60, // score that fills one point of the style meter
  most: 30,
  turbo: 30, // most turbo one landing gives back
};
