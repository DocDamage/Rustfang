// Pallbearer: slow to anger, long in the arm, and never short of help.
export const HEARSE_SUPERS = {
  casket: {
    name: 'Homing Casket', damage: 14, speed: 42, life: 4.4, radius: 1.8, seek: 95,
    turn: 2.4, sharp: 6.5, near: 14, // turns harder once it is this close
    knock: [8, 15], stop: 0.14, blast: 5, wall: 16, recoil: 0.2,
    ghosts: 3, ghost: 7, float: 0.34, // seconds they rise before they go for somebody
    ghostSpeed: 32, ghostTurn: 7, ghostLife: 3, ghostRadius: 1.4, ghostKnock: [7, 7], ghostStop: 0.05,
  },
  reaping: {
    name: 'The Reaping', damage: 35, heal: 45, wind: 0.36, time: 0.72, seek: 12, glide: 30, close: 2.8,
    radius: 6.4, behind: -0.55, // everything but a slice at his back
    knock: [44, 17], stop: 0.2, wall: 34, scar: 5,
  },
};

export const HEARSE_ULTS = {
  procession: {
    name: 'Funeral Procession', warn: { text: 'FUNERAL COMING! OFF THE ROAD!', lane: 70 },
    seek: 90, waves: 3, gap: 0.62, abreast: 3, apart: 4.6, from: 26, // metres behind him that they start
    speed: 54, life: 2.1, turn: 0.35, radius: 2.5, part: 0.34, knock: [26, 17], stop: 0.1, scar: 3.4, wall: 34,
  },
  grave: {
    name: 'Mass Grave', warn: { text: 'GET OFF THE GRAVE!', reach: 10, spot: true },
    seek: 24, ahead: 6, radius: 10, high: 5, hold: 0.95, part: 1, knock: [16, 26], stop: 0.2,
    blast: 13, wall: 130, miss: 0.4,
  },
};
