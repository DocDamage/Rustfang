import { EVENTS, SHOW } from '../../config/spectacle.js';
import { actorPool, retire, sendIn, tickActors } from './visitors.js';
import { breakNode, damageNode, impact, structures } from './structures.js';
import { tickRace, watchRace } from './scoring.js';

const failures = { loop_breaker: 'loop', track_collapse: 'bridge', arena_collapse: 'stand' };
const specials = { Jousting: 'joust', 'Chariot competition': 'chariot_race',
  'Gladiator survival': 'gladiator_rebellion',
  'Destruction derby': 'the_derby' };

export function tournament(world) {
  const layout = world.place.show;
  if (!layout) return null;
  const { mode, rome } = layout;
  const table = rome ? EVENTS.rome : EVENTS.prix;
  const ids = Object.keys(table).filter((id) => id !== 'joust');
  const show = {
    clock: 0, event: '', warning: '', table, next: SHOW.start, until: 0, actors: actorPool(world),
    enabled: !['Last machine standing', 'Time trial'].includes(mode), scores: new Map(), mode,
    index: world.rng.pick(ids.map((_, i) => i)), hazards: new Map(), waves: 0, target: null,
  };

  return show;
}

export function announce(world, id) {
  const s = world.show;
  if (!s || s.warning || s.event || !Object.hasOwn(s.table, id)) return false;
  const role = failures[id];
  s.target = role ? world.place.show.nodes.find((n) => n.role === role && n.active) : null;
  if (role && !s.target) return false;
  s.warning = id;
  s.until = s.clock + SHOW.warning;
  world.events.emit('arenaWarning', { label: s.table[id][0], node: s.target });
  return true;
}

function begin(world, s) {
  s.event = s.warning;
  s.warning = '';
  s.until = s.clock + SHOW.duration;
  s.waves++;
  const [label, ...cast] = s.table[s.event];
  world.events.emit('arenaStart', { id: s.event, label });
  if (s.target) breakNode(world, s.target);
  if (s.event === 'weapon_offering') {
    for (const p of world.pickups) if (!p.health) p.wait = 0;
    for (const x of [-15, 15]) world.props.spawn('lamp', x, 9, 10, 0, 2, 0);
  }
  cast.forEach((kind, i) => sendIn(world, s, kind, i));
}

export function cancelEvent(world) {
  const s = world.show;
  if (!s) return;
  const id = s.event || s.warning;
  s.event = s.warning = '';
  s.next = s.clock + (s.mode === 'Environmental chaos' ? 2 : SHOW.rest);
  s.target = null;
  for (const a of s.actors) retire(world, a);
  if (id) world.events.emit('arenaEnd', { id });
}

function hazards(world, s, dt) {
  const cycle = s.clock % SHOW.period;
  const rome = world.place.show.rome;
  for (const f of world.fighters) {
    const b = f.body;
    if (!f.alive) continue;
    if (s.event === 'dirt_storm' && b.grounded && f.form === 'car') {
      const slide = (b.vx * Math.cos(f.yaw) - b.vz * Math.sin(f.yaw)) * dt * 2;
      b.vx += Math.cos(f.yaw) * slide;
      b.vz -= Math.sin(f.yaw) * slide;
    }
    if (s.event === 'full_throttle' && b.grounded && Math.abs(Math.abs(b.z) - 200) < 20
      && Math.abs(b.x) < 103 && Math.abs(b.vx) < 66) b.vx += Math.sign(b.vx || b.z) * 42 * dt;
    if (!s.enabled || cycle < 9 || cycle > 11 || (s.hazards.get(f) ?? 0) > s.clock) continue;
    const x = Math.abs(b.x);
    const z = Math.abs(b.z);
    const sharp = rome && Math.abs(b.y - 8) < 1.6 && x < 6 && Math.abs(z - 23) < 3;
    const hot = rome && Math.abs(b.y - 8) < 2 && Math.abs(x - 34) < 3 && z < 3;
    const load = !rome && Math.abs(x - 86) < 3 && Math.abs(b.z - 16 - Math.sin(s.clock) * 10) < 4;
    if (sharp || hot || (load && b.y < 4)) {
      impact(world, f, b.x, b.z, hot ? 7 : 12, !hot);
      s.hazards.set(f, s.clock + 2.5);
    }
  }
}

export function tickShow(world, dt) {
  const s = world.show;
  if (!s || world.calm || (world.bout && world.bout.phase !== 'fight')) return;
  s.clock += dt;
  if (s.enabled && !s.event && !s.warning && s.clock >= s.next) {
    const ids = Object.keys(s.table).filter((id) => id !== 'joust');
    const key = specials[s.mode];
    const next = Object.hasOwn(s.table, key) ? key : ids[s.index++ % ids.length];
    if (!announce(world, next)) s.next = s.clock + 1;
  }
  if (s.warning && s.clock >= s.until) begin(world, s);
  if (s.event && s.clock >= s.until) cancelEvent(world);
  structures(world, dt, s);
  hazards(world, s, dt);
  tickActors(world, s, dt);
  tickRace(world, s, dt);
}

export function watchShow(world) {
  watchRace(world);
  world.events.on('blast', ({ x, y, z, size, by }) => {
    if (!world.show) return;
    for (const node of world.place.show.nodes) {
      const p = node.part.piece;
      if (Math.hypot(x - p.x, z - p.z, y - p.y) < size + 4) damageNode(world, node, size * 4, by);
    }
    for (const a of world.show.actors) {
      if (a.active && Math.hypot(x - a.body.x, z - a.body.z) < size + 8) a.panic = 1.7;
    }
  });
  world.events.on('scar', ({ x, y, z, radius, power, by }) => {
    if (!world.show || !Number.isFinite(power)) return;
    for (const n of world.place.show.nodes) {
      const p = n.part.piece;
      if (Math.hypot(x - p.x, z - p.z) < radius + 3 && y < p.y + p.h + 2) damageNode(world, n, power, by);
    }
  });
}
