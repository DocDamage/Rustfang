// The city's paint box and quality steps.
export const WORLD_REACH = 650;
export const LOOK = {
  haze: 0xb0a47c,
  fogNear: 90,
  fogFar: 330,
  sun: 0xffe9c4,
  sunPower: 4.6,
  skyLight: 0xb9b3c9,
  groundLight: 0x5d6048,
  fillPower: 3.4,
  asphalt: 0x55535a,
  pavement: 0x7b776e,
  paint: 0xb7b096,
  rampFace: 0x8c7a4b,
  lip: 0x3a363d,
  walls: [0x8a867c, 0x7c8467, 0x6f6078, 0x9a8f7e, 0x64696b, 0x7b6f68],
  roadDark: 0x3c3a42,
  metal: 0x77747c,
  metalDark: 0x3d3942,
  unit: 0x85877e,
  tank: 0x6a5f77,
  bridge: 0x746f79,
  awnings: [0x5a4a6b, 0x4d5f55, 0x6d6748, 0x465561],
  awningPale: 0xbdb498,
  // Insides of the buildings. Tiles are the wall surfaces of the city texture; `light` is how bright the windows are.
  rooms: {
    office: { wall: 0x9aa3a0, wallTile: 0, trim: 0x5b5d63, floor: 0x5a6a70, floorAlt: 0x53626a, floorTile: 2,
      ceiling: 0xb9a9d4, pane: 0xfff0cc, light: 1.75, lamp: 0xfff4d8 },
    shop: { wall: 0xb8a98a, wallTile: 2, trim: 0x7a5a4a, floor: 0xb5a98c, floorAlt: 0x77675f, floorTile: 2,
      ceiling: 0xb29fc4, pane: 0xffe9bd, light: 1.75, lamp: 0xfff0c4 },
    flat: { wall: 0x9d8a78, wallTile: 5, trim: 0x6b4d3a, floor: 0x8a6848, floorAlt: 0x82613f, floorTile: 4,
      ceiling: 0xbca8c8, pane: 0xffe2b0, light: 1.6, lamp: 0xffdf9e },
  },
  edge: 0xe8e0c8,
  chromeSky: 0xb9b8c6,
  chromeGround: 0x564b60,
  chromeLine: 0xfff4da,
  grime: 0x4a3a34,
  bareMetal: 0xd9d2c4,
  shadowSize: 2048,
  shadowReach: 70,
};

// Machines further away than `from` metres leave out pieces smaller than `least` metres across.
export const DETAIL = { least: [0, 0.13, 0.27], from: [20, 48], shadow: 2 };

export const QUALITY = {
  steps: [
    { ratio: 1.5, samples: 4, shadows: true, rain: 1 },
    { ratio: 1.3, samples: 2, shadows: true, rain: 0.8 },
    { ratio: 1.0, samples: 0, shadows: true, rain: 0.5 },
    { ratio: 0.8, samples: 0, shadows: false, rain: 0.35 },
  ],
  startStep: 0,
  lowFps: 55,
  highFps: 58,
  dropAfter: 2,
  raiseAfter: 14,
};
