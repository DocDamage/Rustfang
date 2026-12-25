// Above the weapons: how many people are on board, what they are about to become, and the button that does it.
import { MEAT } from '../config/crowd.js';
import { CAR } from '../core/fighter.js';
import { buttonIcon } from './button-icon.js';
import { classSetter, fill, make, textSetter } from './dom.js';

export function createMeatNote(input) {
  const key = make('span');
  const name = make('span');
  const dots = make('span', 'meat-dots');
  const root = fill(make('div', 'meat'), key, name, dots);
  const setOpen = classSetter(root, 'open');
  const setIdle = classSetter(root, 'idle');
  const setName = textSetter(name);
  let icons = '';
  let shown = '';

  return {
    root,
    update(f) {
      const { cargo } = f.meat;
      setOpen(cargo.length > 0 && f.alive);
      if (!cargo.length) return;
      const { name: title, carry } = MEAT[f.def.id];
      setIdle(f.form !== CAR); // they wait inside until it is a car again
      setName(title);
      const count = `${cargo.length}/${carry}`;
      if (count !== shown) {
        shown = count;
        dots.replaceChildren(...Array.from({ length: carry }, (_, i) => make('i', i < cargo.length ? 'on' : '')));
        dots.setAttribute('aria-label', `${cargo.length} of ${carry} on board`);
      }
      const now = `${input.device}/${input.padType}`;
      if (now === icons) return;
      icons = now;
      key.replaceChildren(buttonIcon(input, 'car', 'grab'));
    },
  };
}
