// Street furniture, buses, lumps of wall and torn-off parts. They stand about until somebody runs into them or picks
// them up, and come back once nobody is looking.
import { CITY } from '../config/city.js';
import { CLUTTER } from '../config/clutter.js';
import { HEAVY, PROP, PROPS } from '../config/props.js';
import { createRng } from '../core/rng.js';
import { tickThrown } from '../combat/thrown.js';
import { addBlock, removeShape } from '../physics/colliders.js';
import { castSegment, groundAt } from '../physics/queries.js';
import { placeProps } from './place-props.js';
const NEAR = 7; // metres beyond which nothing can touch anything
const ground = { y: 0, slopeX: 0, slopeZ: 0 };

/** `state` is home, loose, lying, held, thrown, gone or buried, and `time` how long it has been so. */
function createItem(kind, home, id) {
  return { id, kind, spec: PROPS[kind], home, state: 'gone', time: 0, x: 0, y: -50, z: 0, px: 0, py: -50, pz: 0, vx: 0,
    vy: 0, vz: 0, yaw: 0, rate: 0, ax: 1, ay: 0, az: 0, left: 0, spray: 0, by: null, shape: null, struck: [],
    out: Infinity, // when a streetlight goes out
    tint: null, from: '', variant: null, bornAt: 0 }; // of a torn-off part: its colour, whose it was and since when it lies here
}

function put(item, x, y, z) {
  Object.assign(item, { x, y, z, px: x, py: y, pz: z });
}

