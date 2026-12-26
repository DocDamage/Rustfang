import { castSegment } from '../physics/queries.js';
import { PART_IDS } from '../config/parts.js';
import { putOn } from '../build/dress.js';
import { activeCinema, bossCue } from './boss-cinema.js';
import { nextBoss, tickBoss } from './bosses.js';
import { patrolKill, tickPatrol } from './patrol.js';
import { BOUT } from '../config/bout.js';
import { ACT } from '../core/input/actions.js';
import { allied, award, distance, forceForm, ranking, record } from './state.js';

const near = (a, b, reach = 9) => distance(a, b) < reach && Math.abs(a.y - b.y) < 9;
const active = (world) => world.fighters.filter(f => f.alive);
const teamWinner = (world, team) => ranking(world).find(f => record(world, f).team === team);
const score = (world, f) => record(world, f).score;
const timed = new Set(['race', 'drift', 'stunt', 'height', 'demolition',
  'territory', 'core', 'ball', 'salvage', 'extraction']);

export function onKill(world, target, by, finish) {
  const m = world.bout.mode, r = m.rules, s = record(world, target);
  if (by && by !== target && !allied(target, by, world)
    && ['drift', 'stunt', 'height', 'demolition', 'elimination', 'ring', 'juggernaut']
      .includes(r.objective)) award(world, by, 100);
  for (const c of m.cores) if (c.carrier === target) {
    c.carrier = null; c.dropped = { x: target.body.x, y: target.body.y, z: target.body.z };
  }
  s.cargo = 0;
  if (r.objective === 'patrol') return patrolKill(world,m,target,by,finish);
  if (r.objective === 'roam') { target.lives = 99; return; }
  if (timed.has(r.objective)) {
    if (target.lives <= 0) {
      world.events.emit('out', target);
      world.bout.order.push(target);
      world.bout.left = world.fighters.filter(f => f.lives > 0).length;
      if (world.bout.left === 0 || (world.fighters.length > 1 && world.bout.left <= 1)) {
        finish(world.fighters.find(f => f.lives > 0) ?? ranking(world)[0], 'Last machine standing');
      }
    }
    return;
  }
  if (r.objective === 'convoy' && target === m.convoy) return finish(teamWinner(world, 1), 'Convoy destroyed');
  if (r.objective === 'waves') {
    if (target === world.hero && target.lives <= 0) {
      if(m.boss)bossCue(world,m.boss,'defeat');
      return finish(by ?? world.fighters[1], 'Machine lost');
    }
    if (target !== world.hero && world.fighters.slice(1).every(f => !f.alive)) {
      if(m.boss) {
        world.events.emit('bossDefeated',{id:m.boss.spec.id,by});
        bossCue(world,m.boss,m.wave>=r.goal?'victory':'wreck');
      }
      if (m.wave >= r.goal) return finish(world.hero, 'All waves cleared');
      m.waveWait = world.time + BOUT.back;
    }
    return;
  }
  if (r.objective === 'juggernaut' && target === world.hero) return finish(by ?? world.fighters[1], 'Champion wrecked');
  if (target.lives > 0) return;
  world.events.emit('out', target);
  world.bout.order.push(target);
  world.bout.left = world.fighters.filter(f => f.lives > 0).length;
  const left = world.fighters.filter(f => f.lives > 0);
  if (r.teams || r.objective === 'juggernaut') {
    if (new Set(left.map(f => record(world, f).team)).size <= 1) finish(left[0] ?? target, 'Team victorious');
  } else if (left.length <= 1) finish(left[0] ?? target, 'Last machine standing');
}

