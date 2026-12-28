// Other ways of doing the baseball moves. Each says only what is different at the keys of the plain one, and keeps
// its timing, so a game can show any of them. See vary in ../pose.js.
import { vary } from '../pose.js';
import { BASEBALL } from './baseball.js';

const plain = new Map(BASEBALL.map((clip) => [clip.name, clip]));
const way = (like, name, note, changes) => vary(plain.get(like), name, note, changes);
const both = (...hand) => ({ R: hand, L: hand });

export const BASEBALL_WAYS = [
  // At the plate
  way('tapPlate', 'digIn', 'Move some dirt. It is his box now.', {
    0.35: { g: [-0.9, -0.36, 0.34], a: [-0.2, 0.8, 0.3], n: [20] },
    0.5: { RF: [0.16, 0.04, -0.32, 30], a: [-0.2, 0.8, 0.3] },
    0.62: { RF: [0.16, 0.02, 0, 16], a: [-0.2, 0.8, 0.3] }, 0.76: { RF: [0.16, 0.04, -0.32, 30],
    a: [-0.2, 0.8, 0.3] },
    0.88: { RF: [0.16, 0, -0.14, 0], a: [-0.2, 0.8, 0.3] } }),
  way('practiceSwing', 'practiceUppercut', 'Thinking about the parking lot.', {
    0.6: { g: [0, -0.7, 0.58], a: [-0.8, -0.5, 0.4], c: [18, 10] }, 0.73: { g: [0.7, 0, 0.6], a: [0.7, 0.5, 0.5] },
    0.86: { g: [1.25, 0.36, 0.24], a: [0.1, 0.8, -0.6], c: [-8, 40] } }),
  way('practiceSwing', 'swingLoosener', 'Round the shoulders, one and two.', {
    0.3: { g: [-1.1, 0.3, 0], a: [0.2, 0.5, -0.8], c: [-4, -20] },
    0.6: { g: [0, 0.5, 0.36], a: [-0.9, 0.3, 0.2], p: [6, -20] },
    0.73: { g: [0.8, 0.3, 0.36], a: [-0.2, 0.6, -0.7], p: [6, 0] },
    0.86: { g: [0.4, 0.5, 0.3], a: [-0.9, 0.3, -0.2], p: [6, 0] } }),
  way('takePitch', 'takeLean', 'Suck in the belt buckle.', {
    0.42: { c: [4, -30], h: [0, -0.13, -0.12], n: [4, -10] }, 0.75: { n: [10, -40], h: [0, -0.1, -0.12] } }),
  way('takePitch', 'takeStare', 'Did not move. Did not blink.', {
    0.25: { LF: [0.05, 0, 0.25, 0], f: [0, 1] }, 0.42: { LF: [0.05, 0, 0.25, 0], c: [12, -18] },
    0.75: { c: [8, -8], n: [0, 10], a: [-0.4, 0.7, -0.5] } }),
  way('checkSwing', 'checkHalf', 'Hold it. Hold it. Held it.', {
    0.36: { g: [-0.8, -0.2, 0.44], a: [-0.7, 0.4, 0.1], p: [10, -50] },
    0.5: { h: [0, -0.24, -0.1], c: [16, -16] } }),
  way('bunt', 'dragBunt', 'Already leaving when it gets there.', {
    0.25: { RF: [0.22, 0, -0.1, 14, 10], LF: [0.24, 0, 0.34], h: [0.06, -0.28, 0.06], g: [0, -0.28, 0.62],
    p: [20, -10] },
    0.6: { h: [0.08, -0.3, 0.08], RF: [0.2, 0.05, 0, 30] } }),
  way('brushBack', 'hitTheDeck', 'Flat. Bat over there somewhere.', {
    0.42: { rise: -0.78, tip: -62, R: [2, 0.2, 0.1], L: [2, -0.2, 0.1], RF: [0.3, 0.3, 0.4] },
    0.9: { rise: -0.7, tip: -34, c: [26], ...both(1.7, -0.8, -0.2, 20), RF: [0.24, 0.1, 0.4],
    LF: [0.24, 0.14, 0.42] } }),
  way('hitByPitch', 'hitInThigh', 'That is going to be purple.', {
    0.1: { c: [30, 10], h: [0, -0.28, 0] }, 0.35: { L: [0.8, -0.92, 0.3, 30], c: [38, 4], h: [0, -0.22, 0] },
    0.8: { L: [0.9, -0.92, 0.26, 30], c: [28, 0], LF: [0.14, 0.1, 0.1, 14] }, 1.2: { LF: [0.14, 0, 0.1, 0] } }),
  way('dropBatRun', 'batFlip', 'He knew. Everyone knew.', {
    0.16: { R: [1.9, 0.5, 0.3, 24, 30], L: [1.6, -0.3, 0.2, 30], c: [4, 30], h: [0, -0.06, 0.04], n: [-14] },
    0.42: { n: [0] } }),
  way('dropBatRun', 'flingBatRun', 'No time to put it down nicely.', {
    0.16: { R: [1.5, -0.6, -0.36, 20], L: [1.1, -0.2, 0.6, 50], c: [28, -6], p: [22, 6], h: [0, -0.24, 0.12] } }),
  way('strikeoutSlam', 'breakBatKnee', 'Over the knee. It did not break.', {
    0.6: { g: [0, 0.26, 0.5], a: [-1, 0, 0], RF: [0.16, 0.46, 0.26, 16], c: [4], h: [0.05, -0.02, 0] },
    0.78: { g: [0, -0.52, 0.46], a: [-1, 0, 0], RF: [0.16, 0.44, 0.34, 10], LF: [0.14], c: [30], p: [10],
      h: [0.05, -0.1, 0] },
    0.9: { g: [0, -0.4, 0.5], a: [-1, 0, 0], RF: [0.16, 0.36, 0.3, 14] }, 1.1: { RF: [0.18, 0, 0.04, 0] } }),
  way('helmetTap', 'longWalk', 'Bat on the shoulder, head down.', {
    0.3: { R: [1.3, -0.1, 0.24, 40, 60], c: [14], n: [30] },
    0.6: { L: [1.18, -0.93, 0.1, 12], n: [32, 10], c: [16] },
    0.9: { L: [1.18, -0.93, 0.1, 12], n: [30, -8] } }),
  way('argueCall', 'argueKick', 'And another thing. And the dirt.', {
    0.9: { RF: [0.12, 0.05, -0.24, 20] }, 1.15: { RF: [0.12, 0.08, 0.34, -10], c: [20, 10] },
    1.4: { RF: [0.14, 0, 0, 0] }, 1.8: { ...both(1.9, 0.3, 0.3, 40, -40), c: [-6] } }),
  way('argueCall', 'argueStrikeZone', 'Here to here. Not THERE.', {
    0.9: { R: [0.6, -0.7, 0.7, 10], L: [0.6, -0.05, 0.7, 20], c: [16, 0] },
    1.15: { R: [0.6, -0.7, 0.7, 10], n: [0, 20] },
    1.4: { R: [2.1, -0.5, 0.4, 20], L: [0.6, -0.05, 0.7, 20], n: [0, -20] },
    1.8: { ...both(0.5, 0.5, 0.3, 84), c: [-8] } }),
  way('batterReady', 'batterRock', 'Front foot, back foot, front foot.', {
    0.4: { h: [0, -0.15, 0.05], RF: [0.2, 0.01, -0.17, 14, 40] },
    0.8: { h: [0, -0.15, -0.1], RF: [0.2, 0, -0.17, 0, 40], LF: [0.04, 0.02, 0.25, 14, -34] },
    1.15: { LF: [0.04, 0, 0.25, 0, -34] } }),
  // On the bases
  way('leadOff', 'leadTwitch', 'Fingers going like a gunfighter.', {
    0.2: { ...both(1.7, -0.6, 0.34, 30, -10), h: [0, -0.35, 0] },
    0.65: { RF: [0.42, 0.06, 0, 20], ...both(1.7, -0.56, 0.34, 30, 20) },
    1: { LF: [0.42, 0.06, 0, 20], ...both(1.7, -0.6, 0.34, 30, -10) } }),
  way('headFirstSlide', 'swimSlide', 'Round the tag with the other hand.', {
    0.56: { L: [1.6, 0.3, 0.2, 20], R: [0.9, 0.98, 0.24, 10] },
    0.95: { L: [0.8, 0.96, 0.3, 14], R: [1.6, 0.2, 0.2, 20] },
    1.5: { L: [0.8, 0.9, 0.3], R: [1.6, 0.1, 0.2] } }),
  way('feetFirstSlide', 'hookSlide', 'Catch the bag with a toe going by.', {
    0.36: { RF: [0.36, 0.03, -0.06, 0, 40], LF: [0.16, 0.24, 0.2, 10, 40], c: [26, -16], L: [1.8, -0.8, -0.1, 20] },
    0.62: { RF: [0.34, 0.1, 0, -10, 40] } }),
  way('feetFirstSlide', 'popUpSlide', 'Standing before the dust has.', {
    0.62: { ...both(1.9, 0.3, 0, 20) }, 0.9: { ...both(1.9, 0.4, 0.1, 20), tip: -40, rise: -0.6 },
    1.25: { rise: -0.04, tip: 0, c: [8], RF: [0.2, 0, 0.1, 0], LF: [0.2, 0, -0.1, 10],
    ...both(1.9, 0.02, 0.2, 14) } }),
  way('crossPlate', 'platePoint', 'One finger, straight up.', {
    0.8: { R: [1, 0.98, 0.1, 8], L: [1.1, -0.66, 0.3, 30], n: [-34] } }),
  way('crossPlate', 'plateClap', 'Clap clap. Next.', {
    0.6: { ...both(1.2, -0.1, 0.5, 44), h: [0, -0.1, 0], RF: [0.14, 0, 0.1], go: 0.5 },
    0.8: { ...both(0.15, 0, 0.6, 44), n: [0] },
    1: { ...both(1.2, -0.05, 0.5, 44), RF: [0.14, 0, 0], h: [0, -0.02, 0], c: [2] },
    1.16: { ...both(0.15, 0, 0.6, 44) } }),
  // On the mound and behind the plate
  way('signStare', 'signOverGlove', 'Just the eyes, over the leather.', {
    0.1: { p: [8], c: [10], L: [0.25, 0.16, 0.5, 60], R: [0.25, 0.1, 0.46, 60], h: [0, -0.05, -0.02] } }),
  way('rosinBag', 'rosinToss', 'Up, down, up, and gone.', {
    1: { R: [0.9, 0.05, 0.6, 20, -60] }, 1.2: { R: [0.9, -0.42, 0.6, 20, -60] },
    1.4: { R: [0.9, 0.05, 0.6, 20, -60] },
    1.8: { ...both(0.2, -0.3, 0.54, 40), f: [0.4, 0, 0] } }),
  way('fistPumpMound', 'moundRoar', 'Spin off the mound and tell them.', {
    0.16: { turn: 100, R: [1.2, 0.2, 0.4, 70] }, 0.34: { turn: 200, R: [1.4, -0.6, 0.3, 80],
    L: [1.4, -0.6, 0.3, 80], c: [30, 0] },
    0.8: { turn: 250, c: [-10], ...both(1.8, -0.5, 0.1, 50), n: [-20] }, 1.1: { turn: 360 } }),
  way('fistPumpMound', 'glovePunch', 'Straight into the leather.', {
    0.16: { R: [1.4, 0.1, 0.1, 70], L: [0.4, -0.2, 0.56, 40], LF: [0.18, 0, 0.1, 0] },
    0.34: { turn: 30, R: [0.3, -0.18, 0.6, 50], LF: [0.2, 0, 0.14, 0], c: [20, 20], h: [0, -0.16, 0] },
    0.8: { R: [1, 0.6, 0.3, 60], h: [0, -0.06, 0], c: [-4] } }),
  way('catcherSigns', 'catcherWiggle', 'Four fingers, then the glove, low.', {
    0.4: { R: [0.3, -0.96, 0.16, 30] }, 0.6: { R: [0, -1, 0.14, 10] }, 0.9: { R: [0.3, -0.96, 0.16, 30] },
    1.2: { L: [1, -0.8, 0.56, 24], h: [0.06, -0.58, -0.18] },
    1.6: { L: [1.4, -0.7, 0.5, 24], h: [0, -0.58, -0.2] } }),
  way('framePitch', 'frameLow', 'Lift it like it was always there.', {
    0.28: { L: [1.1, -0.84, 0.72, 20], c: [24] }, 0.5: { L: [0.8, -0.56, 0.76, 20], c: [16] } }),
  way('framePitch', 'frameHigh', 'Bring it down off the shelf.', {
    0.28: { L: [0.9, 0.32, 0.76, 20], h: [0, -0.5, -0.18] }, 0.5: { L: [0.7, 0, 0.78, 20], h: [0, -0.57, -0.2] } }),
  way('catcherThrow', 'catcherSnap', 'By the ear and away.', {
    0.38: { h: [0, -0.32, 0.02] }, 0.52: { R: [1.6, 0.14, -0.06, 84, -40], h: [0, -0.26, 0.06], c: [0, -46] },
    0.84: { R: [-0.4, -0.4, 0.66, 30, 40], RF: [0.2, 0, -0.1, 34] } }),
  // In the field
  way('fieldReady', 'fieldSway', 'Toes, heels, toes.', {
    0.4: { h: [-0.06, -0.26, -0.06], RF: [0.36, 0, 0], LF: [0.36, 0.03, 0, 10] },
    0.75: { h: [0.06, -0.26, -0.06], RF: [0.36, 0.03, 0, 10], LF: [0.36, 0, 0, 0] },
    0.95: { h: [0, -0.33, -0.1] } }),
  way('groundBall', 'oneHandScoop', 'On the run, off the front foot.', {
    0.2: { L: [0.4, -1, 0.7, 10, -30], R: [1.7, -0.4, -0.1, 30], RF: [0.26, 0, -0.32, 34], LF: [0.22, 0, 0.3] },
    0.4: { h: [0.04, -0.44, 0.02], c: [32, 10] } }),
  way('groundBall', 'kneeDown', 'Nothing gets through that.', {
    0.2: { h: [0, -0.42, -0.1], RF: [0.3, 0.03, -0.38, 64], LF: [0.24, 0, 0.26], p: [22], c: [34] },
    0.4: { h: [0, -0.5, -0.06], R: [0.2, -0.86, 0.56, 14, -30] } }),
  way('backhand', 'backhandSlide', 'Knee in the dirt, glove behind it.', {
    0.42: { h: [-0.16, -0.52, 0.1], RF: [0.4, 0.04, -0.3, 64], L: [-1.3, -0.94, 0.48, 30, 40],
    R: [1.9, -0.3, 0.1, 20] } }),
  way('divingStop', 'divingSmother', 'Everything in front of it.', {
    0.36: { R: [0.9, 0.86, 0.36, 12], L: [0.9, 0.98, 0.2, 10], RF: [0.24, 0.2, 0.1, 60], c: [-14] } }),
  way('flyCatch', 'oneHandFly', 'Two hands is for beginners.', {
    0.3: { R: [1.4, -0.6, 0.3, 30], L: [0.7, 0.76, 0.36, 20, -40], c: [-6, 12] },
    1: { R: [1.3, -0.6, 0.3], L: [0.9, 0.1, 0.6, 30] } }),
  way('flyCatch', 'shadeCatch', 'One hand for the sun, one for the ball.', {
    0.3: { R: [0.8, 0.48, 0.4, 84, -30], L: [0.8, 0.6, 0.5, 26, -40] }, 0.6: { R: [0.8, 0.46, 0.4, 84, -30] },
    0.8: { R: [0.8, 0.44, 0.5, 40, -30] } }),
  way('basketCatch', 'hipCatch', 'By the pocket, looking at the crowd.', {
    0.3: { g: [0.6, -0.66, 0.4], n: [-40, 14] }, 0.82: { g: [0.6, -0.74, 0.36], n: [0, -30], c: [6, 10] } }),
  way('wallRob', 'wallClimb', 'One spike in the padding.', {
    0.6: { RF: [0.17, 0.56, 0.36, 0], LF: [0.15, 0.08, -0.2, 50], c: [-10, -28, -8], R: [1.8, 0.4, 0.3] },
    1.35: { R: [1.3, -0.5, 0.2, 50], n: [-20] } }),
  way('divingCatch', 'backhandDive', 'Wrong side. Right hand anyway.', {
    0.42: { L: [-0.2, 0.92, 0.36, 20, 30], c: [-6, -22], R: [1.8, 0, 0.2] }, 1.1: { L: [-0.2, 0.8, 0.44] },
    1.5: { L: [0.6, 0.74, 0.6, 10], c: [-22, 0] } }),
  way('crowHop', 'crowHopHigh', 'Knee up, chest up, long way to go.', {
    0.26: { RF: [0.13, 0.36, 0.36, 10, 60], c: [-10, -26], h: [0, -0.02, 0] },
    0.46: { LF: [0.12, 0.4, 0.44], c: [-20, -60], h: [0, -0.1, -0.08] } }),
  way('longThrow', 'highThrow', 'Straight over the top.', {
    0.28: { R: [1.5, 0.4, -0.3, 60, -40], c: [-8, -50, 6] },
    0.38: { R: [1.4, 0.7, 0.02, 50, -50], c: [-8, -10, 10] },
    0.48: { R: [0.6, 0.5, 0.8, 20, 34], c: [26, 16, 8] } }),
  way('longThrow', 'snapThrow', 'Out of the glove and off the ear.', {
    0.28: { R: [1.5, 0.16, 0, 86, -40], LF: [0.18, 0.05, 0.22], c: [0, -40] },
    0.38: { R: [1.4, 0.34, 0.24, 70, -50], LF: [0.18, 0, 0.3] },
    0.68: { R: [-0.3, -0.3, 0.7, 30, 40], c: [24, 20], RF: [0.18, 0, -0.16, 36] } }),
  way('sidearmThrow', 'submarineThrow', 'Knuckles in the grass.', {
    0.18: { R: [2, -0.5, -0.24, 10, -30], c: [40, -50, -14], h: [0, -0.4, -0.04] },
    0.34: { R: [1.5, -0.5, 0.8, 10, 20], c: [44, 16, -14] } }),
  way('sidearmThrow', 'flipThrow', 'Short, soft, chest high.', {
    0.18: { R: [1.3, -0.62, 0.1, 30, 20], c: [30, -20], L: [1.3, -0.3, 0.5, 40] },
    0.34: { R: [0.6, -0.36, 0.92, 20, -50], c: [24, 12] }, 0.52: { R: [0.7, -0.1, 0.9, 20, -50], c: [18, 14] } }),
  way('doublePlay', 'doublePlayStep', 'Across the bag and out of harm.', {
    0.5: { LF: [0.36, 0.1, 0.3], h: [0.1, -0.1, 0] }, 0.76: { LF: [0.4, 0.14, 0.36], RF: [0.2, 0.2, -0.36, 50] } }),
  way('applyTag', 'swipeTag', 'Sweep it across and show it.', {
    0.4: { L: [1.5, -0.88, 0.5, 20], c: [36, 22] }, 0.62: { L: [-0.4, -0.7, 0.62, 24], c: [30, -18],
    h: [0, -0.28, 0] } }),
  way('applyTag', 'highTag', 'On the shoulder going by.', {
    0.4: { L: [0.6, -0.22, 0.92, 20], c: [20, -10], p: [14], h: [0, -0.24, 0.06] },
    0.62: { L: [0.8, 0.4, 0.6], c: [6] } }),
  way('callIt', 'waveEmOff', 'Mine. MINE. Move.', {
    0.2: { L: [0.6, 0.7, 0.4, 24], R: [1.9, -0.1, 0.3, 14] },
    0.42: { L: [0.6, 0.72, 0.4, 24], R: [0.7, -0.2, 0.7, 30] },
    0.62: { L: [0.6, 0.7, 0.4, 24], R: [1.9, -0.1, 0.3, 14] },
    0.84: { L: [0.6, 0.72, 0.4, 24], R: [0.7, -0.2, 0.7, 30] } }),
  way('shadeSun', 'glassesDown', 'Flip them down. Much better.', {
    0.35: { R: [0.6, 0.5, 0.4, 70, -10], n: [-10] }, 0.7: { R: [0.6, 0.36, 0.46, 70, 20], n: [-26] },
    1.3: { R: [1.18, -0.9, 0.14, 14, 0], n: [-34, 16] } }),
  way('poundGlove', 'glovePop', 'Work the pocket.', {
    0.16: { L: [0.3, -0.1, 0.56, 50] }, 0.28: { R: [0.2, -0.08, 0.62, 50] }, 0.46: { R: [1.1, 0.1, 0.4, 70] },
    0.58: { R: [0.2, -0.08, 0.62, 50], c: [10] } }),
  way('outSignal', 'horns', 'Little finger, pointing finger. Two.', {
    0.25: { L: [1.15, 0.92, 0.1, 10] }, 0.6: { L: [1.35, 0.9, 0.05, 10], R: [1.35, 0.9, 0.05, 10] },
    0.95: { L: [1.15, 0.92, 0.1, 10] } }),
  way('spitSeeds', 'spitSeedsFar', 'New record.', {
    0.6: { n: [-20, -20], c: [-8], R: [1.62, -0.72, -0.02, 62] }, 0.75: { n: [20, -16], c: [20], f: [1, 0, 0] } }),
  way('kickDirt', 'smoothDirt', 'Rake it with a cleat.', {
    0.25: { RF: [0.3, 0.02, 0.1, 10], h: [0.04, -0.06, 0] }, 0.42: { RF: [0, 0.02, 0.16, 10] },
    0.68: { RF: [0.3, 0.02, 0.1, 10] },
    0.86: { RF: [0, 0.02, 0.18, 10] } }),
  way('stretchPitch', 'highKickStretch', 'Knee to the chest anyway.', {
    0.2: { LF: [0.05, 0.5, 0.2, 24], h: [0, -0.04, -0.05], c: [6, -14] } }),
];
