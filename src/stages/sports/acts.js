// What a driver does in each park challenge: waiting, striking the ball, and after it. The moves are in src/sports.
import {clipOf,hitOf} from '../../sports/book.js';

const derby={kit:'bat',stance:'bat',rest:'stand',wait:'signature:stance',strike:['signature:swing'],
 during:[['batFlip',.88],['checkScoreboard',1.7]],win:['signature:homer'],lose:['strikeoutSlam','breakBatKnee']};
// `kit` is what they hold, `stance` how they wait and `rest` how they stand once the ball has gone. `hand` is where
// the ball is while they walk back, and `slant` how many degrees round the ball a kicker comes in from.
export const ACTS={
 basketball:{stance:'threat',rest:'stand',hand:'both',strike:['signature:shot'],
  win:['signature:hoop','iceInVeins','signature:hoop','fistPump'],lose:['headShake','throwHands','faceWipe']},
 football:{stance:'stand',rest:'stand',slant:27,strike:['placeKick'],
  win:['signature:score','pointToSky','doubleFistPump'],lose:['dejected','kickGround','handsOnHead']},
 soccer:{stance:'hips',rest:'stand',slant:24,wait:'penaltyWait',
  strike:['penaltyKick','stutterPenalty','sidefootPenalty'],
  win:['goalKneeSlide','cornerDance','airplane'],lose:['missedSitter','kickGround','handsOnHead']},
 tennis:{kit:'racquet',stance:'server',rest:'courtside',hand:'L',wait:'bounceServe',
  strike:['tennisServe','kickServe','sliceServe'],win:['acePump'],lose:['racquetSulk','stringCheck']},
 pickleball:{kit:'paddle',stance:'server',rest:'courtside',hand:'L',wait:'pickleServeWait',strike:['pickleServe'],
  win:['paddleTap'],lose:['paddleSlump']},
 baseball:derby,softball:derby,
};
const pick=(list,n)=>list[n%list.length];
const clip=(s,name)=>clipOf(s.who.def.id,name,!!s.who.variant);
const act=(s,move,at)=>s.acts.push({move,at});

/** `s.acts` lists what the driver does from when, in the time of `s.clock`. The view plays the latest one begun. */
export function ready(s){
 s.acts=[];act(s,ACTS[s.here.sport].wait??'',s.clock);
}
/** Starts the shot and returns how long it takes to reach the ball. */
export function strike(s){
 const name=pick(ACTS[s.here.sport].strike,s.tries);
 act(s,name,s.clock);
 return hitOf(clip(s,name));
}
export function follow(s,good){
 if(good)for(const [name,after] of ACTS[s.here.sport].during??[])act(s,name,s.struck+after);
}
/** The driver takes the result in, and the next try waits until that is over. */
export function react(s,good){
 const {win,lose}=ACTS[s.here.sport],name=pick(good?win:lose,s.tries),{length,loop}=clip(s,name);
 const at=Math.max(s.clock,s.struck+.72);
 s.acts=s.acts.filter(a=>a.at<at);
 act(s,name,at);
 s.pause=at-s.clock+Math.min(3,Math.max(1.4,loop?1.6:length));
}
