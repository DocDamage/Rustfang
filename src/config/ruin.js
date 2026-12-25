// What breaks, and how much it takes.
export const SMALL = {
  strength: 55, // damage one section takes from weapons and blows
  speed: 17, // metres a second at which a car goes through
  keep: 0.82, // share of its speed the car keeps
};

export const TOWER = {
  strength: 640,
  weight: 1.6, // how much more damage heavy fighters do to it than light ones
  stages: [0.25, 0.5, 0.75], // shares of the strength at which it cracks, sags and pours dust
  stump: 8, // metres that stay standing
  slices: 5,
  groan: 3, // seconds between giving way and falling
  lean: 0.05, // radians it leans by the end of that
  topple: 1.45, // how quickly the fall gathers speed
  crush: 0.5, // share of maximum armor
  mound: 3.6, // height of the wreck in the street
  slope: 8, // length of the way up either side of it
  slab: 2.6, // height of pieces that come down on a roof
  leapUp: 24, // jumping off while it falls
  leapOut: 26,
};

// What different knocks do to walls: [radius, damage].
export const KNOCKS = { bullet: [0.7, 0.35], slam: [2.2, 8], stomp: [3.6, 7], crash: [2.3, 0.3], fist: [1.8, 6] };

// The refinery's tanks.
export const FUEL = {
  wait: 0.35, // seconds between bursting and going up
  reach: 15,
  damage: 24,
  knock: [34, 14],
  power: 60, // to buildings, and to the next tank
  pools: 3,
};
