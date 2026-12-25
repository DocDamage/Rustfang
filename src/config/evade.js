// Dodges, parries, shields and what a hit does to a fighter who used none of them.
export const EVADE = {
  speed: 25, // on foot
  time: 0.34,
  rest: 0.1, // pause before the next dodge
  safe: 0.3, // nothing lands during this much of it
  airSpeed: 27,
  airTime: 0.26,
  airLift: 5,
  wallSpeed: 30,
  wallTime: 0.24,
  carSide: 24,
  carLift: 8.5,
  carTime: 0.5,
  carKeep: 0.5, // share of speed kept by a car that dodges backwards
  nearMiss: 0.9, // seconds of slow motion after slipping a blow
  nearMissPace: 0.35,
};

export const PARRY = {
  window: 0.26,
  perfect: 0.11, // this early in the window sends them across the block
  rest: 0.34, // open to a hit after a parry that met nothing
  stun: 1.1, // how long the attacker reels
  counter: 2, // damage of the next blow
  freeze: 0.16,
  slow: 0.7,
  slowPace: 0.28,
  throwOut: 46,
  throwUp: 17,
  turbo: 30, // paid back on success
};

// The same button also raises a shield when there is turbo for it.
export const SHIELD = {
  cost: 25,
  time: 0.5,
  reflect: 0.15, // missiles that arrive this early go back where they came from
  broken: 0.8, // stun after a heavy blow shatters it
  leak: 0.5, // share of that blow that still gets through
  push: 9, // how far a blocked blow slides the one behind the shield
};

export const HURT = {
  time: 0.42,
  safe: 0.9,
  light: 0.36, // stagger from one light blow, just long enough for the next to connect
  heavy: 0.5,
  car: 0.28, // cars shrug blows off sooner
  carLift: 14, // a heavy blow throws a car at least this hard into the air
  thrown: 1.3, // longest anyone is carried by a blow before they get control back
  down: 0.5, // on the ground after landing from a throw
  rammed: 1, // the same after a boosted ram
  rise: 0.6, // untouchable while getting up
  most: 1.5, // nobody loses control for longer than this in one go
  mend: 3, // practice only: seconds after the last hit until armor is full again
  slide: 34, // how quickly a staggered robot stops sliding
};

// Shield pressed in the middle of a combo.
export const BREAK = { cost: 50, safe: 0.7, radius: 6, push: 22, lift: 6, stun: 0.45 };

// Sparring dummies swing at anyone close; pitchers throw tyres from further off.
export const SPAR = {
  range: 8, wind: 0.62, strike: 0.16, rest: 1.5, reach: 3.6, lunge: 13, knock: [15, 9],
  pitchRange: 46, pitchWind: 0.75, pitchRest: 2.6, shotSpeed: 31, shotRadius: 1.5, shotKnock: [13, 8], shotLife: 4,
  returned: 2.1, // speed of a tyre knocked back at its thrower
  shotDamage: 24,
  damage: 8, // to a fighter; practice never wrecks anyone
};
