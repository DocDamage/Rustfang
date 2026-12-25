// L L, dash, H: he was in front of you. Now the blade is.
import { COMBAT } from '../../../config/combat.js';
import { yawOf } from '../../../core/maths.js';
import { warp } from '../../../supers/common.js';
import { seekTarget } from '../../targeting.js';

const RANGE = 14;
const PAST = 2.6; // metres beyond them that he comes out

export default { id: 'behindYou', input: 'LLDH', label: 'Behind You', kind: 'knock', startup: 0.14, active: 0.1,
  recovery: 0.3, chain: 0.36, damage: COMBAT.heavy + 2, reach: 2.4, radius: 2.7, knock: [38, 14], stop: 0.18,
  heavy: true,
  onStart(f, world) {
    const { body: b } = f;
    const t = seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), RANGE);
    if (!t) return;
    const { body: to } = t;
    const [dx, dz] = [to.x - b.x, to.z - b.z];
    const gap = Math.hypot(dx, dz) || 1;
    world.events.emit('vanish', f);
    warp(f, to.x, to.y, to.z, to.x + (dx / gap) * PAST, to.z + (dz / gap) * PAST, world);
    const [backX, backZ] = [to.x - b.x, to.z - b.z];
    f.yaw = yawOf(backX || 0.01, backZ);
    const far = Math.hypot(backX, backZ) || 1;
    Object.assign(f.attack, { dirX: backX / far, dirZ: backZ / far, target: t });
    Object.assign(b, { vx: 0, vy: 0, vz: 0 });
    world.events.emit('appear', f);
  } };
