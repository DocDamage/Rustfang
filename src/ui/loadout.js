// Bottom right: the weapons being carried with the chosen one marked, gun heat, the super and Rage.
import { ultimateOf } from '../config/kits.js';
import { RAGE, ULTIMATES } from '../config/ultimates.js';
import { ARMS, WEAPONS } from '../config/weapons.js';
import { CAR } from '../core/fighter.js';
import { createBar } from './bar.js';
import { buttonIcon } from './button-icon.js';
import { classSetter, css, fill, make, textSetter } from './dom.js';
import { createMeatNote } from './meat-note.js';
import { weaponIcon } from './weapon-icons.js';

function createSlot() {
  const icon = make('span', 'slot-icon');
  const ammo = make('b');
  const root = fill(make('div', 'slot'), icon, ammo);
  const setAmmo = textSetter(ammo);
  const setOn = classSetter(root, 'on');
  const setFull = classSetter(root, 'full');
  let shown = '';
  return {
    root,
    draw(slot, on) {
      setOn(Boolean(slot) && on);
      setFull(Boolean(slot));
      setAmmo(slot ? String(slot.ammo) : '');
      const id = slot?.id ?? '';
      if (id === shown) return;
      shown = id;
      icon.replaceChildren(...(id ? [weaponIcon(id)] : []));
      if (id) root.style.setProperty('--tint', css(WEAPONS[id].color));
    },
  };
}

/** Shakes a bar whose job cannot be done yet. */
function nope({ track }) {
  track.classList.remove('nope');
  void track.offsetWidth; // restarts the shake
  track.classList.add('nope');
}

export function createLoadout(input, events, heroOf) {
  const slots = Array.from({ length: ARMS.slots }, createSlot);
  const weapon = make('span');
  const weaponKey = make('span', 'weapon-key');
  const superKey = make('span');
  const heat = createBar('heat', 'HEAT');
  const charge = createBar('super', 'SUPER');
  const rage = createBar('rage', 'RAGE');
  const rageKey = make('span');
  const title = make('span');
  const meat = createMeatNote(input);
  const root = fill(make('div', 'loadout'), meat.root,
    fill(make('div', 'rage-ready'), title, rageKey),
    fill(make('div', 'super-ready'), make('span', '', 'SUPER READY'), superKey),
    fill(make('div', 'weapon-line'), weaponKey, weapon), fill(make('div', 'slots'), ...slots.map((slot) => slot.root)),
    heat.root, charge.root, rage.root);
  const setTitle = textSetter(title);
  const setWeapon = textSetter(weapon);
  const setHot = heat.flag('hot');
  const setReady = charge.flag('ready');
  const setFull = rage.flag('ready');
  const setRaging = classSetter(root, 'raging');
  const setCharged = classSetter(root, 'charged');
  let icons = '';
  events.on('notReady', ({ f, meter }) => meter !== 'signature' && f === heroOf()
    && nope(meter === 'rage' ? rage : charge));
  events.on('overheat', (f) => f === heroOf() && nope(heat));

  /** In robot form the weapon needs the aim button held as well, on a controller. */
  function weaponKeys(form) {
    if (input.device === 'pad' && form === 'robot') {
      return [buttonIcon(input, form, 'aim'), '+', buttonIcon(input, form, 'gun')];
    }
    return [buttonIcon(input, form, 'fire')];
  }

  return {
    root,
    groups: { weapons: [weapon.parentElement, slots[0].root.parentElement], passengers: [meat.root],
      super: [charge.root, superKey.parentElement], rage: [rage.root, rageKey.parentElement], heat: [heat.root] },
    update(f) {
      const { slots: carried, pick, mine } = f.arms;
      meat.update(f);
      slots.forEach((slot, i) => slot.draw(carried[i], i === pick));
      const live = mine && mine.life > 0;
      const usable = Boolean(live || carried[pick]);
      setWeapon(live ? 'Set off the mine' : usable ? WEAPONS[carried[pick].id].name : 'No weapon: pick one up');
      heat.set(f.arms.heat);
      setHot(f.arms.hot);
      charge.set(f.super.charge);
      setReady(f.super.charge >= 1);
      setCharged(f.super.charge >= 1);
      rage.set(f.rage / RAGE.full);
      setFull(f.rage >= RAGE.full);
      setRaging(f.rage >= RAGE.full);
      const form = f.form === CAR ? 'car' : 'robot';
      const now = `${f.def.id}/${form}/${input.device}/${input.padType}/${usable}/${input.bindingVersion}`;
      if (now === icons) return;
      icons = now;
      weaponKey.replaceChildren(...(usable ? weaponKeys(form) : []));
      superKey.replaceChildren(buttonIcon(input, form, 'super'));
      rageKey.replaceChildren(buttonIcon(input, form, 'ultimate'));
      setTitle(ULTIMATES[ultimateOf(f.def.id, form)].name);
    },
  };
}
