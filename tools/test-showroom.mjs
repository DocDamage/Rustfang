import assert from 'node:assert/strict';
import { bookOf } from '../src/combat/combo-book.js';
import { PRIZES } from '../src/config/career.js';
import { FACTORY } from '../src/config/paint.js';
import { CAR_MOVES } from '../src/config/car-moves.js';
import { ALL_IDS } from '../src/config/fighters.js';
import { signOf } from '../src/config/signature.js';
import { createDemo } from '../src/showroom/demo.js';
import { library } from '../src/showroom/library.js';
import { loadLook } from '../src/vehicles/roster.js';

const { hero, world, tick, reset } = createDemo();
const events = new Set();
const attacks = new Set();
const actions = { escape: 'burstFree', patch: 'fitted', bolt: 'fitted', chase: 'chase', clash: 'clashEnd',
  plunge: 'plunge', break: 'break', gasp: 'gasp', floor: 'slam', gear: 'gear', burst: 'flip', skyway: 'flip',
  rear: 'finish', crusher: 'finish',
  super: 'super', ultimate: 'ultimate', finisher: 'finish', toll: 'finish', gun: 'bullet', horn: 'horn',
  dash: 'dash', jump: 'jump', slide: 'slide', flip: 'airFlip', spin: 'flip', drop: 'flip', scoop: 'flip' };
for (const e of new Set(Object.values(actions))) world.events.on(e, () => events.add(e));
world.events.on('carMove', ({ id }) => events.add(id));
world.events.on('swing', ({ by, move }) => { if (by === hero) attacks.add(move.id); });
let count = 0;
for (const id of ALL_IDS) {
  const { style } = await loadLook(id);
  for (const { paint } of PRIZES) {
    hero.paint = paint;
    reset(id, 'robot');
    reset(id, 'car', { key: 'transform' });
    assert.equal(hero.paint, paint);
    assert.equal(world.fighters[1].paint, FACTORY);
  }
  hero.paint = FACTORY;
  attacks.clear();
  for (const form of ['robot', 'car']) {
    reset(id, form, { key: 'transform' });
    for (let i = 0; i < 60; i++) tick();
    assert.equal(hero.form, form === 'car' ? 'robot' : 'car', id);
    const entries = library(id, form);
    assert.equal(new Set(entries.map((m) => m.key)).size, entries.length);
    for (const m of entries) {
      const where = [id, form, m.key].join(' / ');
      assert(m.name && m.input && m.note, where);
      reset(id, form, m);
      events.clear();
      const seen = new Set();
      for (let i = 0; i < m.seconds * 60; i++) {
        tick();
        seen.add(hero.sign.on);
        seen.add(hero.tie.kind);
        if (hero.climb.active) seen.add('wall');
        if (hero.swing.kind) seen.add('bar');
        if (hero.grab.item) seen.add('part');
        if (hero.arms.firedAt >= world.time - 0.05) seen.add('fired');
        assert(Number.isFinite(hero.body.x + hero.body.y + hero.body.z + hero.yaw), where);
      }
      const expected = actions[m.key];
      if (expected && !m.move) assert(events.has(expected), where);
      if (m.way) assert(events.has(CAR_MOVES[id][m.way].id), where);
      if (m.grab) assert(seen.has('grab'), where);
      if (m.socket) assert(seen.has(signOf(id, m.socket).id), where);
      if (m.weapon) assert(seen.has('fired'), where);
      if (['wall', 'bar', 'part'].includes(m.key)) assert(seen.has(m.key), where);
      count++;
    }
  }
  for (const move of bookOf(hero).all) {
    assert(style.attacks[move.id], id + ' lacks a pose for ' + move.id);
    assert(attacks.has(move.id), id + ' never performed ' + move.id);
  }
}
console.log(ALL_IDS.length, 'fighters, both transformations and', count, 'move previews passed.');
