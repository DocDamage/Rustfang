// Shared rules for the standalone playlists, championships and custom matches.
const make = (id, name, group, objective, note, extra = {}) => ({
  id, name, group, objective, note, form: group === 'driver' ? 'car' : group === 'robot' ? 'robot' : 'hybrid',
  players: 6, lives: 4, minutes: 5, goal: 3, teams: false, pickups: true, supers: true,
  hazards: true, repair: true, destructible: true, traffic: true, ...extra,
});
const BALL_GAME = { foot: 'all', form: 'robot', teams: true, minutes: 0, lives: 1, pickups: false, supers: false,
  hazards: false, destructible: false, traffic: false };
export const MODES = [
  make('classic', 'Rustfang Classic', 'hybrid', 'elimination', 'Last machine standing.', { minutes: 0 }),
  make('kaijus','Kill the Kaijus','foot','waves','Defeat six giant machine bosses on foot.',
    {foot:'hero',form:'robot',players:2,lives:5,goal:6,minutes:0,boss:true}),
  make('alley-duel','Alley Duel','foot','elimination','One rival. One life.',{foot:'all',form:'robot',players:2,
    lives:1}),
  make('turf','Turf War','foot','territory','Capture and hold the blocks on foot.',
    {foot:'all',form:'robot',teams:true,goal:80}),
  make('cash-run','Cash Run','foot','extraction','Grab three caches and make the drop.',{foot:'all',form:'robot'}),
  make('street-core','Flag Job','foot','core','Steal the enemy core and bring it home.',
    {foot:'all',form:'robot',teams:true}),
  make('pit','Pit Fight','foot','ring','Stay inside the shrinking ring.',
    {foot:'all',form:'robot',shrink:true,lives:2}),
  make('rooftops','Rooftop Kings','foot','height','Score by holding high ground.',{foot:'all',form:'robot',goal:90}),
  make('mob','Mob Rule','foot','waves','Survive five waves of rival drivers.',
    {foot:'all',form:'robot',goal:5,minutes:0}),
  make('street-fight','Street Fight','foot','elimination','Drivers on foot. Transform cycles six weapon pairs.',
    {form:'robot',foot:'all'}),
  make('giant-killer','Giant Killer','foot','elimination','On foot against robots and vehicles.',
    {foot:'mixed',players:3}),
  make('foot-roam','Street Free Roam','foot','roam','Explore on foot with traversal gear.',
    {foot:'all',form:'robot',minutes:0,players:1}),
  make('hoops', 'Blacktop Threes', 'sport', 'sport', 'Three on three at one hoop. First to eleven.',
    { ...BALL_GAME, sport: 'basketball', goal: 11 }),
  make('gridiron', 'Friday Night Threes', 'sport', 'sport', 'Football, three on three. Three drives each.',
    { ...BALL_GAME, sport: 'football', goal: 0 }),
  make('sandlot', 'Sandlot Threes', 'sport', 'sport', 'Baseball, three on three. Three innings.',
    { ...BALL_GAME, sport: 'baseball', goal: 0 }),
  make('derby', 'Demolition Derby', 'driver', 'elimination', 'Wreck every rival without transforming.'),
  make('death-race', 'Death Race', 'hybrid', 'race', 'Complete three checkpoint laps while under fire.'),
  make('convoy', 'Convoy Assault', 'driver', 'convoy', 'Escort the convoy through its checkpoints.', { teams: true }),
  make('wanted', 'Most Wanted', 'driver', 'juggernaut', 'Survive as the marked driver, or wreck the target.',
    { lives: 1 }),
  make('drift', 'Drift Wars', 'driver', 'drift', 'Score high-speed drifts and combat points.'),
  make('rally', 'Wreck Rally', 'hybrid', 'race', 'Race a longer off-road checkpoint circuit.', { goal: 2, route: 8 }),
  make('motorball', 'Motorball', 'driver', 'ball', 'Ram the ball into the opposing goal.', { teams: true }),
  make('stunts', 'Stunt Carnage', 'driver', 'stunt', 'Land tricks and wreck your rivals for points.'),
  make('cage', 'Steel Cage', 'robot', 'elimination', 'One-on-one robot duel.', { players: 2, lives: 1 }),
  make('rumble', 'Robot Royal Rumble', 'robot', 'elimination', 'Six robots, one survivor.'),
  make('horde', 'Scrap Horde', 'robot', 'waves', 'Clear five increasingly tough waves.',
    { lives: 3, goal: 5, minutes: 0 }),
  make('titan', 'Titan Hunt', 'robot', 'waves', 'Defeat a heavily armored rival.', { players: 2, goal: 1, boss: true }),
  make('vertical', 'Vertical Warfare', 'robot', 'height', 'Score by fighting and holding high ground.'),
  make('core', 'Core Capture', 'robot', 'core', 'Steal the enemy core and return to your base.', { teams: true }),
  make('ring', 'Ring Out', 'robot', 'ring', 'Knock opponents beyond the marked ring.', { lives: 2 }),
  make('demolition', 'Demolition Challenge', 'robot', 'demolition', 'Smash scenery for points.'),
  make('roulette', 'Transformation Roulette', 'hybrid', 'elimination', 'Forms change every 20 seconds.',
    { form: 'roulette' }),
  make('last-flip', 'Last Transformation', 'hybrid', 'elimination', 'Only one transformation per life.',
    { form: 'limited' }),
  make('overclock', 'Overclock', 'hybrid', 'elimination', 'Supers recharge almost instantly.', { overclock: true }),
  make('machines-motors', 'Machines vs Motors', 'hybrid', 'elimination', 'Robot team versus car team.',
    { form: 'asymmetric', teams: true }),
  make('evolution', 'Scrapyard Evolution', 'hybrid', 'salvage', 'Collect scrap to grow stronger.', { evolve: true }),
  make('king', 'King of the City', 'hybrid', 'territory', 'Hold marked territory to score.', { goal: 60 }),
  make('juggernaut', 'Juggernaut', 'hybrid', 'juggernaut', 'One armored champion against the field.', { lives: 1 }),
  make('attrition', 'War of Attrition', 'hybrid', 'elimination', 'No passive repairs or health pickups.',
    { repair: false, pickups: false }),
  make('hunter', 'Hunter and Prey', 'hybrid', 'extraction', 'Collect salvage and reach the extraction zone.'),
  make('tag', 'Tag Team', 'hybrid', 'elimination', 'Three teams of two. Hold scores and press Transform to tag.',
    { teams: true }),
  make('boss-rush', 'Boss Rush', 'hybrid', 'waves', 'Fight successive armored champions.', {
    players: 2, boss: true, goal: 6, repair: false, minutes: 0 }),
  make('sudden', 'Sudden Death', 'hybrid', 'ring', 'One life and a shrinking safe area.', { lives: 1, shrink: true }),
  make('salvage', 'Salvage Extraction', 'hybrid', 'extraction', 'Gather three scrap caches and extract.'),
  make('faction', 'Faction Warfare', 'hybrid', 'territory', 'Teams contest three sectors.', { teams: true, goal: 90 }),
  make('cruise', 'Free Cruise', 'world', 'roam', 'Explore and listen to the radio.',
    { form: 'car', players: 1, minutes: 0 }),
  make('robot-roam', 'Robot Free Roam', 'world', 'roam', 'Explore in robot form.',
    { form: 'robot', players: 1, minutes: 0 }),
  make('chaos', 'Open-World Chaos', 'world', 'roam', 'Unlimited lives and continuous combat.', { minutes: 0 }),
  make('patrol', 'Patrol', 'world', 'patrol', 'Survey, intercept, recover cargo, secure and return.', { goal: 5,
    players: 3, minutes: 15, teams: true }),
  make('patrol-endless', 'Patrol Dispatch', 'world', 'patrol', 'Unlimited procedural contracts; bank a shift anytime.',
    {players:3, minutes:0, teams:true}),
  make('conquest', 'Territory Conquest', 'world', 'territory', 'Claim and hold territory across the city.',
    { teams: true, goal: 120 }),
  make('survival', 'Survival World', 'world', 'waves', 'Endure ten waves of hostile machines.',
    { goal: 10, minutes: 0 }),
  make('sandbox', 'Sandbox', 'world', 'roam', 'Live roster and object tools, with unlimited respawns.',
    { minutes: 0, players: 1 }),
  make('city-championship', 'City Championship', 'world', 'territory', 'Win the district control event.', { goal: 90 }),
];
export const modeById = (id) => MODES.find((m) => m.id === id) ?? MODES[0];
/** What a custom match can be about. A ball game brings its own rules, so it is not one of them. */
export const OBJECTIVES = [...new Set(MODES.map((m) => m.objective))].filter((name) => name !== 'sport');
const integer = (n, min, max, fallback) => Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
export function rulesFor(id, overrides = {}) {
  const base = id === 'custom' ? CUSTOM : modeById(id);
  const r = { ...base, ...overrides };
  if (!OBJECTIVES.includes(r.objective)) r.objective = base.objective;
  if (!['car', 'robot', 'hybrid', 'asymmetric', 'roulette', 'limited'].includes(r.form)) r.form = base.form;
  r.players = integer(r.players, 1, 6, 6);
  if (!['roam', 'race', 'stunt', 'drift', 'demolition', 'height'].includes(r.objective))
    r.players = Math.max(2, r.players);
  if (r.objective === 'convoy') r.players = Math.max(3, r.players);
  if (r.form === 'asymmetric') r.teams = true;
  if (['ball', 'core', 'convoy', 'waves', 'juggernaut', 'patrol'].includes(r.objective)) r.teams = true;
  r.lives = integer(r.lives, 1, 10, 4);
  r.minutes = integer(r.minutes, 0, 60, 5);
  r.goal = integer(r.goal, 1, 200, 3);
  return r;
}
export const CUSTOM = make('custom', 'Custom Match', 'hybrid', 'elimination', 'Your rules.', { minutes: 5 });
