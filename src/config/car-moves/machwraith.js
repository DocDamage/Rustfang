// Machwraith on wheels: all of it goes forward except the part that does not. See config/car-moves/tombhaul.js for what
// the numbers mean.
export const RONIN_CAR = {
  neutral: { id: 'lance_run', name: 'Lance Run', note: 'Straight, thin, and out the other side. Easily sidestepped',
    wind: 0.24, time: 0.46, rest: 0.16, miss: 0.55, wait: 3.2, bot: [8, 24],
    speed: 58, reach: 3.6, radius: 1.35, damage: 19, knock: [18, 9], stop: 0.09, wall: 14 },
  ahead: { id: 'mach_breaker', name: 'Mach Breaker', note: 'Needs a run-up. Short of that it is only a motorcycle',
    wind: 0.24, time: 0.72, rest: 0.2, miss: 0.75, wait: 5, bot: [15, 34],
    pace: 1.62, from: 0.75, turn: 0.4, runUp: 13, short: 7, damage: 24, reach: 1.7, radius: 2.3, knock: [50, 15],
    shortKnock: [14, 5], stop: 0.15, wall: 42, cone: 7 },
  back: { id: 'jet_wash', name: 'Jet Wash', note: 'Both exhausts, straight back. For pursuers', behind: true,
    wind: 0.16, time: 0.42, rest: 0.1, miss: 0.2, wait: 4, bot: [2, 11],
    damage: 14, long: 12, open: 0.52, high: 3.4, knock: [36, 10], stop: 0.09, push: 40, wall: 10 },
  side: { id: 'twin_burn', name: 'Twin Burn', note: 'Throws the nose round and lights both. Very little steering',
    wind: 0.16, time: 0.75, rest: 0.05, miss: 0.05, wait: 4, bot: [5, 18],
    nose: 1.35, pace: 1.4, turn: 0.35, reach: 1.7, radius: 2.1, damage: 12, knock: [24, 9], stop: 0.08, wall: 10 },
  air: { id: 'airborne_drift', name: 'Airborne Drift', note: 'Rides the turbines sideways. Land on somebody',
    wind: 0.1, time: 2.2, rest: 0.18, miss: 0.45, wait: 5.5, bot: [6, 19],
    up: 15, ahead: 22, steer: 58, most: 36, float: 14, sink: 40, sail: 0.75, damage: 18, radius: 3.7, knock: [22, 15],
    stop: 0.12, wall: 26 },
};
