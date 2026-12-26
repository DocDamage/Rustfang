// Warbringer: everything he does has been filled in on a form first.
export const SIEGE_SUPERS = {
  // Drives slowly and shoots quickly. The turret turns slower than a man can run round it.
  barrage: {
    name: 'Rolling Barrage', wind: 0.4, shells: 4, gap: 0.56, first: 0.12, pace: 11, turn: 0.9, aim: 1.35, seek: 46,
    braces: 0.35, soak: 0.7, rest: 0.35,
    speed: 66, lift: 1.4, gravity: 6, life: 1.3, damage: 11, splash: 6, radius: 1.6, blast: 4.6, knock: [15, 9],
    splashKnock: [9, 7], stop: 0.07, wall: 40, kick: 5, muzzle: 2.9,
    rate: 12, round: 0.55, range: 34, spread: 0.028, // the machine guns, in between
  },
  // Two with the gun, and then six from the shoulders, each with its own mark on the road.
  suppression: {
    name: 'Total Suppression', wind: 0.3, seek: 18, glide: 30, close: 3.1, strikes: 2, strikeGap: 0.36, reach: 2.7,
    radius: 2.7, damage: 9, knock: [5, 3], last: [11, 4], stop: 0.1, blast: 3.4, wall: 30,
    rockets: 6, first: 0.32, gap: 0.13, flight: 0.67, lead: 0.28, spread: 2.6, gravity: 26, burst: 2.9, part: 4.5,
    rocketKnock: [5, 3], rocketStop: 0.05, rocketWall: 26, after: 0.45,
  },
};

export const SIEGE_ULTS = {
  // A ring, a tighter ring, and the middle. Everything lands where it said it would.
  opzero: {
    name: 'OPERATION ZERO', warn: { text: 'ARTILLERY! GET OFF THE MARKS!', spot: true, falls: true, reach: 12,
      high: 9 },
    seek: 60, ahead: 24, waves: [[6, 9.4], [5, 4.6], [4, 3.2], [1, 0]], gap: 0.62, first: 0.75, within: 0.06, drop: 46,
    radius: 3.9, part: 0.25, most: 4, knock: [10, 13], last: [26, 24], stop: 0.07, blast: 6.4, wall: 95,
    pace: 0.3, steer: 1.1, lead: 0.3,
  },
  // Everything he has, straight ahead, for as long as nobody taps him on the shoulder.
  firingline: {
    name: 'OPERATION ZERO', warn: { text: 'HE\'S DUG IN! GET BEHIND HIM!', lane: 24 },
    seek: 24, time: 2.6, beat: 0.2, shell: 4, turn: 0.75, near: 1.5, far: 21, cone: 0.42, high: 5, braces: 0.1,
    soak: 0.5, part: 1 / 12, most: 12, knock: [5, 0], last: [44, 17], stop: 0.02, blast: 4.4, wall: 40, open: 1,
  },
};