function race(world, m, f, finish) {
  const s = record(world, f), n = m.points.length;
  const gate=m.points[s.checkpoint % n];
  if (!near(f.body, gate, gate.width ?? 9)) return;
  s.checkpoint++;
  s.score = s.checkpoint;
  if (s.checkpoint % n === 0) { s.lastLap = m.elapsed-s.lapAt; s.bestLap=Math.min(s.bestLap,s.lastLap);
    s.lapAt=m.elapsed; }
  if (s.checkpoint >= n * m.rules.goal) finish(f, 'Finish line');
}
function core(world, m, f, finish) {
  const s = record(world, f), own = m.cores[s.team], enemy = m.cores[1 - s.team];
  if (!own || !enemy) return;
  if (own.dropped && near(f.body, own.dropped)) own.dropped = null;
  if (!enemy.carrier && near(f.body, enemy.dropped ?? enemy.home)) {
    enemy.carrier = f; enemy.dropped = null;
  }
  if (enemy.carrier === f && !own.carrier && !own.dropped && near(f.body, own.home)) {
    enemy.carrier = null;
    award(world, f, 1, true);
    if (m.scores[s.team] >= m.rules.goal) finish(f, 'Core capture victory');
  }
}
function territory(world, m, dt, finish) {
  for (const [i, z] of m.zones.entries()) {
    if (m.rules.id === 'king' && i !== 0) continue;
    const occupants = active(world).filter(f => near(f.body, z, 12));
    const teams = new Set(occupants.map(f => record(world, f).team));
    if (teams.size !== 1) continue;
    z.owner = record(world, occupants[0]).team;
    award(world, occupants[0], dt, true);
    if (m.scores[z.owner] >= m.rules.goal) finish(occupants[0], 'Territory secured');
  }
}
function ball(world, m, dt, finish) {
  const b = m.ball;
  for (const f of active(world)) {
    const p = f.body, d = distance(b, p);
    if (d > 4 || Math.abs(p.y - b.y) > 4) continue;
    const speed = Math.hypot(p.vx, p.vz);
    b.vx += (b.x - p.x) / Math.max(1, d) * (speed + 4) * dt * 12;
    b.vz += (b.z - p.z) / Math.max(1, d) * (speed + 4) * dt * 12;
  }
  const x=b.x+b.vx*dt,z=b.z+b.vz*dt;
  if (castSegment(world.colliders,b.x,b.y+2,b.z,x,b.y+2,z)<1) {b.vx*=-.65;b.vz*=-.65;}
  else {b.x=x;b.z=z;}
  b.vx *= Math.pow(0.55, dt); b.vz *= Math.pow(0.55, dt);
  if (distance(b, m.center) > m.ring) {
    Object.assign(b, m.center, { vx: 0, vz: 0 });
  }
  for (let team = 0; team < 2; team++) if (near(b, m.cores[team].home, 8)) {
    const f = teamWinner(world, 1 - team);
    if (!f) continue;
    award(world, f, 1, true);
    Object.assign(b, m.center, { vx: 0, vz: 0 });
    if (m.scores[1 - team] >= m.rules.goal) finish(f, 'Motorball victory');
  }
}
function salvage(world, m, f, finish) {
  const s = record(world, f);
  for (const c of m.caches) if (c.cooldown <= m.elapsed && near(f.body, c, 6)) {
    c.cooldown = m.elapsed + 20;
    s.cargo++;
    s.score += 1;
    if (m.rules.evolve) {
      const available=PART_IDS.filter(id=>!Object.values(f.fit).includes(id));
      if (available.length) putOn(f,available[(s.cargo-1)%available.length]);
      f.turbo.value += 10;
      f.armor = Math.min(f.def.armor, f.armor + 50);
      f.super.charge = Math.min(1, f.super.charge + 0.3);
    }
  }
  if (s.cargo >= m.rules.goal && (m.rules.objective === 'salvage' || near(f.body, m.center, 10))) {
    finish(f, m.rules.evolve ? 'Evolution complete' : 'Salvage extracted');
  }
}
export function tickObjectives(world, dt, finish) {
  const m = world.bout.mode, r = m.rules;
  m.elapsed += dt;
  if (r.minutes && m.elapsed >= r.minutes * 60) {
    const winner = ['convoy', 'waves','patrol'].includes(r.objective) ? world.fighters[1]
      : r.objective === 'juggernaut' ? world.hero : ranking(world)[0];
    return finish(winner, 'Time expired');
  }
  if (r.form === 'roulette' && m.elapsed >= m.nextFlip) {
    m.nextFlip += 20;
    active(world).forEach(f => { if (!f.tie.kind) forceForm(f, f.form === 'car' ? 'robot' : 'car'); });
  }
  if (r.objective === 'waves' && m.waveWait && world.time >= m.waveWait) {
    m.wave++; m.waveWait = 0;
    if (r.boss) nextBoss(world,m);
    for (const f of world.fighters.slice(1)) { f.lives = 1; f.backAt = world.time; }
  }
  if (m.boss) tickBoss(world,m);
  if (m.patrol) tickPatrol(world,m,dt,finish);
  if (r.objective === 'territory') territory(world, m, dt, finish);
  if (r.objective === 'ball') ball(world, m, dt, finish);
  for (const f of active(world)) {
    if (world.bout.phase !== 'fight') break;
    const s = record(world, f);
    switch (r.objective) {
      case 'race': race(world, m, f, finish); break;
      case 'convoy': if (f === m.convoy) race(world, m, f, () => finish(world.hero, 'Convoy delivered')); break;
      case 'core': core(world, m, f, finish); break;
      case 'drift': if (f.car.drifting) s.score += Math.hypot(f.body.vx, f.body.vz) * dt; break;
      case 'height': if(f.body.grounded) s.score += Math.max(0, f.body.y - m.center.y - 4) * dt * 0.25; break;
      case 'ring': {
        const radius = Math.max(14, m.ring - (r.shrink ? m.elapsed * 0.65 : 0));
        if (distance(f.body, m.center) > radius) f.wreck(null, 'apart');
        break;
      }
      case 'salvage': case 'extraction': salvage(world, m, f, finish); break;
    }
    if (!r.minutes && ['drift', 'stunt', 'demolition', 'height'].includes(r.objective) && s.score >= r.goal)
      finish(f, 'Score goal reached');
    if (r.overclock && !f.super.on) f.super.charge = Math.min(1, f.super.charge + dt * 0.3);
  }
}

