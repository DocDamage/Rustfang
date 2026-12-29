import {driverShots} from '../render/arms/driver-shots.js';
// Gunfire, missiles, bombs, fire and lightning.
import { BLAST_HUES, EFFECTS, SHAKE } from '../config/effects.js';
import { WEAPONS } from '../config/weapons.js';

const TRAIL_EVERY = 0.028;
const hueOf = (id) => BLAST_HUES[id] ?? WEAPONS[id]?.color ?? EFFECTS.flame;

export function createArmsEffects(world, kit, { rings, words, feel, options, muzzleBursts }, viewOf) {
  const { rng, sparks, chunks, dust, jet, flame } = kit;
  const shots=driverShots(world);
  const tilt = () => rng.range(-0.2, 0.2);
  let wait = 0;

  /** Burning fuel, thrown as far as it will go. */
  function spew(s) {
    const [dx, dy, dz] = [s.x - s.x0, s.y - s.y0, s.z - s.z0];
    const long = Math.hypot(dx, dy, dz) || 1;
    if(s.driverGun)shots.flash(s,muzzleBursts.add(s,true));
    for (let i = 1; i <= 4; i++) {
      const t = Math.min(1, (i * 2.4) / long) * rng.range(0.7, 1);
      const size=(.4+i*.32)*(s.driverGun?.47:1);
      const bit=flame(s.x0+dx*t,s.y0+dy*t,s.z0+dz*t,size,.24,(dx/long)*14,(dz/long)*14);
      if(s.driverGun&&bit){
        if(i===1)bit.life=0;
        else{
          bit.driverPlume=true;
          shots.particle(s,bit,i,t);
        }
      }
    }
    if (rng.next() < 0.25) jet(s.x, s.y + 0.6, s.z, 0, 4, 0, 1, EFFECTS.soot, 0.6);
    feel.own(s.by, 0.02, 'gun');
    if (s.target) feel.own(s.target, 0.08, 'light');
  }

  const on = {
    bullet(s) {
      if (s.gun === 'flamer') return spew(s);
      if(s.first){
        const radius=s.gun==='shotgun'?1.5:s.gun==='nailgun'?.3:.55;
        const bit=flame(s.x0,s.y0,s.z0,radius,.09);
        if(s.driverGun){
          if(bit)bit.life=0;
          if(options.flashes!==false)shots.flash(s,muzzleBursts.add(s));
        }
      }
      if (s.target) sparks(3, s.x, s.y, s.z, 0, 0.3, 0, 7, EFFECTS.spark, 0.2);
      else if (s.wall && feel.near(s.x, s.z) > 0.2) {
        dust(1, s.x, s.y, s.z, 2, 0.6);
        chunks(1, s.x, s.y, s.z, EFFECTS.rubble, 4, 0);
      }
      if (s.first) feel.own(s.by, s.gun === 'shotgun' ? SHAKE.light : 0.025, 'gun');
      if (s.target) feel.own(s.target, 0.07, 'light');
      return undefined;
    },
    overheat(f) {
      const { x, y, z } = f.body;
      for (let i = 0; i < 8; i++) jet(x + rng.range(-0.8, 0.8), y + 2, z, 0, 5, 0, 0.8, EFFECTS.smoke, 0.6);
      feel.own(f, 0, 'dash');
    },
    launch(s) {
      dust(3, s.x, s.y, s.z, 4, 0.8, EFFECTS.smoke);
      rings.star(s.x, s.y, s.z, 1.3, 0.09, hueOf(s.id), rng.range(0, 6));
      feel.own(s.by, SHAKE.light, 'shoot');
    },
    blast(e) {
      const hue = hueOf(e.id);
      const big = e.size / 6;
      rings.star(e.x, e.y, e.z, e.size * 1.1, 0.2, EFFECTS.star, rng.range(0, 6));
      rings.ring(e.x, e.y, e.z, 0, 1, 0, e.size * 1.7, 0.42, hue);
      for (let i = 0; i < 8 + big * 14; i++) {
        const a = rng.range(0, Math.PI * 2);
        const out = rng.range(0.1, 0.5) * e.size;
        flame(e.x + Math.sin(a) * out, e.y + rng.range(-0.4, 0.8), e.z + Math.cos(a) * out, 1 + big, 0.5,
          Math.sin(a) * e.size * 1.6, Math.cos(a) * e.size * 1.6);
      }
      dust(4 + big * 7, e.x, e.y, e.z, 5 + big * 6, 1.3 + big * 0.8, EFFECTS.soot);
      sparks(8 + big * 14, e.x, e.y, e.z, 0, 0.5, 0, 12 + big * 7, hue, 0.3);
      if (big > 0.6) chunks(8, e.x, e.y, e.z, EFFECTS.scrap, 11, e.y - 2);
      if (big > 0.9 && feel.near(e.x, e.z) > 0.35) words.say('BOOM!', e.x, e.y + 3, e.z, 0.26, tilt());
      feel.at(e.x, e.z, SHAKE.blast * Math.min(1.3, big), big > 0.6 ? 'slam' : 'heavy');
    },
    ricochet(s) {
      rings.ring(s.x, s.y, s.z, 0, 1, 0, 2.6, 0.24, hueOf(s.id));
      sparks(6, s.x, s.y, s.z, 0, 0.5, 0, 9, hueOf(s.id), 0.22);
    },
    reflect(e) {
      rings.ring(e.x, e.y, e.z, 0, 0, 1, 5, 0.4, EFFECTS.cool);
      rings.star(e.x, e.y, e.z, 4, 0.2, EFFECTS.cool, 0);
      if (feel.near(e.x, e.z) > 0.4) words.say('KRANG!', e.x, e.y + 2, e.z, 0.27, tilt());
    },
    intercept(e) {
      rings.star(e.x, e.y, e.z, 5, 0.24, EFFECTS.perfect, 0);
    },
    zap(e) {
      rings.star(e.x, e.y, e.z, 4, 0.18, EFFECTS.cool, rng.range(0, 6));
      sparks(18, e.x, e.y, e.z, 0, 0.3, 0, 13, 0xbfe9ff, 0.3);
      viewOf(e.target)?.flash(1);
      feel.own(e.by, SHAKE.heavy, 'shoot');
      feel.own(e.target, SHAKE.hurt, 'hurt');
    },
    ablaze(f) {
      for (let i = 0; i < 14; i++) {
        flame(f.body.x, f.body.y + rng.range(0, 3), f.body.z, 1.4, 0.6, rng.range(-5, 5), rng.range(-5, 5));
      }
      feel.own(f, SHAKE.stick, 'heavy');
    },
    empty: (f) => feel.own(f, 0, 'hold'),
    choose: (f) => feel.own(f, 0, 'hold'),
    pickup(e) {
      rings.ring(e.x, e.y + 0.4, e.z, 0, 1, 0, 4.4, 0.34, e.id === 'health' ? EFFECTS.perfect : hueOf(e.id));
      sparks(12, e.x, e.y + 1.4, e.z, 0, 0.9, 0, 9, e.id === 'health' ? EFFECTS.perfect : hueOf(e.id), 0.26);
      if (e.id === 'health') viewOf(e.by)?.flash(0.7);
      feel.own(e.by, 0, 'perfect');
    },
    slipShot(f) {
      rings.ring(f.body.x, f.body.y + 1.6, f.body.z, 0, 1, 0, 5, 0.34, EFFECTS.cool);
      if (f === world.hero) words.say('WHOOSH!', f.body.x, f.body.y + 5, f.body.z, 0.25, tilt());
    },
  };
  for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);

  /** Exhaust behind everything in flight, and flames over every burning pool. */
  return (dt) => {
    shots.finish(dt);
    wait -= dt;
    if (wait > 0 || dt <= 0) return;
    wait = TRAIL_EVERY;
    for (const s of world.shots) {
      if (s.life <= 0 || s.stuck) continue;
      const hue = hueOf(s.id);
      if (s.id === 'ricochet' || s.id === 'mine') jet(s.x, s.y, s.z, 0, 0, 0, 0.4, hue, 0.25);
      else {
        flame(s.x - s.vx * 0.014, s.y - s.vy * 0.014, s.z - s.vz * 0.014, s.id === 'power' ? 1.2 : 0.75, 0.16);
        jet(s.x - s.vx * 0.03, s.y - s.vy * 0.03, s.z - s.vz * 0.03, 0, 0.6, 0, s.id === 'power' ? 1.1 : 0.7,
          EFFECTS.smoke, 0.6);
      }
    }
    for (const fire of world.fires) {
      if (fire.life <= 0) continue;
      const reach = WEAPONS.napalm.pool * Math.min(1, fire.life + 0.3);
      for (let i = 0; i < 4; i++) {
        const a = rng.range(0, Math.PI * 2);
        const out = Math.sqrt(rng.next()) * reach;
        flame(fire.x + Math.sin(a) * out, fire.y + 0.2, fire.z + Math.cos(a) * out, 1.5, 0.55);
      }
      if (rng.next() < 0.3) jet(fire.x, fire.y + 2, fire.z, 0, 5, 0, 1.5, EFFECTS.soot, 0.9);
    }
  };
}
