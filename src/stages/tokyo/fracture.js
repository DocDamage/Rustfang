import {addBlock,addPrism,removeShape} from '../../physics/colliders.js';
import {area,sections,puncture} from './section.js';
import {substance,breakable,impactMaterial,materials} from './materials.js';

function plane(o,s){
  const deck=!!(o.a&&!o.bore),flat=!!s.rings;
  const wide=!deck&&s.hx>s.hz;
  const dx=wide?s.cos:s.sin,dz=wide?-s.sin:s.cos;
  const L=wide?s.hx:s.hz,H=deck?s.hx:(s.maxY-s.minY)/2,mid=(s.minY+s.maxY)/2;
  const pieces=flat?sections(s.rings):[[[-L,-H],[L,-H],[L,H],[-L,H]]];
  const total=pieces.reduce((a,p)=>a+area(p),0);
  const depth=flat?s.maxY-s.minY:deck?.65:2*Math.min(s.hx,s.hz);
  const point=flat?(u,v,t)=>[u,mid+t,v]:(u,v,t)=>[s.cx+dx*u+dz*(deck?v:t),
    deck?s.deckY+(u+L)*s.rise+t:mid+v,s.cz+dz*u-dx*(deck?v:t)];
  const project=flat?(x,y,z)=>[x,z]:(x,y,z)=>[
    Math.max(-L,Math.min(L,(x-s.cx)*dx+(z-s.cz)*dz)),
    Math.max(-H,Math.min(H,deck?(x-s.cx)*dz-(z-s.cz)*dx:y-mid))];
  return {s,pieces,total,point,project,depth,deck,flat,L,H,dx,dz,mid,mat:substance(o)};
}

// Convex horizontal pieces use exact footprint collision. Vertical or
// inclined pieces use strips sampled at each corner and along sloped edges.
function colliders(set,cut){
  const {flat,pieces,deck,dx,dz,depth,L,s,mid}=cut,shapes=[];
  for(const face of pieces){
    if(flat){
      shapes.push(addPrism(set,[[...face,face[0]]],s.minY,s.maxY,s.group));
      continue;
    }
    for(const [[a,lo],[b,low],[,high],[,hi]] of sections([[...face,face[0]]])){
      const n=Math.ceil(Math.max(1,Math.min((b-a)/.115,Math.max(Math.abs(low-lo),Math.abs(high-hi))/.09)));
      for(let j=0;j<n;j++){
        const t=(j+.5)/n,u=a+(b-a)*t,c=lo+(low-lo)*t,d=hi+(high-hi)*t;
        const k=(c+d)/2,r=(b-a)/(2*n);
        if(d-c<.001||r<.0001)continue;
        const top=s.deckY+(u+L)*s.rise;
        const block=addBlock(set,{x:s.cx+dx*u+(deck?dz*k:0),z:s.cz+dz*u-(deck?dx*k:0),
          hx:deck?(d-c)/2:depth/2,hz:r,yaw:Math.atan2(dx,dz),group:s.group,
          y0:deck?top-depth-Math.abs(s.rise)*r:mid+c,y1:deck?top+Math.abs(s.rise)*r:mid+d});
        if(deck)Object.assign(block,{deckY:top-r*s.rise,rise:s.rise,slopeX:s.slopeX,slopeZ:s.slopeZ,merge:true,crossing:true});
        shapes.push(block);
      }
    }
  }
  return shapes;
}
function replace(plan,owner,old,shapes){
  const set=plan.colliders,lost=new Set(old);
  for(const s of old){
    if(set.list[s.index]===s)removeShape(set,s);
    plan.ruinMap.delete(s);
  }
  for(const s of shapes)plan.ruinMap.set(s,owner);
  for(const target of [owner,owner.object])target.shapes=[...shapes,...target.shapes.filter(s=>!lost.has(s))];
}

export function cutMember(plan,owner,x,y,z,radius,power,restore=null){
  const o=owner.object;
  if(!o||owner.down||!breakable(o)||!restore&&!(power>0))return;
  const cut=o.cut??plane(o,o.shapes[0]);
  if(!cut.total)return;
  const [u,v]=cut.project(x,y,z);
  const material=impactMaterial(o,cut,u,v);
  const blows=restore??[{u,v,material,r:Math.max(.075,radius*.58+power*.013)*(materials[material]??cut.mat).yield,
    seed:Math.sin(u*31.33+v*17.17+power*.31),at:plan.tokyo.time}];
  let changed=false;
  for(const blow of blows){
    const mat=materials[blow.material]??cut.mat;
    const {pieces,holes}=puncture(cut.pieces,blow,mat);
    if(!holes.length)continue;
    changed=true;
    cut.pieces=pieces;cut.holes=holes;cut.at=blow.at;
    if(!restore){
      (owner.breakSpec??=[]).push(blow);
      const effects=o.cell.chips??=[];
      effects.push({point:cut.point,depth:mat===materials.glass?.026:cut.depth,deck:cut.deck,mat,holes,at:blow.at});
    }
  }
  if(!changed)return;
  const remaining=cut.pieces.reduce((a,p)=>a+area(p),0);
  cut.ratio=remaining/cut.total;
  if(!remaining||cut.ratio<.04)return true;
  const shapes=colliders(plan.colliders,cut);
  if(!shapes.length)return true;
  replace(plan,owner,cut.shapes??[cut.s],shapes);
  cut.shapes=shapes;o.cut=cut;
  o.cell.revision++;
  return false;
}
