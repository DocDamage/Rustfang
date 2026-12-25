// Quick checks of getting about: signature gear, dodges, swings, the arena and its share codes.
import { fromText, toText } from '../arena/layouts.js';
import { PLAZA } from '../arena/plaza.js';
import { FIGHTERS } from '../config/fighters.js';
import { TRAVERSAL } from '../config/traversal.js';
import { arenaPlan } from './places.js';
import { session } from './self-test-session.js';

function gear(id) {
  const run = session({ id, z: -34 });
  run.tap('transform', 40);
  run.tap('jump', 10);
  let used = false;
  let high = 0;
  run.down('jump');
  run.wait(80, () => {
    used ||= run.f.gear.on;
    high = Math.max(high, run.f.body.y);
  });
  run.up('jump');
  run.wait(30);
  return { pass: used, detail: `${TRAVERSAL[id].label}, ${high.toFixed(1)} m up` };
}

function dodge() {
  const run = session({ z: -34 });
  run.tap('transform', 40);
  let dodged = 0;
  run.world.events.on('dodge', () => { dodged += 1; });
  for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    run.cmd.moveX = x;
    run.cmd.moveY = y;
    run.tap('shield', 50);
  }
  return { pass: dodged === 4, detail: `${dodged} of 4 directions` };
}

function loop() {
  const pieces = [{ k: 'loop', x: 5.75, y: 0, z: 0, r: 0, w: 10, h: 26 }];
  const run = session({ z: -40, place: arenaPlan({ name: 'test', spawn: [0, -40, 0], pieces }) });
  const names = [];
  run.world.events.on('stunt', ({ name }) => names.push(name));
  run.f.body.vz = 45;
  run.cmd.throttle = 1;
  run.wait(230);
  return { pass: names.includes('LOOP THE LOOP'), detail: names.join(', ') || 'no stunt' };
}

function sharing() {
  const copy = fromText(toText(PLAZA));
  const same = JSON.stringify(copy?.pieces) === JSON.stringify(fromText(toText(copy))?.pieces);
  return { pass: same && copy.pieces.length === PLAZA.pieces.length, detail: `${copy?.pieces.length} pieces` };
}

export const moveTests = () => ({
  ...Object.fromEntries(Object.keys(FIGHTERS).map((id) => [`gear_${id}`, gear(id)])),
  dodges: dodge(), loopTheLoop: loop(), shareCode: sharing(),
});
