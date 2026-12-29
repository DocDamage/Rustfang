import {fallingWalls} from './falling-walls.js';
import {phase,vapor} from './vapor.js';
import {
  BoxGeometry, BufferAttribute, BufferGeometry, MeshBasicMaterial, MeshLambertMaterial, OctahedronGeometry,
  PlaneGeometry,
} from 'three';
import { EFFECTS } from '../config/effects.js';
import { MARK } from '../config/ink.js';
import { createRng } from '../core/rng.js';
import { inked } from '../render/ink/shared.js';
import { createPool } from './pool.js';

/** Puffs swell quickly, then shrink away. */
const swell = (k) => Math.sin(Math.min(1, (1 - k) * 2.4 + 0.25) * Math.PI * 0.5) * Math.min(1, k * 2.4 + 0.25);

/** A lump of broken something: a box with its corners knocked about. */
function lump(rng) {
  const geo = new BoxGeometry(1, 1, 1).toNonIndexed();
  const at = geo.attributes.position;
  const corners = new Map();
  for (let i = 0; i < at.count; i++) {
    const key = [at.getX(i), at.getY(i), at.getZ(i)].join();
    if (!corners.has(key)) corners.set(key, [0, 0, 0].map(() => rng.range(-0.24, 0.24)));
    const [x, y, z] = corners.get(key);
    at.setXYZ(i, at.getX(i) + x, at.getY(i) * 0.72 + y, at.getZ(i) + z);
  }
  geo.computeVertexNormals();
  const plain = new BufferGeometry();
  plain.setAttribute('position', new BufferAttribute(at.array, 3));
  plain.setAttribute('normal', geo.attributes.normal);
  return plain;
}

