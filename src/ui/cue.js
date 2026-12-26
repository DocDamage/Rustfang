// The one thing to press right now, big and in the middle: breaking out of a grab, winning a clash, finishing a job.
import { CLASH } from '../config/clash.js';
import { routeFor } from '../config/encores.js';
import { GASP } from '../config/finish.js';
import { GRAB } from '../config/props.js';
import { ULTIMATES } from '../config/ultimates.js';
import { CAR } from '../core/fighter.js';
import { allied } from '../core/teams.js';
import { buttonIcon } from './button-icon.js';
import { classSetter, fill, make, textSetter } from './dom.js';

/** Somebody nearby is winding up an ultimate, and this fighter is where it will land. */
export function warned(f, world) {
  for (const by of world.fighters) {
    const s = by.super;
    if (by === f || !by.alive || !(s.wind > 0) || allied(world, by, f)) continue;
    const warn = ULTIMATES[s.on]?.warn;
    if (!warn) continue; // Some ordinary supers also have a wind-up.
    const part = s.wind / ULTIMATES.wind;
    const { text, reach = 0, spot } = warn;
    const { x, z } = spot ? s : by.body;
    const near = Math.hypot(f.body.x - x, f.body.z - z) < reach;
    if (near || s.target === f || (Array.isArray(s.hits) && s.hits.includes(f))) {
      return { text, action: '', part, beat: 'danger' };
    }
  }
  return null;
}

/** What is asked of a fighter this moment, as { text, action, part, beat }, or null. `part` fills the bar. */
function cueFor(f, world) {
  if (!f.alive) return null;
  const { tie } = f;
  if (tie.kind === 'grab' && !tie.lead) {
    return { text: 'BREAK FREE', action: 'transform', part: tie.presses / GRAB.mash, beat: 'mash' };
  }
  if (tie.kind === 'grab') {
    return { text: tie.drag ? 'DRAG / THROW' : 'THROW', action: 'heavy',
      part: (tie.until - world.time) / GRAB.time, beat: '' };
  }
  if (tie.kind === 'clash') {
    const now = world.time >= tie.cue;
    const text = tie.press ? 'LOCKED IN' : now ? 'NOW!' : tie.early ? 'TOO SOON' : 'WAIT FOR IT';
    const part = now ? (tie.until - world.time) / CLASH.answer : null;
    return { text, action: 'heavy', part, beat: now && !tie.press ? 'now' : 'wait' };
  }
  if (tie.kind) return null;
  const warning = warned(f, world);
  if (warning) return warning;
  if (f.finish.target) {
    const name = routeFor(f, f.finish.target, 0)?.name;
    return { text: name ?? 'FINISH IT', action: 'finisher', part: null, beat: 'now' };
  }
  if (f.gasp.on) {
    return { text: 'HIT SOMEBODY!', action: '', part: (f.gasp.until - world.time) / GASP.time, beat: 'danger' };
  }
  return null;
}

export function createCue(input) {
  const key = make('span', 'cue-key');
  const text = make('b');
  const bar = make('i');
  const root = fill(make('div', 'cue'), key, fill(make('div'), text, fill(make('div', 'cue-bar'), bar)));
  const setText = textSetter(text);
  const setOpen = classSetter(root, 'open');
  const setMash = classSetter(root, 'mash');
  const setDanger = classSetter(root, 'danger');
  const setWait = classSetter(root, 'wait');
  const setNow = classSetter(root, 'now');
  const setBar = classSetter(root, 'barred');
  let shown = '';

  return {
    root,
    update(f, world) {
      const cue = cueFor(f, world);
      setOpen(Boolean(cue));
      if (!cue) return;
      const hold = cue.beat === 'mash' && input.options.holdMash;
      setText(hold ? 'HOLD TO BREAK FREE' : cue.text);
      setMash(!hold && cue.beat === 'mash');
      setNow(cue.beat === 'now');
      setWait(cue.beat === 'wait');
      setDanger(cue.beat === 'danger');
      setBar(cue.part !== null);
      if (cue.part !== null) bar.style.transform = `scaleX(${Math.max(0, Math.min(1, cue.part)).toFixed(3)})`;
      const form = f.form === CAR ? 'car' : 'robot';
      // One key does both light and heavy on a keyboard, and only a plain press is asked for here.
      const action = cue.beat && cue.action === 'heavy' && input.device === 'keys' ? 'light' : cue.action;
      const now = `${action}/${form}/${input.device}/${input.padType}/${input.bindingVersion}`;
      if (now === shown) return;
      shown = now;
      key.replaceChildren(...(action ? [buttonIcon(input, form, action)] : []));
    },
  };
}
