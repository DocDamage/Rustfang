import {fallingWalls} from './falling-walls.js';
import {mineralDust} from './mineral-dust.js';
// The basic bits every effect is made of: sparks, scrap, dust and flame. Smoke and fire are drawings that change a
// dozen times a second; scrap is solid and falls.
import {
  BoxGeometry, BufferAttribute, BufferGeometry, MeshBasicMaterial, MeshLambertMaterial, OctahedronGeometry,
  PlaneGeometry,
} from 'three';
import { EFFECTS } from '../config/effects.js';
import { MARK } from '../config/ink.js';
import { createRng } from '../core/rng.js';
import { inked } from '../render/ink/shared.js';
import { createSheet, SHEET } from './drawn-shapes.js';
import { createPool } from './pool.js';

/** Puffs swell quickly, then shrink away. */
const swell = (k) => Math.sin(Math.min(1, (1 - k) * 2.4 + 0.25) * Math.PI * 0.5) * Math.min(1, k * 2.4 + 0.25);

/** A material that shows one drawing of the sheet for each bit. */
function drawnMaterial(map) {
  const material = new MeshBasicMaterial({ map, alphaTest: 0.5 });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = `attribute float cell;\n${shader.vertexShader}`.replace('#include <uv_vertex>', `
      #include <uv_vertex>
      vMapUv = (vec2(mod(cell, ${SHEET.across.toFixed(1)}),
        ${(SHEET.down - 1).toFixed(1)} - floor(cell / ${SHEET.across.toFixed(1)})) + uv)
        / vec2(${SHEET.across.toFixed(1)}, ${SHEET.down.toFixed(1)});`);
  };
  material.customProgramCacheKey = () => 'drawn';
  return inked(material, { mark: MARK.effects, line: 0.5 });
}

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
  const map = createSheet();
  const walls=fallingWalls(scene);
  const card = () => new PlaneGeometry(1, 1);
  const { hold } = EFFECTS;
  const streaks = createPool(new OctahedronGeometry(0.5), inked(new MeshBasicMaterial(), { mark: MARK.plain, line: 0 }),
    EFFECTS.shards, { aim: 'way', shape(k, b, s) {
      const fast = Math.hypot(b.vx, b.vy, b.vz);
      s.set(b.size * 0.42 * k, b.size * 0.42 * k, b.size * (0.8 + fast * 0.11) * (0.3 + k * 0.7));
    } });
  const lumps = createPool(lump(rng), inked(new MeshLambertMaterial(), { mark: MARK.effects,line:.35 }), EFFECTS.lumps,
    { hold: hold.scrap, shape(k,b,s) {
      const scale=b.size*Math.min(1,k*6);
      s.set(scale,b.flake?scale*.09:scale*(.45+.19*(b.i%4)),scale*(.58+.22*(b.i%5)));
    } });
  const puffs = createPool(card(), drawnMaterial(map), EFFECTS.puffs, { aim: 'eye', hold: hold.smoke,
    shape: (k, b, s) => s.setScalar(b.size * 1.35 * swell(k)),
    cell: (k, b) => (k > 0.42 ? SHEET.puff : SHEET.wisp) + (b.i % SHEET.each) });
  const tongues = createPool(card(), drawnMaterial(map), EFFECTS.tongues, { aim: 'eye', hold: hold.flame,
    shape(k, b, s) {
      const big = b.size * 1.25 * Math.min(1, k * 2.6) * (0.75 + 0.35 * k);
      s.set(big * (b.frame & 1 ? 1 : -1), big * (1.1 + 0.3 * (b.frame % 3)), 1);
    },
    cell: (k, b) => SHEET.flame + (b.frame % SHEET.each) });
  const mist=new MeshBasicMaterial({map:mineralDust(),transparent:true,opacity:.9,depthWrite:false});
  const clouds=createPool(card(),mist,EFFECTS.clouds,{aim:'eye',hold:.025,
    shape(k,b,s){
      const r=b.size*2.05*(.26+Math.sqrt(1-k))*Math.min(1,k*3.4);
      s.set(r*1.19,r,1);
    }});
  for (const pool of [tongues, puffs, clouds]) pool.mesh.material.side = 2; // drawings are mirrored to vary them
  lumps.mesh.castShadow = true;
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
    },
    update(dt, camera) {
      walls.update(dt);
      for (const pool of pools) pool.update(dt, camera);
    },
  };
}
