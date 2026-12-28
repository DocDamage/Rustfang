import {signature} from '../drivers/choreography.js';
import {loadout} from '../drivers/kit.js';
// The same move books, equipment and input descriptions as the fight and garage.
import { bookOf } from '../combat/combo-book.js';
import { CAR_MOVES } from '../config/car-moves.js';
import { FIGHTERS } from '../config/fighters.js';
import { ENCORES } from '../config/encores.js';
import { EXECUTIONS } from '../config/finish.js';
import { signOf, SOCKETS } from '../config/signature.js';
import { TRAVERSAL } from '../config/traversal.js';
import { WEAPONS } from '../config/weapons.js';
import { sportsLibrary } from './sports.js';
import { bigMoves, carMoves, combosOf, GRAB_MOVES, travelMoves } from '../ui/move-data.js';

const keys = { L: 'Light', H: 'Heavy', D: 'Dash', J: 'Jump', a: 'Air', w: 'Wall', g: 'Grab', S: 'Smash',
  F: 'Flip', C: 'Hold', G: 'Parry', K: 'Kick', '.': 'Wait' };

const spell = (m) => m.steps.map((s) => s === 'carMove' ? 'Attack' : s).join(' / ');

export function library(id, form) {
  const list = [];
  function add(group, key, name, input, note, setup = {}) {
    list.push({ group, key, name, input, note, form, seconds: 2.25, ...setup });
  }
  const car = form === 'car';
  const big = bigMoves(id);
  const special = big[car ? 1 : 2], ultimate = big[car ? 3 : 4];
  add('Headliners', 'super', special.name, 'Super', special.note, { gap: car ? 9 : 4, seconds: 4 });
  add('Headliners', 'ultimate', ultimate.name, 'Full rage / Ultimate', ultimate.note,
    { gap: car ? 11 : 5, seconds: 6 });
  if (!car) {
    add('Headliners', 'finisher', EXECUTIONS[id].name ?? 'Finisher', 'Finisher', big.at(-1).note,
      { gap: 3.3, seconds: 3.6 });
    add('Headliners', 'rear', ENCORES[id].rear.name, 'Behind or sideways / Finisher',
      'Take the back of a weakened opponent and wrench an arm free.', { gap: 3.3, seconds: 3.6 });
    add('Headliners', 'toll', 'Final Toll', 'Badge / Finisher', 'Lift the target, then crush them overhead.',
      { gap: 3.3, seconds: 3.6 });
  } else {
    add('Headliners', 'crusher', ENCORES[id].crusher.name, 'Finisher',
      'Get close to a weakened opponent and finish the job on wheels.', { gap: 4.4, seconds: 3.6 });
    add('Headliners', 'cargo', big[0].name, 'Passengers / Grab', big[0].note, { gap: 10 });
  }
  for (const socket of SOCKETS) {
    const part = signOf(id, socket);
    if (part) add('Signature parts', socket, part.name, socket, part[form].does,
      { socket, gap: car ? 7 : 3.6, seconds: 3 });
  }
  function scene(group, key, m, gap, height) {
    add(group, key, m.name, spell(m), m.note, { gap, height, seconds: 2.75 });
  }
  if (car) {
    scene('Defense', 'escape', GRAB_MOVES[6], 3);
    scene('Driving', 'patch', GRAB_MOVES[4]);
    const ways = Object.keys(CAR_MOVES[id] || {});
    carMoves(id).forEach((m, i) => {
      const way = ways[i];
      add('Vehicle attacks', way, m.name, spell(m), m.note, { way, gap: 6, height: way === 'air' ? 6 : 0 });
    });
    add('Driving', 'boost', 'Boost ram', 'Accelerate / Boost', 'Hit at speed with the turbo open.', { gap: 14 });
    add('Driving', 'drift', 'Power slide', 'Steer / Handbrake', 'Kick out the tail at speed.');
    add('Driving', 'jump', 'Charged jump', 'Hold / Release jump', 'Charge the suspension, then let go.');
    add('Driving', 'spin', 'Drift flip', 'Drift / Transform', 'Spin out of a slide into a kick.', { gap: 7 });
    add('Driving', 'drop', 'Car drop slam', 'Car jump / Transform / Heavy', 'Drop from above.', { height: 9, gap: 4 });
    add('Driving', 'scoop', 'Hood smash', 'Ram / Transform / Heavy', 'Scoop the target off the hood.', { gap: 3 });
  } else {
    const book = bookOf({ def: FIGHTERS[id] });
    const combos = combosOf(id, book);
    for (const m of book.all) {
      if (m.id.startsWith('blade_waltz_')) continue; // Turns 2–4 play as one continuous attack.
      const info = combos.find((c) => c.name.toLowerCase() === m.label.toLowerCase());
      const grab = m.input.startsWith('g');
      const air = m.input.startsWith('a');
      const group = grab ? 'Grappling' : air ? 'Aerial' : info ? 'Combos' : 'Strikes';
      const input = info ? spell(info) : [...m.input].map((c) => keys[c] ?? c).join(' / ');
      add(group, m.id, m.label, input, info?.note || 'Preview the ' + m.label + ' strike.',
        { move: m, gap: grab ? 3 : 3.7, grab, height: air ? 6 : 0, seconds: 2.5 });
    }
    for (const [i, key] of [[7, 'burst'], [8, 'skyway']]) {
      const c = combos[i];
      add('Combos', key, c.name, spell(c), c.note, { gap: 3.6 });
    }
    const travel = travelMoves(TRAVERSAL[id]);
    for (const [i, key, height] of [[0, 'gear', 6], [1, 'flip', 6], [2, 'slide', 0]]) {
      const m = travel[i];
      add('Movement', key, m.name, spell(m), m.note, { height });
    }
    scene('Movement', 'wall', travel[3]);
    scene('Movement', 'bar', travel[4], 0, 3.7);
    scene('Defense', 'break', travel[6], 3);
    scene('Grappling', 'part', GRAB_MOVES[0]);
    scene('Grappling', 'bolt', GRAB_MOVES[3]);
    scene('Combat', 'chase', big[5], 9);
    scene('Combat', 'floor', big[6], 3.5, 9);
    scene('Combat', 'plunge', big[7], 2.8, 18);
    scene('Combat', 'clash', big[8], 3);
    scene('Combat', 'gasp', big[9], 3.3);
    add('Movement', 'dash', 'Dash', 'Dash', 'Close the distance in a burst.');
    add('Grappling', 'grab', 'Grab a car', 'Grab', 'Pick up the other fighter.', { grab: true, gap: 3 });
  }
  add('Defense', 'shield', 'Shield', 'Shield', 'Raise the guard to block a hit.');
  add('Defense', 'evade', car ? 'Car sidestep' : 'Dodge', 'Steer / Shield', 'Roll clear of an incoming attack.');
  add('Weapons', 'gun', 'Main gun', 'Hold gun', 'Fire the built-in weapon.', { gap: 12 });
  for (const [weapon, { name }] of Object.entries(WEAPONS)) {
    add('Weapons', weapon, name, 'Fire', 'Fire a weapon pickup.', { weapon, gap: 12 });
  }
  add('Style', 'taunt', 'Taunt', 'Taunt', 'Show off.', { seconds: 3.4 });
  add('Style', 'horn', car ? 'Horn' : 'Roar', 'Horn', 'Call out a rival.');
  return list;
}

// Keep machine-only transformations out of driver playback. Use the live move book and loadout.
export function driverLibrary(id,slot,alt=false){
  const kit=loadout(id,slot,alt);
  const list=library(id,'robot').filter(m=>m.move||['Movement','Defense'].includes(m.group)||m.key==='gun');
  const opener=list.find(m=>m.move?.input==='L');
  const strike={...opener,group:'Driver',name:signature(id),key:'signature-strike',
    note:kit.melee+' • '+kit.gunName,gap:1.58,seconds:1.35};
  const gun=list.find(m=>m.key==='gun');
  gun.name=kit.gunName;
  const jump={group:'Movement',key:'jump',name:'Charged jump',input:'Jump',note:'Hold and release.',
    form:'robot',seconds:2.25};
  return [strike,gun,jump,...list.filter(m=>m!==gun).map(m=>m.move&&!m.grab?{...m,gap:1.68}:m),
    ...sportsLibrary(id,alt)];
}
