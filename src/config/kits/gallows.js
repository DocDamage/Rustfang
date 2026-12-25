// Gallows: everything he does starts with a hook in somebody.
export const TOW_SUPERS = {
  repo: {
    name: 'Repo Man', damage: 35, seek: 30, speed: 92, range: 32, radius: 2.4, turn: 2.6,
    haul: 0.46, high: 10, ahead: 6, // over the truck, and down this far in front of it
    knock: [7, 19], stop: 0.2, blast: 6, wall: 40, miss: 0.22,
  },
  whirl: {
    name: 'Carousel', damage: 40, extra: 10, seek: 13, glide: 40, reach: 3.4, lunge: 0.42,
    turns: 3, time: 0.95, wide: 4.3, high: 1.3, // how far out, and up, they are swung
    knock: [56, 14], stop: 0.18, extraKnock: [30, 12], extraRadius: 2.6, wall: 18, miss: 0.35,
  },
};

export const TOW_ULTS = {
  impound: {
    name: 'Impound', warn: { text: 'CHAINS! DODGE!', reach: 30, marks: true },
    reach: 30, most: 5, high: 14, time: 1.25, pace: 1.4, steer: 1.9, first: 6.5, apart: 2.4, wide: 1.5,
    drag: 0.4, whip: 0.6, knock: [46, 20], stop: 0.14, wall: 60, miss: 0.4,
  },
  wrecking: {
    name: 'Wrecking Ball', warn: { text: 'WRECKING BALL! BACK OFF!', reach: 12.5 },
    time: 1.7, rate: 9.5, out: [4, 9.6], high: 2.6, radius: 3.3, part: 0.5, again: 0.45,
    knock: [15, 9], last: [54, 18], stop: 0.12, wall: 26, scar: 3.2, gap: 0.09, blast: 9,
  },
};
