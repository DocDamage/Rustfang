// Non-combat contexts have separate actions; menus keep a reserved confirm/back escape route.
import { PAD } from './bindings.js';

export const CONTEXT_BINDINGS = {
  garage: { flip: PAD.X, hideous: PAD.Y, test: PAD.RB },
  editor: { grab: PAD.A, back: PAD.B, copy: PAD.X, remove: PAD.Y,
    turnLeft: PAD.LB, turnRight: PAD.RB, nextKind: PAD.VIEW, undo: PAD.L3, redo: PAD.R3, menu: PAD.MENU },
};
export const CONTEXT_LABELS = {
  flip: 'Transform preview', hideous: 'Randomize build', test: 'Test drive', grab: 'Pick / place',
  back: 'Cancel', copy: 'Copy', remove: 'Delete', turnLeft: 'Rotate left', turnRight: 'Rotate right',
  nextKind: 'Next piece', undo: 'Undo', redo: 'Redo', menu: 'Pause / menu',
};
export function contextAllowed(group, button) {
  if (!Number.isInteger(button) || button < 0 || button >= 32) return false;
  // Reserved for menu navigation, or editor zoom (LT/RT).
  return group === 'editor' ? ![6, 7, 12, 13, 14, 15].includes(button)
    : ![0, 1, 12, 13, 14, 15].includes(button);
}
export function rebindContext(layout, group, action, button) {
  if (!contextAllowed(group, button)) return false;
  const current = layout[group];
  const original = current[action];
  for (const other of Object.keys(current)) if (current[other] === button) current[other] = original;
  current[action] = button;
  return true;
}
export function mergeContexts(saved) {
  const out = {};
  for (const [group, layout] of Object.entries(CONTEXT_BINDINGS)) {
    out[group] = { ...layout };
    for (const action of Object.keys(layout)) {
      const v = saved?.[group]?.[action];
      if (contextAllowed(group, v)) rebindContext(out, group, action, v);
    }
  }
  return out;
}
