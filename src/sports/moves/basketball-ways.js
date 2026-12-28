// Other ways of doing the basketball moves. Each says only what is different at the keys of the plain one, and keeps
// its timing, so a game can show any of them. See vary in ../pose.js.
import { vary } from '../pose.js';
import { BASKETBALL } from './basketball.js';

const plain = new Map(BASKETBALL.map((clip) => [clip.name, clip]));
const way = (like, name, note, changes) => vary(plain.get(like), name, note, changes);
const both = (...hand) => ({ R: hand, L: hand });
const feet = (...foot) => ({ RF: foot, LF: foot });

export const BASKETBALL_WAYS = [
  // Handles
  way('tripleThreat', 'threatRock', 'Rock him to sleep first.', {
    0.45: { h: [0.05, -0.25, -0.04], g: [-1.1, -0.7, 0.42], c: [22, -24], n: [0, 16] },
    0.95: { h: [-0.04, -0.15, -0.07], g: [-0.5, 0.05, 0.42], c: [8, -6], n: [0, -14] } }),
  way('jabStep', 'crossJab', 'Step across him and see who bites.', {
    0.16: { RF: [-0.08, 0, 0.34, 0, -20], h: [0.1, -0.27, 0.08], c: [26, 30], g: [0.6, -0.6, 0.46], n: [0, 20] },
    0.34: { h: [0.09, -0.28, 0.08] } }),
  way('jabStep', 'rockerStep', 'Forward, back, and he is off balance.', {
    0.16: { RF: [0.3, 0, 0.32, 0, 10], h: [0, -0.22, 0.13], c: [30, -10] },
    0.34: { RF: [0.28, 0, -0.08, 10], h: [0, -0.05, -0.12], c: [-4, -6], g: [-0.5, 0.12, 0.42], f: [0, 0.8] } }),
  way('hesitation', 'hesiSkip', 'A little hop before the storm.', {
    0.2: { LF: [0.17, 0.18, 0.14, 20], RF: [0.2, 0, -0.06, 22], h: [0, 0, 0], c: [0, -10], n: [-12, 24] },
    0.42: { LF: [0.2, 0, 0.18, 0], RF: [0.2, 0.1, -0.1, 30], h: [0, -0.1, 0] } }),
  way('hesitation', 'hesiFreeze', 'Look at the rim. Now he has to.', {
    0.2: { h: [0, -0.02, 0], c: [-7], L: [1.5, 0.12, 0.42, 50], n: [-18], f: [0.4, 0, 0.6] },
    0.42: { L: [1.4, 0.2, 0.4, 50], c: [-8, -8], n: [-16, 14] } }),
  way('inAndOut', 'fakeCross', 'The shoulder says left. The ball does not.', {
    0.18: { R: [-0.2, -0.62, 0.66, 20, 20], c: [26, 30], n: [0, 28], h: [0.12, -0.3, 0], LF: [0.47, 0, 0.1] },
    0.4: { c: [28, -24], h: [-0.12, -0.32, 0.02], RF: [0.48, 0, 0.16], n: [0, -12] } }),
  way('inAndOut', 'snatchBack', 'Gone, and then not gone.', {
    0.18: { h: [0, -0.32, 0.12], LF: [0.24, 0, 0.42], RF: [0.26, 0, -0.2, 30], c: [30, 10], R: [0.8, -0.6, 0.8] },
    0.4: { h: [-0.04, -0.2, -0.14], LF: [0.24, 0.03, 0.3, -12], RF: [0.3, 0, -0.16, 0], c: [4, -20],
      R: [1.7, -0.6, 0.2, 24, 26], n: [-6] } }),
  way('betweenLegs', 'crossover', 'Right to left, low and quick.', {
    0.18: { LF: [0.36, 0, 0.06], RF: [0.36, 0, 0.02, 0], R: [0.5, -0.74, 0.66, 20, 30], L: [1.1, -0.76, 0.6, 24],
      c: [26, 16], h: [-0.06, -0.32, 0] },
    0.42: { L: [1.2, -0.7, 0.56, 24], R: [1.4, -0.4, 0.3, 40], c: [26, -18], h: [0.12, -0.31, 0.02] } }),
  way('betweenLegs', 'killerCross', 'From out here to all the way over there.', {
    0.18: { LF: [0.3, 0, -0.06, 14], RF: [0.5, 0, 0.12, 0, 20], R: [1.75, -0.7, 0.5, 20, 24], c: [32, -26],
      h: [-0.15, -0.38, 0], n: [0, -20], L: [1.1, -0.7, 0.5] },
    0.42: { L: [1.6, -0.76, 0.5, 20, 12], R: [0.9, -0.5, 0.6, 40], c: [32, 26], h: [0.16, -0.38, 0.04],
      LF: [0.5, 0, 0.14], RF: [0.26, 0.02, -0.26, 34] } }),
  way('behindBack', 'wrapAround', 'Turn the shoulder and hide it all the way.', {
    0.2: { c: [6, -44], n: [0, 30], h: [-0.1, -0.16, 0], R: [1.2, -0.7, -0.4, 40, 20] },
    0.4: { c: [10, 34], n: [0, -20], LF: [0.3, 0, 0.32], RF: [0.22, 0, -0.3, 34], h: [0.1, -0.2, 0.04] } }),
  way('behindBack', 'behindBackStep', 'Sit down into it and step through.', {
    0.2: { LF: [0.24, 0.12, 0.18, 20], h: [0, -0.32, 0], c: [28, -20] },
    0.4: { LF: [0.34, 0, 0.36, 0], RF: [0.26, 0, -0.28, 38], h: [0.1, -0.36, 0.06], c: [30, 14] } }),
  way('spinMove', 'halfSpin', 'Show him your back. Change your mind.', {
    0.16: { turn: 70, c: [22, 10] }, 0.36: { turn: 160, c: [26, -24], n: [0, 44], L: [1.5, -0.3, 0.4, 50] },
    0.56: { turn: 50, c: [22, -10], n: [0, 10] }, 0.72: { turn: 0 } }),
  way('spinMove', 'lowSpin', 'Under his arm, nose to the floor.', {
    0.16: { h: [0, -0.42, 0], c: [36, 6] }, 0.36: { h: [0, -0.44, 0], c: [38, 24], L: [1.9, -0.5, 0.1, 20] },
    0.56: { h: [0, -0.36, 0.02], c: [30, 6], L: [1.6, -0.6, 0.4, 20, 12] } }),
  way('callForBall', 'clapForBall', 'Hello? Wide open. Hello?', {
    0.18: { ...both(1.1, 0.02, 0.6, 44) }, 0.4: { ...both(0.15, 0.05, 0.64, 44) },
    0.62: { ...both(1.1, 0.02, 0.6, 44) }, 0.82: { ...both(0.15, 0.05, 0.64, 44) } }),
  way('callForBall', 'pointForBall', 'Right here. In these hands.', {
    0.18: { R: [1, -0.16, 0.9, 20], L: [0.9, -0.4, 0.66, 20], n: [0, -14] }, 0.4: { R: [1, -0.62, 0.6, 20] },
    0.62: { R: [1, -0.14, 0.9, 20] }, 0.82: { ...both(0.8, -0.2, 0.7, 24, -30) } }),
  // Shots
  way('pumpFake', 'shoulderFake', 'Just the shoulders. Just enough.', {
    0.3: { g: [-0.7, 0.1, 0.48], h: [0, -0.14, 0], c: [-2, -30], n: [-12, 22], RF: [0.24, 0, -0.03, 8],
      LF: [0.24, 0, 0.05, 8] }, 0.5: { c: [26, 14], h: [0.08, -0.3, 0.04] } }),
  way('pumpFake', 'upFake', 'He is in the third row now.', {
    0.3: { g: [-0.45, 0.88, 0.32], h: [0, -0.02, 0], ...feet(0.16, 0, 0, 40), c: [-8], f: [0.5, 0, 0.5] },
    0.5: { h: [0, -0.32, 0], g: [-1, -0.6, 0.46], c: [28, -16] } }),
  way('pumpFake', 'wrapFake', 'Pass it. No, do not.', {
    0.3: { g: [0.3, -0.12, 0.92], a: [-1, 0, 0], c: [24, 22], n: [0, 36], h: [0, -0.18, 0.08],
    ...feet(0.24, 0, 0, 0) },
    0.5: { a: [-0.6, -0.3, -0.6], c: [18, -20], n: [0, 0] } }),
  way('fadeaway', 'oneLegFade', 'One knee up, everything else leaning out.', {
    0.46: { RF: [0.15, 0.4, 0.36, 20], LF: [0.12, 0.02, -0.02, 40], p: [-17], c: [-12, -14] },
    0.58: { RF: [0.15, 0.46, 0.42, 20] } }),
  way('fadeaway', 'turnaroundFade', 'Round the shoulder and away.', {
    0.2: { turn: 150, c: [20, 20], g: [-0.3, -0.5, 0.44] }, 0.46: { turn: 344 }, 0.58: { turn: 360 },
    0.8: { turn: 360 } }),
  way('fadeaway', 'kickOutFade', 'Legs out. No whistle. Never a whistle.', {
    0.46: { LF: [0.15, 0.22, 0.42, 10], RF: [0.17, 0.16, 0.38, 10], c: [-18, -8] },
    0.58: { LF: [0.15, 0.24, 0.46, 10], RF: [0.17, 0.18, 0.4, 10] } }),
  way('floater', 'runnerShot', 'Off one foot and still running.', {
    0.4: { R: [0.9, 0.72, 0.3, 20, -70], RF: [0.14, 0.5, 0.36, 10], LF: [0.13, 0.02, -0.32, 50], c: [-4, 16],
      L: [1.5, -0.3, 0.1, 40] }, 0.52: { RF: [0.14, 0.42, 0.3, 14] } }),
  way('floater', 'teardrop', 'Two hands, two feet, one very high arc.', {
    0.4: { R: [0.7, 0.5, 0.56, 34, -70], L: [0.7, 0.34, 0.54, 40, -20], c: [6, 0], RF: [0.16, 0.16, -0.06, 40],
      LF: [0.15, 0.14, 0.02, 40] }, 0.52: { R: [0.65, 0.92, 0.36, 20, -56], L: [0.9, 0.5, 0.5, 40] } }),
  way('hookShot', 'jumpHook', 'Square up and flip it over him.', {
    0.42: { c: [0, 14, 6], p: [0, 18], R: [1.3, 0.5, 0.34, 34, -30], L: [1, 0, 0.5, 70], RF: [0.15, 0.08, 0.02, 40],
      n: [0, -30] },
    0.6: { R: [0.9, 0.98, 0.22, 10, 34], c: [2, 8, 6], RF: [0.15, 0.04, 0.02, 40] } }),
  way('hookShot', 'skyHook', 'Nobody ever found an answer.', {
    0.42: { R: [2.15, 0.36, 0, 8, -10], RF: [0.16, 0.5, 0.32, 10], c: [-4, 30, 16], L: [1.2, -0.02, 0.5, 80] },
    0.6: { R: [0.95, 1, 0.04, 6, 52], RF: [0.16, 0.5, 0.28, 10], c: [-2, 14, 22] } }),
  way('layup', 'fingerRoll', 'Let it roll off the tips.', {
    0.6: { R: [0.8, 0.9, 0.42, 14, -80], c: [0, 16, 4], L: [1.5, -0.3, 0.3, 40], RF: [0.13, 0.48, 0.36, 10],
      LF: [0.12, 0, -0.22, 50] } }),
  way('layup', 'scoopLayup', 'Underneath his arm and up.', {
    0.36: { g: [-1.1, -0.66, 0.42], c: [24, -14] },
    0.6: { R: [0.9, 0.5, 0.8, 10, -80], c: [10, 20], RF: [0.13, 0.36, 0.2, 20], n: [-26],
    L: [1.5, 0.1, 0.4, 50] } }),
  way('layup', 'powerLayup', 'Two feet, two hands, through the contact.', {
    0.36: { LF: [0.2, 0, 0.24, 0], RF: [0.2, 0.04, 0.04, 20], h: [0, -0.32, 0.02], c: [22] },
    0.6: { R: [0.7, 0.96, 0.28, 14, -30], L: [0.8, 0.86, 0.32, 20], RF: [0.18, 0.12, 0.04, 40],
      LF: [0.18, 0.1, -0.06, 40], c: [-4, 4], f: [0.9, 0.9] } }),
  way('reverseLayup', 'upAndUnder', 'Show it high, finish it low.', {
    0.38: { g: [-0.6, 0.7, 0.3], c: [-4, -10], n: [-20], h: [0, -0.16, 0] },
    0.7: { L: [1.2, 0.62, 0.36, 20, -70], c: [-6, -44, -8], RF: [0.13, 0.36, -0.12, 40],
    LF: [0.13, 0.28, -0.3, 50] } }),
  way('reverseLayup', 'reverseScoop', 'Backwards, from the hip, no looking.', {
    0.38: { g: [0.9, -0.6, 0.4] },
    0.7: { L: [1.3, 0.5, -0.2, 20, -60], c: [-26, -40, -8], R: [1.8, 0.2, 0.2, 30], RF: [0.15, 0.44, 0.24, 14],
      LF: [0.14, 0.02, -0.16, 46] } }),
  way('euroStep', 'euroSwing', 'Rip it over everybody on the way past.', {
    0.18: { g: [-1.35, 0.36, 0.3], c: [6, -26, -10], n: [0, 14] },
    0.48: { g: [1.25, 0.46, 0.34], c: [8, 28, 10], n: [0, -14] } }),
  way('euroStep', 'euroLow', 'Ball on the laces, step like a crab.', {
    0.18: { g: [-1.2, -0.72, 0.44], h: [-0.16, -0.36, 0], c: [28, -22, -10] },
    0.48: { g: [1.1, -0.76, 0.46], h: [0.18, -0.4, 0.02], c: [32, 24, 10] } }),
  way('tipIn', 'putBackTwo', 'Both hands, no doubt.', {
    0.38: { L: [0.8, 1, 0.22, 10, -30], RF: [0.18, 0.16, 0.04, 40], LF: [0.18, 0.12, -0.08, 40] },
    0.48: { L: [0.7, 0.98, 0.36, 10, 20] } }),
  // Passes
  way('chestPass', 'pushPass', 'One hand is plenty.', {
    0.12: { g: [-0.95, -0.12, 0.4], c: [10, -24] },
    0.28: { R: [0.95, 0, 0.98, 24, -30], L: [1.3, -0.5, 0.3, 40], c: [18, 20] } }),
  way('chestPass', 'stepAroundPass', 'Find the window beside him.', {
    0.28: { LF: [0.46, 0, 0.36, 0, 20], h: [0.14, -0.26, 0.1], c: [20, 14, -6], R: [0.5, -0.1, 0.94, 40, -30],
      L: [0.9, -0.1, 0.94, 40, -30] }, 0.46: { h: [0.1, -0.24, 0.08] } }),
  way('bouncePass', 'oneHandBounce', 'Swing it out wide and under.', {
    0.12: { g: [-1.1, -0.4, 0.4], c: [18, -22] },
    0.3: { R: [1.3, -0.5, 0.84, 24, -20], L: [1.3, -0.3, 0.3, 40], RF: [0.46, 0, 0.2, 0], LF: [0.2, 0, -0.04, 20],
      h: [-0.1, -0.34, 0.06], c: [30, 18] } }),
  way('bouncePass', 'pocketPass', 'Off the dribble, straight into the seam.', {
    0.12: { g: [-1.15, -0.64, 0.32], c: [24, -20] },
    0.3: { R: [1, -0.74, 0.72, 20, -10], L: [1.3, -0.6, 0.3, 30], c: [28, 12], h: [0, -0.26, 0.06] } }),
  way('overheadPass', 'outletPass', 'Baseball arm. The break is on.', {
    0.2: { w: 0, R: [1.6, 0.4, -0.2, 70, -30], L: [1, 0.1, 0.62, 40], c: [-4, -40] },
    0.4: { R: [0.8, 0.5, 0.8, 24, 30], L: [1.3, -0.4, 0.1, 50], c: [20, 20] },
    0.58: { R: [-0.3, -0.3, 0.7, 30, 40], L: [1.4, -0.5, 0.1], c: [26, 24] } }),
  way('overheadPass', 'skipPass', 'Corner to corner over all of them.', {
    0.2: { g: [-0.6, 0.7, 0], c: [-10, -26], h: [-0.05, -0.1, -0.04] },
    0.4: { c: [20, 26], h: [0.05, -0.12, 0.12] } }),
  way('noLookPass', 'wristFlick', 'Two fingers and a grin.', {
    0.16: { R: [1.3, -0.5, 0.44, 30, -20], n: [-8, -40] },
    0.32: { R: [-0.6, -0.5, 0.72, 30, 64], c: [8, 18], n: [-10, -50], f: [0.5, 0] } }),
  way('behindBackPass', 'wrapPass', 'All the way round, off the wrong foot.', {
    0.18: { c: [4, -46], n: [0, 30], h: [-0.08, -0.12, 0] },
    0.38: { R: [-0.4, -0.62, -0.42, 60, 50], c: [8, 30], L: [1.8, 0, 0.2], LF: [0.27, 0, 0.26],
    RF: [0.2, 0.1, -0.2, 40] } }),
  way('lobPass', 'oneHandLob', 'Up there somewhere. He will find it.', {
    0.44: { R: [0.8, 0.8, 0.5, 20, -60], L: [1.4, -0.2, 0.4, 40], c: [-4, 14] },
    0.68: { R: [0.85, 0.92, 0.36], L: [1.3, -0.4, 0.3] } }),
  way('lobPass', 'scoopLob', 'From the knees to the rim.', {
    0.2: { g: [0, -0.94, 0.4], h: [0, -0.36, -0.02], c: [32] },
    0.44: { R: [0.45, 0.46, 0.8, 20, -74], L: [0.5, 0.46, 0.8, 20, -74], h: [0, -0.02, 0.08], c: [-2] },
    0.68: { ...both(0.6, 0.7, 0.6, 20, -60) } }),
  way('inboundPass', 'inboundBounce', 'Under the arms of the tall one.', {
    0.78: { g: [0.5, -0.3, 0.4], c: [14, 26], h: [0.08, -0.2, 0] },
    0.98: { R: [0.8, -0.5, 0.84, 20, 20], L: [1.1, -0.5, 0.8, 20], c: [30, 16], h: [0.1, -0.3, 0.06],
    LF: [0.4, 0, 0.3] } }),
  way('catchPass', 'catchHigh', 'Pluck it out of the lights.', {
    0.1: { ...both(0.5, 0.5, 0.78, 24, -30), h: [0, -0.06, 0], n: [-8] }, 0.18: { g: [0, 0.4, 0.66] } }),
  way('catchPass', 'catchLow', 'Off the shoelaces, no complaints.', {
    0.1: { ...both(0.4, -0.7, 0.72, 24, -20), c: [30], h: [0, -0.3, 0] },
    0.18: { g: [0, -0.62, 0.62], c: [28], h: [0, -0.3, 0] } }),
  way('catchPass', 'hopCatch', 'Land ready.', {
    0.1: { ...feet(0.26, 0.09, 0, 24), h: [0, -0.03, 0] },
    0.18: { ...feet(0.29, 0, 0, 0), h: [0, -0.25, -0.05], c: [20] } }),
  // The post and the glass
  way('postUp', 'postLean', 'Look over the other shoulder. Lean harder.', {
    0.45: { n: [0, -44], c: [8, -12], h: [-0.06, -0.35, -0.28] }, 1.2: { n: [0, 50], h: [0.06, -0.36, -0.3] } }),
  way('dropStep', 'powerUp', 'Both hands, both feet, all of it.', {
    0.42: { h: [0, -0.4, 0], c: [30, 10] },
    0.7: { R: [0.8, 0.98, 0.2, 14, -30], L: [0.8, 0.98, 0.2, 14, -30], RF: [0.18, 0.14, 0.04, 44],
      LF: [0.18, 0.14, -0.04, 44], f: [1, 0.8] } }),
  way('setScreen', 'screenFists', 'Fists on the chest. Brick wall.', {
    0.2: { R: [0.5, -0.4, 0.4, 76], L: [0.5, -0.4, 0.4, 76], ...feet(0.42), c: [6], h: [0, -0.22, 0] },
    0.6: { h: [0, -0.23, -0.02] }, 0.74: { h: [0, -0.24, -0.09], c: [-6] } }),
  way('boxOut', 'boxOutWide', 'Elbows like a gate.', {
    0.1: { R: [2.3, 0, -0.1, 24], L: [2.3, 0, -0.1, 24], h: [0, -0.38, -0.16] }, 0.5: { h: [-0.1, -0.4, -0.2] },
    0.95: { h: [0.1, -0.4, -0.18] } }),
  way('rebound', 'oneHandBoard', 'Snatch it with one, then remember the other.', {
    0.42: { w: 0, R: [0.8, 1, 0.12, 8, -30], L: [1.6, 0.2, 0.3, 40], RF: [0.15, 0.3, 0.14, 34], c: [-4, 12] },
    0.72: { w: 1, g: [-0.6, -0.1, 0.4] } }),
  way('rebound', 'ripRebound', 'Rip it down and clear some room.', {
    0.42: { RF: [0.28, 0.22, 0.1, 40], LF: [0.28, 0.26, -0.1, 40], c: [-12], f: [1, 0.5] },
    0.72: { g: [-0.7, 0.16, 0.34], c: [16, -30], R: [1.7, 0.1, 0.2, 96], L: [1.7, 0.1, 0.2, 96] },
    0.92: { g: [0.6, 0.16, 0.34], c: [16, 30] } }),
  way('tipOff', 'tipOffStretch', 'Every last inch, and one knee for luck.', {
    0.55: { RF: [0.15, 0.4, 0.24, 30], c: [-10, 24], R: [0.72, 1, 0.08, 6], L: [1.6, -0.6, -0.1, 30] },
    0.66: { R: [0.4, 0.92, -0.16, 8, 50] } }),
  // Defence
  way('defendStance', 'defendLow', 'Slap the floor. Mean it.', {
    0.28: { ...both(2.15, -0.72, 0.36, 20), h: [-0.05, -0.37, -0.12], c: [24] },
    0.6: { ...both(1.9, -0.9, 0.44, 16), h: [0, -0.42, -0.1], c: [30] },
    0.84: { ...both(2.15, -0.7, 0.36, 20), h: [0.05, -0.37, -0.12], c: [24] } }),
  way('contest', 'twoHandContest', 'Straight up. Nothing to call.', {
    0.36: { L: [0.9, 0.95, 0.34, 10, -20], c: [0, 0], RF: [0.18, 0, -0.06, 30], LF: [0.18, 0, 0.1, 24] },
    0.66: { L: [1.1, 0.6, 0.4] } }),
  way('contest', 'handInFace', 'Where the eyes are.', {
    0.36: { R: [0.6, 0.5, 0.86, 20, -60], c: [10, 20], RF: [0.2, 0, -0.24, 40], L: [2, -0.5, 0.1] },
    0.66: { R: [1, 0.3, 0.6] } }),
  way('block', 'twoHandBlock', 'Both hands on it. Mine.', {
    0.42: { L: [0.9, 0.97, 0.05, 10, -40], c: [-12, 0] }, 0.54: { L: [0.4, 0.62, 0.72, 20, 40], c: [18, 0] } }),
  way('block', 'pinBlock', 'Leave it up there on the glass a while.', {
    0.42: { R: [0.75, 1, 0.2, 8, -50], c: [-4, 10], RF: [0.15, 0.2, 0.16, 34] },
    0.54: { R: [0.75, 1, 0.3, 8, -56], c: [0, 12] } }),
  way('block', 'chaseBlock', 'He never heard the footsteps.', {
    0.42: { RF: [0.14, 0.5, 0.32, 20], LF: [0.13, 0.1, -0.34, 50], R: [1, 0.96, -0.1, 10, -40], c: [-12, -26] },
    0.54: { R: [-0.2, 0.6, 0.72, 20, 40], c: [16, 34] } }),
  way('stealPoke', 'stealSwipe', 'Across the front, all wrist.', {
    0.1: { R: [1.9, -0.3, 0.24, 30], c: [22, -26] }, 0.22: { R: [0.1, -0.5, 0.86, 20, 24], c: [28, 34] },
    0.36: { R: [-0.4, -0.4, 0.7] } }),
  way('stealPoke', 'stealUnder', 'Up from the floorboards.', {
    0.1: { R: [1.1, -0.94, 0.3, 16] }, 0.22: { R: [0.6, -0.8, 0.86, 10, -60], h: [0, -0.4, 0.16], c: [36, 20] },
    0.36: { R: [0.7, -0.4, 0.86, 16, -60] } }),
  way('stealLunge', 'laneLeap', 'Two hands into the passing lane.', {
    0.32: { ...both(1, 0.5, 0.8, 12), c: [26, 6], h: [0.04, -0.24, 0.26] }, 0.6: { ...both(1, -0.1, 0.7) } }),
  way('takeCharge', 'sellCharge', 'And the award goes to.', {
    0.42: { c: [-30, 10], L: [2, 0.6, 0.2], R: [1.9, 0.4, 0.3], n: [26], RF: [0.28, 0.12, 0.3, -10] },
    1.4: { ...both(0.5, 0.52, 0.34, 80), f: [1, 0, 0.6] }, 2.4: { ...both(0.5, 0.5, 0.34, 80) } }),
  way('diveLooseBall', 'bellySlide', 'Ten feet on the jersey.', {
    0.4: { RF: [0.2, 0.34, 0.1, 60], LF: [0.16, 0.05, 0, 60], c: [-16] }, 1: { g: [0, -0.14, 0.34], c: [14] } }),
  way('ankleBreak', 'ankleSlip', 'Reached for him and got the floor.', {
    0.38: { c: [30, 10, -20], R: [1.2, -0.3, 0.9, 20], L: [1.8, 0.3, -0.1] },
    0.72: { R: [1.4, -0.9, 0.2, 10], L: [1.9, 0.1, 0.3, 20] } }),
  // At the line and waiting
  way('freeThrow', 'freeThrowSpin', 'Spin it, find the seams, breathe out.', {
    1.3: { g: [0, -0.62, 0.46], c: [14], n: [8] }, 1.46: { a: [-0.2, 0.9, -0.2] }, 1.58: { a: [-1, 0, 0] },
    1.72: { g: [-0.5, -0.24, 0.46], a: [-0.6, -0.3, -0.6], c: [10], n: [-4] } }),
  way('freeThrow', 'freeThrowDip', 'All the way down before it goes up.', {
    1.3: { h: [0, -0.24, -0.06], c: [26], p: [14], g: [0, -0.86, 0.42] },
    1.68: { h: [0, -0.28, -0.06], c: [18], p: [14], g: [-0.4, -0.4, 0.44] } }),
  way('spinBallFinger', 'spinOverhead', 'Higher. Still going.', {
    0.05: { R: [0.9, 0.82, 0.3, 10, -76], n: [-34], c: [-6] },
    0.8: { R: [0.95, 0.86, 0.26, 10, -76], h: [0.04, -0.03, 0] } }),
  way('andOne', 'andOneRoar', 'Everybody in the building heard it.', {
    0.42: { ...both(1.9, -0.4, 0.2, 60, 20), c: [-14], n: [-20], h: [0, -0.24, 0], RF: [0.3, 0, 0],
    LF: [0.3, 0, 0] },
    0.62: { ...both(1.6, -0.7, 0.3, 70, 30), c: [26], n: [0], f: [1, 1] } }),
  way('pointToPasser', 'pointAndNod', 'You saw me. I saw you.', {
    0.25: { R: [0.8, 0.02, 0.98, 20], n: [10] }, 0.45: { n: [-8] }, 0.65: { n: [10], L: [0.4, -0.3, 0.5, 60] } }),
  way('threeSign', 'threeHolster', 'Back in the holster.', {
    0.25: { ...both(0.8, 0.3, 0.6, 60) }, 0.6: { ...both(0.9, 0.42, 0.6, 60), n: [-8] },
    0.85: { ...both(1.4, -0.72, 0.02, 40, 20), c: [4] } }),
  way('waveOff', 'waveClear', 'Everybody out. All of you.', {
    0.4: { L: [2.2, 0.02, 0.4, 30], c: [-2, 0] }, 0.6: { L: [0.8, 0, 0.55, 50] }, 0.78: { L: [2.2, 0, 0.4, 30] } }),
];
