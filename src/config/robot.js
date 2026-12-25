// Robot movement on foot and in the air.
export const ROBOT = {
  runSpeed: 18,
  aimSpeed: 13,
  chargeSpeed: 9,
  accel: 150,
  stopDecel: 95,
  slideDecel: 15, // momentum kept from the car bleeds this slowly
  slideSteer: 3.4,
  turnRate: 20,
  gravity: 36,
  fallGravity: 42,
  airAccel: 46,
  jump: 17.5,
  leapUp: 31, // fully charged
  leapForward: 35,
  tapForward: 12,
  chargeTime: 0.6,
  tapWindow: 0.12, // shorter holds count as a tap
  weakJump: 0.62, // share of jump power left with an empty turbo meter
  coyote: 0.14,
  jumpBuffer: 0.12,
  dashSpeed: 44,
  dashTime: 0.18,
  dashExit: 24,
  vaultHeight: 2.4, // obstacles up to this height are hopped, taller ones are climbed
  radius: 1.0,
  height: 4.4,
  step: 0.9,
  snap: 0.6,
  hardLanding: 26,
  turnAroundTime: 0.16,
};
