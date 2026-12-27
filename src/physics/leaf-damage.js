import {addBlock,removeShape,reindexDeck} from './colliders.js';

// Leaf dimensions stay in the surveyed, closed position. Rotate the ends of
// each surviving strip about the original hinge at every change of angle.
export function raised([x,z,h],leaf,angle=leaf.angle){
  const [a,b,y]=leaf.hinge,{u,v}=leaf;
  const along=(x-a)*u+(z-b)*v,s=Math.sin(angle),c=Math.cos(angle);
  const shift=along*(c-1)-(h-y)*s;
  return [x+u*shift,z+v*shift,y+along*s+(h-y)*c];
}
function point(s,t,d){
  return [s.a[0]+s.u*t+s.v*d,s.a[1]+s.v*t-s.u*d,s.a[2]+(s.b[2]-s.a[2])*t/s.len];
}
export function moveStrip(set,s,q){
  const [left,right,start,end]=q.strip??[-s.width,s.width,0,s.len];
  const mid=(left+right)/2;
  reindexDeck(set,q,raised(point(s,start,mid),s.leaf),raised(point(s,end,mid),s.leaf));
}
export function cutLeaf(o,set,owners,q,x,y,z,r,power,events){
  const s=o.object,[X,Z,Y]=raised([x,z,y],s.leaf,-s.leaf.angle);
  const dx=X-s.a[0],dz=Z-s.a[1],t=dx*s.u+dz*s.v,d=dx*s.v-dz*s.u;
  const [L,R,A,B]=q.strip??[-s.width,s.width,0,s.len];
  const l=Math.max(L,d-r),h=Math.min(R,d+r),a=Math.max(A,t-r),b=Math.min(B,t+r);
  const deck=point(s,(a+b)/2,0)[2];
  if(l>=h||a>=b||Y>deck+r||Y<deck-r-.72)return false;
  const next=[];
  function keep(left,right,start,end){
    if(right-left<.02||end-start<.02)return;
    const p=addBlock(set,{x,z,hx:(right-left)/2,hz:(end-start)/2,y0:y-.72,y1:y,group:q.group});
    Object.assign(p,{road:q.road,crossing:true,merge:true,strip:[left,right,start,end]});
    moveStrip(set,s,p);owners.set(p,o);next.push(p);
  }
  keep(L,l,A,B);keep(h,R,A,B);keep(l,h,A,a);keep(l,h,b,B);
  owners.delete(q);removeShape(set,q);
  for(const list of new Set([o.shapes,s.collision]))list.splice(list.indexOf(q),1,...next);
  const [cx,cz]=point(s,(a+b)/2,(l+h)/2);
  const cut={x:cx,z:cz,hx:(h-l)/2,hz:(b-a)/2,yaw:Math.atan2(s.u,s.v),y0:deck-1.5,y1:deck+1.3};
  (s.leafCuts??=[]).push(cut);
  events.emit('fracture',{...cut,x,y,z,hy:.36,power,kind:'fixture'});
  return true;
}
