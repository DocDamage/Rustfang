// Render-independent contestant identities and moves. Timings are fixed simulation frames.
const attack = (name, frames, damage, reach, drive, lift = 0, kind = '') =>
  ({ name, frames, damage, reach, drive, lift, kind });

export const CONTESTANTS = {
  mara: {
    id: 'mara', name: 'Mara “Bell” Velez', short: 'Mara', machine: 'hellblock', ride: 'Hellblock',
    style: 'Counter boxer', armor: 125, speed: 8.3, sprint: 12.4, jump: 8.3,
    exits: { car: [24, 14], robot: [28, 17] }, entries: { car: [26, 17], robot: [30, 20] },
    badge: 'Read',
    moves: {
      light: attack('Tap', [5, 3, 10], 6, 1.55, 0.7),
      light2: attack('Straight', [7, 3, 12], 8, 1.75, 1.5),
      light3: attack('Corner Hook', [10, 4, 18], 12, 1.85, 2.6, 1, 'hook'),
      heavy: attack('Bell Hook', [14, 4, 22], 19, 1.95, 2.9, 5.8, 'hook'),
      forward: attack('Step Inside', [12, 4, 19], 15, 2.15, 5.5),
      back: attack('Check Hook', [11, 3, 17], 13, 2.0, -3.5, 1.1, 'hook'),
      counter: attack('Return Receipt', [6, 3, 12], 11, 1.9, 1.3),
      dash: attack('Corner Cut', [8, 3, 14], 11, 1.9, 7),
      slide: attack('Under the Rope', [12, 4, 21], 17, 2, 5.8, 6.6, 'hook'),
      air: attack('Drop Jab', [7, 4, 12], 10, 2, 2.8),
      airHeavy: attack('Canvas Drop', [13, 5, 20], 20, 2.35, 3.5, -5, 'drop'),
      grab: attack('Rope Break', [9, 3, 22], 11, 1.5, 0, 1.5, 'grab'),
      guardLight: attack('Pocket Jab', [5, 4, 13], 8, 1.6, 2.3),
      guardHeavy: attack('Cross Guard Break', [15, 4, 24], 19, 2.05, 4, 2.8, 'hook'),
      dashHeavy: attack('Ring Rush', [10, 5, 22], 20, 2.3, 13, 2.4, 'charge'),
      joint: attack('Knuckle Wedge', [10, 4, 20], 22, 2.35, 4, 3, 'joint'),
      finish: attack('Final Bell', [20, 5, 28], 40, 1.55, 0, 8, 'hook'),
      super: attack('Saved by the Bell', [7, 15, 24], 16, 2.3, 3, 2, 'counter'),
      ultimate: attack('Last Round', [30, 5, 24], 18, 2.65, 13, 5.5, 'chase'),
    },
  },
  luz: {
    id: 'luz', name: 'Luz “Switchback” Navarro', short: 'Luz', machine: 'skidrift', ride: 'Skidrift',
    style: 'Momentum skater', armor: 105, speed: 9.5, sprint: 14.5, jump: 8.7,
    exits: { car: [22, 12], robot: [26, 15] }, entries: { car: [21, 13], robot: [27, 17] },
    badge: 'Carry',
    moves: {
      light: attack('Toe Tap', [6, 3, 10], 5, 1.7, 0.8, 0, 'kick'),
      light2: attack('Cross-Step', [8, 3, 11], 8, 1.9, 3.9, 0, 'kick'),
      light3: attack('Exit Sweep', [11, 4, 17], 11, 2.05, 5.5, 2, 'sweep'),
      heavy: attack('Brake Check', [13, 4, 20], 17, 2.15, 0, 2, 'kick'),
      forward: attack('Cut Across', [12, 4, 18], 15, 2.05, 9, 1.6, 'kick'),
      back: attack('Reverse Edge', [10, 3, 18], 12, 1.85, -5, 1, 'sweep'),
      dash: attack('Passing Clip', [7, 3, 13], 10, 2, 11, 0, 'kick'),
      slide: attack('Hairpin', [11, 4, 20], 16, 2.25, 8, 2, 'sweep'),
      air: attack('Rail Tap', [6, 3, 12], 9, 1.9, 2, 0, 'kick'),
      airHeavy: attack('Switch Kick', [12, 5, 19], 17, 2.2, 10, 2, 'kick'),
      grab: attack('Change Lanes', [10, 3, 21], 10, 1.55, 0, 0.5, 'grab'),
      guardLight: attack('Quick Step', [6, 3, 11], 7, 1.85, 7, 0, 'kick'),
      guardHeavy: attack('Crossrail Reversal', [14, 5, 21], 17, 2.2, -5, 1.4, 'sweep'),
      dashHeavy: attack('Bank Shot', [11, 5, 21], 18, 2.4, 14, 2, 'kick'),
      joint: attack('Axle Twist', [9, 5, 21], 20, 2.45, 6, 2.6, 'joint'),
      finish: attack('Victory Lap', [22, 5, 25], 38, 2.1, 6, 6, 'sweep'),
      super: attack('Wrong Way', [8, 10, 20], 24, 2.25, 18, 3, 'sweep'),
      ultimate: attack('Three-Point Turn', [30, 7, 19], 16, 2.4, 22, 2.5, 'chase'),
    },
  },
};

export const PAIRS = Object.fromEntries(Object.values(CONTESTANTS).map((human) => [human.machine, human]));
