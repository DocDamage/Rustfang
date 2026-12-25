// Arcade car handling.
export const DRIVE = {
  accelLow: 40, // m/s^2 from standstill; tuned with accelHigh for top speed in 1.5 s
  accelHigh: 18, // m/s^2 near top speed
  brakeDecel: 52,
  coastDecel: 7,
  overspeedDecel: 9, // how slowly boost speed bleeds off
  reverseTop: 24,
  reverseAccel: 45,
  turnRate: Math.PI, // 180 degrees in 1 second
  driftTurnRate: Math.PI * 2, // 180 degrees in half a second
  turnFullSpeed: 7, // speed at which steering reaches full strength
  steerResponse: 16,
  grip: 30,
  driftGrip: 2.4,
  hitGrip: 4,
  driftScrub: 5,
  driftMinSpeed: 7,
  driftSteer: 0.25,
  driftMemory: 0.35, // seconds after a drift that still count for the tail swipe
  wallAssistRate: 5, // turns the nose along walls on shallow hits
  wallAssistAngle: 0.75,
  gravity: 30,
  jump: 11.5,
  jumpCharged: 21,
  airSteer: 14,
  spinAccel: 26,
  spinMax: 7.5,
  spinDamp: 5,
  autoLevelTime: 0.42, // starts levelling this long before touchdown
  autoLevelRate: 11,
  radius: 1.05,
  axle: 1.2, // collision circles sit this far from the centre
  height: 1.5,
  step: 0.4,
  snap: 0.55,
  crestLaunch: 6, // slope change in m/s that throws the car into the air
};
