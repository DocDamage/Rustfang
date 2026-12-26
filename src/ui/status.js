// Bottom left: lives, armor and whether it is growing back, turbo and speed.
import { TURBO } from '../config/turbo.js';
import { CAR, flatSpeed } from '../core/fighter.js';
import { createBar } from './bar.js';
import { lifeMarks } from './lives.js';
import { classSetter, css, fill, make, textSetter } from './dom.js';

const LOW = 0.3; // share of armor at which it turns red

export function createStatus() {
  const name = make('strong', 'armor-name');
  const lives = make('span', 'lives');
  const mending = make('span', 'mending', 'REPAIRING');
  const armor = make('b', 'armor-value');
  const speed = make('b', 'speed-value', '0');
  const form = make('span', 'form-name');
  const bar = createBar('armor', '', { trail: true });
  const turbo = createBar('turbo', 'TURBO');
  const root = fill(make('div', 'status'),
    fill(make('div', 'speed'), speed, make('span', '', 'KM/H'), form),
    fill(make('div', 'armor-line'), armor, fill(make('div', 'armor-side'),
      fill(make('div', 'armor-top'), name, lives, mending), bar.track, turbo.root)));
  const setName = textSetter(name);
  const setArmor = textSetter(armor);
  const setSpeed = textSetter(speed);
  const setForm = textSetter(form);
  const setHurt = classSetter(root, 'low');
  const setMending = classSetter(root, 'mends');
  const setLow = turbo.flag('low');
  let who = null;
  let shown = -1;

  return {
    root,
    groups: { meters: [armor, bar.track], lives: [name.parentElement],
      turbo: [turbo.root], speed: [speed.parentElement] },
    update(f, inMatch) {
      if (f.def !== who) {
        who = f.def;
        root.style.setProperty('--own', css(f.def.signature));
      }
      const left = inMatch ? f.lives : 0;
      if (left !== shown) {
        shown = left;
        lives.replaceChildren(...(inMatch ? lifeMarks(left) : []));
      }
      setMending(f.mending);
      setName(f.def.name);
      setArmor(String(Math.ceil(f.armor)));
      bar.set(f.armor / f.def.armor);
      setHurt(f.armor / f.def.armor <= LOW);
      setSpeed(String(Math.round(flatSpeed(f) * 3.6)));
      setForm(f.form === CAR ? 'CAR' : f.climb.active ? 'CLIMBING' : 'ROBOT');
      turbo.set(f.turbo.value / TURBO.max);
      setLow(f.turbo.value < TURBO.dash);
    },
  };
}
