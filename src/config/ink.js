// How the comic page is drawn: pen, tones, haze and paper.
export const INK = {
  pen: 0x17131c, // the ink itself
  // Lines, in pixels on a screen 1080 pixels tall.
  outline: 1.7, // around whole things
  machineLine: 1.6, // how much thicker that is around machines
  detail: 1.0, // along creases and between parts
  wobble: 2.3, // how far the hand wanders
  boil: 5, // redraws a second
  detailNear: 16, // metres where the finer lines start to go, and where they are gone
  detailFar: 78,
  machineNear: 12,
  machineFar: 60,
  machineDetail: 0.8, // how dark the lines inside machines are
  crease: 0.75, // how sharp a fold has to be to get a line
  machineCrease: 0.55, // machines have so many folds that only the sharpest get one
  gap: 9, // how big a jump in depth has to be to count as an outline
  // Strokes.
  stroke: 6.5, // pixels between hatching strokes
  nib: 1.15, // pixels, half the width of a stroke
  // Shadows are solid black for the first metres behind whatever casts them, then break up into strokes.
  black: 4.2,
  feather: 11,
  sun: 0xffe3b4,
  sunGain: 1.2,
  halfSun: 0.78,
  shade: 0xa39ccb,
  shadeGain: 1.12,
  underside: 0.1,
  room: 0xfff0d6, // lamps and window light inside buildings
  roomShade: 0x8d82a4,
  // Haze comes in flat steps, like layers of paper.
  bands: 6,
  machineLift: 0.8, // how much lighter their dark sides are than everybody else's
  liftShade: 0xc3bcd8,
  machineHaze: 0.12, // machines keep nearly all of their colour far away
  // Between these two distances a machine turns from a drawing into a bright flat shape with one thin line around it.
  plainNear: 34,
  plainFar: 85,
  plainShade: 0.72, // how bright its dark sides are by then
  // Far-off machines get a rim of their own colour outside the black one.
  halo: 2.6,
  keyline: 0xf4e9d0, // the pale edge around machines close by
  keyStrength: 0.75,
  haloNear: 32,
  haloFar: 60,
  paper: 0.085,
};

// Drivers and machines each take a separate range, `step` apart; everything lower is scenery.
export const MARK = { scenery: 1, props: 24, people: 30, effects: 44, plain: 60, driver: 80, machine: 200, step: 6,
  most: 8 };
