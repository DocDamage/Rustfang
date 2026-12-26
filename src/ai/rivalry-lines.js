// An exchange belongs to two named fighters. Arrays follow the trigger order in TRIGGERS.
export const TRIGGERS = ['intro', 'firstHit', 'taunt', 'super', 'ultimate', 'counter', 'miss',
  'clashWin', 'clashLoss', 'low', 'gasp', 'finish', 'victory', 'defeat'];

const ONCE = new Set(['intro', 'firstHit', 'low', 'gasp', 'victory', 'defeat']);

function pair(a, b, cue, left, right) {
  function side(speaker, target, lines) {
    return Object.fromEntries(TRIGGERS.map((kind, i) => [kind, {
      id: speaker + '.' + target + '.' + kind,
      speaker, target, kind, cue, line: lines[i], once: ONCE.has(kind),
      cooldown: kind === 'taunt' ? 18 : 12,
    }]));
  }
  return { a, b, cue, [a]: side(a, b, left), [b]: side(b, a, right) };
}

export const RIVALRIES = [
  pair('skidrift', 'machwraith', 'redline', [
    'Last one there buys the fuel.', 'You left a little paint on my elbow.',
    'Want a head start?', 'Both turbines? For me?', 'Save some air for the rest of us!',
    'Read your line.', 'Missed the exit.', 'Photo finish!', 'Check the tape!',
    'Less weight. Good.', 'One more corner.', 'End of the straight.',
    'Cash or card, jet boy?', 'Put it on my tab.',
  ], [
    'Hope you brought cash.', 'That was idle speed.',
    'Count the rings in my exhaust.', 'Here comes the pinball.', 'Watch the ricochets!',
    'Caught you on the apex.', 'All that road and you picked thin air.', 'Half a wheel ahead.', 'By a spoke!',
    'Still got both engines.', 'Run them dry.', 'Brake lights out.',
    'I take premium.', 'Next time we race uphill.',
  ]),
  pair('hellblock', 'blacktop', 'measure', [
    'You brought a ruler to a fistfight.', 'Measure that.',
    'Stand here. Hold still.', 'Fancy footwork.', 'Here comes the whole cutlery drawer.',
    'Saw your shoulder twitch.', 'Wrong corner, champ.', 'Count to ten!', 'Lucky touch.',
    'I been down worse.', 'Saved one for you.', 'Ring the bell.',
    'All it took was one.', 'Nobody told me he was a southpaw.',
  ], [
    'Just checking your reach.', 'Two inches short.',
    'You drop your left.', 'He telegraphs the hook.', 'Step outside the ropes.',
    'Same opening. Every round.', 'You hit the air very hard.', 'Point.', 'Adjusting for weight.',
    'One clean line will do.', 'One breath. One cut.', 'Precisely there.',
    'The margin was a hair.', 'I forgot to measure the floor.',
  ]),
  pair('tombhaul', 'warbringer', 'breach', [
    'Nice fort. You renting?', 'Found a loose brick.',
    'I eat retaining walls.', 'Hear that little pop?', 'There goes the neighbourhood.',
    'Back down the barrel.', 'Crater looks great.', 'Permit approved!', 'Gonna need a bigger hammer.',
    'Suspension still works.', 'Condemned already.', 'Make room for daylight.',
    'Lot available. Great views.', 'Keep the security deposit.',
  ], [
    'This perimeter is closed.', 'Contact at the gate.',
    'Try the service entrance.', 'Brace for impact.', 'Clear the collapse radius!',
    'Repelled.', 'Demolition site is over there.', 'Line held.', 'Breach in sector one.',
    'Fall back to the second line.', 'Fire until silent.', 'Secure the site.',
    'The walls remain.', 'Write this one up as subsidence.',
  ]),
  pair('skyreaver', 'machwraith', 'altitude', [
    'Keep your nose below my wings.', 'You just clipped a feather.',
    'How is the view down there?', 'Contrails at street level.', 'Climb above the shock wave.',
    'Took your tail.', 'Aim a little higher.', 'Clear skies.', 'Losing altitude!',
    'A wing and a prayer.', 'No landing gear left.', 'Grounded.',
    'Airspace secured.', 'Mayday. I owe you a rematch.',
  ], [
    'Race you to the clouds.', 'Up here, birdbrain.',
    'Bet I can touch the sun first.', 'Seen that dive before.', 'Under the wing. Now!',
    'Cut across your wake.', 'That cloud had it coming.', 'High enough for you?', 'Caught a downdraft.',
    'Running on fumes.', 'Light the reserve.', 'Wings off.',
    'Mind the ceiling.', 'I can see my bike from here.',
  ]),
  pair('sawtooth', 'skidrift', 'revs', [
    'Three wheels and no passenger seat?', 'Chain kissed the paint.',
    'Want a ride in the little seat?', 'There goes the shopping cart.', 'Mind the flying hubcaps.',
    'Caught your chain.', 'Parked it in the weeds.', 'Teeth beat tread.', 'Threw a link.',
    'Got a spare in the sidecar.', 'Snap the whole chain.', 'Short back and sides.',
    'Room for one more.', 'Save me a seat.',
  ], [
    'Passengers slow me down.', 'That sidecar sticks out.',
    'Training wheel on the wrong side.', 'Here comes the hedge trimmer.', 'Keep away from the teeth!',
    'Slipped the chain.', 'You shaved the kerb.', 'Three wheels on top.', 'Bit me!',
    'Only need the back wheel.', 'No brakes left.', 'Off the bike.',
    'Ride home on the handlebars?', 'Fine. Get the sidecar.',
  ]),
  pair('gallows', 'tombhaul', 'hoist', [
    'Got a tow order for a very large idiot.', 'Hooked a big one.',
    'I charge by the ton.', 'Easy on the springs.', 'Get out from under him!',
    'Caught the axle.', 'Missed the loading bay.', 'Up she goes.', 'Cable slipped.',
    'Last strand of wire.', 'Hold together, old girl.', 'Straight to impound.',
    'Storage fees start tomorrow.', 'Call a second truck.',
  ], [
    'Check the weight limit.', 'How much for a dent?',
    'Your crane looks tired.', 'Watch the hook.', 'Duck the wrecking ball!',
    'Sent it back collect.', 'Wide load. Still missed.', 'Over capacity!', 'Both feet off the ground!',
    'Down to the rims.', 'Time to tip the scales.', 'Crane folds here.',
    'Tow yourself home.', 'Charge it to the company.',
  ]),
];

const directory = new Map();
for (const pair of RIVALRIES) {
  for (const id of [pair.a, pair.b]) {
    if (!directory.has(id)) directory.set(id, new Map());
    directory.get(id).set(id === pair.a ? pair.b : pair.a, pair[id]);
  }
}

export const exchange = (a, b) => directory.get(a)?.get(b);