export function createProps(world) {
  world.props?.leave();
  const { place, colliders, events } = world;
  place.props ??= placeProps(place);
  const rng = createRng(CLUTTER.seed + 1);
  const homes = world.bout?.setup?.traffic === false ? place.props.filter(p => p.kind !== 'bus') : place.props;
  const items = homes.map((home, i) => createItem(home.kind, home, i));
  const awake = new Set();

  function become(item, state) {
    item.state = state;
    item.time = 0;
    if (item.shape) removeShape(colliders, item.shape);
    item.shape = null;
    if (state === 'home' || state === 'buried') awake.delete(item);
    else awake.add(item);
  }

  function stand(item) {
    const { spec, home: { x, y, z, yaw } } = item;
    become(item, 'home');
    put(item, x, y, z);
    Object.assign(item, { yaw, vx: 0, vy: 0, vz: 0, rate: 0, spray: 0, by: null, left: spec.swings });
    if (!spec.solid) return;
    const [hx, high, hz] = spec.solid;
    item.shape = addBlock(colliders, { x, z, y0: y, y1: y + high, hx, hz, yaw });
    Object.assign(item.shape, { prop: item, easy: true });
  }

  /** Sends something tumbling. `state` is 'loose' for show, or 'thrown' when it should hurt. */
  function send(item, state, vx, vy, vz, by = null) {
    become(item, state);
    const speed = Math.hypot(vx, vz);
    Object.assign(item, { vx, vy, vz, by, ax: vz, ay: rng.range(-3, 3), az: -vx, rate: (3 + speed * 0.22)
      / Math.sqrt(item.spec.size), struck: [] });
    return speed;
  }

  function knock(item, b) {
    const { keep, throwUp } = CLUTTER;
    const speed = Math.hypot(b.vx, b.vz);
    send(item, 'loose', b.vx * keep + rng.range(-3, 3), throwUp + speed * rng.range(0.1, 0.3),
      b.vz * keep + rng.range(-3, 3));
    if (item.kind === 'hydrant') item.spray = CLUTTER.spray;
    events.emit('propKnock', { item, speed });
  }

  const touches = (item, b) => {
    const dx = b.x - item.x;
    const dz = b.z - item.z;
    return dx * dx + dz * dz < CLUTTER.touch ** 2 && Math.abs(b.y - item.y) < 2.4
      && Math.hypot(b.vx, b.vz) > CLUTTER.least * item.spec.size;
  };

  /** Rolls to a stop. For show only: nothing loose hurts anybody. */
  function roll(item, dt) {
    item.vy -= PROP.gravity * dt;
    const [x, z] = [item.x + item.vx * dt, item.z + item.vz * dt];
    if (castSegment(colliders, item.x, item.y + 0.6, item.z, x, item.y + 0.6, z) < 1) {
      item.vx *= -0.4;
      item.vz *= -0.4;
    } else {
      item.x = x;
      item.z = z;
    }
    item.y += item.vy * dt;
    if (item.y < CITY.water - 2) {
      gone(item);
      return;
    }
    const floor = groundAt(colliders, item.x, item.z, item.y - item.vy * dt + 0.5, 0.4, 0.2, ground).y;
    if (item.y > floor + 0.25 || item.vy > 0) return;
    item.y = floor + 0.25;
    item.vy *= -PROP.bounce;
    item.vx *= 0.6;
    item.vz *= 0.6;
    item.rate *= 0.55;
    if (item.vy < 1.4) {
      item.rate = 0;
      become(item, 'lying');
    }
  }

  function farFrom({ x, z }) {
    return world.fighters.every((f) => Math.hypot(f.body.x - x, f.body.z - z) > PROP.far);
  }

  /** Whatever its block took down with it does not come back. */
  function gone(item) {
    become(item, item.home ? 'buried' : 'gone');
    item.y = item.py = -50;
  }

  function rest(item) {
    if (world.sinking && !world.sinking.isDry(item.home?.x ?? item.x, item.home?.z ?? item.z)) {
      gone(item);
      return;
    }
    if (!item.home) {
      if (item.state === 'lying' && item.time > PROP.lasts && farFrom(item)) become(item, 'gone');
      return;
    }
    if (item.time > (item.state === 'gone' ? PROP.rebuilt : PROP.back) && farFrom(item.home)) stand(item);
  }

  const props = {
    items,
    /** Everything that is not standing where it belongs. */
    awake,
    restock(inside) {
      for (const item of items) {
        if (item.home && inside(item.home.x, item.home.z) && !['held', 'thrown', 'home'].includes(item.state)) {
          stand(item);
        }
      }
    },
    /** Removes every solid thing, before the place changes. */
    leave: () => items.forEach((item) => item.shape && removeShape(colliders, item.shape)),
    sandboxPlace(kind,x,y,z,yaw) {
      if(!PROPS[kind]||items.filter(i=>i.sandbox).length>=24)return null;
      const item=createItem(kind,{x,y,z,yaw},items.length);
      item.sandbox=true;items.push(item);stand(item);return item;
    },
    sandboxClear() {
      for(const item of items) if(item.sandbox) {
        if(item.by?.grab?.item===item) item.by.halt();
        gone(item);item.home=null;item.sandbox=false;
      }
    },
    /** A lump of wall or a torn-off part, thrown clear of whatever it came from. */
    spawn(kind, x, y, z, vx, vy, vz) {
      const spares = items.filter((item) => !item.home);
      let item = spares.find((one) => one.state === 'gone' && one.kind === kind);
      if (!item && spares.length >= PROP.spare) {
        item = spares.filter((one) => one.state === 'lying').sort((a, b) => b.time - a.time)[0];
        if (!item) return null;
        Object.assign(item, { kind, spec: PROPS[kind] });
      }
      if (!item) {
        item = createItem(kind, null, items.length);
        items.push(item);
      }
      put(item, x, y, z);
      Object.assign(item, { left: item.spec.swings, spray: 0, tint: null, from: '', variant: null, bornAt: world.time });
      send(item, 'loose', vx, vy, vz);
      return item;
    },
    /** The best thing within reach of a robot, or null. */
    nearest(f) {
      const { x, y, z } = f.body;
      const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
      let best = null;
      let bestScore = Infinity;
      for (const item of items) {
        const [dx, dz] = [item.x - x, item.z - z];
        if (Math.abs(dx) > 9 || Math.abs(dz) > 9 || Math.abs(item.y - y) > PROP.high) continue;
        if (item.state !== 'home' && item.state !== 'lying' && item.state !== 'loose') continue;
        const middle = Math.hypot(dx, dz);
        const gap = Math.max(0, middle - (item.shape ? item.spec.solid[2] * 0.9 : 0.4));
        if (gap > PROP.reach) continue;
        const facing = middle > 0.6 ? (dx * sin + dz * cos) / middle : 1;
        const score = gap + (1 - facing) * 1.6 - item.spec.size * 0.35;
        if (score >= bestScore) continue;
        best = item;
        bestScore = score;
      }
      return best;
    },
    take(item, f) {
      become(item, 'held');
      Object.assign(item, { by: f, rate: 0, spray: 0 });
    },
    send,
    /** Somebody has bolted it on. */
    use(item) {
      become(item, 'gone');
      item.y = item.py = -50;
    },
    /** Breaks something up for good. */
    smash(item) {
      if (world.bout?.mode?.rules.destructible === false) return;
      if (item.state === 'gone') return;
      const { x, y, z } = item;
      events.emit('propBreak', { item, x, y, z, large: item.spec.size >= HEAVY });
      become(item, 'gone');
      item.y = item.py = -50;
    },
    hurt(x,y,z,radius,power){
      if(power<=0)return;
      for(const item of items){
        if(!['home','lying','loose'].includes(item.state)||Math.hypot(item.x-x,item.z-z)>radius+item.spec.size
          ||Math.abs(item.y-y)>radius+2)continue;
        item.integrity=(item.integrity??Math.max(5,item.spec.size*14))-power;
        if(item.integrity<=0){this.smash(item);gone(item);}
      }
    },
    /** A car has run into something solid. Fast enough, it goes flying, and hurts whoever it meets. */
    ram(f, wall, vx, vz) {
      const item = wall.shape?.prop;
      if (!item || wall.speed < PROP.shunt) return false;
      send(item, 'thrown', vx * 1.05, 5 + wall.speed * 0.16, vz * 1.05, f);
      events.emit('propKnock', { item, speed: wall.speed, by: f });
      f.body.vx = vx * PROP.shuntKeep;
      f.body.vz = vz * PROP.shuntKeep;
      wall.hit = false;
      return true;
    },
    /** Buries whatever stands under a box, for the rest of the match. */
    clear({ x0, x1, z0, z1 }) {
      for (const item of items) {
        if (item.state === 'held' || item.state === 'gone') continue;
        if (item.x < x0 - 0.5 || item.x > x1 + 0.5 || item.z < z0 - 0.5 || item.z > z1 + 0.5) continue;
        gone(item);
      }
    },
    /** A block has let go: everything standing on it tumbles. `most` is the largest thing that does. */
    shake(inside, most = Infinity) {
      for (const item of items) {
        if (item.spec.size > most) continue;
        if ((item.state === 'home' || item.state === 'lying') && inside(item.x, item.z)) {
          send(item, 'loose', rng.range(-4, 4), rng.range(3, 9), rng.range(-4, 4));
        }
      }
    },
    tick(dt) {
      for (const item of awake) {
        Object.assign(item, { px: item.x, py: item.y, pz: item.z });
        item.time += dt;
        item.spray = Math.max(0, item.spray - dt);
        if (item.state === 'loose') roll(item, dt);
        else if (item.state === 'thrown') tickThrown(item, dt, world);
        else if (item.state === 'held') put(item, item.by.body.x, item.by.body.y, item.by.body.z);
        else rest(item);
      }
      for (const b of movers()) {
        for (const item of items) {
          if (Math.abs(item.x - b.x) > NEAR || Math.abs(item.z - b.z) > NEAR) continue;
          const still = item.state === 'home' || item.state === 'lying' || (item.state === 'loose' && item.time > 0.4);
          if (still && !item.shape && touches(item, b)) knock(item, b);
        }
      }
    },
  };

  function* movers() {
    for (const f of world.fighters) if (f.alive && Math.hypot(f.body.vx, f.body.vz) > CLUTTER.least) yield f.body;
    for (const d of world.dummies) if (d.state === 'air') yield d.body;
  }

  items.forEach(stand);
  return props;
}

