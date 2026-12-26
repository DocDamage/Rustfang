// A short row of controls that matter right now, with icons for the active device.
import { isHolding } from '../combat/grip.js';
import { TRAVERSAL } from '../config/traversal.js';
import { CAR } from '../core/fighter.js';
import { buttonIcon } from './button-icon.js';
import { classSetter, fill, make } from './dom.js';

const SETS = {
  tow: [['move', 'Tow arriving']],
  race: [['throttle', 'Drive'], ['brake', 'Brake'], ['boost', 'Boost'], ['jump', 'Jump'], ['lookBack', 'Look back']],
  drag: [['move', 'Drag into wall'], ['heavy', 'Throw'], ['light', 'Swing'], ['grab', 'Release']],
  car: [['transform', 'Flip'], ['throttle', 'Drive'], ['boost', 'Boost'], ['jump', 'Jump (hold)'],
    ['shield', 'Shield (dodge if moving)'], ['gun', 'Guns'], ['fire', 'Weapon'], ['super', 'Super']],
  robot: [['transform', 'Flip'], ['light', 'Light'], ['heavy', 'Heavy'], ['dash', 'Dash (hold to slide)'],
    ['shield', 'Shield (dodge if moving)'], ['jump', 'Leap'], ['gun', 'Guns'], ['super', 'Super']],
  air: [['transform', 'Flip'], ['jump', 'Air flip (hold: GEAR)'], ['dash', 'Air dash'], ['shield', 'Air dodge']],
  loaded: [['grab', 'Fire them'], ['transform', 'Flip'], ['throttle', 'Drive'], ['boost', 'Boost'], ['gun', 'Guns'],
    ['fire', 'Weapon'], ['super', 'Super']],
  full: [['light', 'Swing it'], ['heavy', 'Throw it'], ['grab', 'Put it down'], ['transform', 'Flip (drops it)']],
  part: [['light', 'Swing it'], ['heavy', 'Throw it'], ['grab', 'Put it down'], ['transform', 'Flip and bolt it on']],
  swim: [['move', 'Swim to a wall and climb out'], ['dash', 'Lunge'], ['jump', 'Leap'], ['light', 'Light'],
    ['heavy', 'Heavy']],
  float: [['transform', 'Flip, to climb out'], ['throttle', 'Paddle'], ['gun', 'Guns'], ['fire', 'Weapon']],
  climb: [['transform', 'Flip off'], ['move', 'Climb'], ['jump', 'Hop / leap'], ['shield', 'Wall dodge'],
    ['heavy', 'Tear down']],
  swing: [['jump', 'Fling off'], ['move', 'Swing harder'], ['dash', 'Drop']],
  gear: [['move', 'Steer'], ['jump', 'Let go of GEAR'], ['transform', 'Flip']],
};

function stateOf(f) {
  if (f.swims) return f.form === CAR ? 'float' : 'swim';
  if (f.form === CAR) return f.meat.cargo.length ? 'loaded' : 'car';
  if (f.tie.drag && f.tie.lead) return 'drag';
  if (isHolding(f)) return f.grab.item?.spec.part ? 'part' : 'full';
  if (f.swing.kind) return 'swing';
  if (f.gear.on) return 'gear';
  if (f.climb.active) return 'climb';
  return f.body.grounded ? 'robot' : 'air';
}

const EARLY = 9; // seconds of a match during which the controls are shown

export function createPrompts(input) {
  const root = make('footer', 'prompts');
  const setFaded = classSetter(root, 'faded');
  let shown = '';
  let inFight = false;

  function draw(name, f, near, locked) {
    const form = ['car', 'loaded', 'float', 'race', 'tow'].includes(name) ? 'car' : 'robot';
    const gear = TRAVERSAL[f.def.id].label;
    const set = near ? [['grab', `Grab ${near}`], ...SETS[name]] : SETS[name];
    root.replaceChildren(...set.flatMap(([action, label]) => {
      if (locked && action === 'transform') return [];
      const icon = buttonIcon(input, form, action);
      return icon.textContent ? [fill(make('span', 'prompt'), icon, make('span', '', label.replace('GEAR',
      gear)))] : [];
    }), fill(make('span', 'prompt'), buttonIcon(input, form, 'board'),
      make('span', '', inFight ? 'Scores' : 'All moves')));
  }

  return {
    root,
    refresh: () => { shown = ''; },
    /** In a match they fade once it is under way. */
    update(f, world) {
      const { bout } = world;
      const locked = Boolean(bout?.rule && bout.rule !== 'hybrid');
      const name = bout?.rule === 'race' ? 'race' : locked && f.swims && f.form === CAR ? 'tow' : stateOf(f);
      inFight = Boolean(bout);
      const late = bout?.phase === 'ending' || (bout?.phase !== 'countdown' && bout?.clock > EARLY && name !== 'full'
        && name !== 'part' && name !== 'drag' && !f.swims);
      setFaded(inFight && (!f.alive || late || f.tie.kind === 'clash'));
      const item = name === 'robot' ? world.props.nearest(f) : null;
      const near = !item ? '' : item.spec.size > f.def.lift ? `${item.spec.label} (kick)` : item.spec.label;
      const key = `${locked}/${near}/${inFight}/${name}/${f.def.id}/${input.device}/${input.padType}`;
      if (key === shown) return;
      shown = key;
      draw(name, f, near, locked);
    },
  };
}
