// Chase, shoulder and wall cameras.
export const CAMERA = {
  car: { distance: 9.2, height: 3.5, look: 1.5, side: 0, fov: 68 },
  robot: { distance: 9.4, height: 4.5, look: 3.4, side: 1.5, fov: 64 },
  climb: { distance: 14.5, height: 3.2, look: 3.0, side: 0, fov: 68 },
  air: { distance: 11.5, height: 4.6, look: 2.6, side: 0.6, fov: 70 },
  roomRobot: { distance: 6.9, height: 3.9, look: 2.7, side: 1.2, fov: 74 }, // inside a building
  roomCar: { distance: 7.2, height: 2.9, look: 1.3, side: 0, fov: 74 },
  plunge: { distance: 10.5, height: 4.6, look: 1.2, side: 0, fov: 70 }, // falling off a wall with somebody
  haul: { distance: 13.5, height: 6.6, look: 4.6, side: 0, fov: 66 }, // with a bus overhead
  clash: { distance: 9, height: 3.4, look: 3, side: 0, fov: 60 }, // two robots locked together
  ring: { distance: 11, height: 4.4, look: 3.2, side: 0, fov: 62 }, // a finisher or an ultimate, and just after
  asideHold: 0.55, // seconds the view stays at the side once it is over
  aside: 1.05, // how far round to their side the view swings, in radians
  asideMost: 1.4,
  asideRate: 7,
  blend: 7.5, // how fast one framing turns into another
  follow: 16,
  followY: 11,
  speedFov: 16, // extra view angle at boost speed
  speedPull: 1.6,
  carSwing: 5.2, // how fast the chase camera swings behind the car
  vertSwing: 3, // slower while hanging in the air above a vertical wall
  carReturn: 0.9, // seconds before a moved car camera drifts back
  climbSwing: 6,
  pitchMin: -1.15,
  pitchMax: 1.2,
  restPitch: 0.16,
  minGround: 0.6,
  leanRide: 8, // how fast the view tilts with loops and walls
  leanAir: 3.2, // and how fast it levels off in the air
  titleBack: 7.9, // the title's slow circle round the fighter
  titleAside: 3.7,
  presentAngle: 0.55, // where the camera stands before a match, off to one side of straight ahead
  presentBack: 8.6,
  watchBack: 17, // circling somebody else's fight
  watchUp: 8,
  slowZoom: 0.42, // how far the camera pushes in during slow motion
  slowZoomRate: 9,
  shakeDecay: 5.5,
  shakeMax: 0.75,
  fadeOpacity: 0.1,
  fadeRate: 9,
};
