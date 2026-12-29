// Scale only after sustained pressure. A failed quality upgrade needs a longer stable interval before retrying.
import { QUALITY } from '../config/look.js';

// Fixed Medium drops MSAA, not image resolution. Auto drops samples
// before reducing the drawing buffer. Keep supersampling bounded on HiDPI.
export function pixelRatio(step, options, density) {
  const scale = options.quality === 'medium' ? 1 : QUALITY.steps[step].ratio;
  return Math.min(2, Math.min(density,2) * scale * (options.resolution ?? 1));
}

export function resetQuality(q, options) {
  q.step = ({ ultra: 0, high: 0, medium: 2, low: 3 })[options.quality] ?? QUALITY.startStep;
  q.high = q.low = q.sinceRaise = 0;
  q.trial = false;
  q.wait = QUALITY.raiseAfter;
}

export function adjustQuality(q, options, fps) {
  if (options.quality && options.quality !== 'auto') return false;
  const target = Math.min(options.cap || 60, 60);
  const normalized = fps * 60 / target;
  q.low = normalized < QUALITY.lowFps ? q.low + 1 : 0;
  q.high = normalized > QUALITY.highFps ? q.high + 1 : 0;
  if (q.trial && ++q.sinceRaise > 6) {
    q.trial = false;
    q.wait = QUALITY.raiseAfter;
  }
  if (q.low >= QUALITY.dropAfter && q.step < QUALITY.steps.length - 1) {
    q.step++;
    if (q.trial) q.wait = Math.min(4 * QUALITY.raiseAfter, 2 * q.wait);
    q.trial = false;
  } else if (q.step > 0 && q.high >= q.wait) {
    q.step--;
    q.sinceRaise = 0;
    q.trial = true;
  } else return false;
  q.low = q.high = 0;
  return true;
}