export function createKit(scene) {
  const rng = createRng(31); // looks only, so it stays apart from the match's own random numbers
  const walls=fallingWalls(scene);
  const card = () => new PlaneGeometry(1, 1);
  const { hold } = EFFECTS;
  const sparks=inked(new MeshBasicMaterial(),{mark:MARK.plain,line:0});
  const streaks = createPool(new OctahedronGeometry(0.5), sparks,
    EFFECTS.shards, { aim: 'way', shape(k, b, s) {
      const fast = Math.hypot(b.vx, b.vy, b.vz);
      s.set(b.size * 0.42 * k, b.size * 0.42 * k, b.size * (0.8 + fast * 0.11) * (0.3 + k * 0.7));
    } });
  const lumps = createPool(lump(rng), inked(new MeshLambertMaterial(), { mark: MARK.effects,line:.35 }), EFFECTS.lumps,
    { hold: hold.scrap, shape(k,b,s) {
      const scale=b.size*Math.min(1,k*6);
      s.set(scale,b.flake?scale*.09:scale*(.45+.19*(b.i%4)),scale*(.58+.22*(b.i%5)));
    } });
  const puffs=createPool(card(),vapor(),EFFECTS.puffs,{aim:'eye',hold:.02,cell:phase,
    shape:(k,b,s)=>s.setScalar(b.size*1.78*swell(k))});
  const tongues=createPool(card(),vapor(true),EFFECTS.tongues,{aim:'eye',hold:.016,
    cell:(k,b)=>b.driverPlume?-phase(k,b):phase(k,b),
    shape(k,b,s){
      const big=b.size*.97*Math.min(1,k*2.6)*(.75+.35*k);
      if(b.driverPlume)s.set(big*2.7,big*.88,1);
      else s.set(big,big*(1.16+.47*(1-k)),1);
    }});
  const clouds=createPool(card(),vapor(),EFFECTS.clouds,{aim:'eye',hold:.025,cell:phase,
    shape(k,b,s){
      const r=b.size*2.25*(.26+Math.sqrt(1-k))*Math.min(1,k*3.4);
      s.set(r*1.19,r,1);
    }});
  streaks.mesh.material.color.multiplyScalar(3.4);
  lumps.mesh.castShadow = true;
  lumps.mesh.receiveShadow = true;
  const pools = [streaks, lumps, puffs, tongues, clouds];
  scene.add(...pools.map((pool) => pool.mesh));

  return {
    rng,
    walls:walls.release,
    sparks(n, x, y, z, dx, dy, dz, speed, hex, size = 0.24) {
      for (let i = 0; i < n; i++) {
        const b = streaks.take(rng.next() < 0.4 ? EFFECTS.hotSpark : hex, x, y, z, size * rng.range(0.6, 1.4),
          rng.range(0.18, 0.5));
        b.vx = (dx + rng.range(-0.8, 0.8)) * speed;
        b.vy = (dy + rng.range(-0.3, 0.9)) * speed;
        b.vz = (dz + rng.range(-0.8, 0.8)) * speed;
        b.gravity = 34;
      }
    },
    chunks(n, x, y, z, colors, speed, floor) {
      for (let i = 0; i < n; i++) {
        const b = lumps.take(rng.pick(colors), x, y, z, rng.range(0.22, 0.62), rng.range(0.8, 1.7));
        b.vx = rng.range(-1, 1) * speed;
        b.vy = rng.range(0.4, 1.3) * speed;
        b.vz = rng.range(-1, 1) * speed;
        b.flake=colors===EFFECTS.glass;
        b.restitution=b.flake?.31:.16;
        if(!b.flake){
          b.size*=1.32;
          b.vy*=.77;
          b.life=b.span=Math.max(b.span,1.8);
        }
        b.gravity = 22;
        b.floor = floor + 0.15;
        b.spin = rng.range(-14, 14);
        b.ax = rng.range(-1, 1);
        b.az = Math.sqrt(1 - b.ax * b.ax);
      }
    },
    dust(n, x, y, z, speed, size, hex = EFFECTS.dust) {
      for (let i = 0; i < n; i++) {
        const angle = rng.range(0, Math.PI * 2);
        const b = puffs.take(hex, x, y + 0.2, z, size * rng.range(0.6, 1.3), rng.range(0.35, 0.75));
        b.vx = Math.sin(angle) * speed * rng.range(0.5, 1.1);
        b.vz = Math.cos(angle) * speed * rng.range(0.5, 1.1);
        b.vy = rng.range(0.4, 2.4);
        b.drag = 4;
        b.turn = rng.range(-0.5, 0.5);
        b.spin = rng.range(-1, 1);
      }
    },
    /** One puff sent a chosen way, for exhaust and downwash. */
    jet(x, y, z, vx, vy, vz, size, hex, span = 0.4, gravity = 0) {
      const b = puffs.take(hex, x, y, z, size * rng.range(0.7, 1.3), span * rng.range(0.7, 1.2));
      Object.assign(b, { vx: vx + rng.range(-1.5, 1.5), vy: vy + rng.range(-1, 1), vz: vz + rng.range(-1.5, 1.5) });
      b.drag = gravity ? 0.4 : 3;
      b.gravity = gravity;
    },
    /** A big slow billow of dust, for things falling down. */
    cloud(x, y, z, size, span, vx = 0, vz = 0, hex = EFFECTS.dust) {
      const b = clouds.take(hex, x, y, z, size * rng.range(0.7, 1.3), span * rng.range(0.7, 1.3));
      Object.assign(b, { vx, vy: rng.range(0.6, 3), vz, drag: 0.9, turn: rng.range(-0.4, 0.4),
        spin: rng.range(-0.3, 0.3) });
    },
    /** A lick of flame that climbs and dies. */
    flame(x, y, z, size, span, vx = 0, vz = 0) {
      const b = tongues.take(0xffffff, x, y, z, size * rng.range(0.6, 1.3), span * rng.range(0.6, 1.2));
      Object.assign(b, { vx, vy: rng.range(1.5, 5), vz, gravity: -6, turn: rng.range(-0.25, 0.25), spin: 0 });
      b.visualShot=null;b.driverPlume=false;
      return b;
    },
    update(dt, camera) {
      walls.update(dt);
      for (const pool of pools) pool.update(dt, camera);
    },
  };
}
