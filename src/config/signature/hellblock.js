// Hellblock's three. Each form says what it does, what it costs and how long everything takes, in seconds.
export const HELLBLOCK_SIGNATURE = {
  crest: {
    id: 'oni_kabuto', name: 'Oni-Kabuto',
    robot: {
      does: 'Lowers the horns and catches a blow by hand, then throws whoever swung it where you steer',
      price: 'Too early or too late and his head is out for a double-strength blow. Guns, cars and grabs go through',
      wind: 0.1, time: 0.45, rest: 0.3, miss: 0.8, wait: 5, turbo: 10,
      front: 0.3, // how squarely the blow has to come from ahead
      hold: 0.2, damage: 6, knock: [32, 10], stop: 0.12,
    },
    car: {
      does: 'Counter-steers horns first and turns a ramming car aside, off the way you steer',
      price: 'Loses a third of his speed. Nothing to turn aside, and he slides with his nose open',
      wind: 0.06, time: 0.42, rest: 0.25, miss: 0.7, wait: 5, turbo: 10,
      front: -0.1, swing: 0.62, keep: 0.66, damage: 7, knock: [27, 6], stop: 0.1,
    },
  },
  relic: {
    id: 'iron_club', name: 'Iron-Club Mantle',
    robot: {
      does: 'A slow two-handed blow that smashes shields. Press again for the upswing',
      price: 'Half a second of warning, nothing behind him, and a long way back up after a miss',
      wind: 0.52, time: 0.16, rest: 0.55, miss: 0.95, wait: 7, turbo: 0,
      creep: 5, turn: 2.4, reach: 3.1, radius: 2.1, damage: 13, knock: [12, 4], stop: 0.13,
      again: { wind: 0.34, time: 0.16, rest: 0.5, miss: 1, damage: 14, knock: [32, 13], stop: 0.16 },
    },
    car: {
      does: 'Plants the club and swings the car round it, up to half a turn. Let go to stop turning',
      price: 'Stands still while it is planted, and whatever hits him then hits twice as hard',
      wind: 0.14, time: 0.4, rest: 0.3, miss: 0.3, wait: 5, turbo: 0,
      turn: 8.2, arm: 1.5, least: 0.12, away: 15,
    },
  },
  discipline: {
    id: 'bull_dojo', name: 'Bull-Dojo Stance',
    robot: {
      does: 'Hold: heels locked, blows from ahead do not move him and wind up one shock. Let go to give it back',
      price: 'Every blow still hurts. Stepping away loses the shock, and so does a hit from the side, or a grab',
      wind: 0.18, time: 2.6, rest: 0.4, miss: 0.75, wait: 8, turbo: 0,
      front: 0.35, start: 0.1, build: 0.2, answer: 0.34, least: 0.25, turn: 1.6,
      radius: [3.2, 4], high: 2, damage: [4, 10], knock: [10, 20, 4, 8], stop: 0.12,
    },
    car: {
      does: 'Hold: drops onto three points and coils. Let go to launch, harder for every blow taken from ahead',
      price: 'A sitting target from the sides. The throttle lets the locks go, and a miss leaves him in the open',
      wind: 0.2, time: 2, rest: 0.35, miss: 0.7, wait: 7, turbo: 0,
      front: 0.45, start: 0.15, build: 0.4, answer: 0.3, least: 0.3, turn: 1.5, drop: -0.2,
      speed: [20, 24], run: 0.36, reach: 1.9, radius: 1.7, damage: [5, 10], knock: [16, 20, 4, 6], stop: 0.12,
    },
  },
};
