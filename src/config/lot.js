// Mister Till's back lot: where machines are put together, and the small yard to try them in.
export const LOT = {
  name: 'Mister Till\'s back lot',
  reach: 40, // metres from the middle to the fence
  wall: 7,
  thick: 2,
  stand: { x: 0, z: 24, yaw: Math.PI }, // the turntable
  booth: { x: -6.1, z: 28.6, yaw: Math.PI - 0.42 },
  spawn: [0, 12, 180], // where a test drive starts
  pieces: [
    { k: 'kicker', x: 20, z: -8, w: 9, l: 10, h: 3.2 },
    { k: 'block', x: 20, z: -26, w: 10, l: 8, h: 3.2 },
    { k: 'block', x: -26, z: -4, w: 7, l: 14, h: 14 }, // for climbing
    { k: 'block', x: -24, z: -17, w: 10, l: 8, h: 6 },
    { k: 'bars', x: -8, z: -32, w: 8, l: 0, h: 11 },
    { k: 'pad', x: -4, z: -16, w: 5, h: 16 },
    { k: 'strip', x: 31, z: 6, w: 6, l: 12 },
    { k: 'dummy', x: 6, z: -6 }, { k: 'dummy', x: 0, z: -9 }, { k: 'spar', x: -12, z: 0 }, { k: 'spar', x: 10, z: -20 },
    { k: 'pitcher', x: -18, z: -32, r: 20 },
  ],
  // Where weapons and armor wait, well clear of the turntable.
  pickups: [[-14, -4], [15, 9], [-30, -30], [30, 26], [0, -30], [-33, 8]],
  props: [['dumpster', -33, 12, 1.57], ['bin', 12, 6, 0.4], ['crates', 14, 8, 1], ['cone', -7, -4, 0],
    ['cone', 4, -14, 0], ['hydrant', -14, 10, 0], ['crates', -30, 20, 0.6], ['bin', -32, 17, 0]],
};

// How the garage is looked at. `car` and `robot` are [distance, height of the eye, height looked at].
export const GARAGE_VIEW = {
  car: [9.6, 2.7, 1.5], robot: [11.8, 3.5, 2.5],
  fov: 44, side: 0.75, follow: 7, // `side` is how far beside the turntable it looks, to leave room for the list
  back: { hellblock: 1.09, greasetrap: 1.2, tombhaul: 1.2, warbringer: 1.1,
    guttermaw: 1.08, gallows: 1.08, pallbearer: 1.05 },
    // the big ones need more room
  turnPad: 2.6, turnKeys: 2.2, turnMouse: 0.009, idle: 0.22, idleAfter: 5, // radians a second when nobody touches it
  tilt: [-0.7, 1.6], zoom: [0.72, 1.3],
  flex: 0.35, // seconds after a flip before a robot shows off
};
