import {furniture} from '../../stages/tokyo/fixtures.js';
import {panels} from './panels.js';
import {localBox} from './furniture.js';
import {roofTriangles} from '../world/architecture.js';
export function storey(q,o,near,labels,windows){
  const a=(o.profile??o.shapes[0]),level=o.level;
  if(o.interior==='item'){if(near)furniture(q,o,localBox(q,a));return;}
  if(o.interior==='wall'||o.interior==='divider')return panels(q,o,near,windows);
  const {x,z}=o.host.storeys.lift;
  for(const tri of roofTriangles(o.host.rings,a.maxY))q.face(tri,o.host.use==='home'?
    0xb08059:level.n%2?0x846353:0x646075);
  if(!near)return;
  for(const tri of roofTriangles(o.host.rings,a.minY))q.face(tri,0x494656);
  if(o.host.storeys.core)return;
  if(o.host.storeys.compact){
    q.box(x,level.top-.065,z,.46,.09,.46,0xffeac4,1);
    return;
  }
  for(const s of [-1,1]){
    q.box(x+s*1.65,a.maxY+.018,z,.08,.028,2.95,0x56f6db,1);
    q.box(x+s*1.5,level.top-.09,z,.26,.1,2.88,0xffdfa4,1);
  }
  for(const part of level.items){
    if(part.ruin?.down||part.interior!=='item'||['console','cabinet'].includes(part.model))continue;
    const box=localBox(q,part.cut?.s??part.profile??part.shapes[0]),top=level.top-a.maxY;
    box(0,top-.06,0,1.65,.1,.51,0x474353);
    box(0,top-.12,0,1.5,.038,.36,0xffeac4,1);
    box(0,.009,0,2.34,.016,2.17,o.host.use==='home'?0xd5bf8c:0x575361);
    if(o.host.use==='home'){
      for(const u of [-1.1,1.1])box(u,.021,0,.06,.01,2.16,0x434a37);
    }
  }
  const h=level.top-.15;
  labels.board([[x-.44,h-1,z+1.7],[x+.44,h-1,z+1.7],[x+.44,h,z+1.7],[x-.44,h,z+1.7]],1,level.label);
}
