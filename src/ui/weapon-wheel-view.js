// A small in-world weapon selector using the actual player's carried slots.
import { WEAPONS } from '../config/weapons.js';
import { make, fill } from './dom.js';

export function createWeaponWheelView(input) {
  const root = make('section', 'weapon-wheel');
  const label = make('strong', '', 'SELECT WEAPON');
  const nodes = Array.from({ length: 3 }, () => make('div', 'weapon-wheel-slot'));
  fill(root, label, ...nodes);
  Object.assign(root.style, { position: 'absolute', inset: '0', pointerEvents: 'none', zIndex: '20' });
  Object.assign(label.style, { position: 'absolute', left: '50%', top: '50%',
    transform: 'translate(-50%, -50%)', color: '#f2ecd8', textShadow: '1px 2px 3px black' });
  root.hidden = true;
  nodes.forEach((node, i) => {
    const angle = i * Math.PI * 2 / 3;
    Object.assign(node.style, { position: 'absolute', left: '50%', top: '50%',
      transform: `translate(-50%, -50%) translate(${Math.sin(angle) * 125}px, ${-Math.cos(angle) * 100}px)`,
      border: '2px solid #f2ecd8', borderRadius: '10px', minWidth: '96px', padding: '10px',
      textAlign: 'center', color: '#f2ecd8', background: '#201c25' });
  });
  return {
    root,
    hide() { root.hidden = true; },
    update(player) {
      const { wheel } = input;
      root.hidden = !wheel.open || !player.alive;
      if (root.hidden) return;
      nodes.forEach((node, i) => {
        const slot = player.arms.slots[i];
        const name = slot ? WEAPONS[slot.id]?.name ?? slot.id : 'Empty';
        const value = slot ? `${name} · ${slot.ammo}` : name;
        if (node.textContent !== value) node.textContent = value;
        node.style.borderColor = wheel.index === i ? '#ff7a1a' : '#f2ecd8';
        node.style.opacity = slot ? '1' : '0.55';
      });
    },
  };
}
