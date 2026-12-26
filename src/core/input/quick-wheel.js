// Tap horn/taunt normally; hold for radio or abilities. A selected action is committed on release.
import { ACT } from './actions.js';

export const ABILITIES = [
  { label: 'Super', bit: ACT.super }, { label: 'Ultimate', bit: ACT.ultimate },
  { label: 'Grab / gadget', bit: ACT.grab }, { label: 'Shield / parry', bit: ACT.shield },
  { label: 'Transform', bit: ACT.transform }, { label: 'Jump', bit: ACT.jump },
];
export function quickWheel() { return { kind: '', time: 0, open: false, index: -1, result: null }; }
export function resetQuick(state) { Object.assign(state, quickWheel()); }

export function updateQuick(state, cmd, right, dt, allowed, stationCount) {
  state.result = null;
  if (!allowed || cmd.held & ACT.board) { resetQuick(state); return; }
  const radio = ACT.horn, ability = ACT.taunt;
  if (!state.kind) {
    if (cmd.pressed & radio) state.kind = 'radio';
    else if (cmd.pressed & ability) state.kind = 'ability';
  }
  if (!state.kind) return;
  const bit = state.kind === 'radio' ? radio : ability;
  cmd.pressed &= ~bit;
  cmd.held &= ~bit;
  // Use the physical held bit saved by caller, since this wheel owns the action while pending.
  if (state.held) {
    state.time += dt;
    state.open = state.time >= 0.35;
    if (state.open) {
      const count = state.kind === 'radio' ? Math.max(2, stationCount + 1) : ABILITIES.length;
      if (Math.hypot(right.x, right.y) > 0.38) {
        const angle = (Math.atan2(right.x, right.y) + Math.PI * 2) % (Math.PI * 2);
        state.index = Math.round(angle / (Math.PI * 2 / count)) % count;
      }
      const block = ACT.fire | ACT.gun | ACT.light | ACT.heavy | ACT.transform | ACT.jump | ACT.super | ACT.ultimate;
      cmd.pressed &= ~block;
      cmd.held &= ~block;
    }
  } else {
    const { open, index, kind } = state;
    resetQuick(state);
    if (!open) cmd.pressed |= bit;
    else if (index >= 0) {
      if (kind === 'ability') cmd.pressed |= ABILITIES[index].bit;
      else state.result = index;
    }
    const other = kind === 'radio' ? ability : radio;
    if (cmd.pressed & other) {
      const result = state.result;
      state.kind = kind === 'radio' ? 'ability' : 'radio';
      state.held = Boolean(cmd.held & other);
      cmd.pressed &= ~other;
      cmd.held &= ~other;
      state.result = result;
    }
  }
}
