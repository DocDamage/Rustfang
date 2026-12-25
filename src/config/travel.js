// Fights that travel: how blows carry people through walls and floors, and how the attacker keeps up.
export const TRAVEL = {
  force: 24, // a heavy blow that throws this hard sends its victim through walls
  walls: 2, // most walls one blow can go through
  keep: 0.92, // share of speed kept through a wall
  least: 30, // but never slower than this
  lift: 4.5, // a little height, to clear the furniture
  gravity: 13, // while passing through a building
  floats: 0.55, // seconds of that after each wall
  stop: 0.07, // the wall is felt
  floors: 3, // most floors one spike can go through
  spike: -38, // a blow down at least this hard goes through floors
  floorDamage: 5,
  floorSpeed: 18, // landing slower than this ends the fall
  floorKeep: 0.88,
};

// Going after somebody who has just been launched.
export const CHASE = {
  thrown: 22, // slowest throw worth following
  lifted: 16,
  window: 0.6, // seconds after the launch in which a dash or a flip gives chase
  range: 60,
  speed: 52,
  faster: 24, // than whoever is being chased
  time: 0.75, // longest chase
  contact: 2.9,
  settle: 0.55, // share of the victim's speed the attacker takes on when it arrives
  hold: 0.22, // the victim hangs this long for the blow that follows
  carSpeed: 50,
  carTime: 0.9,
};

// Two fighters falling off a wall together.
export const PLUNGE = {
  time: 1.9, // longest fall before they come apart
  gravity: 20,
  fallMax: 34,
  apart: 2.1,
  blow: 4,
  rest: 0.24, // between blows
  landing: 15,
  least: 5, // metres off the ground for a fall to be worth it
  push: 7, // away from the wall
  kick: 20, // a flip kicks the two apart
};
