// Machwraith: everything he owns is a way of arriving.
export const RONIN_SUPERS = {
  // One pass, a hand turn, another pass, another turn, and a third. Hardly bends, so each of them can be stepped out
  // of.
  mach_madness: {
    name: 'Mach Madness', passes: 3, part: 15, wind: 0.34, speed: 76, turn: 0.9, seek: 60, past: 15, longest: 0.8,
    spin: 0.3, reach: 1.5, radius: 2.5, knock: [3, 6], last: [48, 19], stop: 0.07, blast: 5.5, wall: 40, crash: 0.7,
    miss: 0.8,
  },
  twin_turbine: {
    name: 'Twin Turbine', wind: 0.23, time: 0.6, seek: 25, part: 7, last: 14, speed: 34, beat: 0.17,
    radius: 2.55, knock: [2, 3], launch: [22, 31], stop: 0.04, blast: 4, wall: 26, after: 0.35,
  },
};

export const RONIN_ULTS = {
  // Three passes through one marked place, marked on the road, and the last of him on top of it.
  redline_run: {
    name: 'REDLINE APOCALYPSE', warn: { text: 'OFF THE RED LINES!', spot: true, reach: 9 },
    limit: 3.8, seek: 46, ahead: 17, lines: 4, out: 14, pace: 78, spin: 0.19, late: 0.12, part: 0.16, wide: 2.3,
    knock: [2, 4], stop: 0.04, last: 0.52, radius: 6.2,
    lastKnock: [40, 24], blast: 10, burst: 120,
  },
  // Up, a volley at everything that is marked, and then the largest thing he has: himself.
  redline_dive: {
    name: 'REDLINE APOCALYPSE', warn: { text: 'LOOK UP! KEEP MOVING!', spot: true, falls: true, reach: 7 },
    seek: 52, ahead: 13, up: 0.42, rise: 34, shots: 6, every: 0.17, scatter: 2.6, chase: 12, lock: 0.42, fall: 0.3,
    fastest: 85, longest: 0.9, part: 0.52, radius: 5.2, knock: [32, 24], stop: 0.2, blast: 10, wall: 150,
    dart: { part: 0.08, speed: 52, turn: 1.2, life: 1.5, radius: 2.4, knock: [3, 5], stop: 0.02, blast: 2.6, wall: 8 },
  },
};
