// The steps a show is made of. Whoever is up there does them their own way: `dance` is the body, and the arms are
// what is left over for a microphone, an instrument or nothing at all.
import { phraseAt } from '../../../stages/clubs/program.js';
import { L, R, clearPose, hand, step, tool } from '../pose.js';

/**
 * One phrase of `q`, facing the house from their `side` (1 or -1). Returns how far out the arms are, how high, how
 * much higher one is than the other, and how far forward.
 */
export function dance(p, q, side = 1) {
  const b = q.beat % 8;
  const t = Math.PI * b;
  const [w, wave, a] = [Math.sin(t / 4), Math.sin(t / 2) * side, Math.sin(t) * side];
  const [accent, back] = [Math.sin(t) ** 2, Math.cos(t / 2)];
  let [reach, up, arc, kick, travel] = [0.46, 1.39, 0.39 * wave, 0, 0];
  Object.assign(p, { sway: 0.09 * wave, drop: 0.07 * accent, look: -0.14 * wave });
  switch (phraseAt(q)) {
    case 'cruise': travel = 0.46 * wave; p.twist = 0.35 * a; reach -= 0.24 * w; break;
    case 'fan': reach += 0.29 * w; up += 0.36 * w; arc = 0.21 * a; break;
    case 'twist': p.twist = 0.73 * a; p.turn = 0.22 * wave; up -= 0.27 * w; break;
    case 'bow': p.lean = 0.84 * w * w; p.drop += 0.18 * w; up -= 0.53 * w; arc *= 1 - w; break;
    case 'mirror': travel = 0.31 * wave; arc = 0.51 * wave; p.tilt = 0.21 * wave; break;
    case 'spin': p.turn = side * Math.PI * (1 - Math.cos(t / 4)); reach -= 0.26 * w; up += 0.43 * w; break;
    case 'kick': kick = 0.89 * a * accent; reach += 0.18 * w; p.lean = -0.18 * accent; arc *= 0.3; break;
    case 'break': p.drop += 0.36 * accent; p.turn = 0.49 * wave; travel = 0.21 * a; break;
    case 'glide': travel = 0.67 * wave; p.tilt = -0.21 * wave; up -= 0.29 * w; arc = 0.16 * wave; break;
    case 'cross': reach -= 0.64 * accent; p.twist = 0.43 * wave; travel = 0.24 * wave; break;
    case 'snap': p.turn = 0.4 * Math.tanh(5 * a); arc = 0.5 * Math.tanh(6 * wave); p.nod = 0.23 * accent; break;
    case 'tick': arc = 0.44 * Math.tanh(4 * wave); p.tilt = 0.18 * Math.tanh(4 * a); up += 0.23 * accent; break;
    case 'turn': p.turn = side * 1.51 * wave; reach += 0.21 * w; break;
    case 'swell': p.rise = 0.11 * w * accent; up += 0.46 * accent; p.lean = 0.23 * wave; break;
    case 'sail': reach += 0.21 * w; p.tilt = 0.29 * wave; travel = 0.38 * wave; arc = -0.24 * wave; break;
    case 'veil': reach -= 0.38 * w; up += 0.23 * w; arc *= 1 - w; p.turn = 0.39 * wave; break;
    case 'fall': p.drop += 0.45 * w; up -= 0.58 * w; p.lean = 0.32 * w; reach += 0.22 * w; break;
    case 'sway': p.sway = 0.21 * wave; p.twist = 0.28 * wave; arc = 0.42 * a; break;
    default:
  }
  p.aside = travel;
  for (const [i, k] of [[L, 1], [R, -1]]) {
    const [lift, stride] = [Math.max(0, k * kick), Math.max(0, k * a)];
    step(p, i, -travel * 0.29, 0.09 * stride + lift, 0.14 * stride + 0.57 * lift);
  }
  return { reach, up, arc, ahead: 0.21 + 0.11 * w * back };
}

/** Anybody the house has on its own books: a singer with a microphone, or a dancer with feathers. */
export function perform(p, q, singer, side) {
  clearPose(p, 'work');
  const { reach, up, arc, ahead } = dance(p, q, side);
  for (const [i, k] of [[L, 1], [R, -1]]) {
    if (singer && i === R) {
      hand(p, R, -0.06, 1.52 - p.drop, 0.27, 0.21);
      tool(p, 'mic', R, -0.55);
      continue;
    }
    hand(p, i, k * reach, up + k * arc, ahead, 0.47);
    if (!singer) tool(p, 'plume', i, 0.13, 0, -k * (0.48 + reach));
  }
}