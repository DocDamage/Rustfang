// Listen rather than participate. A line can mark a short gesture but never issues a command.
import { exchange } from '../ai/rivalry-lines.js';

const watched = new WeakSet();

export function watchRivalries(world) {
  if (watched.has(world)) return;
  watched.add(world);
  const { events } = world;
  const last = new Map();
  const missed = new Set();
  const met = new Set();
  let quiet = 0;
  let active = false;

  function reset() {
    missed.clear();
    last.clear();
    met.clear();
    active = false;
    quiet = 0;
  }

  function speak(by, target, kind, reply = false) {
    if (world.sport || world.bout?.setup?.sport) return false; // nobody picks a fight in the middle of a ball game
    if (!active || !by || !target || (!reply && quiet > world.time)) return false;
    const line = exchange(by.def?.id, target.def?.id)?.[kind];
    if (!line) return false;
    const at = last.get(line.id);
    if (at !== undefined && (line.once || world.time - at < line.cooldown)) return false;
    last.set(line.id, world.time);
    quiet = world.time + (reply ? 4.6 : 2.25);
    by.marks.rival = { at: world.time, cue: line.cue };
    events.emit('rivalry', { by, target, kind, line: line.line, id: line.id, cue: line.cue });
    return true;
  }

  function nearest(f, limit = 55) {
    let closest = null;
    for (const other of world.fighters) {
      if (other === f || !other.alive || !exchange(f.def.id, other.def.id)) continue;
      const gap = Math.hypot(f.body.x - other.body.x, f.body.y - other.body.y, f.body.z - other.body.z);
      if (gap > limit) continue;
      closest = other;
      limit = gap;
    }
    return closest;
  }

  events.on('place', reset);
  events.on('bout', () => {
    reset();
    active = true;
    // A single exchange during the countdown, with priority given to the player's pair.
    for (const f of world.fighters) {
      const t = nearest(f, Infinity);
      if (!speak(f, t, 'intro')) continue;
      speak(t, f, 'intro', true);
      break;
    }
  });
  events.on('fight', () => { quiet = 0; });
  events.on('hit', ({ attacker, target, open, quiet: silent }) => {
    if (!active || silent) return;
    const pair = exchange(attacker?.def?.id, target?.def?.id)?.intro.cue;
    if (!pair) return;
    if (!met.has(pair)) {
      if (speak(attacker, target, 'firstHit')) met.add(pair);
    } else if (open) speak(attacker, target, 'counter');
    else if (attacker.combo.hits >= 3) speak(attacker, target, 'taunt');
  });
  events.on('armorLost', ({ target, by, damage }) => {
    if (!active || !by) return;
    missed.delete(by);
    const left = target.armor - damage;
    if (left > 0 && left <= target.def.armor * 0.2) speak(target, by, 'low');
  });
  events.on('taunt', (f) => { if (active) speak(f, nearest(f), 'taunt'); });
  events.on('parry', ({ by, from }) => speak(by, from, 'counter'));
  events.on('gasp', (f) => speak(f, f.credit.by, 'gasp'));
  events.on('super', (f) => { if (active) speak(nearest(f), f, 'super'); });
  events.on('ultimate', ({ by, target }) => {
    if (!active) return;
    missed.add(by);
    const toward = exchange(by.def.id, target?.def?.id) ? target : nearest(by);
    speak(toward, by, 'ultimate');
  });
  events.on('ultEnd', ({ by }) => {
    if (missed.delete(by)) speak(nearest(by), by, 'miss', true);
  });
  events.on('clashEnd', ({ by, target }) => {
    if (speak(by, target, 'clashWin', true)) speak(target, by, 'clashLoss', true);
  });
  events.on('finish', ({ by, target }) => speak(by, target, 'finish'));
  events.on('lastBlow', ({ target }) => {
    const winner = world.bout.winner;
    if (!winner) return;
    quiet = 0;
    if (speak(winner, target, 'victory')) speak(target, winner, 'defeat', true);
  });
  events.on('boutOver', reset);
}
