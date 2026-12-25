// Two heavy blows meeting, or two boosted cars. Meant to stay special, so the rests are long.
export const CLASH = {
  window: 0.1, // seconds between two heavy blows that still counts as meeting
  reach: 5.4, // most between the two robots
  headOn: -0.82, // how directly two boosted cars have to meet: -1 is nose to nose
  cue: [0.3, 0.5], // the signal comes somewhere between these, in seconds
  answer: 0.36, // seconds to answer it
  early: 0.2, // added to the time of anyone who jumped the signal
  even: 0.03, // closer than this is a tie
  harm: 15,
  knock: [50, 8],
  part: [25, 9], // both go flying after a tie
  stop: 0.16,
  rest: 10, // seconds before the same pair can clash again
  calm: 5, // seconds before either of them can clash with anybody
  apart: 3.1, // how far apart the two strain
  walls: 34, // how far away a wall can be for the loser to be thrown at it
  turn: 1.15, // how far round from straight back that wall can be, in radians
};
