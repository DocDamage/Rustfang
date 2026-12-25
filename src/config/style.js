// The style meter: variety raises it, repeating yourself hardly helps, standing around lets it fall.
export const RANKS = [
  { at: 0, name: '' }, { at: 14, name: 'RUSTY' }, { at: 32, name: 'ROLLING' }, { at: 52, name: 'ROWDY' },
  { at: 74, name: 'BLAZING' }, { at: 93, name: 'RUSTFANG!' },
];

export const STYLE = {
  most: 100,
  memory: 7, // recent moves that count as repeats
  hold: 1.6, // seconds before it starts to fall
  fall: 9,
  hurt: 28,
  blaze: 4, // rank at which the fighter catches fire
  blazeRefill: 2.4, // turbo refill while blazing
  chainGap: 2.4,
};

// event: [points, label]. Labels name the link in the chain on screen.
export const PRAISE = {
  airFlip: [4, 'Air flip'], gear: [6, ''], wallRun: [6, 'Wall run'], slide: [3, 'Slide'], roll: [3, 'Roll'],
  barSwing: [6, 'Bar swing'], rope: [6, 'Rope swing'], letGo: [4, 'Fling'], dodge: [2, ''], nearMiss: [15, 'Near miss'],
  parry: [18, 'Parry'], vault: [2, 'Vault'], perfect: [9, 'Perfect flip'], flip: [3, 'Transform'],
  bounce: [3, 'Bounce'], pad: [4, 'Launch pad'], hoop: [9, 'Hoop'], returned: [16, 'Return to sender'],
  burstFree: [12, 'Broke free'], clashEnd: [20, 'Won the clash'], saved: [25, 'Last Gasp'], finish: [20, 'Finisher'],
  ultGo: [20, 'Ultimate'],
};
