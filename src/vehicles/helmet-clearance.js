// Clear the chin when the vehicle panels close over the chest. Dimensions in metres.
// Keep each helmet assembly together, including hats, horns, eyes and mirrors.
// The two values correspond to different chassis in the base and alternate art.
const RISE = {
  gallows: [.085, .06],
  tombhaul: [.055, .085],
  skidrift: [.09, .09],
  skyreaver: [.08, .065],
  blacktop: [.145, .145],
  machwraith: [.105, .085],
  warbringer: [.095, .095],
  earthmover: [.085, .055],
  railreaper: [.11, .075],
  frostbite: [.095, .065],
  backdraft: [.135, .125],
  skyhook: [.09, .075],
  undertow: [.11, .065],
  lowblow: [.13, .13],
  graveworm: [.08, .075],
  'iron-tithe': [.11, .095],
  prismwrit: [.065, .06],
  till: [.10, .10],
  punchline: [.14, .085],
  whistlestop: [.15, .025],
  'whistlestop-ii': [.10, .105],
  'baker-street': [.115, .13],
  'blue-note': [.165, .235],
  'dock-brawler': [.12, .045],
  'honey-run': [.125, .11],
  mayfly: [.19, .07],
  'mayfly-ii': [.09, .095],
  prometheus: [.085, .21],
  vesper: [.175, .15],
  'scent-trail': [.05, .05],
};

// Secondary adjustments lower the obstructing edge rather than raising the
// helmet far enough to detach from its socket. Only robot endpoints change.
const LOWER = {
  'blue-note-alt': { jaws: .045 },
  'prometheus-alt': { gorget: .08 },
  punchline: { ruff: .115 },
  lowblow: { trunk: .095 },
  'lowblow-alt': { trunk: .095 },
  'whistlestop-alt': { beak: .04 },
  'baker-street-alt': { ribs: .05 },
  vesper: { grille: .04, cuirass: .04, backPlate: .04, lanternPauldron: .10, sideSpare: .10 },
};

export function clearHelmet(key, parts) {
  const id = key.replace(/-alt$/, '');
  const rise = RISE[id]?.[Number(id !== key)] ?? 0;
  for (const part of parts) {
    if (part.on) continue;
    const dy = part.bone === 'head' ? rise : -(LOWER[key]?.[part.name] ?? 0);
    if (!dy) continue;
    part.bot.p[1] += dy;
    // Move the matching wheel and shoulder shell together as the guard rolls up.
    if (key === 'vesper' && (part.name === 'lanternPauldron' || part.name === 'sideSpare')) {
      part.bot.p[2] += .075;
    }
    if (part.gear && (part.gear.bone ?? part.bone) === part.bone) part.gear.p[1] += dy;
  }
}
