// Locomotion contexts use existing actions; separate layouts are opt-in and preserve the base controls.
import { mergePadBindings } from './bindings.js';

export const MOTION_CONTEXTS = ['air', 'swim', 'climb'];
export function motionContext(fighter) {
  if (!fighter || typeof fighter === 'string') return '';
  if (fighter.climb?.active) return 'climb';
  if (fighter.swims || fighter.body?.afloat) return 'swim';
  if (fighter.body && !fighter.body.grounded) return 'air';
  return '';
}

export function loadMotionLayouts(saved) {
  return Object.fromEntries(MOTION_CONTEXTS.map(name => [name, saved?.[name] ? mergePadBindings(saved[name]) : null]));
}

export function motionOptions(options, name) {
  const layout = options.motionLayouts?.[name];
  return layout ? { ...options, pad: layout } : options;
}
