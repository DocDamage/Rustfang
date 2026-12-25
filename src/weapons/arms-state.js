// What one fighter is carrying. Machine guns are always there; `slots` holds up to three kinds of pickup.
const NEVER = -100;

export const createArms = () => ({
  heat: 0, // 0 to 1
  hot: false, // overheated, and locked until it has cooled all the way
  next: 0, // when the guns may fire again
  side: 1, // which barrel fires next
  slots: [], // { id, ammo }
  pick: 0,
  wait: 0,
  mine: null, // the mine this fighter would set off
  firedAt: NEVER,
  burn: 0, // seconds left of being on fire
  burnBy: null,
});
