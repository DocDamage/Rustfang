// Everything that shoots. Damage is armor points, distances are metres, times are seconds.
const gun = (more) => ({
  rate: 6, // times a second
  damage: 1, // of each round
  rounds: 1, // that leave together
  hot: 5, // firing this long overheats it
  cool: 2, // time to cool from full
  range: 85,
  full: Infinity, // metres up to which a round does all its damage; it does nothing at the end of its range
  cone: 0.16, // how far off the aim a target may be and still be shot at, in radians
  carCone: 0.42, // cars aim with their nose, so they get more help
  spread: 0.012,
  shake: 1, // share of a bot's bad aim it lets through
  burn: 0, // seconds whoever it hits stays on fire
  ...more,
});

// One of these is always on board. They never run out.
export const GUNS = {
  twin: gun({}),
  nailgun: gun({ rate: 9, damage: 0.39, hot: 6, range: 120, cone: 0.2, carCone: 0.46, spread: 0, shake: 0.35 }),
  shotgun: gun({ rate: 1.3, damage: 1.1, rounds: 8, hot: 6, range: 26, full: 7, cone: 0.24, carCone: 0.5,
    spread: 0.075 }),
  flamer: gun({ rate: 10, damage: 0.54, hot: 2.4, cool: 2.6, range: 11, cone: 0.5, carCone: 0.6, spread: 0.05,
    burn: 0.9 }),
};

// `ammo` is what one pickup holds. `turn` is how sharply a missile follows its target, in radians a second.
export const WEAPONS = {
  homing: { name: 'Homing missile', damage: 12, ammo: 3, wait: 0.35, speed: 46, turn: 2.9, life: 4, radius: 1.5,
    blast: 2.5, knock: [9, 4], stop: 0.05, wall: 5, color: 0x5fd2ff },
  fire: { name: 'Fire missile', damage: 20, ammo: 2, wait: 0.5, speed: 60, turn: 0.75, life: 3, radius: 1.7,
    blast: 4, knock: [20, 8], stop: 0.08, wall: 9, color: 0xff8a2a },
  power: { name: 'Power missile', damage: 40, ammo: 1, wait: 0.7, speed: 78, turn: 0, life: 3, radius: 2.2,
    blast: 6, knock: [38, 15], stop: 0.13, wall: 24, color: 0xffd23a },
  ricochet: { name: 'Ricochet bomb', damage: 25, ammo: 2, wait: 0.55, speed: 44, life: 5, radius: 1.9, blast: 4.5,
    knock: [22, 12], stop: 0.1, wall: 10, lift: 7, gravity: 26, bounce: 0.86, color: 0xb98cff },
  mine: { name: 'Remote mine', damage: 25, ammo: 2, wait: 0.4, speed: 9, life: 30, radius: 1.2, blast: 6.5,
    knock: [18, 18], stop: 0.1, wall: 14, arm: 0.45, trip: 7.5, color: 0x58ff9a },
  napalm: { name: 'Napalm', damage: 20, ammo: 2, wait: 0.6, speed: 34, life: 4, radius: 1.6, blast: 5.5,
    burn: 4, lift: 9, gravity: 30, wall: 4, pool: 5.2, color: 0xffb03a },
  lightning: { name: 'Lightning', damage: 15, ammo: 3, wait: 0.7, range: 25, cone: 0.9, knock: [2, 0], stop: 0.1,
    wall: 0, color: 0xd6f4ff },
};

export const WEAPON_IDS = Object.keys(WEAPONS);
for (const id of WEAPON_IDS) WEAPONS[id].id = id;

export const ARMS = {
  slots: 3, // pickup types carried at once
  shots: 48, // most missiles, bombs and mines in the world
  fires: 10, // most pools of burning fuel
  splash: 0.55, // share of the damage for anyone near a blast but not hit directly
  reflected: 1.25, // speed of a missile thrown back by a shield
};
