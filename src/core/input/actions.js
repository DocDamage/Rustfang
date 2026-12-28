// Every action a player or bot can take, and the command they send to the simulation.
export const ACT = {
  transform: 1, shield: 2, jump: 4, super: 8, ultimate: 16, weaponPrev: 32, weaponNext: 64, horn: 128,
  taunt: 256, board: 512, pause: 1024, gun: 2048, fire: 4096, boost: 8192, lookBack: 16384,
  light: 32768, heavy: 65536, dash: 131072, aim: 262144, grab: 524288, turnAround: 1048576,
  handbrake: 2097152, finisher: 4194304, slot1: 8388608, slot2: 16777216, slot3: 33554432, carMove: 67108864,
  signature: 134217728, radio: 268435456, pilot: 536870912, recall: 1073741824,
};

export const ACTION_NAMES = Object.keys(ACT);

export const ACTION_LABELS = {
  transform: 'Transform', shield: 'Shield / dodge', jump: 'Jump / leap', super: 'Super', ultimate: 'Ultimate',
  weaponPrev: 'Previous weapon', weaponNext: 'Next weapon', horn: 'Horn / roar', taunt: 'Taunt',
  board: 'Scores and moves', pause: 'Pause', gun: 'Machine guns', fire: 'Selected weapon', boost: 'Boost',
  lookBack: 'Look back', light: 'Light attack', heavy: 'Heavy attack', dash: 'Dash / slide', aim: 'Aim',
  grab: 'Grab', turnAround: 'Turn around', handbrake: 'Handbrake', finisher: 'Finisher',
  slot1: 'Weapon 1', slot2: 'Weapon 2', slot3: 'Weapon 3', carMove: 'Special move', signature: 'Signature part',
  radio: 'Radio wheel', pilot: 'Board / exit', recall: 'Recall machine',
  throttle: 'Accelerate',
  brake: 'Brake / reverse',
};

/** Players and bots both fill one of these each tick. Aim angles are world space. */
export function createCommand() {
  return {
    moveX: 0, moveY: 0, throttle: 0, brake: 0, aimYaw: 0, aimPitch: 0,
    held: 0, pressed: 0, released: 0, padFire: false,
  };
}

export function clearCommand(cmd) {
  cmd.moveX = 0;
  cmd.moveY = 0;
  cmd.throttle = 0;
  cmd.brake = 0;
  cmd.held = 0;
  cmd.pressed = 0;
  cmd.released = 0;
  cmd.padFire = false;
}

export const isHeld = (cmd, bit) => (cmd.held & bit) !== 0;
export const wasPressed = (cmd, bit) => (cmd.pressed & bit) !== 0;
export const wasReleased = (cmd, bit) => (cmd.released & bit) !== 0;
