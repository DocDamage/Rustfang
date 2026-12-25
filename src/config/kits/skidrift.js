// Skidrift: gone before it hurts, back before it stops.
export const DRIFT_SUPERS = {
  // The first bank is the one to watch: he shows which way he is going for all of `wind`.
  pinwizard: {
    name: 'Pinball Wizard', damage: 38, wind: 0.42, time: 2.3, speed: 56, seek: 70, bend: 0.75, turn: 0.9,
    bounces: 6, reach: 1.1, radius: 2.7, knock: [32, 16], stop: 0.13, scar: 1.8, wall: 12, skim: 9, miss: 0.75,
  },
  // Cut after cut on one person. Whoever is out of `keep` when the next one falls has got away.
  thousandone: {
    name: 'A Thousand and One', seek: 18, wind: 0.32, close: 0.42, glide: 42, keep: 3.4, cuts: 11, beat: 0.075, cut: 2,
    hush: 0.2, last: 20, knock: [40, 13], stop: 0.18, after: 0.3, miss: 0.85, scar: 2.4, wall: 24,
  },
};

export const DRIFT_ULTS = {
  // `lanes` straight lines, with a skid between each long enough to see where the next one points.
  skidlanes: {
    name: 'NO BRAKES', warn: { text: 'NO BRAKES! OFF THE LINE!', lane: 40 },
    seek: 70, lanes: 4, lane: 0.52, drift: 0.36, speed: 66, slow: 0.86, swing: 9, home: 0.5, reach: 1.2, radius: 3,
    high: 3.6, part: 0.33, most: 3, knock: [13, 14], last: [46, 20], stop: 0.07, scar: 2, wall: 26,
  },
  // Dashes at a speed anybody can see. What he does not reach, he does not cut.
  skidchain: {
    name: 'NO BRAKES', warn: { text: 'HE CANNOT STOP! DODGE!', reach: 15 },
    seek: 30, dashes: 6, dash: 0.32, set: 0.2, speed: 46, past: 3.2, swing: 11, home: 2.4, radius: 3, high: 3.4,
    part: 0.2, most: 5, knock: [5, 7], last: [44, 20], stop: 0.06, scar: 1.6, wall: 20,
  },
};
