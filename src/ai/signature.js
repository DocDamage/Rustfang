// Decisions use the same resource and recovery checks as the driver's button.
import { wrapAngle, yawOf } from '../core/maths.js';
import { SIGN_ACTS } from '../signature/registry.js';
import { activeSign, signBlock } from '../signature/signature.js';
import { tap, hold } from './hands.js';

export function trySign(brain, world, threat = null) {
  const { f, target: t, hands } = brain;
  if (!t || !f.signed || brain.string || brain.errand) return false;
  const s = f.sign;
  if (!s.on && (world.tick % 13 || signBlock(f, world.time))) return false;
  const part = activeSign(f);
  const bot = SIGN_ACTS[part.id].bot;
  const { cmd } = hands;
  const x = t.body.x - f.body.x;
  const z = t.body.z - f.body.z;
  const gap = Math.hypot(x, z);
  const off = wrapAngle(yawOf(x, z) - f.yaw);
  if (!s.on) {
    if (world.rng.next() > (bot?.odds ?? 0.19)) return false;
    const spec = part[f.form];
    // Faultline travels along the ground after a stationary wind-up. Do not plant if the rival will be gone.
    if (part.id === 'fault' && Math.hypot(x + t.body.vx * spec.wind, z + t.body.vz * spec.wind) > spec.range) {
      return false;
    }
    const react = ['gate', 'menpo', 'shroud', 'tongs', 'bulwark', 'tengu'];
    const likes = threat ? threat.kind === 'shot' && react.includes(part.id)
      : gap < spec.range + 3 && Math.abs(off) < 0.68 && !react.includes(part.id);
    const info = { f, t, gap, off, world, ...threat };
    const when = bot ? (threat ? bot.answer?.(info) : bot.seize?.(info)) : likes ? 0.5 : null;
    if (when == null) return false;
    cmd.moveX = brain.side;
    if (when) hold(hands, 'signature', when, world.time);
    else tap(hands, 'signature');
  }
  bot?.steer?.({ f, cmd, off, phase: s.phase, step: s.step, met: s.met,
    tap: () => tap(hands, 'signature') });
  return true;
}
