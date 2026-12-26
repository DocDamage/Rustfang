// Skyreaver on his lift fans. See tombhaul.js for what `wind`, `time`, `rest`, `miss`, `wait` and `bot` mean. Whatever
// comes from above is preceded by a mark on the ground, and `warn` is how long that mark has been there by then.
export const SKY_CAR = {
  neutral: { id: 'plasma_sweep', name: 'Plasma Sweep', note: 'Five bolts, drawn across from one side to the other',
    wind: 0.38, time: 0.42, rest: 0.3, miss: 0.3, wait: 3.2, bot: [8, 32],
    bolts: 5, arc: 0.34, speed: 74, life: 0.5, lift: 0.4, range: 40, cone: 0.5, damage: 14, radius: 1.3,
    knock: [15, 5], stop: 0.07, wall: 8 },
  ahead: { id: 'flyby', name: 'Flyby', note: 'Low, fast and as wide as his wings. He does not stop to look',
    wind: 0.26, time: 0.62, rest: 0.18, miss: 0.55, wait: 4, bot: [7, 24],
    speed: 52, turn: 0.9, float: 7, span: 1.7, radius: 1.9, damage: 16, knock: [26, 13], stop: 0.09, wall: 20,
    crash: 0.5 },
  back: { id: 'orbital_strike', name: 'Orbital Strike', note: 'Up, a mark on the ground, then a beam of light',
    wind: 0.24, time: 1.5, rest: 0.2, miss: 0.75, wait: 6, bot: [6, 28],
    seek: 30, ahead: 14, high: 7.5, climb: 26, warn: 0.95, damage: 20, radius: 4, knock: [14, 19], stop: 0.12,
    blast: 5, wall: 40 },
  side: { id: 'vector_shift', name: 'Vector Shift', note: 'One burst sideways. He can still be hit',
    wind: 0.05, time: 0.26, rest: 0.06, miss: 0.06, wait: 1.7, bot: [2, 8],
    speed: 38, damage: 7, radius: 1.9, knock: [13, 6], stop: 0.05 },
  air: { id: 'skyfall', name: 'Skyfall', note: 'He picks a spot, hangs over it, and drops. Do not be on it',
    wind: 0.42, time: 1.3, rest: 0.22, miss: 0.85, wait: 5.5, bot: [3, 17],
    seek: 20, ahead: 7, up: 11, high: 6, glide: 30, dive: 62, damage: 22, radius: 4.4, knock: [13, 20], stop: 0.13,
    wall: 45 },
};
