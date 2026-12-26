// The workbench: what is being tried on, what gets kept, and what Mister Till makes of it.
import { tidyParts } from '../build/builds.js';
import { randomParts, STOCK } from '../build/builds.js';
import { hideousPaint, tidyPaint } from '../build/paint-job.js';
import { statsOf } from '../build/stats.js';
import { FIGHTER_IDS, FIGHTERS } from '../config/fighters.js';
import { DECALS, FACTORY, GRIME, PATTERNS, SPRAY } from '../config/paint.js';
import { PARTS, partsIn, SLOTS } from '../config/parts.js';
import { DEEDS, SOCKETS, SOCKET_NAMES, signOf } from '../config/signature.js';
import { createRng } from '../core/rng.js';
import { describe } from '../ui/button-icon.js';
import { createTillTalk } from './till-talk.js';

const RACK = { main: ['', ...Object.keys(SPRAY)], trim: ['', ...Object.keys(SPRAY)], pattern: Object.keys(PATTERNS),
  decal: Object.keys(DECALS), grime: GRIME.map((_, i) => i) };
const NAMES = {
  main: (v) => SPRAY[v]?.name ?? 'Factory', trim: (v) => SPRAY[v]?.name ?? 'Factory',
  pattern: (v) => PATTERNS[v].name, decal: (v) => DECALS[v], grime: (v) => GRIME[v].name,
};
const step = (list, now, by) => list[(list.indexOf(now) + by + list.length) % list.length];

/** `view` shows the machine and `act` leaves for somewhere else. */
export function createBench(match, locker, view, input, act) {
  const rng = createRng(performance.now());
  const till = createTillTalk(rng, (line) => {
    match.scenery.view.speak?.(line.time, line.how);
    match.world.events.emit('mutter', line);
  });
  let id = FIGHTER_IDS[0];
  let parts = tidyParts(STOCK);
  let paint = FACTORY;
  let robot = false;
  let sign = 'crest';
  let busy = false;

  /** Everything on the bench goes on the machine, earned or not. Only what is earned is kept. */
  function show(keep = true) {
    match.wear(id, { parts, paint, sign });
    if (keep) locker.put(id, { parts, paint, sign });
  }

  function load() {
    const saved = locker.build(id);
    parts = tidyParts(saved.parts);
    ({ paint, sign } = saved);
    show(false);
  }

  const bench = {
    view, till, screen: null, stats: [],
    get id() { return id; },
    get fighter() { return FIGHTERS[id]; },
    get at() { return locker.at(id); },
    get robot() { return robot; },
    get parts() { return parts; },
    partName: (slot) => (parts[slot] ? PARTS[parts[slot]].name : 'Factory'),
    partNote(slot) {
      const part = PARTS[parts[slot]];
      if (!part) return 'What it came with. No better, no worse.';
      const does = part.bad ? `${part.good}. ${part.bad}.` : `${part.good}.`;
      return locker.has(part.id) ? does : `${does} Not yours yet: finish somebody who is wearing one.`;
    },
    owns: (slot) => locker.has(parts[slot]),
    counted: (slot) => `${locker.count(slot, partsIn)} of ${partsIn(slot).length}`,
    total: () => locker.total,
    keptIn: () => locker.keptIn,
    paintName: (what) => NAMES[what](paint[what]),

    signName: () => signOf(id, sign)?.name ?? 'Box office',
    signLabel: () => SOCKET_NAMES[sign] ?? 'Booth',
    signNote() {
      if (!signOf(id, sign)) return 'The ticket booth includes its own fittings.';
      const { does, price, wait, turbo } = signOf(id, sign)[robot ? 'robot' : 'car'];
      const left = DEEDS[sign] - locker.deeds(id);
      const how = describe(input, robot ? 'robot' : 'car', 'signature').text;
      const cost = left > 0 ? 'Preview only. Finish ' + left + ' more with ' + FIGHTERS[id].name
        : how + ' / ' + wait + 's / ' + turbo + ' turbo';
      return cost + '. ' + does + '. ' + price + '.';
    },
    nextSign(by) {
      if (!signOf(id, sign)) return;
      sign = step(SOCKETS, sign, by);
      match.player.marks.signed = match.world.time;
      view.look(sign);
      show();
    },
    async nextFighter(by) {
      if (busy) return;
      busy = true;
      id = step(act.roster(), id, by);
      act.pick(id);
      await match.choose(id);
      load();
      busy = false;
      till.about('fighter');
      view.wake();
    },
    nextBuild(by) {
      locker.choose(id, locker.at(id) + by);
      load();
      till.about('build');
    },
    nextPart(slot, by) {
      parts[slot] = step([null, ...partsIn(slot)], parts[slot], by);
      show();
      if (parts[slot]) till.about(bench.owns(slot) ? parts[slot] : 'locked');
      view.look(slot);
    },
    nextPaint(what, by) {
      paint = tidyPaint({ ...paint, [what]: step(RACK[what], paint[what], by) });
      show();
      till.about(what);
    },
    hideous() {
      parts = tidyParts(randomParts(rng, locker.has));
      for (const slot of SLOTS) parts[slot] ??= rng.pick(partsIn(slot).filter(locker.has));
      paint = hideousPaint(rng);
      show();
      till.about('hideous');
    },
    strip() {
      parts = tidyParts(STOCK);
      paint = FACTORY;
      sign = 'crest';
      show();
      till.about('strip');
    },
    flip() {
      robot = !robot;
      view.flip(robot);
      till.about(robot ? 'robot' : 'car');
    },
    test: act.test, fight: act.fight, leave: act.leave,
    statsNow: () => statsOf(id, parts, bench.stats),

    async open(back) {
      id = match.player.def.id;
      load();
      view.open(robot);
      till.about(back ? 'back' : 'hello', true);
      bench.screen.open();
    },
    close() {
      view.close();
      till.hush();
      bench.screen.close();
    },
    update(dt) {
      view.update(input, dt);
      till.update(dt);
      if (!busy) bench.screen.update(dt);
    },
  };
  return bench;
}
