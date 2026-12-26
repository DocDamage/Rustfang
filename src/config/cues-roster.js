// Sounds that belong to one fighter, and to the people in the street. Same form as cues.js.
const BIG = { near: 22, gap: 0.12 };

export const ROSTER_CUES = {
  // Sawtooth
  sawRev: [['sawRev'], 0.6, { near: 15, gap: 0.1 }],
  sawGrind: [['sawGrind1', 'sawGrind2'], 0.5, { near: 14, gap: 0.15 }],
  sawZing: [['sawZing'], 0.6, { near: 16, gap: 0.05 }],
  slice: [['slice'], 0.55, { near: 13, vary: 0.12 }],
  // Pallbearer
  toll: [['toll'], 0.9, { near: 40, gap: 0.5, vary: 0 }],
  ghost: [['ghost1', 'ghost2'], 0.5, { near: 16, gap: 0.1, vary: 0.16 }],
  lid: [['lid'], 0.85, { near: 15 }],
  nail: [['nail'], 0.8, { near: 16, vary: 0.04 }],
  sweep: [['sweep'], 0.7, BIG],
  // Gallows
  chainOut: [['chainOut'], 0.65, { near: 14, gap: 0.08 }],
  winch: [['winch'], 0.6, { near: 14, gap: 0.3 }],
  whirl: [['whirl'], 0.7, { near: 16, gap: 0.12 }],
  // Guttermaw
  suck: [['suck'], 0.7, { near: 17, gap: 0.5 }],
  gulp: [['gulp'], 0.8, { near: 15, gap: 0.05, vary: 0.14 }],
  burp: [['burp'], 1, { near: 24, gap: 0.4 }],
  cannon: [['cannon'], 0.8, { near: 19, gap: 0.05, vary: 0.1 }],
  brushes: [['brushes'], 0.6, { near: 16, gap: 0.4 }],
  // Grease Trap
  sizzle: [['sizzle'], 0.55, { near: 14, gap: 0.35 }],
  pan: [['pan'], 0.7, { near: 15, vary: 0.12 }],
  orderUp: [['orderUp'], 0.6, { near: 24, gap: 0.6, vary: 0 }],
  // Tombhaul
  hydraulic: [['hydraulic'], 0.6, { near: 15, gap: 0.1 }],
  stamp: [['stamp'], 0.95, BIG],
  tyreRoll: [['tyreRoll'], 0.6, { near: 16, gap: 0.3 }],
  bigTyre: [['bigTyre'], 0.7, { near: 22, gap: 0.22 }],
  stone: [['stone'], 0.75, { near: 15, vary: 0.12 }],
  chuckle: [['chuckle'], 0.8, { near: 24, gap: 0.8, vary: 0.03 }],
  // Skidrift
  zapCut: [['zapCut1', 'zapCut2'], 0.5, { near: 14, gap: 0.04, vary: 0.1 }],
  arcHum: [['arcHum'], 0.4, { near: 12, gap: 0.3 }],
  magnetOn: [['magnetOn'], 0.7, { near: 15, gap: 0.1 }],
  discHum: [['discHum'], 0.55, { near: 15, gap: 0.26 }],
  bumper: [['bumper'], 0.75, { near: 20, gap: 0.08, vary: 0.05 }],
  smokePop: [['smokePop'], 0.7, { near: 16, gap: 0.2 }],
  tailGun: [['tailGun'], 0.7, { near: 18, gap: 0.05 }],
  gyroDown: [['gyroDown'], 0.7, { near: 18, gap: 0.4, vary: 0.02 }],
  // Skyreaver
  turbine: [['turbine'], 0.55, { near: 15, gap: 0.3 }],
  plasma: [['plasma1', 'plasma2'], 0.6, { near: 16, gap: 0.03, vary: 0.1 }],
  plasmaCharge: [['plasmaCharge'], 0.6, { near: 17, gap: 0.1 }],
  lockTone: [['lockTone'], 0.5, { near: 26, gap: 0.2, vary: 0 }],
  wingCut: [['wingCut'], 0.6, { near: 14, vary: 0.1 }],
  skyDive: [['skyDive'], 0.7, BIG],
  skyMissile: [['skyMissile'], 0.5, { near: 15, gap: 0.03, vary: 0.14 }],
  skyBeam: [['skyBeam'], 0.8, { near: 24, gap: 0.2, vary: 0.02 }],
  thud: [['skyThud'], 0.9, BIG],
  coupePop: [['coupePop'], 0.8, { near: 16, gap: 0.1 }],
  bothBarrels: [['bothBarrels'], 0.95, BIG],
  machSpool: [['machSpool'], 0.5, { near: 18, gap: 0.27 }],
  machPass: [['machPass'], 0.8, BIG],
  machHeat: [['machHeat'], 0.6, { near: 16, gap: 1.5 }],
  machWash: [['machWash'], 0.7, BIG],
  machLance: [['machLance'], 0.7, BIG],
  // Warbringer
  breech: [['breech'], 0.6, { near: 15, gap: 0.08 }],
  siegeGun: [['siegeGun'], 1, { near: 30, gap: 0.1, vary: 0.05 }],
  incoming: [['incoming'], 0.55, { near: 26, gap: 0.09, vary: 0.12 }],
  treads: [['treads'], 0.55, { near: 15, gap: 0.24 }],
  coax: [['coax1', 'coax2'], 0.5, { near: 13, gap: 0.05, vary: 0.05 }],
  plating: [['plating'], 0.8, { near: 16, gap: 0.05, vary: 0.1 }],
  orders: [['orders'], 0.6, { near: 24, gap: 0.6, vary: 0 }],
  // The public
  scream: [['scream1', 'scream2', 'scream3'], 0.6, { near: 14, gap: 0.12, vary: 0.2 }],
  yelp: [['yelp1', 'yelp2'], 0.5, { near: 11, gap: 0.08, vary: 0.25 }],
};
