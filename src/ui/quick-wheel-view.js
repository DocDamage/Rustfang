import { ABILITIES } from '../core/input/quick-wheel.js';
import { make } from './dom.js';

export function createQuickWheelView(input, radio) {
  const root = make('section', 'quick-wheel');
  Object.assign(root.style, { position: 'absolute', inset: '0', pointerEvents: 'none', zIndex: '21' });
  root.hidden = true;
  let signature = '';
  function draw(labels, kind) {
    root.replaceChildren();
    const title = make('strong', 'quick-center', kind === 'radio' ? 'RADIO' : 'ABILITIES');
    Object.assign(title.style, { position: 'absolute', left: '50%', top: '50%',
      transform: 'translate(-50%, -50%)', color: '#fff', textShadow: '0 2px 5px black' });
    root.append(title);
    labels.forEach((label, i) => {
      const angle = i * Math.PI * 2 / labels.length;
      const node = make('div', 'quick-item', label);
      Object.assign(node.style, { position: 'absolute', left: '50%', top: '50%',
        transform: `translate(-50%, -50%) translate(${Math.sin(angle) * 170}px, ${-Math.cos(angle) * 130}px)`,
        padding: '7px', maxWidth: '125px', border: '2px solid #f2ecd8', background: '#201c25',
        textAlign: 'center', color: '#fff', fontSize: '12px' });
      root.append(node);
    });
  }
  return { root, hide() { root.hidden = true; }, update() {
    const state = input.quick;
    root.hidden = !state.open;
    if (root.hidden) return;
    const labels = state.kind === 'radio' ? ['Radio off', ...radio.stations.map(s => s.fm)]
      : ABILITIES.map(a => a.label);
    const key = labels.join('|');
    if (signature !== key) { signature = key; draw(labels, state.kind); }
    if (state.kind === 'radio') {
      root.firstElementChild.textContent = state.index < 0 ? 'RADIO' : radio.stations[state.index - 1]?.name ?? 'Off';
    }
    [...root.children].slice(1).forEach((node, i) => {
      node.style.borderColor = i === state.index ? '#ff7a1a' : '#f2ecd8';
    });
  } };
}
