// Which block is going under, when, and the way off it for anybody standing on it.
import { SINK } from '../config/city.js';
import { classSetter, fill, make, textSetter } from './dom.js';

const AFTER = 4; // seconds the news stays up once a block has gone
const out = { x: 0, z: 0 };

export function createSinkingNote(events) {
  const arrow = make('i', 'sinking-arrow');
  const name = make('b');
  const note = make('span');
  const left = make('strong');
  const root = fill(make('div', 'sinking'), arrow, fill(make('div'), name, note), left);
  const setOpen = classSetter(root, 'open');
  const setMine = classSetter(root, 'mine');
  const setGone = classSetter(root, 'gone');
  const setName = textSetter(name);
  const setNote = textSetter(note);
  const setLeft = textSetter(left);
  let fell = null;
  let until = 0;

  events.on('blockFalls', (block) => { fell = block; });
  events.on('bout', () => {
    fell = null;
    until = 0;
  });

  return {
    root,
    /** `me` is whoever the camera follows and `yaw` the way it looks. */
    update(world, me, yaw) {
      const { sinking } = world;
      const block = sinking?.blocks.find((b) => b.state === 'warned') ?? null;
      if (fell && !until) until = world.time + AFTER;
      if (fell && (world.time > until || block)) {
        fell = null;
        until = 0;
      }
      const about = block ?? fell;
      setOpen(Boolean(about));
      if (!about) return;
      const { x, z } = me.body;
      const mine = Boolean(block) && me.alive && sinking.at(x, z) === block;
      setGone(!block);
      setMine(mine);
      setName(about.name);
      setNote(!block ? 'is gone' : mine ? 'is sinking. Get off!' : 'is sinking');
      setLeft(block ? String(Math.max(0, Math.ceil(block.at - sinking.clock))) : '');
      root.style.setProperty('--left', block ? ((block.at - sinking.clock) / SINK.warn).toFixed(3) : '0');
      if (!mine || sinking.wayOut(x, z, out) === Infinity) return;
      arrow.style.transform = `rotate(${(yaw - Math.atan2(out.x - x, out.z - z)).toFixed(3)}rad)`;
    },
  };
}
