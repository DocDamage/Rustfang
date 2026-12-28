// What people do when the ball is dead: which moves say how somebody feels about it, sport by sport.
import { busy, gesture, play } from './men.js';

const GLAD = ['highFive', 'lowFive', 'clapHands', 'flex', 'chestBump', 'fistPump', 'doubleFistPump', 'raiseRoof',
  'cupEar', 'shushCrowd', 'chestPound', 'dustOff', 'forearmBash', 'handshakeRoutine', 'nightNight', 'iceInVeins',
  'heartBeat', 'hypeCrowd', 'thumbUp', 'jumpSpin', 'shimmy', 'fistsHigh'];
const SORRY = ['handsOnKnees', 'headShake', 'handsOnHead', 'handsOnHips', 'dejected', 'kickGround', 'throwHands',
  'faceWipe', 'handsBehindHead', 'whatWasThat', 'stompFoot', 'pullShirt', 'pointAtSelf', 'headInHands', 'walkItOff'];
const LOOSE = ['jumpInPlace', 'neckRoll', 'stretchArm', 'wipeHands', 'stretchQuad', 'armCircles', 'trunkTwist',
  'lungeStretch', 'sideLunge', 'highKnees', 'toeTouch', 'legSwing', 'hipCircles', 'tricepStretch', 'butterflyArms',
  'shakeOut', 'ankleRoll', 'deepBreath', 'bounceOnToes', 'swayWait', 'armsCrossed', 'waveToFan', 'checkGear',
  'talkCoach', 'clapHands', 'drinkWater', 'checkScoreboard', 'tieShoe', 'crouchDown'];
// The whole routine, for when there is time for it.
export const SHOW = ['airGuitar', 'robotDance', 'bigLasso', 'cartwheel', 'backflip', 'takePhoto', 'spinPoint',
  'danceStep', 'griddyArms', 'kneeSlide', 'sixShooters', 'bowToCrowd', 'saluteCrowd', 'crownMe', 'brushTeeth',
  'pointToSky'];

export const HOOPS = {
  glad: [...GLAD, 'pointToPasser', 'threeSign', 'tooSmall', 'shrugIt'], sorry: [...SORRY, 'waveOff'],
  wait: [...LOOSE, 'squeakShoes', 'airShot', 'chalkToss'],
  three: ['threeSign', 'threeToTemple', 'bowAndArrow', 'iceInVeins', 'shushCrowd', 'nightNight'],
  dunk: ['chestPound', 'stareDown', 'doubleFistPump', 'raiseRoof', 'hypeCrowd', 'crownMe'],
  near: ['tooSmall', 'dustOff', 'shrugIt', 'whoMe', 'fistPump', 'saluteCrowd'],
  block: ['fingerWag', 'stareDown', 'chestPound', 'whoMe', 'cupEar'],
  guard: ['talkDefense', 'armBarrier', 'floorSlap', 'bounceOnToes'],
};
export const TURF = {
  glad: [...GLAD, 'firstDown', 'helmetSlap', 'eatIt', 'lockItUp'], sorry: SORRY,
  wait: [...LOOSE, 'gloveStrap', 'shoulderPads', 'helmetSlap'],
  score: [...SHOW, 'rowBoat', 'eatIt', 'raiseRoof', 'fistsHigh'],
  chains: ['firstDown', 'firstDown', 'fistPump', 'chestPound', 'dustOff'],
  sack: ['sackDance', 'sackDance', 'eatIt', 'chestPound', 'sixShooters', 'nightNight', 'lockItUp'],
  denied: ['incompleteSign', 'noFlyZone', 'lockItUp', 'fingerWag', 'shushCrowd'],
  dropped: ['throwHands', 'headInHands', 'whatWasThat', 'pointAtSelf', 'handsBehindHead', 'clapHands'],
  offence: ['gloveStrap', 'shoulderPads', 'shakeOut', 'ankleRoll', 'checkGear', 'swayWait'],
  defence: ['scanDefense', 'clapLine', 'bounceOnToes', 'shakeOut', 'huddleTalk', 'talkDefense'],
};
export const DIAMOND = {
  glad: [...GLAD, 'outSignal'], sorry: SORRY, score: [...SHOW, 'fistsHigh', 'raiseRoof'],
  field: ['poundGlove', 'spitSeeds', 'kickDirt', 'shadeSun', 'adjustCap', 'holdUpOuts', 'stretchSide', 'blowGlove',
    'shiftFeet', 'talkInGlove', 'pickGrass', 'bounceOnToes', 'wipeBrow', 'swayWait', 'handsOnKnees'],
  mound: ['rosinBag', 'wipeBrow', 'kickDirt', 'adjustCap', 'talkInGlove', 'blowGlove', 'stareRunner', 'deepBreath'],
  out: ['headShake', 'handsOnHips', 'argueCall', 'kickGround', 'throwHands', 'whatWasThat', 'faceWipe'],
  whiff: ['strikeoutSlam', 'helmetTap', 'argueCall'],
  punch: ['fistPumpMound', 'fistPumpMound', 'chestPound', 'nightNight', 'sixShooters', 'dustOff'],
};

/** Shows it. A pose without an end of its own is held for a moment, and dropped as soon as he moves after that. */
export function feel(man, name, now) {
  const { loop } = play(man, name, now);
  man.athlete.idle = loop;
  man.restUntil = loop ? now + 1.6 : 0;
}
/** Is he still busy with that? */
export const moody = (man, now) => busy(man) || now < man.restUntil;

/** The final whistle has gone: one side dances and the other does not. */
export function afterwards(man, sport, lists, rng, now) {
  if (sport.won === undefined || now < man.restUntil) return;
  fidget(man, man.team === sport.won ? SHOW : lists.sorry, rng, 0.02, now);
}

/** Something to do with the hands now and then for somebody standing about. `often` is the chance each tick. */
export function fidget(man, names, rng, often, now) {
  if (!man.clip && rng.next() < often) gesture(man, rng.pick(names), now);
}
