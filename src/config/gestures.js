// Showing off, and everything a machine does with its body between fights. Times in seconds. None of it can delay a
// move: anything a player does takes over at once.
export const GESTURES = {
  roar: 1.15, taunt: 1.7, shake: 0.8,
  again: 0.5, // least time between two horns or two taunts
  dusty: 6, // how long rubble sits on a machine before it stops bothering to shake it off
  dustReach: 5, // metres from a breaking wall
  tired: 0.3, // share of armor below which it can no longer hide it
  landing: 0.17, stick: 0.2, lamps: 0.4,
};

// The long change of shape in intros, menus and after a win. Each step is [seconds, how far through the change it is].
export const SHOWCASE = {
  open: [[0.22, 0.12], [0.16, 0.13], [0.42, 0.46], [0.18, 0.48], [0.46, 0.86], [0.12, 0.87], [0.12, 1]],
  close: [[0.14, 0.9], [0.4, 0.45], [0.12, 0.43], [0.34, 0.08], [0.1, 0]],
  pose: 2.7, // how long the title shows each shape
  drive: 1.6,
  stand: 1.1, // before a match everyone stands about this long, then folds up
};
