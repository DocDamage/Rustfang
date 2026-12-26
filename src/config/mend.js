// Armor grows back by itself during a match, for anybody who gets out of the fight for a while. It comes back just as
// fast for everybody, so the light ones are whole again sooner.
export const MEND = {
  // Scattered late fights in the two tournament venues would otherwise heal between every encounter.
  taperStart: 360, taperEnd: 900, minimum: 0.12,
  after: 7, // seconds without being hurt before it starts
  // The two light pass attackers have time to patch up between runs.
  quick: { machwraith: 3, skidrift: 3.5 },
  car: 9, // armor a second, on wheels
  robot: 4, // and on foot
};
