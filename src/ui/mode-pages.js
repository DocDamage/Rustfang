import { BOSS_VARIANTS, variantOf } from '../modes/variants.js';
import { CAST_VARIANT_GROUPS } from '../modes/cast-variants.js';
import { FIGHTERS } from '../config/fighters.js';
import { MODES, OBJECTIVES, modeById } from '../modes/catalog.js';
import { CHAMPIONSHIPS } from '../modes/career.js';
const cycle = (values, value, n) => values[(values.indexOf(value) + n + values.length) % values.length];
const VENUE_WORDS = { basketball: 'Court', football: 'Field', baseball: 'Diamond' };
export function modePages(act, nav) {
  const r = act.rounds;
  const back = { label: 'Back', press: nav.back };
  const category = (group, title) => () => ({ title, rows: [
    ...MODES.filter(m => m.group === group).map(m => ({
      label: m.name, note: m.note, press: () => act.startMode(m.id),
    })), back,
  ] });
  const row = (label, name, values, note = '') => ({
    label, note, value: () => String(r.custom[name]),
    adjust: n => r.changeCustom(name, cycle(values, r.custom[name], n)),
  });
  const toggle = (label, name, note) => row(label, name, [true, false], note);
  const alternateRow = v => ({
    label:v.name+' / '+FIGHTERS[v.id].name,
    value:()=>act.profile.records[v.id].altOwned ? act.profile.records[v.id].alt?'Equipped':'Unlocked':'Locked',
    note:()=>v.wins ? (v.detail+' '+v.route+' with '+FIGHTERS[v.id].name+
      ' or win three matches with them ('+Math.min(3,act.profile.records[v.id].wins)+'/3).'+
      (v.id==='till'?' Requires story completion.':'')) : v.route+' — or defeat this boss in battle.',
    press:()=>{
      const record=act.profile.records[v.id];
      if(!record.altOwned||!act.roster().includes(v.id))return nav.say('Win an unlock condition first.');
      record.alt=!record.alt;act.profile.keep();act.pick(v.id);
      nav.say(record.alt?'Alternate equipped':'Original equipped');
    },
  });
  return {
    sandboxSpawn: () => ({ title: 'SANDBOX TOOLS', rows: [
      {label:'Spawn fighter',press:()=>nav.open('sandboxRoster')},
      {label:'Remove last fighter',press:act.sandboxRemove},
      {label:'AI behavior',value:()=>act.world.bout?.mode?.peaceful?'Passive':'Hostile',adjust:act.sandboxPeace},
      {label:'Repair and reset player',press:act.reset},
      {label:'Clear spawned objects',press:act.sandboxClear},
      ...['bus', 'dumpster', 'chunk', 'crates', 'bench', 'cone', 'engine', 'wheel'].map(kind => ({
        label: kind, press: () => act.spawnSandbox(kind),
      })), back,
    ] }),
    sandboxRoster: () => ({title:'SPAWN FIGHTER',rows:[...act.roster().map(id=>({label:FIGHTERS[id].name,
      press:()=>act.sandboxAdd(id)})),back]}),
    sandboxBuild: () => ({ title: 'SANDBOX ARENA', rows: [
      { label: 'Open arena editor', press: act.build }, back,
    ] }),
    modes: () => ({ title: 'GAME MODES', rows: [
      { label: 'Drivers on foot', note: 'Street fights, giant battles and free roam.',press:()=>nav.open('footModes') },
      { label: 'Sports', note: 'Ball games at the courts and fields on the map.', press: () => nav.open('sportModes') },
      { label: 'Motor Mayhem', note: 'Standalone vehicle competition.', press: () => nav.open('driverModes') },
      { label: 'Machine Warfare', note: 'Standalone robot competition.', press: () => nav.open('robotModes') },
      { label: 'Rustfang Classic / Hybrid', press: () => nav.open('hybridModes') },
      { label: 'Open world', press: () => nav.open('worldModes') },
      { label: 'Cast alternates', press: () => nav.open('castVariants') },
      { label: 'Boss variants & encounters', press: () => nav.open('bossVariants') },
      { label: 'Championships', press: () => nav.open('championships') },
      { label: 'Custom match creator', press: () => nav.open('customMatch') },
      { label: 'Fighter', value: act.fighterName, adjust: act.nextFighter },
      { label: 'Difficulty', value: () => r.levelName, adjust: r.nextLevel },
      { label: 'Arena', value: act.arenaName, adjust: act.nextArena },
      { label: 'Race circuit', value: () => r.circuit, adjust: r.nextCircuit },
      back,
    ] }),
    bossVariants: () => ({title:'BOSS ALTERNATES',rows:[
      {label:'Titan opponent',value:()=>variantOf(r.bossTarget)?.name??'Automatic',adjust:r.nextBossTarget},
      {label:'Challenge Titan',press:()=>act.startMode('titan')},
      ...BOSS_VARIANTS.map(alternateRow),
      {label:'Patrol contracts completed',value:()=>String(act.profile.patrolCompleted)},back,
    ]}),
    castVariants: () => ({title:'CAST ALTERNATES',rows:[
      ...CAST_VARIANT_GROUPS.map(group=>({label:group.name,
        value:()=>group.members.filter(v=>act.profile.records[v.id].altOwned).length+'/'+group.members.length,
        press:()=>nav.open(group.id),
      })),back,
    ]}),
    ...Object.fromEntries(CAST_VARIANT_GROUPS.map(group=>[group.id,()=>({
      title:group.name.toUpperCase(),rows:[...group.members.map(alternateRow),back],
    })])),
    footModes: category('foot','DRIVERS ON FOOT'),
    sportModes: () => ({ title: 'SPORTS', rows: [
      ...MODES.filter((m) => m.sport).flatMap((m) => [
        { label: m.name, note: m.note, press: () => act.startMode(m.id) },
        { label: VENUE_WORDS[m.sport], value: () => r.venue(m.sport).name, note: () => r.venue(m.sport).where,
          adjust: (n) => r.nextVenue(m.sport, n) },
      ]),
      { label: 'Player', value: act.fighterName, adjust: act.nextFighter },
      { label: 'Difficulty', value: () => r.levelName, adjust: r.nextLevel }, back,
    ] }),
    driverModes: category('driver', 'MOTOR MAYHEM'),
    robotModes: category('robot', 'MACHINE WARFARE'),
    hybridModes: category('hybrid', 'RUSTFANG CLASSIC'),
    worldModes: category('world', 'OPEN WORLD'),
    championships: () => ({ title: 'CHAMPIONSHIPS', rows: [
      ...CHAMPIONSHIPS.map(c => ({
        label: c.name,
        value: () => {
          const rec = r.career.records[c.id];
          return `${rec.results.length}/${c.events.length} | ${r.career.points(c.id)} pts | ${rec.titles} titles`;
        },
        note: () => {
          const rec = r.career.records[c.id];
          return `Best: ${rec.best} pts. Next: ${modeById(c.events[rec.results.length]).name}. 70% for a title.`;
        },
        press: () => act.startCareer(c.id),
      })), back,
    ] }),
    customMatch: () => ({ title: 'CUSTOM MATCH', rows: [
      { label: 'Start custom match', press: () => act.startMode('custom') },
      row('Form', 'form', ['hybrid', 'car', 'robot', 'asymmetric', 'roulette', 'limited']),
      row('Objective', 'objective', OBJECTIVES),
      { label: 'Arena', value: act.arenaName, adjust: act.nextArena },
      { label: 'Race circuit', value: () => r.circuit, adjust: r.nextCircuit },
      { label: 'AI difficulty', value: () => r.levelName, adjust: r.nextLevel },
      row('Competitors including you', 'players', [2, 3, 4, 5, 6]),
      row('Lives', 'lives', Array.from({ length: 10 }, (_, i) => i + 1)),
      row('Time limit (minutes, 0 = none)', 'minutes', Array.from({ length: 61 }, (_, i) => i)),
      row('Goal / laps / waves', 'goal', Array.from({ length: 120 }, (_, i) => i + 1)),
      toggle('Teams', 'teams'), toggle('Pickups', 'pickups'), toggle('Supers', 'supers'),
      toggle('Passive repair', 'repair'), toggle('Sinking hazards', 'hazards'),
      toggle('Building destruction', 'destructible'), toggle('Parked buses', 'traffic'),
      back,
    ] }),
  };
}
