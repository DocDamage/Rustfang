// Tombhaul: the shortest way from here to there is through whoever is standing in it.
export const HAULER_SUPERS = {
  // Hardly turns, so the way out is sideways.
  highway: {
    name: 'Highway Extinction', damage: 42, wind: 0.32, time: 1.5, speed: 62, turn: 1.1, seek: 60, reach: 1.9,
    radius: 3.5, braces: 0.35, knock: [50, 22], stop: 0.16, blast: 6.5, wall: 90, crash: 0.6, stuck: 0.1,
  },
  sixfeet: {
    name: 'Six Feet Under', damage: 45, seek: 15, wind: 0.3, lunge: 0.4, glide: 40, reach: 3.7, lift: 0.52, high: 3.6,
    out: 2.1, after: 0.34, miss: 0.95, knock: [9, 21], stop: 0.24, blast: 7.5, wall: 110,
  },
};

export const HAULER_ULTS = {
  crusher: {
    name: 'WORLD CRUSHER', warn: { text: 'BULLDOZER! GET OFF THE ROAD!', lane: 74 },
    seek: 70, time: 1.7, pace: 1.9, turn: 0.7, jack: 0.85, reach: 3, radius: 5.2, high: 5, part: 0.5, most: 2,
      again: 0.4,
    knock: [32, 12], stop: 0.06, scar: 3.6, wall: 70, gap: 0.09, blast: 9, stuck: 0.12, slow: 0.35,
  },
  crawl: {
    name: 'WORLD CRUSHER', warn: { text: 'HE\'S ON ALL FOURS! RUN!', reach: 13 },
    seek: 34, beats: 7, beat: 0.42, leap: 25, home: 5, steer: 3.4, reach: 1.6, radius: 5.8, high: 3.2, part: 1 / 3,
    most: 3, knock: [15, 15], last: [44, 24], stop: 0.07, blast: 6, wall: 55,
  },
};
