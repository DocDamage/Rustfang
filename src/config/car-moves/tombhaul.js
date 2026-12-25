// Tombhaul on wheels. `wind` is the warning, `time` how long it can hurt, `rest` the pause after it and `miss` the
// same when it met nobody, during which he is open. `wait` is seconds until the next one, and `bot` the metres at
// which a bot thinks of it.
export const HAULER_CAR = {
  neutral: { id: 'skullshot', name: 'Skullshot', note: 'A slow shell out of the bonnet. Aim for the middle of them',
    wind: 0.18, time: 0.05, rest: 0.22, miss: 0.22, wait: 3, bot: [9, 34],
    speed: 48, lift: 2.2, gravity: 8, life: 1.5, range: 44, cone: 0.5, damage: 20, splash: 9, radius: 1.7, blast: 4.8,
    knock: [32, 12], splashKnock: [12, 9], stop: 0.1, kick: 8, wall: 34 },
  ahead: { id: 'grave_rush', name: 'Grave Rush', note: 'Worth more the faster he goes in. Hit him from the side',
    wind: 0.2, time: 0.8, rest: 0.2, miss: 0.6, wait: 4, bot: [6, 15],
    pace: 1.5, least: 26, turn: 0.75, reach: 1.9, radius: 2.7, braces: 0.5, damage: [12, 25], knock: [42, 13],
    stop: 0.13, wall: 40 },
  back: { id: 'tirequake', name: 'Tirequake', note: 'Drops the whole truck. Everybody near it leaves the ground',
    wind: 0.32, time: 0.06, rest: 0.34, miss: 0.5, wait: 5, bot: [0, 6.5],
    damage: 15, radius: 8, high: 1.6, knock: [15, 18], stop: 0.1, wall: 30 },
  side: { id: 'rolling_death', name: 'Rolling Death', note: 'Sideways, over and over. Nothing to stop him if he misses',
    wind: 0.12, time: 0.56, rest: 0.24, miss: 0.8, wait: 4.5, bot: [2, 7],
    speed: 27, damage: 17, radius: 3.1, knock: [24, 15], stop: 0.09, wall: 18 },
  air: { id: 'monster_hop', name: 'Monster Hop', note: 'Up on the hydraulics. Steer him, and he comes down on them',
    wind: 0.16, time: 2.4, rest: 0.24, miss: 0.5, wait: 6, bot: [6, 15],
    up: 20, ahead: 15, steer: 34, most: 24, sink: 52, damage: 22, radius: 4.8, knock: [14, 20], stop: 0.14, wall: 60 },
};
