// Tap next-weapon to cycle; hold to choose a slot with the right stick, release to confirm.
import { ACT } from './actions.js';

const PICKS = [ACT.slot1, ACT.slot2, ACT.slot3];
export function createWeaponWheel() {
  return { time: 0, open: false, pending: false, index: -1 };
}
export function cancelWeaponWheel(wheel) {
  wheel.time = 0;
  wheel.open = wheel.pending = false;
  wheel.index = -1;
}
export function updateWeaponWheel(wheel, command, right, dt, allowed) {
  if (!allowed || command.held & ACT.board) {
    cancelWeaponWheel(wheel);
    return;
  }
  const held = Boolean(command.held & ACT.weaponNext);
  if (command.pressed & ACT.weaponNext) wheel.pending = true;
  command.pressed &= ~ACT.weaponNext;
  if (held && wheel.pending) {
    wheel.time += dt;
    wheel.open = wheel.time >= 0.32;
    if (wheel.open && Math.hypot(right.x, right.y) > 0.38) {
      const angle = (Math.atan2(right.x, right.y) + Math.PI * 2) % (Math.PI * 2);
      wheel.index = Math.round(angle / (Math.PI * 2 / 3)) % 3;
    }
    if (wheel.open) command.pressed &= ~(ACT.fire | ACT.gun | ACT.light | ACT.heavy);
    if (wheel.open) command.held &= ~(ACT.fire | ACT.gun | ACT.light | ACT.heavy);
  } else if (wheel.pending) {
    if (!wheel.open) command.pressed |= ACT.weaponNext;
    else if (wheel.index >= 0) command.pressed |= PICKS[wheel.index];
    cancelWeaponWheel(wheel);
  }
}
