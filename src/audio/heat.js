// How heated the fight around the player is, from 0 to 1, which decides between the calm and the heavy track.
import { MUSIC } from '../config/sound.js';
import { clamp01 } from '../core/maths.js';

export function createHeat(world) {
  const heat = { value: 0, heavy: false, duel: false, update, clear };
  let since = MUSIC.hold;

  const add = (amount) => { heat.value = Math.min(1, heat.value + amount); };
  const near = (x, z) => world.hero && Math.hypot(x - world.hero.body.x, z - world.hero.body.z) < MUSIC.near * 1.6;
  const mine = (...fs) => fs.includes(world.hero);

  const on = {
    hit(h) {
      if (mine(h.attacker, h.target)) add(h.heavy ? MUSIC.heavyHit : MUSIC.hit);
      else if (near(h.x, h.z)) add(MUSIC.hit / 2);
    },
    blast: (e) => near(e.x, e.z) && add(MUSIC.blast),
    clash: (e) => mine(e.by, e.target) && add(MUSIC.big),
    ultimate: (e) => (mine(e.by) || near(e.by.body.x, e.by.body.z)) && add(MUSIC.big),
    gasp: (f) => near(f.body.x, f.body.z) && add(MUSIC.big),
    towerGroans: ({ middle }) => near(middle.x, middle.z) && add(MUSIC.big),
    bout: clear,
  };
  for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);

  function clear() {
    Object.assign(heat, { value: 0, heavy: false, duel: false });
    since = MUSIC.hold;
  }

  function update(dt) {
    const { hero, bout } = world;
    since += dt;
    if (!hero) return;
    let close = 0;
    for (const f of world.fighters) {
      if (f !== hero && f.alive && Math.hypot(f.body.x - hero.body.x, f.body.z - hero.body.z) < MUSIC.near) close += 1;
    }
    heat.value = clamp01(heat.value + ((bout ? Math.min(2, close) * MUSIC.close : 0) - MUSIC.cool) * dt);
    const hurt = bout && hero.alive && hero.armor < hero.def.armor * MUSIC.hurt;
    if (hurt) heat.value = Math.max(heat.value, MUSIC.heavyAt);
    heat.duel = Boolean(bout) && bout.phase === 'fight' && bout.left === 2 && hero.alive;
    if (since < MUSIC.hold) return;
    const heavy = heat.value >= (heat.heavy ? MUSIC.calmAt : MUSIC.heavyAt);
    if (heavy === heat.heavy) return;
    heat.heavy = heavy;
    since = 0;
  }
  return heat;
}
