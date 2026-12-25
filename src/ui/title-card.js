// The name of an ultimate, thrown at the screen in ink of its owner's colour. The fight goes on underneath.
import { TITLE } from '../config/comic.js';
import { createRng } from '../core/rng.js';
import { letter } from '../lettering/letter.js';
import { traceSplat } from '../lettering/splat.js';
import { classSetter, css, make } from './dom.js';

const [WIDE, HIGH] = [1500, 640];
const INK = '#17131c';

function paint(name, hex) {
  const canvas = document.createElement('canvas');
  Object.assign(canvas, { width: WIDE, height: HIGH });
  const c = canvas.getContext('2d');
  const blot = (grow, color) => {
    const rng = createRng(name.length * 13 + 5); // the same shape every time, only bigger
    c.fillStyle = color;
    for (let i = 0; i < 7; i++) {
      c.save();
      c.translate(WIDE / 2 + (i - 3) * 165, HIGH / 2 + rng.range(-26, 26));
      c.scale(1.35, 1);
      traceSplat(c, 176 - Math.abs(i - 3) * 17 + grow, rng, { arms: 9, reach: 1.62, drops: 5 });
      c.fill();
      c.restore();
    }
  };
  blot(13, INK);
  blot(0, css(hex));
  c.translate(WIDE / 2, HIGH / 2 + 14);
  c.rotate(-0.035);
  const size = Math.min(180, (WIDE * 0.8) / (name.length * 0.72));
  letter(c, name, { size, fill: '#f7f0dc', light: '#ffffff', weight: 0.25, edge: 0.09, depth: 0.12, arc: 0.12,
    seed: 4 });
  return canvas;
}

export function createTitleCard(world, watched) {
  const root = make('div', 'title-card');
  const setOpen = classSetter(root, 'open');
  const setOwn = classSetter(root, 'own');
  const pictures = new Map();
  let left = 0;

  world.events.on('ultimate', ({ by, target, name }) => {
    const { hero } = world;
    const eye = watched() ?? hero;
    const gap = Math.hypot(by.body.x - eye.body.x, by.body.z - eye.body.z);
    if (by !== eye && target !== eye && gap > 60) return;
    const key = by.def.id + name;
    if (!pictures.has(key)) pictures.set(key, paint(name, by.def.signature));
    root.replaceChildren(pictures.get(key));
    left = TITLE.time;
    setOwn(by === eye);
    setOpen(false);
    void root.offsetWidth; // starts the animation again
    setOpen(true);
  });

  return {
    root,
    update(dt) {
      if (left <= 0) return;
      left -= dt;
      if (left <= 0) setOpen(false);
    },
    hide() {
      left = 0;
      setOpen(false);
    },
  };
}