/** Lumps of wall and torn-off parts come from whatever breaks. Called once, when the world is made. */
export function watchWreckage(world) {
  const rng = createRng(CLUTTER.seed + 2);
  const fling = (kind, x, y, z, vx = 0, vz = 0) => world.props.spawn(kind, x, y, z, vx + rng.range(-7, 7),
    rng.range(6, 12), vz + rng.range(-7, 7));
  const on = (name, fn) => world.events.on(name, fn);
  on('smashed', ({ box: b }) => {
    world.props.clear(b);
    fling('chunk', (b.x0 + b.x1) / 2, b.y1, (b.z0 + b.z1) / 2);
  });
  on('towerFell', ({ plan }) => {
    const { blocks, ramps } = plan.wreck;
    for (const b of [...blocks, ...ramps]) world.props.clear(b);
    for (const b of blocks.slice(0, 7)) fling('chunk', (b.x0 + b.x1) / 2, b.y1 + 1, (b.z0 + b.z1) / 2);
  });
  on('breach', ({ x, y, z, nx, nz }) => fling('chunk', x + nx * 2, y, z + nz * 2, nx * 8, nz * 8));
  on('killed', ({ target: { body: b } }) => {
    fling('door', b.x, b.y + 2, b.z);
    fling('axle', b.x, b.y + 1, b.z);
  });
}
