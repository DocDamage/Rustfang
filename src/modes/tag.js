// Tag between two active team members: preserve their physical state and damage, keep the input actor stable.
import { ACT, isHeld, wasPressed } from '../core/input/actions.js';
import { record } from './state.js';
const transferable = (f, key) => typeof f[key] !== 'function';
export function tagPartner(world, cmd) {
  const m = world.bout?.mode, hero = world.hero;
  if (m?.rules.id !== 'tag' || world.bout.phase !== 'fight') return false;
  if (!isHeld(cmd, ACT.board) || !wasPressed(cmd, ACT.transform)) return false;
  cmd.pressed &= ~ACT.transform;
  const mate = world.fighters.find(f => f !== hero && f.alive && record(world, f).team === record(world, hero).team);
  if (!mate || !hero.alive || [hero, mate].some(f => f.tie.kind || f.state !== 'ok' || f.riding)) return false;
  if ((m.tagAt ?? -100) + 5 > world.time) return false;
  hero.halt(); mate.halt();
  const keys = new Set([...Object.keys(hero), ...Object.keys(mate)]);
  for (const k of keys) {
    if (!transferable(hero, k) || !transferable(mate, k)) continue;
    const value = hero[k];
    hero[k] = mate[k]; mate[k] = value;
  }
  const s = m.stats.get(hero);
  m.stats.set(hero, m.stats.get(mate)); m.stats.set(mate, s);
  m.tagAt = world.time;
  return true;
}
