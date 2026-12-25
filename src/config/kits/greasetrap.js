// Grease Trap: hot, heavy, and served to the table whether or not anybody ordered it.
export const TRUCK_SUPERS = {
  cooker: {
    name: 'Pressure Cooker', damage: 45, speed: 30, lift: 4, gravity: 30, keep: 0.72, home: 1.1, seek: 55,
    fuse: 2, touch: 2.1, armed: 0.12, radius: 6.5, knock: [34, 24], stop: 0.18, blast: 9, wall: 120, wait: 0.2,
  },
  greasefire: {
    name: 'Grease Fire', bites: 9, bite: 4, last: 9, beat: 0.115, wind: 0.16, reach: 13, half: 0.5, high: 6,
    turn: 3.2, walk: 5, push: 5, knock: [32, 14], stop: 0.12, blast: 5, wall: 9,
  },
};

export const TRUCK_ULTS = {
  dinner: {
    name: 'Dinner Rush', warn: { text: 'INCOMING FOOD! KEEP MOVING!', spot: true, falls: true, reach: 9 },
    seek: 80, ahead: 26, bombs: 20, gap: 0.12, flight: 0.85, gravity: 34, spread: 8.5, follow: 13, pace: 0.55,
      steer: 1.7,
    part: 0.25, most: 4, radius: 3.6, knock: [11, 17], stop: 0.05, blast: 4.5, wall: 45,
  },
  special: {
    name: 'Blue Plate Special', warn: { text: 'HE\'S ABOVE YOU! MOVE!', spot: true, falls: true, reach: 8 },
    seek: 70, ahead: 14, up: 0.4, speed: 120, high: 46, hang: 0.95, chase: 17, lock: 0.42, fall: 0.2,
    part: 0.6, radius: 5.4, knock: [30, 26], stop: 0.22, blast: 12, wall: 260,
    wave: { part: 0.4, speed: 24, reach: 21, thick: 2.2, high: 1.5, knock: [22, 20], stop: 0.08 }, after: 0.35,
  },
};
