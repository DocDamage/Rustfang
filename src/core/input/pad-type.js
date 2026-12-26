// Works out which controller family is connected and what its buttons are called.
const ARROWS = ['▲', '▼', '◀', '▶'];

const NAMES = {
  xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'L3', 'R3', ...ARROWS],
  playstation: ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'L3', 'R3', ...ARROWS],
  nintendo: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '−', '+', 'L3', 'R3', ...ARROWS],
  generic: ['1', '2', '3', '4', 'L1', 'R1', 'L2', 'R2', 'Sel', 'Start', 'L3', 'R3', ...ARROWS],
};

const TINTS = {
  xbox: { 0: '#7ed957', 1: '#ff8a7a', 2: '#6fb7ff', 3: '#ffd84d' },
  playstation: { 0: '#8fb4ff', 1: '#ff9a9a', 2: '#f3a6e0', 3: '#7fe3c4' },
  nintendo: {},
  generic: {},
};

export const PAD_TYPES = Object.keys(NAMES);

export function detectPadType(id) {
  const text = String(id ?? '').toLowerCase();
  if (/045e|xbox|xinput|360|microsoft/.test(text)) return 'xbox';
  if (/057e|nintendo|switch|joy-con|pro controller/.test(text)) return 'nintendo';
  if (/054c|dualshock|dualsense|playstation|ps[345]|^wireless controller/.test(text)) return 'playstation';
  return 'generic';
}

export const padButtonName = (type, button) => NAMES[type]?.[button] ?? `B${button}`;
export const padButtonTint = (type, button) => TINTS[type]?.[button] ?? '#f2ecd8';

const KEY_NAMES = {
  Space: 'Space', ShiftLeft: 'Shift', Escape: 'Esc', Tab: 'Tab', Mouse0: 'LMB', Mouse2: 'RMB',
};

export const keyName = (code) => KEY_NAMES[code] ?? code.replace(/^Key|^Digit/, '');
