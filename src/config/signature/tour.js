const functions = {
  "brace": "Stop one frontal hit",
  "stack": "Set loose debris down as cover",
  "plant": "Anchor against sliding and launch",
  "counter": "Catch a timed blow and answer it",
  "reach": "Thrust down a narrow lane",
  "step": "Correct your line with a short sidestep",
  "cool": "Clear heat and deflect one frontal hit",
  "clear": "Clear slicks and debris in reach",
  "vent": "Vent pressure in a clearing ring",
  "scan": "Mark a clear exit ahead and vault",
  "deflect": "Turn a projectile aside",
  "feint": "Slip to the side to set up a cut",
  "cross": "Sweep after a short delay",
  "hop": "Hydraulic hop to one side",
  "shove": "Bore through a light obstacle",
  "debt": "Spend a credit for a delayed crosscut",
  "turn": "Spend a credit to turn under guard",
  "shift": "Spend an echo to correct your course",
  "echo": "A fading image precedes a real cut"
};

const parts = {
  'earthmover': [
    ["FOREMAN'S KABUTO", 'brace'],
    ["KENTŌ BUCKET", 'stack'],
    ["LEVEL LINE", 'plant'],
  ],
  'railreaper': [
    ["SIGNAL MON", 'counter'],
    ["SWITCHSTAFF", 'reach'],
    ["TIMETABLE", 'step'],
  ],
  'frostbite': [
    ["RIME MENPO", 'cool'],
    ["GLACIER EDGE", 'clear'],
    ["CRAMPON VOW", 'plant'],
  ],
  'backdraft': [
    ["RESCUE VISOR", 'clear'],
    ["TWIN LADDERS", 'brace'],
    ["SAFETY VALVE", 'vent'],
  ],
  'skyhook': [
    ["TRIGON KABUTO", 'scan'],
    ["SKYBRACE", 'plant'],
    ["PLUMBLINE", 'reach'],
  ],
  'undertow': [
    ["WAVE MENPO", 'scan'],
    ["DUAL IMPELLERS", 'deflect'],
    ["EBB VOW", 'step'],
  ],
  'lowblow': [
    ["DIAMOND MON", 'feint'],
    ["CHROME KAMA", 'cross'],
    ["HYDRAULIC KATA", 'hop'],
  ],
  'graveworm': [
    ["TREMOR KABUTO", 'scan'],
    ["SPLIT AUGER", 'shove'],
    ["BORER'S SEAL", 'step'],
  ],
  'iron-tithe': [
    ["COPPER SEAL", 'counter'],
    ["DEBT BLADE", 'debt'],
    ["BALANCE SHEET", 'turn'],
  ],
  'prismwrit': [
    ["FRACTURED MON", 'shift'],
    ["PALIMPSEST BLADES", 'echo'],
    ["PROOFREADER", 'plant'],
  ],
};

const sockets = ['crest', 'relic', 'discipline'];
export const TOUR_PARTS = {};
for (const [id, units] of Object.entries(parts)) {
  const owner = {};
  TOUR_PARTS[id] = owner;
  units.forEach(([name, job], index) => {
    const socket = sockets[index];
    const spec = { name, job, does: functions[job], price: 'Turbo and recovery', wait: 5 + index,
      turbo: 10 + index * 3, wind: ['echo', 'cross', 'debt'].includes(job) ? 0.4 : 0.13,
      time: 0.43, rest: 0.24, miss: 0.48, damage: [9, 15, 11][index], range: job === 'reach' ? 8 : 5,
      knock: [19, 7], stop: 0.07 };
    owner[socket] = { id: id + '_' + socket, name, car: { ...spec, pace: 22 }, robot: { ...spec, pace: 14 } };
  });
}
