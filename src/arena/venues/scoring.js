import { SHOW, raceMode, pointMode } from '../../config/spectacle.js';

export function pointsOf(show, f) {
  const r = show.scores.get(f);
  return (r?.points ?? 0) + (pointMode(show.mode) ? (f.kills ?? 0) * 100 : 0);
}

export function raceState(f, course) {
  let nearest = 0;
  let best = Infinity;
  for (const [i, p] of course.entries()) {
    const d = Math.hypot(p.x - f.body.x, p.z - f.body.z);
    if (d < best) [nearest, best] = [i, d];
  }
  return { points: 0, streak: 0, last: -10, invalid: false, pending: 0, drift: 0, wall: 0, distance: 0,
    checkpoint: (nearest + 1) % course.length, cleared: 0, laps: 0, lapStart: 0, best: Infinity };
}

function bank(world, f, score, name) {
  const s = world.show;
  const r = s?.scores.get(f);
  if (!r || r.invalid || score <= 0) return;
  r.streak = s.clock - r.last > SHOW.combo ? 1 : Math.min(4, r.streak + 1);
  const earned = Math.round(score * r.streak * (s.event === 'big_air' ? 2 : 1));
  r.points += earned;
  r.last = s.clock;
  world.events.emit('banked', { by: f, name, earned });
}

export function watchRace(world) {
  const { events } = world;
  events.on('stunt', ({ by, score, name }) => {
    const r = world.show?.scores.get(by);
    if (r && by.body.ride.on) r.pending += score;
    else if (r && by.body.grounded) bank(world, by, score, name);
  });
  events.on('crash', (f) => {
    const r = world.show?.scores.get(f);
    if (r) Object.assign(r, { invalid: true, streak: 0, last: -10, pending: 0, drift: 0 });
  });
  events.on('arenaBreak', ({ by }) => {
    if (!by || !world.show) return;
    const r = world.show.scores.get(by);
    if (!r) return;
    if (world.show.mode === 'Destruction derby') bank(world, by, 300, 'Wreck');
    else if (!by.body.grounded) r.pending += 240;
  });
  events.on('nearMiss', (f) => {
    const r = world.show?.scores.get(f);
    if (r) r.pending += 90;
  });
  events.on('hit', ({ attacker, target }) => {
    const r = world.show?.scores.get(attacker);
    if (!r) return;
    if (!attacker.body.grounded) r.pending += 125;
    if (target.isDummy && target.armor <= 0) bank(world, attacker, 150, 'Gladiator');
  });
}

function stunt(world, f, r, dt) {
  const b = f.body;
  if (!b.grounded || b.ride.on) {
    r.distance += Math.hypot(b.vx, b.vz) * dt;
    if (b.ride.on && b.ride.ny < 0.4) r.wall += dt;
    if (f.climb.active || f.swing.kind || !f.alive) r.invalid = true;
    return;
  }
  const speed = Math.hypot(b.vx, b.vz);
  if (r.distance > 32) r.pending += r.distance * 4;
  if (r.wall > 0.35) r.pending += 240;
  r.distance = r.wall = 0;
  if (f.car.drifting && speed > 10) r.drift += dt;
  else {
    if (r.drift > SHOW.drift) r.pending += r.drift * 160;
    r.drift = 0;
  }
  if (r.pending && f.state === 'ok') bank(world, f, r.pending, 'Clean landing');
  r.pending = 0;
  if (!b.wall.hit && f.state === 'ok') r.invalid = false;
  if (world.show.clock - r.last > SHOW.combo) r.streak = 0;
}

export function tickRace(world, show, dt) {
  const { course } = world.place.show;
  for (const f of world.fighters) {
    let r = show.scores.get(f);
    if (!r) {
      r = raceState(f, course);
      show.scores.set(f, r);
    }
    if (!f.alive) {
      r.invalid = true;
      continue;
    }
    stunt(world, f, r, dt);
    const p = course[r.checkpoint];
    if (!f.body.grounded) continue;
    const dx = f.body.x - p.x;
    const dz = f.body.z - p.z;
    if (p.yaw === undefined) {
      if (Math.hypot(dx, dz) > 13) continue;
    } else {
      const along = dx * Math.sin(p.yaw) + dz * Math.cos(p.yaw);
      const across = dx * Math.cos(p.yaw) - dz * Math.sin(p.yaw);
      if (Math.abs(along) > 7 || Math.abs(across) > 21) continue;
    }
    r.checkpoint = (r.checkpoint + 1) % course.length;
    r.cleared++;
    if (r.cleared % course.length === 0) {
      r.laps++;
      r.best = Math.min(r.best, show.clock - r.lapStart);
      r.lapStart = show.clock;
      world.events.emit('lap', { by: f, time: r.best });
    }
  }
  if (!world.bout || world.bout.phase !== 'fight') return;
  const timed = pointMode(show.mode);
  const racing = raceMode(show.mode);
  if (!timed && !racing) return;
  if (show.clock < SHOW.trial && (!racing
    || !world.fighters.some((f) => show.scores.get(f).laps >= SHOW.rounds))) return;
  const score = (f) => racing ? show.scores.get(f).cleared : pointsOf(show, f);
  const order = [...world.fighters].sort((a, b) => score(a) - score(b) || a.lives - b.lives
    || a.armor / a.def.armor - b.armor / b.def.armor);
  const winner = order.at(-1);
  order.pop();
  Object.assign(world.bout, { order, winner, scored: true, phase: 'ending', clock: 0 });
}
