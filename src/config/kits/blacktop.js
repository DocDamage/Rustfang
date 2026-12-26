// Blacktop: two ways of leaving marks on the road, and two of letting somebody else begin.
export const COUPE_SUPERS = {
  // Goes nowhere, loudly, and then sideways through whoever came to look. What it leaves burns for a moment.
  boulevard: {
    name: 'Burnout Boulevard', damage: 30, wind: 0.46, time: 0.95, speed: 46, swing: 0.62, turn: 1.5, seek: 46,
    reach: 0.8, radius: 3.2, knock: [30, 13], stop: 0.13, drop: 0.14, blast: 5, wall: 34,
  },
  // One lick of it: small, low and soon over.
  lick: { damage: 4, life: 1.5, radius: 2.1, high: 1.6, knock: [3, 5], stop: 0.03, most: 3 },
  // Nothing at all happens unless somebody swings at him while he waits.
  eightcount: {
    name: 'Eight Count', seek: 14, wait: 0.85, close: 0.16, beat: 0.115, count: 8, reach: 2.1, glide: 40, jab: 3.2,
    last: 18, radius: 2.9, knock: [46, 16], stop: 0.18, miss: 0.7, blast: 5, wall: 30,
  },
};

export const COUPE_ULTS = {
  // Four lanes through the same spot, each one painted before he drives it.
  lastlap: {
    name: 'LAST LAP', warn: { text: 'HE HAS PICKED HIS LANES!', reach: 11, spot: true },
    seek: 60, ahead: 24, lanes: 4, long: 17, speed: 78, show: 0.34, most: 0.52, wide: 3.1, high: 4, part: 0.25,
    veer: 2.3, knock: [5, 8], last: [46, 19], stop: 0.07, blast: 7, wall: 60,
  },
  // Three invitations. Turning one down is cheaper than accepting.
  lastcount: {
    name: 'LAST LAP', warn: { text: 'DO NOT TOUCH HIM!', reach: 6 },
    seek: 24, rounds: 3, wait: 0.62, answer: 0.34, part: 0.33, dull: 0.17, reach: 4.6, step: 30, apart: 2.4,
    knock: [6, 7], last: [50, 21], stop: 0.12, blast: 6, wall: 40,
  },
};
