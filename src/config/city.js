// The city: nine blocks in a square, each of which can go under on its own.
export const CITY = {
  name: 'Meltdown City',
  cell: 100, // metres from the middle of one block to the next, streets included
  across: 3,
  reach: 150, // from the middle of the city to the flood wall
  pave: 41, // from the middle of a block to its kerb
  wall: 14, // height of the flood wall
  water: -8, // where the black water stands
  roots: -96, // how far down the sides of a block go
};

export const SINK = {
  first: 600, // seconds into the fight at which the first block goes
  every: 60, // seconds from one to the next
  warn: 10, // seconds of sirens before each
  pull: 3, // metres a second it gains every second on the way down
  fastest: 12,
  gone: 92, // metres down at which there is nothing left to see or stand on
  wary: 7, // towers stop giving way this long before their block goes
  shore: 9, // metres past the edge of a doomed block at which anybody can stop running
  flicker: 1.1, // seconds a dying streetlight stutters for
};

// The big wheel in the park.
export const FERRIS = {
  radius: 17,
  axle: 23, // height of its middle
  rate: 0.085, // radians a second
  cars: 8,
  car: [2.3, 1.3, 2.2], // half the width, height and depth of a gondola
};
