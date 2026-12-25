// The front of the car, and the fists of the robot. `good` and `bad` are what the garage says about each part, and
// `tune` what it does: everything is a share of the usual, except armor, bleed, hold and thorns, which are added.
export default {
  snowplow: { name: 'Snowplow', good: 'Blows and rams throw people 40% further', bad: 'Steers 15% slower',
    tune: { knock: 1.4, turn: 0.85 } },
  sawgrille: { name: 'Saw Grille', good: 'Heavy blows and rams leave a bleeding cut', bad: 'Throws people 25% less far',
    tune: { bleed: 1.2, knock: 0.75 } },
  ramskull: { name: 'Ram Skull', good: 'Rams hurt 35% more', bad: 'Picks up speed 20% slower',
    tune: { ram: 1.35, accel: 0.8 } },
  beartrap: { name: 'Bear Trap', good: 'Heavy blows hold on for a moment', bad: 'Every blow is 5% slower',
    tune: { hold: 0.32, pace: 1.05 } },
};
