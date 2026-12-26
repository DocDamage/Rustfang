export const GAMES = ['Brawl', 'Last machine standing', 'Team battle', 'Environmental chaos', 'Destruction derby',
  'Endless survival'];
export const ROME = [...GAMES, 'Gladiator survival', 'Chariot competition', 'Jousting'];
export const RACE = [...GAMES, 'Stunt competition', 'Time trial'];
export const raceMode = (mode) => mode === 'Time trial' || mode === 'Chariot competition';
export const pointMode = (mode) =>
  ['Stunt competition', 'Destruction derby', 'Gladiator survival', 'Jousting'].includes(mode);
export const EVENTS = {
  rome: {
    lion_release: ['Lion release', 'lion', 'lion', 'tiger', 'leopard'],
    chariot_race: ['The spiked mile', 'chariot', 'chariot', 'chariot', 'chariot'],
    gladiator_rebellion: ['Rebellion', 'secutor', 'retiarius', 'thraex', 'guard', 'guard'],
    elephant_rampage: ['Elephant rampage', 'elephant', 'boar'],
    champion_duel: ['Vesper, the Iron Laureate', 'champion'],
    weapon_offering: ['The racks open'],
    arena_collapse: ['The stands give way'],
    imperial_spectacle: ['The imperial hunt', 'wolf', 'wolf', 'bear', 'ostrich', 'horse', 'hoplomachus'],
    decree: ["The Emperor's Decree", 'murmillo', 'thraex', 'provocator', 'elephant', 'lion', 'chariot', 'chariot'],
    joust: ['Lances down', 'lancer', 'lancer'],
  },
  prix: {
    big_air: ['Big air • double stunt points'],
    dirt_storm: ['Dirt storm • loose surface'],
    track_collapse: ['The bridge is failing'],
    the_derby: ['The derby', 'derby', 'derby', 'derby', 'derby'],
    full_throttle: ['Full throttle • boost lanes'],
    loop_breaker: ['Loop failure • clear the track'],
    night_race: ['Night race • follow the lamps'],
  },
};

export const SHOW = { warning: 3, duration: 24, rest: 21, cap: 12, period: 12, start: 5, rounds: 3, trial: 360,
  drift: 0.8, combo: 5, impact: 13, blast: 17, reload: 1.4 };
const gladiator = (weapon, speed, reach, hit, trait, hp = 38) => ({
  weapon, speed, reach, hit, trait, hp, guard: true });
const beast = (speed, reach, hit, trait, hp = 32) => ({ speed, reach, hit, trait, hp });
export const VISITORS = {
  murmillo: gladiator('shield', 7, 3, 7, 'block'),
  thraex: gladiator('sica', 11, 3, 5, 'circle'),
  retiarius: gladiator('net', 8, 9, 4, 'snare'),
  secutor: gladiator('sword', 10, 3, 8, 'break'),
  hoplomachus: gladiator('spear', 8, 6, 7, 'reach'),
  provocator: gladiator('gladius', 6, 4, 10, 'duel', 66),
  guard: gladiator('shield', 6, 3, 6, 'block'),
  champion: gladiator('gold axe', 12, 5, 14, 'duel', 104),
  lion: beast(12, 4, 9, 'stalk'),
  tiger: beast(16, 4, 9, 'ambush'),
  leopard: beast(14, 4, 6, 'circle'),
  elephant: beast(13, 6, 16, 'charge', 110),
  wolf: beast(13, 3, 5, 'pack'),
  bear: beast(9, 4, 12, 'swipe', 60),
  boar: beast(15, 3, 7, 'charge'),
  ostrich: beast(17, 3, 3, 'flee'),
  horse: beast(18, 3, 4, 'flee'),
  chariot: beast(25, 4, 13, 'race', 60),
  lancer: beast(27, 5, 16, 'lane', 46),
  derby: beast(34, 4, 14, 'race', 80),
};
