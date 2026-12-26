// Boss health belongs only to this fight. The garage, saved builds and normal AI never see these numbers.
import { clearCommand } from '../core/input/actions.js';
import { rememberPrevious, shapeBody } from '../core/fighter.js';
import { placeFighter } from '../core/place-fighter.js';

export const SECRET = {
  'iron-tithe': { arena: 'The Unpaid Vault', armor: 900, thresholds: [1, 0.65, 0.3],
    names: ['Open Account', 'Interest Due', 'Close the Books'] },
  prismwrit: { arena: 'The Margin', armor: 780, thresholds: [1, 0.7, 0.35],
    names: ['First Draft', 'Revision', 'Final Copy'] },
};

function change(world, e, phase) {
  const { boss, spec } = e;
  e.leave?.();
  boss.halt();
  e.phase = phase;
  e.gate = null;
  e.hint = '';
  e.elapsed = 0;
  e.state = {};
  e.leave = null;
  e.guard = null;
  e.floor = Math.round(spec.armor * (spec.thresholds[phase + 1] ?? 0));
  boss.armor = Math.round(spec.armor * spec.thresholds[phase]);
  boss.gasp.used = true;
  boss.form = 'robot';
  boss.flip.p = boss.prev.p = 1;
  boss.state = 'ok';
  boss.hurt.time = boss.hitstop = 0;
  shapeBody(boss);
  spec.enter?.(world, e);
  e.checkpoint(phase);
  world.events.emit('bossPhase', { by: boss, phase, name: spec.names[phase] });
}

export function faceBoss(world, spec, pattern, phase, checkpoint, memory) {
  const [hero, boss] = world.fighters;
  placeFighter(world, hero, 0, 0, -16, 0);
  placeFighter(world, boss, 0, 0, 8, Math.PI);
  boss.def = { ...boss.def, armor: spec.armor };
  const e = { spec, boss, checkpoint, pattern, memory, phase: -1, frozen: false, script: false };
  world.encounter = e;
  change(world, e, phase);
  return e;
}

export function directBoss(world, cmd, dt, heroCmd) {
  const e = world.encounter;
  if (!e || world.bout?.phase !== 'fight' || !e.boss.alive) return;
  if (e.boss.armor <= e.floor && e.floor > 0) change(world, e, e.phase + 1);
  e.elapsed += dt;
  e.guard = null;
  e.frozen = e.script = false;
  rememberPrevious(e.boss);
  e.pattern(world, e, dt, cmd, heroCmd);
  if (e.frozen || e.script) clearCommand(cmd);
}

export function leaveBoss(world) {
  world.encounter?.leave?.();
  world.encounter = null;
}
