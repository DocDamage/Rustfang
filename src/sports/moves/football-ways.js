// Other ways of doing the football moves. Each says only what is different at the keys of the plain one, and keeps
// its timing, so a game can show any of them. See vary in ../pose.js.
import { vary } from '../pose.js';
import { FOOTBALL } from './football.js';

const plain = new Map(FOOTBALL.map((clip) => [clip.name, clip]));
const way = (like, name, note, changes) => vary(plain.get(like), name, note, changes);
const both = (...hand) => ({ R: hand, L: hand });
const feet = (...foot) => ({ RF: foot, LF: foot });

export const FOOTBALL_WAYS = [
  // Quarterback and the snap
  way('shotgunCatch', 'snapHigh', 'Over his head, nearly.', {
    0.2: { g: [0, 0.42, 0.7], h: [0, -0.04, 0], n: [-10] } }),
  way('shotgunCatch', 'snapLow', 'Scrape it off the turf.', {
    0.2: { g: [0, -0.78, 0.62], h: [0, -0.32, 0], c: [30], p: [22] } }),
  way('passFake', 'pumpFakeDeep', 'Sell the bomb.', {
    0.24: { g: [-1.4, 0.4, 0.12], c: [-6, -50], LF: [0.14, 0.06, 0.4], h: [0, -0.1, -0.08] },
    0.4: { g: [-0.6, 0.44, 0.6], c: [16, 12], LF: [0.14, 0, 0.42], h: [0, -0.18, 0.1] } }),
  way('throwOnRun', 'sidearmSling', 'Round the edge of the rush.', {
    0.22: { R: [2.1, 0, -0.1, 20, -30], c: [6, -50, -10] },
    0.36: { R: [1.6, 0, 0.78, 14, 20], c: [14, 20, -8] }, 0.52: { R: [-0.5, -0.3, 0.6, 30, 50] } }),
  way('throwOnRun', 'rollOutLob', 'Drop it over the top of everyone.', {
    0.22: { R: [1.6, 0.5, -0.1, 70, -40], c: [-8, -46] }, 0.36: { R: [0.8, 0.88, 0.5, 20, 10], c: [-2, 10] },
    0.52: { R: [0.3, 0.3, 0.8, 24, 60], c: [10, 20] } }),
  way('quickSlant', 'quickOut', 'Hips to the sideline, ball already gone.', {
    0.2: { c: [0, -62], LF: [0.3, 0, 0.22, 0, 20] }, 0.32: { R: [1.1, 0.34, 0.9, 24, 24], c: [12, 6] } }),
  way('quickSlant', 'bulletPass', 'Throw it through him if you have to.', {
    0.2: { h: [0, -0.18, -0.04], LF: [0.14, 0.1, 0.36] },
    0.32: { h: [0, -0.22, 0.14], LF: [0.14, 0, 0.44], RF: [0.18, 0, -0.32, 46], c: [24, 22], f: [0.7, 1] } }),
  way('shovelPass', 'flipPass', 'One wrist, no windup.', {
    0.14: { g: [-0.8, -0.6, 0.34], c: [20, -20] },
    0.32: { R: [-0.3, -0.36, 0.78, 30, 50], L: [1.3, -0.4, 0.3, 40], c: [16, 20] } }),
  way('handOff', 'handOffReach', 'Stretch it out to him.', {
    0.44: { turn: 122, R: [0.8, -0.44, 0.92, 10, -10], LF: [0.2, 0, 0.42], c: [28, 20], h: [0, -0.26, 0.04] } }),
  way('takeHandoff', 'takeHigh', 'Clamp it like a sandwich.', {
    0.16: { R: [0, 0, 0.5, 96], L: [0.1, -0.76, 0.52, 20, -30], h: [0, -0.18, 0], c: [26] },
    0.3: { g: [0, -0.42, 0.34], c: [30] } }),
  way('pitchToss', 'basketToss', 'Two hands and a prayer to the edge.', {
    0.16: { g: [-0.6, -0.9, 0.4], h: [0, -0.3, 0], c: [30, -24] },
    0.36: { R: [-0.8, -0.6, 0.6, 20, -56], L: [1.4, -0.6, 0.6, 20, -56], c: [20, 36] } }),
  way('qbSlide', 'baseballSlide', 'He has seen it done on a diamond.', {
    0.38: { RF: [0.02, 0.2, 0.2, 0, 60], LF: [0.2, 0.05, 0], L: [1.9, 0.3, 0, 10], c: [30, -10] },
    1.5: { n: [0, -24] } }),
  // Carrying it
  way('spinTackle', 'spinLow', 'Spin with one hand nearly on the grass.', {
    0.12: { h: [0, -0.42, 0], c: [42, 10] }, 0.3: { h: [0, -0.44, 0], c: [44, 0], L: [1.6, -0.9, 0.4, 16] },
    0.48: { h: [0, -0.36, 0], L: [1.6, -0.6, 0.3, 20] } }),
  way('spinTackle', 'spinHop', 'On one toe like a music box.', {
    0.3: { LF: [0.2, 0.36, 0.2, 20], h: [0, -0.08, 0], c: [10], L: [2, 0.3, 0.1, 30], RF: [0.1, 0, 0, 40] },
    0.48: { LF: [0.2, 0.1, 0.1, 10], h: [0, -0.16, 0] } }),
  way('stiffArm', 'stiffArmHigh', 'Straight to the face mask.', {
    0.28: { L: [1.3, 0.36, 0.86, 12, -70], c: [10, -20, 4] }, 0.5: { L: [1.5, 0.34, 0.76, 12, -70] } }),
  way('stiffArm', 'stiffArmLow', 'Push the helmet into the ground.', {
    0.28: { L: [1.6, -0.5, 0.8, 12, -70], c: [28, -18, 6], h: [0, -0.2, 0] },
    0.5: { L: [1.8, -0.62, 0.6, 12, -70] } }),
  way('hurdle', 'hurdleTuck', 'Knees to the chest.', {
    0.42: { LF: [0.17, 0.5, 0.32, 20], RF: [0.19, 0.46, 0.22, 30], c: [30], L: [1.9, 0, 0.4, 30] } }),
  way('hurdle', 'hurdleSplit', 'Full stride, four feet up.', {
    0.42: { LF: [0.14, 0.3, 0.78, -10], RF: [0.17, 0.3, -0.68, 60], c: [4], L: [1.7, 0.5, 0.2, 20] } }),
  way('truckStick', 'shoulderDip', 'Lower. Lower. Now up.', {
    0.16: { c: [40, 30, 8], h: [0, -0.38, 0.02] }, 0.34: { c: [26, -24], L: [0.4, -0.5, 0.36, 90],
    h: [0, -0.2, 0.18] } }),
  way('truckStick', 'forearmShiver', 'Lead with the elbow.', {
    0.16: { L: [0.9, -0.5, 0.16, 90], c: [28, 26, 4] }, 0.34: { L: [0.4, 0.06, 0.72, 96], c: [12, -24] } }),
  way('deadLeg', 'hopStep', 'Both feet, both ways.', {
    0.1: { RF: [0.27, 0.18, 0.2, 10], LF: [0.22, 0.1, 0, 20], h: [0, -0.1, 0] },
    0.2: { RF: [0.32, 0, 0.2, 0], LF: [0.3, 0, 0.1, 0], h: [0, -0.32, 0], c: [24] },
    0.3: { RF: [0.3, 0.12, 0.1, 20], LF: [0.34, 0.1, 0.1, 20], h: [0.06, -0.18, 0] } }),
  way('deadLeg', 'crossStep', 'One leg over the other and gone.', {
    0.2: { LF: [0.04, 0.12, 0.2, 10], RF: [0.24, 0, 0, 10], c: [20, -20], L: [1.8, -0.2, 0.2, 30] },
    0.3: { LF: [-0.08, 0, 0.24, 0], RF: [0.26, 0.1, -0.1, 30], c: [20, 20] } }),
  way('highStep', 'prance', 'Hand out, waving to the balcony.', {
    0.02: { L: [1.9, 0.3, 0.2, 40, -20], c: [-10], n: [-10] }, 0.32: { L: [2, 0.6, 0.1, 30, 20], c: [-10, 10] } }),
  way('diveForLine', 'pylonReach', 'Corner of the carpet, one arm out.', {
    0.42: { g: [-1.1, 0.86, 0.26], c: [-10, 0, -10], LF: [0.24, 0.36, 0.1, 60] }, 0.72: { c: [-4, 0, 0] } }),
  way('diveForLine', 'superDive', 'Feet together, chin up, fly.', {
    0.42: { ...feet(0.13, 0.03, 0, 60), g: [0, 0.8, 0.5], c: [-20], n: [-20] }, 0.72: { c: [-14], n: [-20] } }),
  way('pileLeap', 'pileRoll', 'Off the top bunk.', {
    0.52: { RF: [0.2, 0.5, 0.3, 30], LF: [0.2, 0.46, 0.2, 30], g: [0, 0.8, 0.44], c: [26] } }),
  // Receivers
  way('swimRelease', 'ripRelease', 'Under his hands and past his hip.', {
    0.14: { R: [1.2, -0.92, 0.1, 20], L: [1, -0.4, 0.5, 50], h: [0.04, -0.32, 0], c: [26, -20] },
    0.32: { R: [0.6, 0.2, 0.8, 60, -20], L: [1.5, -0.5, 0, 50], c: [24, 30, -6], h: [0, -0.28, 0.06] } }),
  way('routeCut', 'stutterCut', 'Chop the feet, then vanish.', {
    0.18: { h: [-0.08, -0.36, -0.08], c: [26, 0, -8], RF: [0.36, 0.06, 0.18, 14, 20], LF: [0.24, 0, 0.02, 10],
      ...both(1.4, -0.4, 0.5, 50) } }),
  way('catchStride', 'basketStride', 'Down by the belt, still flying.', {
    0.16: { g: [0.3, -0.5, 0.7], n: [-6, 40], c: [10, 12] }, 0.32: { g: [0.2, -0.56, 0.6] } }),
  way('catchStride', 'highStride', 'Up and over the wrong shoulder.', {
    0.16: { g: [-0.3, 0.78, 0.44], n: [-34, -24], c: [-6, -14] }, 0.32: { g: [-0.2, 0.6, 0.5], n: [-20, -10] } }),
  way('catchStride', 'oneHandStride', 'The other hand was busy waving.', {
    0.16: { w: 0, R: [0.7, 0.44, 0.84, 14, -40], L: [1.4, -0.5, 0.1, 40], c: [2, 16] },
    0.32: { w: 0.2, R: [0.8, 0.2, 0.74, 20, -40] }, 0.5: { w: 1 } }),
  way('highPointCatch', 'mossCatch', 'Right on top of him.', {
    0.42: { c: [-16, 12], RF: [0.19, 0.5, 0.34, 20], LF: [0.17, 0.06, -0.22, 50], g: [-0.2, 1, 0.12],
    f: [1, 0.6] } }),
  way('highPointCatch', 'backShoulder', 'Turn back for it at the last second.', {
    0.18: { c: [24, 20], n: [-16, 40] },
    0.42: { c: [-10, 46], p: [0, 16], n: [-20, 30], g: [0.5, 0.88, 0], RF: [0.17, 0.2, -0.2, 46] },
    0.8: { c: [22, 0], p: [16, 0] } }),
  way('oneHandCatch', 'oneHandPalm', 'It just stuck there.', {
    0.42: { c: [-10, 16, -4], p: [-4], L: [1.1, 0.98, 0.16, 8, -50], RF: [0.17, 0.5, 0.24, 20], n: [-26, 10],
      R: [1.7, -0.5, 0, 30] } }),
  way('divingGrab', 'divingScoop', 'Fingers under it. Ask anyone.', {
    0.4: { g: [0, 0.76, 0.56], c: [-2], RF: [0.2, 0.3, 0.1, 60] }, 1.05: { g: [0.2, 0, 0.44], c: [8, 10] } }),
  way('divingGrab', 'layoutGrab', 'Flat as a plank from here to there.', {
    0.4: { g: [0, 0.99, 0.16], c: [-20], ...feet(0.13, 0.03, 0, 60), n: [-20] }, 1.05: { n: [0] } }),
  way('toeTap', 'toeDrag', 'Leave two lines in the paint.', {
    0.3: { RF: [0.04, 0, -0.18, 60], LF: [0.1, 0, 0.06, 40], g: [1.5, 0.36, 0.5], c: [8, 20, 24] },
    0.5: { RF: [0.02, 0, -0.28, 70], LF: [0.06, 0.02, -0.06, 66] } }),
  way('dropPass', 'doubleClutch', 'Had it. Lost it. Had it. Lost it.', {
    0.26: { ...both(0.4, 0.3, 0.8, 24, -30) }, 0.42: { ...both(0.8, -0.3, 0.7, 30, -40), f: [0.4, 0, 1] },
    0.6: { ...both(0.4, 0.2, 0.7, 40, -30), h: [0, -0.16, 0] } }),
  // The line
  way('passBlock', 'passBlockPunch', 'One hand, other hand, stay square.', {
    0.05: { R: [0.8, -0.2, 0.6, 44, -50], L: [0.8, -0.05, 0.92, 30, -50] },
    0.35: { R: [0.8, -0.05, 0.94, 30, -50], L: [0.8, -0.2, 0.6, 44, -50], c: [10, 14] }, 0.7: { c: [10, -14] } }),
  way('driveBlock', 'driveBlockHigh', 'Get under the shoulders and lift.', {
    0.18: { h: [0, -0.26, 0.1], p: [22], ...both(0.8, 0.12, 0.88, 34, -50) }, 0.4: { h: [0, -0.24, 0.1] },
    0.62: { h: [0, -0.2, 0.12] } }),
  way('pancake', 'pancakeDrive', 'Keep going until there is only grass.', {
    0.16: { h: [0, -0.4, 0.06], p: [38] }, 0.4: { ...both(0.7, -0.5, 0.88, 20, -50), c: [36],
    h: [0, -0.26, 0.22] } }),
  way('rushSwim', 'rushSpin', 'One shoulder, then the other, then the quarterback.', {
    0.18: { turn: 20 }, 0.42: { turn: 190, R: [1.4, -0.3, 0.3, 50], c: [24, 20], L: [1.5, -0.3, 0.1, 50] },
    0.64: { turn: 340 }, 0.95: { turn: 360 } }),
  way('bullRush', 'longArm', 'One arm, locked, all the way back.', {
    0.45: { L: [1.4, -0.4, 0.2, 50], R: [0.5, 0.12, 0.98, 14, -60], c: [20, 26] }, 0.75: { h: [0, -0.24, 0.14] } }),
  // Defence
  way('jamReceiver', 'jamOneHand', 'Stick one on him and turn him.', {
    0.22: { L: [1.4, -0.3, 0.3, 50], R: [0.6, 0, 0.98, 20, -60], c: [12, 26], RF: [0.3, 0, 0.24] } }),
  way('wrapTackle', 'lowWrap', 'Take the legs, the rest follows.', {
    0.14: { h: [0, -0.48, 0.1], c: [30] },
    0.3: { h: [0, -0.52, 0.2], c: [36, 10], ...both(0.1, -0.64, 0.7, 40) } }),
  way('wrapTackle', 'highWrap', 'Round the shoulders and hang on.', {
    0.14: { h: [0, -0.26, 0.1], p: [24], c: [16], ...both(1.9, 0.1, 0.5, 40) },
    0.3: { h: [0, -0.2, 0.16], c: [10, 6], p: [20], ...both(0.1, 0.06, 0.76, 56) } }),
  way('wrapTackle', 'dragTackle', 'Hang on and be somebody else his anchor.', {
    0.3: { h: [0, -0.34, 0.22], c: [12, -14], ...both(0.1, -0.2, 0.8, 50), n: [-10, 30] },
    0.66: { ...both(0.3, 0.5, 0.6, 40), c: [-12, 0], RF: [0.24, 0, 0, 60], LF: [0.24, 0.02, -0.04, 60] },
    1: { ...both(0.2, 0.6, 0.4, 50), RF: [0.16, 0.02, 0, 60], LF: [0.18, 0.26, 0.16, 60] } }),
  way('diveTackle', 'shoestring', 'One hand on one heel.', {
    0.34: { R: [0.7, 0.8, 0.6, 10], L: [1.6, 0.3, 0.3, 20], c: [4, 14], RF: [0.2, 0.3, 0.1, 60] },
    0.56: { R: [0.2, 0.8, 0.44, 20, 40], L: [1.5, 0.3, 0.2, 20] } }),
  way('diveTackle', 'flyingTackle', 'Arms like a net.', {
    0.34: { ...both(1.5, 0.78, 0.36, 14), c: [-16], RF: [0.24, 0.1, 0, 60], LF: [0.24, 0.22, 0.1, 60] },
    0.56: { ...both(-0.2, 0.6, 0.44, 50) } }),
  way('bigHit', 'hitStick', 'Other shoulder. Same result.', {
    0.14: { c: [30, -28] }, 0.3: { c: [8, 30], R: [1.4, -0.4, 0, 70], L: [0.5, -0.05, 0.62, 80] } }),
  way('bigHit', 'explodeHit', 'Both hands through the numbers.', {
    0.14: { c: [34, 0], ...both(1, -0.6, 0.3, 50) },
    0.3: { ...both(0.9, 0, 0.84, 40, -50), c: [4, 0], h: [0, -0.06, 0.24] }, 0.55: { h: [0, -0.12, 0.12] } }),
  way('stripBall', 'peanutPunch', 'Uppercut. The ball, not him.', {
    0.14: { R: [1.3, -0.72, 0, 60] }, 0.28: { R: [0.4, -0.24, 0.86, 40, 0], c: [14, 30] },
    0.46: { R: [0.5, 0.2, 0.7] } }),
  way('swatPass', 'twoHandSwat', 'Volleyball rules.', {
    0.34: { L: [0.8, 0.98, 0.2, 8, -30], c: [-8, 0] }, 0.44: { L: [0.5, 0.7, 0.66, 20, 40], c: [14, 0] } }),
  way('interception', 'pickBasket', 'Never even lifted his arms.', {
    0.14: { c: [26], h: [0, -0.34, 0.1] }, 0.34: { g: [0, -0.24, 0.68], c: [18] } }),
  way('interception', 'pickHigh', 'Top shelf.', {
    0.34: { g: [-0.2, 0.92, 0.34], RF: [0.17, 0.34, 0.24, 30], LF: [0.16, 0.04, -0.2, 46], c: [-6, 10], n: [-20] },
    0.68: { n: [0] } }),
  // Going down and getting up
  way('tackledBack', 'flattened', 'Both feet off the ground at once.', {
    0.14: { c: [-32], n: [28], L: [2, 0.6, 0], RF: [0.18, 0.1, 0.2, 0] },
    0.46: { L: [2.1, 0.3, 0.1], RF: [0.3, 0.5, 0.6], LF: [0.3, 0.5, 0.56] } }),
  way('tackledBack', 'spunDown', 'Turned round and sat down.', {
    0.14: { c: [-14, 40], turn: -20, L: [1.8, -0.2, 0.5] },
    0.46: { c: [20, 24], turn: -34, L: [1.8, -0.7, 0.1], RF: [0.26, 0.2, 0.3] }, 0.75: { c: [14, 6] },
    1.7: { turn: 0, c: [10, 0] } }),
  way('tackledFront', 'tripped', 'The turf monster got him.', {
    0.14: { c: [20], L: [1.7, 0.4, 0.4], RF: [0.16, 0.3, -0.5, 60], LF: [0.16, 0, -0.34, 56] },
    0.42: { L: [1.5, 0.5, 0.46], c: [-10] } }),
  way('tackledFront', 'draggedDown', 'With one of them round his ankles.', {
    0.14: { h: [0, -0.38, 0.12], c: [28, 22], p: [26], RF: [0.2, 0, -0.36, 60], LF: [0.18, 0, -0.1, 40] },
    0.42: { c: [0, 18], L: [0.9, 0.86, 0.36] }, 0.8: { c: [-4, 0] } }),
  way('flippedOver', 'cartwheeled', 'Arms, legs, sky, arms, legs.', {
    0.4: { c: [6, 20], RF: [0.5, 0.4, 0.1, 30], LF: [0.5, 0.2, 0, 30], L: [2, 0.8, 0.1] },
    0.68: { L: [2, 0, 0.1], RF: [0.3, 0.3, 0.4, 0], c: [6, 0] } }),
  way('getUp', 'popUp', 'Straight back up. Did that hurt? No.', {
    0.35: { RF: [0.2, 0.04, 0.1, 60], LF: [0.2, 0.06, 0.24, 50], c: [20] },
    0.7: { RF: [0.24, 0, -0.04, 20], LF: [0.24, 0, 0.16, 10], rise: -0.46, tip: 4, h: [0, 0, 0],
    ...both(1.4, -0.7, 0.4, 24) },
    1.05: { rise: 0, h: [0, -0.02, 0], c: [-4], ...both(1.7, -0.3, 0.3, 40), f: [0.6, 0.8] } }),
  way('getUp', 'getUpSlow', 'Everything hurts. Counting the toes.', {
    0.7: { c: [38], n: [22], L: [0.9, -0.9, 0.46], R: [0.8, -0.9, 0.44] },
    1.05: { c: [32], p: [16], n: [18], ...both(1, -0.9, 0.4, 24), h: [0, -0.12, -0.06] },
    1.3: { p: [0], n: [0] } }),
  way('getUp', 'dustOffUp', 'Slap the grass off the knees.', {
    0.95: { ...both(0.8, -0.96, 0.4, 20), rise: -0.12, tip: 0, c: [34], RF: [0.18, 0, -0.1, 10],
    LF: [0.16, 0, 0.14, 0] },
    1.05: { ...both(1.1, -0.8, 0.34, 30), c: [26] }, 1.16: { ...both(0.8, -0.86, 0.36, 20), c: [22], rise: 0 } }),
  way('getUpBack', 'kipUp', 'Showing off now.', {
    0.35: { tip: -64, rise: -0.7, RF: [0.2, 0.66, 0.6, 20], LF: [0.2, 0.66, 0.56, 20], c: [36],
    ...both(1.2, 0.5, 0.1, 60) },
    0.6: { tip: -26, rise: -0.4, RF: [0.26, 0.02, -0.1, 40], LF: [0.26, 0.02, -0.1, 40], c: [-16], h: [0, 0, 0.12],
      ...both(1.8, 0.3, -0.1, 30) },
    0.75: { tip: -6, rise: -0.24, RF: [0.27, 0, 0, 10], LF: [0.27, 0, 0, 10], c: [16], h: [0, 0, 0.04],
      ...both(1.8, -0.3, 0.4, 30) }, 1.15: { c: [6], h: [0, -0.06, 0] } }),
  way('getUpBack', 'rollUp', 'Over the shoulder and onto a knee.', {
    0.35: { tip: -40, roll: 50, c: [34, 20], R: [1.2, -0.7, 0.4, 20], L: [0.6, -0.4, 0.6, 30] },
    0.75: { roll: 8, c: [30, 10] },
    1.15: { roll: 0, c: [14, 0] } }),
  way('helpUp', 'pullUp', 'Two hands. He is a big one.', {
    0.35: { L: [0.7, -0.7, 0.8] }, 0.7: { L: [0.8, -0.5, 0.7, 30], h: [0, -0.3, -0.26] },
    1: { L: [0.8, -0.2, 0.6, 40] }, 1.2: { L: [1.4, -0.1, 0.72, 30] } }),
  // After the whistle
  way('firstDown', 'firstDownArm', 'Arm up. Arm down. Move those chains.', {
    0.25: { R: [1.2, 0.84, 0.16, 20], c: [-4, -20] }, 0.45: { R: [0.7, 0, 1, 10], h: [0, -0.24, 0.04],
    c: [18, 24] } }),
  way('firstDown', 'firstDownBoth', 'Both hands, in case they missed it.', {
    0.25: { L: [1.2, -0.1, 0.1, 80], c: [4, 0] }, 0.45: { L: [0.7, 0.08, 1, 10], c: [14, 0] },
    0.95: { L: [0.7, 0.1, 1, 10] } }),
  way('incompleteSign', 'waveItOff', 'Get that weak stuff out of here.', {
    0.4: { L: [1.14, -0.74, 0.1, 84] }, 0.62: { L: [1.14, -0.74, 0.1, 84], n: [0, 20] },
    0.84: { L: [1.14, -0.74, 0.1, 84] }, 1.06: { L: [1.14, -0.74, 0.1, 84], n: [0, -20] } }),
  way('sackDance', 'sackSword', 'Draw it. Swing it. Put it away.', {
    0.25: { R: [-0.9, -0.66, 0.36, 40], L: [1.2, -0.72, 0.16, 60], c: [14, 30], RF: [0.3], LF: [0.3] },
    0.5: { R: [1.8, 0.7, 0.2, 20], L: [1.4, -0.4, 0.3, 50], c: [-10, -20], h: [0, -0.06, 0] },
    0.75: { R: [-0.2, -0.4, 0.84, 30], L: [1.4, -0.5, 0.2, 50], c: [26, 24] }, 1.2: { c: [10, 10] },
    1.6: { R: [-0.8, -0.66, 0.36, 40], L: [1.2, -0.72, 0.16, 60], c: [4, 20] } }),
  way('sackDance', 'sackStomp', 'Leave a dent in the field.', {
    0.25: { RF: [0.3, 0.4, 0.14, 0], ...both(1.7, -0.2, 0.4, 70), h: [0.06, -0.08, 0] },
    0.5: { RF: [0.36, 0, 0.1, 0], h: [0, -0.3, 0], c: [26], ...both(1.6, -0.6, 0.4, 70) },
    0.75: { LF: [0.3, 0.4, 0.14, 0], h: [-0.06, -0.08, 0], c: [6], ...both(1.7, -0.2, 0.4, 70) },
    1.2: { LF: [0.36, 0, 0.1, 0], h: [0, -0.32, 0], c: [28], ...both(1.8, -0.5, 0.2, 70), f: [1, 1] } }),
];
