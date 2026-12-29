// How bots play. Only three things change with difficulty: `react` (seconds), `aim` (radians of error) and `wits`,
// the chance to take an opening when there is one.
export const LEVEL = [
  { react: 0.44, aim: 0.075, wits: 0.35 },
  { react: 0.3, aim: 0.042, wits: 0.6 },
  { react: 0.19, aim: 0.018, wits: 0.85 },
];

// Next to the water.
export const SHORE = {
  spare: 7, // seconds a bot likes to have in hand when it leaves a doomed block
  run: 0.17, // and seconds it allows for every metre, on foot
  drive: 0.1,
  far: 34, // metres from the edge beyond which it is quicker to drive
  late: 8, // seconds before the end after which nobody sets foot on one any more
  clear: 13, // metres it keeps between itself and a block that is about to go
  brake: 0.62, // seconds of driving it looks ahead
  wild: 1.3, // the same during an ultimate
  runUp: 60, // metres of dry land wanted ahead before setting one off in a car
  dive: 26, // metres from somebody in the water at which a bot jumps in after them
  duel: 9, // and at which it stays in to fight
  brave: 0.45, // share of its armor it wants for either
  leap: 11, // metres a dash or a leap covers
};

export const BOTS = {
  onPlayer: 2, // most bots that go for the player at once
  mercy: 20, // metres further off somebody seems for every life they have lost
  lostSight: 45, // and for being lost in smoke (see combat/smoke.js)
  rethink: 0.45, // seconds between changes of plan
  loyal: 3.5, // seconds a bot stays on one target
  brawl: 13, // close enough to fight on foot
  ram: 42, // lines up a run at a target closer than this
  flipAt: 7.5, // turns into a robot this close to a target it is about to hit
  bored: 4.5, // seconds on foot without landing anything before driving again
  hurt: 0.45, // share of armor below which health is worth a detour
  lastPair: 90, // keep pressure on the last opponent in finite bouts
  longDuel: 1200, // after twenty minutes, only break off for emergency repairs
  critical: 0.25,
  forage: 46, // how far a bot goes for a weapon when it has none
  rockets: [16, 75], // distance at which missiles are fired
  fell: [18, 52], // distance from which the tower is shot at, to drop it on a target standing behind it
  under: 34, // metres behind the tower that count as under it
  breather: [1.6, 4], // pause between combos, in reaction times
  breaks: 0.75, // chance to spend turbo on getting out of a combo
  guards: 0.85, // chance to answer an attack it has seen
  blocks: 0.7, // chance to raise the shield against a charging car, rather than jump out of its way
  wheels: 0.3, // chance to give chase as a car rather than with a dash
  seize: 0.5, // chance to pick up a car within reach, for the quickest wits
  savour: 0.6, // seconds before it does anything with one
  contest: 0.35, // chance to meet a heavy blow with a heavy blow
  nerve: 0.6, // chance not to swerve when two boosting cars are about to meet
  bold: 0.6, // and to go and finish a burning wreck instead of backing away
  armed: 0.75, // chance to look for something to hit people with, a couple of times a second
  fetch: 12, // how far it goes for it
  free: 5, // with nobody closer than this
  worth: 11, // least damage a swing must do
  lug: 5, // seconds before it throws the thing away
  aside: 1.5, // seconds a bot walks off to one side when it is right above or below what it wants
  stuck: 0.5, // seconds without getting anywhere before trying something else
  blocked: 0.25, // seconds on a wall without getting any higher before it tries further along
  shuffle: 0.7, // and for how long
  pace: 3.6, // metres: going up and down on less than this
  pacing: 1.3, // for this many seconds counts as stuck too
  shutIn: 0.75, // and inside a building, where getting out takes a moment
  scavenge: 70, // how far a bot goes for a part when it has lost one
  desperate: 0.55, // and how long it hangs back until then, as a share of the usual
  wary: 0.95, // chance to answer an attack with something missing
  shun: 15, // seconds it leaves a pickup alone that it could not get to
  stillStuck: 0.17, // the same, once the first try has not helped
};
