// Permanent achievements use the records the Scrapbook already keeps. One stamp per completed goal.
export const MEDALS = [
  ['First blood', 'Win a match.', 1, 'wins'],
  ['Frequent flyer', 'Complete ten matches.', 10, 'played'],
  ['Salvage yard', 'Wreck 25 rivals.', 25, 'kills'],
  ['Changing lanes', 'Win with three different fighters.', 3, 'winners'],
  ['Local legend', 'Win in three arenas.', 3, 'venues'],
  ['Test driver', 'Clear five distinct fighter trials.', 5, 'trials'],
  ['Wish granted', 'Finish a Story run.', 1, 'endings'],
  ['Fine print', 'Earn five different endings.', 5, 'endings'],
  ['Off the books', 'Defeat both secret challengers.', 2, 'secrets'],
  ['Curtain call', 'Earn all 22 fighter endings.', 22, 'endings'],
];

export const JOBS = [
  ['forms', 'Double act', 'Deal damage in both forms.', 2],
  ['combo', 'Knuckle sandwich', 'Land six hits in one combo.', 6],
  ['parry', 'Return to sender', 'Parry two attacks.', 2],
  ['finish', 'Closing time', 'Wreck a rival with a finisher.', 1],
  ['perfect', 'Split second', 'Time three perfect transformations.', 3],
  ['wrecks', 'Demolition crew', 'Wreck four rivals.', 4],
];

// These enamel colors are exclusive to the prize counter. Their ink patterns use the standard machine shader.
function prize(id, name, cost, main, trim, pattern, decal, grime = 0) {
  return { id, name, cost, paint: { main, trim, pattern, decal, grime } };
}
export const PRIZES = [
  prize('cab', 'Night cab', 1, 0xf2ab12, 0x191429, 'checks', 'eight'),
  prize('shark', 'Deep bite', 3, 0x16778d, 0x83f8dd, 'scales', 'eye'),
  prize('volt', 'Live wire', 5, 0x45247d, 0xb9f329, 'bolts', 'bomb'),
  prize('inferno', 'Hot streak', 8, 0xdb2b19, 0xfed085, 'tiger', 'flame', 1),
  prize('ghost', 'Ghost train', 12, 0xd7e9e8, 0x232940, 'hatch', 'skull'),
  prize('gold', 'Golden ticket', 16, 0xf4bc54, 0x582337, 'dots', 'heart'),
];
