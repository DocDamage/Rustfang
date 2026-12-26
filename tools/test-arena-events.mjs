import { COLOSSEUM, VENUES, venue } from '../src/arena/venues.js';
import { announce, cancelEvent } from '../src/arena/venues/director.js';
import { EVENTS, SHOW } from '../src/config/spectacle.js';
import { setPlace } from '../src/core/sim.js';
import { createRun, createReport } from './harness.mjs';

const { check, finish } = createReport('arena events');
for (const name of VENUES) {
  const ids = Object.keys(name === COLOSSEUM ? EVENTS.rome : EVENTS.prix);
  for (const id of ids) {
    const run = createRun({ place: venue(name), seed: 23 });
    const { world: w } = run;
    const { show: s } = w;
    check(id + ' warns once', announce(w, id) && !announce(w, id) && !s.event);
    run.wait(SHOW.warning + 0.2);
    check(id + ' begins', s.event === id);
    const active = s.actors.filter((a) => a.active);
    check(id + ' cast arrives', active.length === s.table[id].length - 1, active.map((a) => a.kind).join());
    check(id + ' no spawn in fighters', active.every(({ body: b }) =>
      Math.hypot(b.x - run.f.body.x, b.z - run.f.body.z) > 3));
    run.wait(SHOW.duration);
    check(id + ' resolves', !s.event && s.actors.every((a) => !a.active) && w.targets.length === w.dummies.length);
    announce(w, ids[0]);
    cancelEvent(w);
    check(id + ' cancels', !s.warning && !s.event);
    setPlace(w, venue(name, 'Last machine standing'));
    run.wait(9);
    check('plain match stays quiet', !w.show.event && !w.show.warning);
  }
  const sample = () => {
    const run = createRun({ place: venue(name), seed: 12 });
    run.wait(13);
    const { event, actors } = run.world.show;
    return [event, ...actors.map((a) => a.body.x)].join();
  };
  check(name + ' replays from a seed', sample() === sample());
}
finish();
