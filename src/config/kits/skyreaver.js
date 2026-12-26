// Skyreaver: everything happens above you, and it is polite enough to say where.
const EXTINCTION = 'EXTINCTION PROTOCOL';

export const SKY_SUPERS = {
  // Three runs over the same person from three sides, each along a line drawn on the road first. `first` is how long
  // the first line is there before he is, and `aim` the others.
  funeral: {
    name: 'Sky Funeral', damage: 15, passes: 3, seek: 60, ahead: 16, first: 0.7, aim: 0.5, high: 5.5, long: 34,
    run: 0.5, turn: 2.1, lead: 0.25, bombs: 6, radius: 3.2, tall: 6, stray: 9, fastest: 85, knock: [6, 11],
    last: [30, 18], stop: 0.05, blast: 4, wall: 26,
  },
  // `crack` is how much armor somebody has to take off him on the way up to spoil it.
  fallingstar: {
    name: 'Falling Star', damage: 45, seek: 28, ahead: 9, rise: 0.72, high: 12, climb: 26, crack: 4, hang: 0.4,
    dive: 0.34, lead: 0.25, radius: 5.8, after: 0.4, miss: 1.2, knock: [24, 24], stop: 0.2, blast: 8, wall: 110,
  },
};

export const SKY_ULTS = {
  protocol: {
    name: EXTINCTION, warn: { text: 'HE HAS MARKED THE GROUND! MOVE!', spot: true, reach: 11, falls: true, high: 9 },
    seek: 70, ahead: 24, rounds: 6, gap: 0.42, flight: 0.95, ring: 4, out: 8.5, lead: 0.35, part: 0.2, most: 5,
    radius: 3.6, blast: 5, knock: [9, 12], stop: 0.05, wall: 45, high: 8, climb: 17, steer: 1.6, pace: 0.3,
  },
  // He can turn, but slowly, and there is nothing at all behind him.
  judgement: {
    name: EXTINCTION, warn: { text: 'BEAM! GET BEHIND HIM!', lane: 46 },
    seek: 60, beats: 10, beat: 0.25, part: 0.1, turn: 0.55, from: 1, long: 44, radius: 1.9, high: 2.4, tall: 5,
    knock: [4, 1], last: [40, 13], stop: 0.02, wall: 20, scar: 2.2,
  },
};

/** The small ones he fires on foot. `sure` is how sharply they turn for somebody he has locked on to. */
export const MICRO = { count: 6, damage: 4, most: 4, spread: 0.55, speed: 30, turn: 1.15, sure: 3.1, life: 1.5,
  radius: 1.15, knock: [5, 5], stop: 0.03, blast: 1.7, wall: 4 };
export const LOCK = { time: 9, range: 46 };
