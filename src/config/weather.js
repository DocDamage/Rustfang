// Dusk, and the light rain that never quite stops.
export const SKY = {
  top: 0x362c49,
  middle: 0x75657f,
  low: 0xb0a47c, // the same as the haze, so far streets melt into it
  glow: 0xe2a35e, // low light where the sun is going down
  sunTurn: 0.72, // where that is, as a share of a full turn
  clouds: [0x4a3f5e, 0x5f5270, 0x8d7c84],
  skyline: [0x9a9078, 0x857d74],
  windows: 0xf3d98c,
};

// Water lies wherever the noise that shapes the road goes over `full`; it is only wet above `wet`.
export const PUDDLES = {
  full: 0.585,
  wet: 0.55,
  worn: 1.16, // how much paler the road is where it is worn
  low: 0xd9b98a, // sky near the roofs
  high: 0x8d80a6, // sky overhead
  roofs: 0x40374f, // buildings upside down
};

export const RAIN = {
  drops: 1400,
  reach: 26, // metres around the camera
  tall: 24,
  speed: 30,
  slant: [0.16, 0.05], // how far the wind carries a drop sideways for every metre it falls
  long: 1.15,
  wide: 0.011,
  color: 0xe9e4f2,
  dark: 0x2a2436,
  strength: 0.5,
  splashes: 170,
  splashReach: 20,
  splashTime: 0.32,
  puddle: 0.1, // height of the street the splashes land on
};
