// Guttermaw: anything that comes near his front end is going in it, and some of it is coming back.
export const SWEEPER_SUPERS = {
  returns: {
    name: 'Return to Sender', time: 1.25, reach: 15, wide: 0.35, swallow: 3.2, pull: 46, // shots come in this fast
    pieces: 5, most: 9, damage: 35, extra: 2.5, top: 45, // the whole load; every shot swallowed adds to it
    gap: 0.065, speed: 58, spread: 0.1, life: 1.6, radius: 1.5, turn: 1.8, seek: 60,
    knock: [9, 6], stop: 0.03, blast: 2.6, wall: 9, early: 0.25,
  },
  vortex: {
    name: 'Vortex', damage: 35, reach: 16, behind: -0.1, time: 1.05, pull: [6, 25], close: 3.4,
    bite: 5.4, knock: [40, 16], stop: 0.2, wall: 30, end: 0.3,
  },
};

export const SWEEPER_ULTS = {
  cleaning: {
    name: 'Street Cleaning', warn: { text: 'STREET CLEANING! GET UP HIGH!', lane: 60 },
    seek: 60, time: 2.3, pace: 1.55, steer: 1.5, home: 0.8, half: 7, front: 4.4, high: 3.4,
    part: 0.5, again: 0.5, knock: [34, 14], stop: 0.06, wall: 24, scar: 3, gap: 0.12,
  },
  swallow: {
    name: 'Big Swallow', warn: { text: 'HE\'S INHALING! GET AWAY!', reach: 20 },
    reach: 22, behind: 0.25, time: 1.05, pull: [10, 34], close: 3.2, knock: [48, 18], stop: 0.18,
    ball: { speed: 40, lift: 4, gravity: 12, radius: 4, life: 2.4, part: 0.7, blast: 10, wall: 140, knock: [40, 20],
      stop: 0.16, seek: 60 },
    out: 0.4, // seconds he takes to recover
  },
};
