import { make } from './dom.js';

export function createSplitStatus() {
  const root = make('div', 'split-status');
  Object.assign(root.style, { position: 'absolute', inset: '0', pointerEvents: 'none', zIndex: '12' });
  const divider = make('div');
  Object.assign(divider.style, { position: 'absolute', left: '50%', height: '100%', width: '3px',
    background: '#15121c', transform: 'translateX(-50%)' });
  root.append(divider);
  const rows = [0, 1].map(i => {
    const node = make('div');
    Object.assign(node.style, { position: 'absolute', left: i ? '52%' : '2%', bottom: '3%',
      padding: '8px 12px', color: '#f2ecd8', background: '#201c25', fontWeight: 'bold' });
    root.append(node);
    return node;
  });
  root.hidden = true;
  return { root, update(match, active) {
    root.hidden = !active;
    if (!active) return;
    [match.player, match.local.fighter].forEach((f, i) => {
      rows[i].textContent = `P${i + 1} · ${f.def.name} · ${f.form.toUpperCase()} · ${Math.ceil(f.armor)} HP`
        + ` · ${f.lives} LIVES · ${Math.round(f.turbo.value)} TURBO`;
    });
  } };
}
