import {assembly} from './assembly.js';
import {waterPark} from './water.js';
import {furnishing} from '../sports/parks/kit.js';
import {labels} from './labels.js';
import {classrooms,commons} from './classrooms.js';
import {athletics} from './athletics.js';
import {resort} from './resorts.js';

export function interiors(group,items,land){
 for(const a of items){
  const c=a.school;
  if(!c&&!a.cabinets&&!a.waterPark)continue;
  const k=furnishing(group,{x:a.x,z:a.z,yaw:a.angle,title:c?.title??a.destination?.title??"CoCo Key",
    sport:c?.kind??'resort'},land);
  k.root.position.y=a.y;
  const atlas=labels(k.root);k.label=atlas.label;
  if(a.waterPark)waterPark(k,group);
  else if(!c)resort(k,a);
  else if(c.kind==='school')classrooms(k,c);
  else if(['library','dining','theater'].includes(c.kind)){commons(k,c);assembly(k,c);}
  else athletics(k,c);
  atlas.finish();k.finish();
 }
}
