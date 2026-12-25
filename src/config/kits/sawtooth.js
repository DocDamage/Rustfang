// Sawtooth: light, quick, and nothing on him that does not cut.
export const SAW_SUPERS = {
  ripper: {
    name: 'Ripsaw Ricochet', damage: 30, speed: 66, life: 4.2, radius: 1.5, // the saw goes on to the next one
    seek: 80, turn: 2.4, sharp: 7, near: 16, // turns harder once it is this close
    bounces: 14, knock: [30, 13], stop: 0.14, scar: 1.6, wall: 9, recoil: 0.16,
  },
  cyclone: {
    name: 'Blade Cyclone', time: 1.7, speed: 27, turn: 5, seek: 34, beat: 0.18, bites: 5, bite: 4, last: 15,
    radius: 4.3, pull: 5, knock: [42, 18], stop: 0.16, wall: 12, blast: 5,
  },
};

export const SAW_ULTS = {
  buzzsaw: {
    name: 'Buzzsaw Highway', warn: { text: 'GIANT SAW! MOVE!', lane: 60 },
    seek: 90, time: 3.3, pace: 1.75, // times top speed
    steer: 2.3, home: 2.1, climb: 0.85, // share of its speed kept going straight up a wall
    reach: 1, radius: 3.6, cut: 0.5, again: 0.7, // seconds before the same target can be cut a second time
    knock: [16, 15], stop: 0.05, gap: 0.09, scar: 3, wall: 16, hop: 9,
  },
  cuts: {
    name: 'Thousand Cuts', warn: { text: 'MARKED! DODGE THE CUT!', marks: true },
    seek: 42, most: 4, step: 0.13, rounds: 2, past: 3.4, // where he stops beyond each
    hush: 0.5, share: 1, knock: [24, 17], stop: 0.16, scar: 5, wall: 34, miss: 0.3,
  },
};
