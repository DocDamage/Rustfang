// The radar: a round map that turns with the camera. It shows everyone still fighting, what can be picked up, and
// where not to be.
import { allied } from '../core/teams.js';
import { raceMode } from '../config/spectacle.js';
import { CITY } from '../config/city.js';
import { css } from './dom.js';

const REACH = 78; // metres from the middle to the edge
const SIZE = 168;
const MAP = 512;
const DEFAULT_SPAN = 312;
const LEVEL = 7; // metres above or below that earn an arrow
const WALL = '#4b4552';
const WATER = '#050409';
const DOOMED = '#e02a2a77';
const EVERY = 2; // drawn every second frame

export function createRadar(events) {
  let span = DEFAULT_SPAN;
  const canvas = document.createElement('canvas');
  canvas.className = 'radar';
  const dense = Math.min(2, globalThis.devicePixelRatio || 1);
  canvas.width = SIZE * dense;
  canvas.height = SIZE * dense;
  const pen = canvas.getContext('2d');
  const map = document.createElement('canvas');
  map.width = MAP;
  map.height = MAP;
  let mapped = null, originX = 0, originZ = 0;
  let sunk = 0;
  events.on('blockFalls', () => { sunk += 1; });
  let frame = 0;

  /** Walls seen from above, drawn once and again whenever some of them have gone. */
  function drawMap(world) {
    const ink = map.getContext('2d');
    const scale = MAP / span;
    ink.setTransform(1, 0, 0, 1, 0, 0);
    ink.clearRect(0, 0, MAP, MAP);
    if(world.place.tokyo){
      ink.setTransform(scale,0,0,scale,(span/2-originX)*scale,(span/2-originZ)*scale);
      for(const c of world.place.tokyo.cells.values()){
        if(Math.abs(originX-c.x-125)>300||Math.abs(originZ-c.z-125)>300)continue;
        for(const r of c.roads){
          ink.strokeStyle=r.type===2?'#84546d':'#706674';ink.lineWidth=r.width;
          ink.beginPath();ink.moveTo(...r.a);ink.lineTo(...r.b);ink.stroke();
        }
        ink.fillStyle='#a49a8e';
        for(const o of c.objects)if(o.rings&&!o.ruin?.down){
          ink.beginPath();
          for(const ring of o.rings){ink.moveTo(...ring[0]);for(const p of ring)ink.lineTo(...p);}
          ink.fill('evenodd');
        }
        for(const o of c.objects)if(o.a&&!o.ruin?.down&&o.type!==2){
          ink.strokeStyle=o.bore?'#42c9d8':'#e0b279';ink.lineWidth=Math.max(2,o.width*.65);
          ink.beginPath();ink.moveTo(...o.a);ink.lineTo(...o.b);ink.stroke();
        }
      }
      return;
    }
    const { sinking } = world;
    ink.fillStyle = WATER;
    for (const b of sinking?.blocks ?? []) if (!sinking.isDry(b.x, b.z)) cover(ink, b);
    const course = world.place.show?.course;
    if (course) {
      ink.strokeStyle = '#945735';
      ink.lineWidth = (world.place.show.rome ? 16 : 40) * scale;
      ink.beginPath();
      for (const p of course) ink.lineTo((p.x + span / 2) * scale, (p.z + span / 2) * scale);
      ink.closePath();
      ink.stroke();
    }
    ink.fillStyle = WALL;
    for (const s of world.colliders.list) {
      if (s.maxY < 5 || s.minY > 9) continue;
      ink.fillRect((s.minX + span / 2) * scale, (s.minZ + span / 2) * scale, (s.maxX - s.minX) * scale,
        (s.maxZ - s.minZ) * scale);
    }
  }

  function cover(ink, { x, z }) {
    const scale = MAP / span;
    const side = CITY.cell * scale;
    ink.fillRect((x - CITY.cell / 2 + span / 2) * scale, (z - CITY.cell / 2 + span / 2) * scale, side, side);
  }

  /** Where something is on the dial: right and up from the middle, in pixels, kept inside the edge. */
  function place(dx, dz, sin, cos, out) {
    const k = (SIZE / 2 - 4) / REACH;
    out.x = (dz * sin - dx * cos) * k;
    out.y = -(dx * sin + dz * cos) * k;
    const far = Math.hypot(out.x, out.y);
    const most = SIZE / 2 - 11;
    out.over = far > most;
    if (!out.over) return out;
    out.x *= most / far;
    out.y *= most / far;
    return out;
  }
  const spot = { x: 0, y: 0, over: false };

  function dot(x, y, r, fill) {
    pen.beginPath();
    pen.arc(x, y, r, 0, Math.PI * 2);
    pen.fillStyle = fill;
    pen.fill();
  }

  return {
    root: canvas,
    /** `me` is whoever the camera follows and `yaw` the way it looks. */
    update(world, me, yaw) {
      frame += 1;
      if (frame % EVERY) return;
      const key = `${world.colliders.list.length}/${world.place.name}/${world.ruin?.shape ?? 0}/${sunk}`;
      const local=world.place.tokyo;
      if (key !== mapped||local&&Math.hypot(me.body.x-originX,me.body.z-originZ)>64) {
        originX=local?me.body.x:0;originZ=local?me.body.z:0;
        mapped = key;
        span = local?DEFAULT_SPAN:Math.max(DEFAULT_SPAN, world.colliders.limit * 2);
        drawMap(world);
      }
      const sin = Math.sin(yaw);
      const cos = Math.cos(yaw);
      const half = SIZE / 2;
      const { x, z } = me.body;
      pen.setTransform(dense, 0, 0, dense, half * dense, half * dense);
      pen.clearRect(-half, -half, SIZE, SIZE);
      pen.save();
      dot(0, 0, half - 2, '#1b1820e0');
      pen.clip();
      const k = (half - 4) / REACH;
      const m = (k * span) / MAP;
      pen.save();
      pen.transform(-cos * m, -sin * m, sin * m, -cos * m, 0, 0);
      pen.translate((-(x-originX + span / 2) * MAP) / span, (-(z-originZ + span / 2) * MAP) / span);
      pen.drawImage(map, 0, 0);
      drawDanger(world);
      pen.restore();
      for (const p of world.pickups) {
        if (p.wait > 0) continue;
        place(p.x - x, p.z - z, sin, cos, spot);
        if (spot.over) continue;
        if (p.health) cross(spot.x, spot.y);
        else dot(spot.x, spot.y, 2.2, '#d8cda9');
      }
      pen.restore();
      const score = world.show?.scores.get(me);
      if (score && raceMode(world.show.mode)) {
        const p = world.place.show.course[score.checkpoint];
        place(p.x - x, p.z - z, sin, cos, spot);
        pen.fillStyle = '#80f8bf';
        pen.fillRect(spot.x - 4, spot.y - 4, 8, 8);
      }
      for (const f of world.fighters) {
        if (f === me || !f.alive) continue;
        drawFighter(f, me, x, z, sin, cos);
        if (allied(world, me, f)) {
          pen.strokeStyle = '#9fe05a';
          pen.lineWidth = 2;
          pen.beginPath();
          pen.arc(spot.x, spot.y, 8, 0, Math.PI * 2);
          pen.stroke();
        }
      }
      pen.beginPath();
      pen.moveTo(0, -8);
      pen.lineTo(6, 6);
      pen.lineTo(0, 3);
      pen.lineTo(-6, 6);
      pen.closePath();
      pen.fillStyle = '#f2ecd8';
      pen.fill();
    },
  };

  /** The ground a falling tower is about to cover, and a block about to go. Drawn on the map, so in map pixels. */
  function drawDanger(world) {
    if (Math.floor(world.time * 5) % 2) return;
    const s = MAP / span;
    pen.fillStyle = DOOMED;
    for (const b of world.sinking?.blocks ?? []) if (b.state === 'warned') cover(pen, b);
    pen.fillStyle = '#e02a2acc';
    for (const d of world.ruin?.dangers ?? []) {
      pen.fillRect((d.x0 + span / 2) * s, (d.z0 + span / 2) * s, (d.x1 - d.x0) * s, (d.z1 - d.z0) * s);
    }
  }

  function cross(x, y) {
    pen.fillStyle = '#9fe05a';
    pen.fillRect(x - 5, y - 1.8, 10, 3.6);
    pen.fillRect(x - 1.8, y - 5, 3.6, 10);
  }

  function drawFighter(f, me, x, z, sin, cos) {
    place(f.body.x - x, f.body.z - z, sin, cos, spot);
    dot(spot.x, spot.y, spot.over ? 5 : 7, '#1b1820');
    dot(spot.x, spot.y, spot.over ? 3.4 : 5.2, css(f.def.signature));
    const up = f.body.y - me.body.y;
    if (spot.over || Math.abs(up) < LEVEL) return;
    const way = up > 0 ? -1 : 1;
    pen.beginPath();
    pen.moveTo(spot.x, spot.y + way * 14);
    pen.lineTo(spot.x + 4.5, spot.y + way * 9);
    pen.lineTo(spot.x - 4.5, spot.y + way * 9);
    pen.closePath();
    pen.fillStyle = '#f2ecd8';
    pen.fill();
  }
}
