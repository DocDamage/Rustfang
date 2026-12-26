// What only one fighter can do, in a line each, for the move list.
import { mapTour } from '../config/tour.js';

const steps = [['light'], ['heavy'], ['light', 'light', 'heavy'], ['dash', 'heavy'], ['AIR', 'heavy']];
export const SIGNATURES = {
  ...mapTour(({ robot, finish, hints }, id) => ({
    combos: robot.map(([name, , , note], i) => ({ name, note, steps: steps[i] })),
    notes: { meat: 'Fire the passengers in a fan', finisher: finish,
      [id + '_run']: hints[0], [id + '_kata']: hints[1], [id + '_road']: hints[2], [id + '_last']: hints[3] },
  })),
  hellblock: {
    combos: [
      { name: 'Old One-Two', steps: ['light', 'heavy', 'light', 'heavy'], note: 'The rocket right' },
      { name: 'Bell Ringer', steps: ['heavy', 'dash', 'heavy'], note: 'Slip, and both fists' },
    ],
    notes: { meat: 'Everybody on the hood leaves at once, on nitro',
      nitro: 'Rams them down the street', rush: 'Five punches and a hook',
      round: 'Traps whoever is in the ring of fire', wheels: 'A comet. Flip to set it off early',
      finisher: 'Boxes the engine out of them' },
  },
  sawtooth: {
    combos: [
      { name: 'Paper Shredder', steps: ['light', 'light', 'light', 'light', 'light', 'heavy'],
        note: 'The fifth stays in' },
      { name: 'Skip Rope', steps: ['AIR', 'light', 'transform', 'light'], note: 'Over the top, blade first' },
    ],
    notes: { meat: 'Flicks them off the sidecar, off walls, into somebody',
      ripper: 'A saw that bounces off walls until it finds them', cyclone: 'Spins down the street. Steer it',
      buzzsaw: 'One giant blade. Drive it up walls', cuts: 'Marks up to four, then cuts them all at once',
      finisher: 'Saws them in half, lengthwise' },
  },
  pallbearer: {
    combos: [
      { name: 'Last Rites', steps: ['heavy', 'WAIT', 'heavy'], note: 'Let it hang there' },
      { name: 'Behind You', steps: ['light', 'light', 'dash', 'heavy'], note: 'Comes out on the far side' },
    ],
    notes: { meat: 'Boxed, nailed down, and it follows them',
      casket: 'Follows them. Three ghosts inside', reaping: 'All round him. Gives back 45 armor',
      procession: 'Ghost hearses, three abreast, from behind him', grave: 'Hands hold everyone on the grave',
      finisher: 'Shuts them in a coffin and nails it' },
  },
  gallows: {
    combos: [
      { name: 'Repossession', steps: ['light', 'heavy', 'HOLD', 'heavy'], note: 'Hooked, and thrown over his head' },
      { name: 'Chain Gang', steps: ['heavy', 'light', 'light', 'heavy'], note: 'All that chain, all the way round' },
    ],
    notes: { meat: 'Swings them round on the chain. Press again to let go',
      repo: 'Hooks them, hauls them over, slams them', whirl: 'Swings them round, then lets go where you look',
      impound: 'Chains everyone within 30 metres and drives', wrecking: 'Part of a building, going round and round',
      finisher: 'Folds them into a cube for his mirror' },
  },
  guttermaw: {
    combos: [
      { name: 'Garbage Disposal', steps: ['lightHeld', 'heavy'],
        note: 'Grinds them up, then spits them across the street' },
      { name: 'Bulk Pickup', steps: ['light', 'light', 'heavy', 'heavy'], note: 'Sent up, sucked down, crushed' },
    ],
    notes: { meat: 'Hold it to keep the cannon going',
      returns: 'Swallows incoming fire, then fires it all back', vortex: 'Pulls in everyone ahead, then bites',
      cleaning: 'Brushes from one kerb to the other', swallow: 'Eats the street and spits out one giant ball',
      finisher: 'Eats them. Then burps' },
  },
  greasetrap: {
    combos: [
      { name: 'Tenderize', steps: ['heavy', 'heavy', 'heavy'], note: 'One fist, the other fist, both fists' },
      { name: 'Order Up', steps: ['light', 'heavy', 'jump', 'heavy'], note: 'Opened up, then plated from above' },
    ],
    notes: { meat: 'Battered, fried, lobbed. They explode',
      cooker: 'Bounces after them until it goes off', greasefire: 'A cone of burning fat. He can walk with it',
      dinner: 'Bombards an area with flaming food', special: 'Leaps out of sight. Watch the shadow',
      finisher: 'Cooks them, and serves them' },
  },
  machwraith: {
    combos: [
      { name: 'Jet Fist', steps: ['heavy', 'heavy'], note: 'Straight through the guard' },
      { name: 'Machwraith Kick', steps: ['light', 'light', 'light'], note: 'Leaps off the back foot' },
      { name: 'Exhaust Sweep', steps: ['light', 'heavy', 'light'], note: 'A full circle with both burners' },
      { name: 'Sonic Dash', steps: ['dash', 'heavy'], note: 'One narrow straight line' },
      { name: 'Skyhook', steps: ['heavy', 'light'], note: 'Scoops them off the ground. Mash Flip to escape' },
    ],
    notes: { meat: 'Through three targets with a shockwave on either side',
      mach_madness: 'Three passes. Dodge each time he turns', twin_turbine: 'Five punches rising into an uppercut',
      redline_run: 'Three marked runs and a final charge', redline_dive: 'Six guided darts, then a marked dive',
      finisher: 'Launch, two laps, and straight down' },
  },
  tombhaul: {
    combos: [
      { name: 'Coffin Crusher', steps: ['heavy', 'heavy'], note: 'Both fists, from over his head' },
      { name: 'Earthquake Stomp', steps: ['heavy', 'heavy', 'heavy'], note: 'Along the ground. Jump over it' },
      { name: 'Roadkill', steps: ['light', 'light', 'heavy', 'heavy'], note: 'Caught, held up, and put down' },
      { name: 'Tire Grinder', steps: ['lightHeld'], note: 'Walks into them, tyres turning' },
      { name: 'Big Finish', steps: ['light', 'heavy', 'HOLD', 'heavy'], note: 'Wind it up. Walls do not stop them' },
    ],
    notes: { meat: 'Folded into a tyre and rolled over everybody',
      highway: 'Nothing in front stops him. Step aside', sixfeet: 'Grabs, lifts, buries. Wide open if he misses',
      crusher: 'Jacks himself up and bulldozes one straight line', crawl: 'On all fours, and every step lands',
      finisher: 'Says a few words, then buries them' },
  },
  skidrift: {
    combos: [
      { name: 'Blade Waltz', steps: ['lightHeld'], note: 'Round and round. Stop when you are bored' },
      { name: 'Crosscut', steps: ['heavy', 'heavy'], note: 'Two cuts, from both sides' },
      { name: 'Wheel Guard', steps: ['light', 'WAIT', 'light'], note: 'Turns a blow away. Open if none comes' },
      { name: 'Skidrift Kick', steps: ['WALL', 'heavy'], note: 'Off the bricks, heel first' },
      { name: 'Afterimage', steps: ['light', 'light', 'dash', 'light'], note: 'They hit the picture. You hit them' },
    ],
    notes: { meat: 'Out on a magnet and back again. Catch it, and throw it once more',
      pinwizard: 'Banks off walls, once through everybody', thousandone: 'One more than anybody else. Dash out of it',
      skidlanes: 'Four straight lines with a skid between them', skidchain: 'Past them, round, and past them again',
      finisher: 'Takes out their balance, then gives them a push' },
  },
  skyreaver: {
    combos: [
      { name: 'Wing Scythe', steps: ['heavy', 'light'], note: 'The spear, then the whole wing' },
      { name: 'Thruster Punch', steps: ['heavy', 'heavy'], note: 'Miss, or hit a shield, and he is wide open' },
      { name: 'Target Lock', steps: ['dash', 'heavy'], note: 'No damage. The next missiles will find them' },
      { name: 'Aerial Barrage', steps: ['AIR', 'light', 'heavy'], note: 'Six small missiles. Lock on first' },
      { name: 'Gravity Drop', steps: ['AIR', 'light', 'heavy', 'heavy'], note: 'And down on whoever is left' },
    ],
    notes: { meat: 'Flown over somebody and let go. The parachute is decorative',
      funeral: 'Three runs along three marked lines', fallingstar: 'Up, a mark, and down. Hit him on the way up',
      protocol: 'Marks the road six times. Stand between the marks', judgement: 'One beam. Get behind him',
      finisher: 'Takes them up in his wings, and does not bring them back' },
  },
  blacktop: {
    combos: [
      { name: 'Counterpunch', steps: ['shield', 'heavy'], note: 'Catch a blow before answering' },
      { name: 'Low Blow', steps: ['dash', 'light'], note: 'Knock them out of a wind-up' },
      { name: 'Engine Block', steps: ['heavy', 'heavy'], note: 'Leaves them seeing stars' },
      { name: 'Double Barrel', steps: ['heavy', 'heavy', 'heavy'], note: 'A shotgun in each hand' },
      { name: 'Hot Exhaust', steps: ['lightHeld'], note: 'Force them back unless they block' },
    ],
    notes: { meat: 'Hot Seat. The passenger trails burning fuel',
      boulevard: 'Burn rubber, sweep the street, leave it burning', eightcount: 'Catch a punch and repay it eightfold',
      lastlap: 'Four runs through the marked crossing', lastcount: 'Three chances to turn an attack against them',
      finisher: 'No Contest. A feint, a trip, both barrels' },
  },
  warbringer: {
    combos: [
      { name: 'Artillery Fist', steps: ['heavy', 'heavy'], note: 'A punch followed by a short blast' },
      { name: 'Bunker Buster', steps: ['heavy', 'HOLD', 'heavy'], note: 'Tear through the ground and nearby walls' },
      { name: 'Tank Tread', steps: ['dash', 'heavy'], note: 'A shove on running tracks' },
      { name: 'Shell Grab', steps: ['light', 'light', 'heavy', 'heavy'], note: 'Catch the launch and throw' },
      { name: 'Iron Wall', steps: ['lightHeld'], note: 'Brace early to open them up' },
    ],
    notes: { meat: 'Conscription. Puts a passenger on a high arc',
      barrage: 'Advance under cannon and coaxial fire', suppression: 'Two blows, then six marked rockets',
      opzero: 'The artillery closes in. Move off the marks', firingline: 'Dug in. Interrupt him from behind',
      finisher: 'Court Martial. Pin them under the barrel and fire' },
  },
};