export function watchObjectives(world) {
  const eventScore = (type, points, objectives) => world.events.on(type, ({ by, score = points }) => {
    if (world.bout?.phase === 'fight' && objectives.includes(world.bout.mode?.rules.objective)) award(world, by, score);
  });
  eventScore('stunt', 100, ['stunt', 'drift']);
  eventScore('smashed', 100, ['demolition', 'stunt']);
  eventScore('punch', 30, ['demolition']);
  eventScore('propKnock', 10, ['demolition', 'stunt']);
  world.events.on('flip', f => { const s = record(world, f); if (s) s.flips++; });
}
export function filterCommand(world, f, cmd) {
  const s = record(world, f);
  if (!s) return cmd;
  const r = world.bout.mode.rules;
  if (activeCinema(world) || world.bout.mode.boss?.f === f && ['windup','recover'].includes(world.bout.mode.boss.state))
    return { ...cmd,
    moveX:0, moveY:0, throttle:0, brake:1, held:0, pressed:0, released:0 };
  let remove = 0;
  if (s.lock && !f.driver || r.form === 'roulette' || r.form === 'limited' && s.flips >= 1) remove |= ACT.transform;
  if (!r.supers) remove |= ACT.super | ACT.ultimate;
  return remove ? { ...cmd, held: cmd.held & ~remove, pressed: cmd.pressed & ~remove,
    released: cmd.released & ~remove } : cmd;
}
export function objectiveFor(world, f) {
  const m = world.bout?.mode, s = record(world, f);
  if (!s) return null;
  switch (m.rules.objective) {
    case 'patrol': return f!==world.hero ? null : m.patrol.kind==='intercept'
      ? world.fighters.slice(1).filter(v=>v.alive)
        .sort((a,b)=>distance(a.body,f.body)-distance(b.body,f.body))[0]?.body
      : m.patrol.target;
    case 'race': return m.points[s.checkpoint % m.points.length];
    case 'convoy': return f === m.convoy ? m.points[s.checkpoint % m.points.length] : null;
    case 'ball': return m.ball;
    case 'core': return m.cores[1 - s.team]?.carrier === f ? m.cores[s.team].home
      : m.cores[1 - s.team]?.carrier?.body ?? m.cores[1 - s.team]?.dropped ?? m.cores[1 - s.team]?.home;
    case 'territory': return m.zones[m.rules.id === 'king' ? 0 : s.team % m.zones.length];
    case 'salvage': case 'extraction': return s.cargo >= m.rules.goal ? m.center
      : m.caches.filter(c => c.cooldown <= m.elapsed).sort((a,b) => distance(a,f.body)-distance(b,f.body))[0];
    default: return null;
  }
}
