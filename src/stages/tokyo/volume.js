// Solid assemblies that cannot be represented by one thin wall or floor.
// Save world-space strikes. Replaying the same sequence also rebuilds the
// reduced collision set when a region streams back into a match.
import {addBlock,addPrism,removeShape,covers} from '../../physics/colliders.js';
import {furniture} from './fixtures.js';
import {substance} from './materials.js';

// Upgrade the coarse furniture envelope only when hit. This prevents
// a gap between shelf boards from generating a solid block of debris.
function detailFixture(plan,owner){
  const o=owner.object,s=o.profile,set=plan.colliders;
  if(o.detailed||!s)return;
  const parts=[],yaw=Math.atan2(s.sin,s.cos);
  function add(x,z,y0,y1,hx,hz,color){
    const shape=addBlock(set,{x,z,y0,y1,hx,hz,yaw,group:s.group});
    shape.tint=color;
    plan.ruinMap.set(shape,owner);parts.push(shape);
  }
  furniture({drum(x,z,y0,y1,a,b,n,color){
    const r=Math.max(a,b);add(x,z,y0,y1,r,r,color);
  }},o,(u,h,v,w,H,d,color)=>{
    add(s.cx+s.cos*u+s.sin*v,s.cz-s.sin*u+s.cos*v,s.minY+h-H/2,s.minY+h+H/2,w/2,d/2,color);
  });
  if(!parts.length)return;
  removeShape(set,s);plan.ruinMap.delete(s);o.detailed=true;
  o.shapes=parts;owner.shapes=[...parts];plan.tokyo.debris.invalidate();
}
export function compound(o){
  return o.tower||o.bore||o.mark||o.stock||o.interior==='item'||o.post;
}
export function carve(plan,owner,hit,replay=false,supportsOnly=false){
  const {x,y,z,r}=hit,set=plan.colliders,o=owner.object;
  if(o.interior==='item')detailFixture(plan,owner);
  let removed=false,severed=false;
  for(const s of [...owner.shapes]){
    if(supportsOnly&&!s.support)continue;
    if(s.minY>=y+r||s.maxY<=y-r||!covers(s,x,z,r))continue;
    const {minY:B,maxY:T,hx,hz,cos:c,sin:t,cx,cz,group}=s;
    const u=(x-cx)*c-(z-cz)*t,v=(x-cx)*t+(z-cz)*c;
    const a=Math.max(B,y-r),b=Math.min(T,y+r);
    const l=Math.max(-hx,u-r),h=Math.min(hx,u+r),f=Math.max(-hz,v-r),k=Math.min(hz,v+r);
    if(h<=l||k<=f||b<=a)continue;
    const next=[],yaw=Math.atan2(t,c);
    function keep(L,H,F,K,low,high){
      if(Math.min(H-L,K-F,high-low)<.001)return;
      const U=(L+H)/2,V=(F+K)/2;
      const q=s.rings?addPrism(set,s.rings,low,high,group):addBlock(set,{x:cx+c*U+t*V,z:cz-t*U+c*V,
        hx:(H-L)/2,hz:(K-F)/2,y0:low,y1:high,group,yaw});
      if(s.deckY!=null)Object.assign(q,{deckY:s.deckY+(F+hz)*s.rise,rise:s.rise,
        slopeX:s.slopeX,slopeZ:s.slopeZ,merge:true});
      q.support=s.support;q.member=s.member;q.tint=s.tint;
      plan.ruinMap.set(q,owner);next.push(q);
    }
    if(!s.rings){
      keep(-hx,l,-hz,hz,B,T);keep(h,hx,-hz,hz,B,T);
      keep(l,h,-hz,f,B,T);keep(l,h,k,hz,B,T);
    }
    if(s.deckY==null){
      keep(l,h,f,k,B,a);keep(l,h,f,k,b,T);
    }
    const U=(l+h)/2,V=(f+k)/2;
    if(!replay){
      const X=cx+c*U+t*V,Z=cz-t*U+c*V;
      const depth=s.deckY!=null?.32:(b-a)*.5;
      const mid=s.deckY!=null?s.deckY+(V+hz)*s.rise-.31:(a+b)/2;
      if(o.detailed){
        const mat=substance(o);
        plan.tokyo.debris.block(X,mid,Z,(h-l)*.48,depth*.96,(k-f)*.48,
          {...mat,color:s.tint??mat.color,base:mat},yaw,3);
      }else for(const j of [-1,1])plan.tokyo.debris.block(X,mid+j*depth*.5,Z,(h-l)*.47,depth*.47,(k-f)*.47,
        substance(o),yaw,2.4);
      if(!o.detailed)plan.tokyo.imprint({x:X,y:mid,z:Z,hx:(h-l)*.5,hz:(k-f)*.5,hy:depth,yaw});
    }
    if(s.member?.primary&&l===-hx&&h===hx&&f===-hz&&k===hz){
      const [tier,row,column]=s.member.primary;
      const broken=o.failedPosts??=new Map(),key=tier+'/'+row;
      if(!broken.has(key))broken.set(key,new Set());
      broken.get(key).add(column);
      if(broken.get(key).size>=Math.ceil(o.sides*.6))severed=true;
    }
    if(s.rings||o.mark&&s===o.profile&&l===-hx&&h===hx&&f===-hz&&k===hz)severed=true;
    plan.ruinMap.delete(s);removeShape(set,s);
    for(const list of new Set([owner.shapes,o.shapes])){
      const at=list.indexOf(s);if(at>=0)list.splice(at,1,...next);
    }
    removed=true;
  }
  if(removed&&!replay){
    if(o.detailed)plan.tokyo.imprint({x,y,z,hx:r,hy:r,hz:r,yaw:Math.atan2(o.profile.sin,o.profile.cos)});
    (owner.strikes??=[]).push({...hit,supportsOnly});
    o.cell.revision++;plan.tokyo.debris.invalidate();
  }
  return severed||!owner.shapes.length;
}
