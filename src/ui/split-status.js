import { make } from './dom.js';

export const playerStatus = (fighter, player) =>
  `P${player} · ${fighter.def.name} · ${fighter.form.toUpperCase()} · ${Math.ceil(fighter.armor)} HP`
  + ` · ${fighter.lives} LIVES · ${Math.round(fighter.turbo.value)} TURBO`;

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
  return { root, update(match, active, separate = false) {
    root.hidden = !active;
    if (!active) return;
    divider.hidden = rows[1].hidden = separate;
    rows[0].textContent = playerStatus(match.player, 1);
    if (!separate) rows[1].textContent = playerStatus(match.local.fighter, 2);
  } };
}
