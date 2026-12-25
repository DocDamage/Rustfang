// Small drawings of the weapons, in the same shapes as their models.
const SVG = 'http://www.w3.org/2000/svg';

// Each is drawn in a 48 by 28 box, pointing right.
const PATHS = {
  gun: 'M3 9h22v3h20v4H25v3h-9l-3 7H7l2-7H3z',
  homing: 'M4 6l8 5h22l10 3-10 3H12l-8 5 3-8z M36 12.6v2.8l5-1.4z',
  fire: 'M3 4l10 5h17l4-5v5l11 5-11 5v5l-4-5H13L3 24l4-10z',
  power: 'M2 2l8 5h20c8 0 13 4 16 7-3 3-8 7-16 7H10l-8 5V17l4-3-4-3z M17 7v14h4V7z',
  ricochet: 'M24 2a12 12 0 1 0 .01 0z M14 13h20v3H14z M22 4h4v20h-4z',
  mine: 'M12 17c0-7 5-10 12-10s12 3 12 10z M6 19h36v4H6z M22 2h4v5h-4z M2 24l6-5v4z M46 24l-6-5v4z',
  napalm: 'M14 7h20v19H14z M20 2h8v4h-8z M24 11c5 5 4 11 0 11s-5-5 0-11z',
  lightning: 'M29 1L11 16h10l-5 11 20-15H25z',
};

export function weaponIcon(id) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 48 28');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(SVG, 'path');
  path.setAttribute('d', PATHS[id]);
  path.setAttribute('fill-rule', 'evenodd');
  path.setAttribute('fill', 'currentColor');
  svg.append(path);
  return svg;
}
