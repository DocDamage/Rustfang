import {station,TRACK} from './track.js';
import {createRng} from '../core/rng.js';

const rng=createRng(814);
export const MASTS=Array.from({length:TRACK.steps/8},(_,index)=>{
  const i=index*8+1;
  const {x,z,yaw}=station(i,64),target=station(i);
  const y=rng.range(29,43);
  const span=Math.hypot(target.x-x,y,target.z-z);
  return {x,y,z,yaw:yaw-Math.PI/2,dx:(target.x-x)/span,dy:-y/span,dz:(target.z-z)/span};
});
