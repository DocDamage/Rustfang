// Collision and architecture consume the same outlines, including each change in the tower footprint.
import { addPrism, addBlock } from '../../physics/colliders.js';
import { distanceTo } from './landscape.js';
import { openGround } from './plan.js';

const tau=Math.PI*2;
function lotSeed(x,z){
  let s=Math.imul(Math.round(x*11),73856093)^Math.imul(Math.round(z*13),19349663);
  s=Math.imul(s^(s>>>16),0x45d9f3b);
  return (s^(s>>>16))>>>0;
}
function outline(x,z,rx,rz,shape,a){
  const disk=shape==='ellipse',segments=disk?16:8;
  const c=Math.cos(a),s=Math.sin(a),points=[];
  for(let i=0;i<segments;i++){
    const theta=(i+.5)*tau/segments;
    let u=Math.cos(theta),v=Math.sin(theta);
    if(!disk){
      const corner=shape==='chamfer'?.69:.42;
      u=Math.sign(u)*(Math.abs(u)<.5?corner:1);
      v=Math.sign(v)*(Math.abs(v)<.5?corner:1);
    }
    points.push([x+u*rx*c-v*rz*s,z+u*rx*s+v*rz*c]);
  }
  return points.concat([points[0]]);
}
function building(p,x,z,design,palette,base=0){
  const y=p.colliders.land.heightAt(x,z),group=p.parts.length;
  const part={piece:{k:'tower',x,z,y},blocks:[],curves:[],zones:[],bars:[],ropes:[],group,
    tower:{levels:[],design,palette,seed:lotSeed(x,z)}};
  p.parts.push(part);
  const levels=part.tower.levels;
  return (ring,h,type)=>{
    // Sink only the first ground-level wall slightly to meet the rolling terrain.
    const floor=levels.at(-1)?.hi??(y+base),hi=floor+h;
    const lo=!levels.length&&!base?floor-.22:floor;
    addPrism(p.colliders,[ring],lo,hi,group);
    levels.push({ring,lo,hi,type});
  };
}
export function landmark(p,x,z){
  const add=building(p,x,z,'spire',0);
  add(outline(x,z,42,42,'ellipse',0),8,'foyer');
  // Three fluted wings retreat in turn, leaving fan-shaped terraces around the silver spine.
  for(let j=0;j<15;j++){
    const ring=[];
    for(let i=0;i<36;i++){
      const theta=tau*i/36+.15,wing=Math.floor((i+6)/12)%3;
      const t=1-Math.max(0,Math.ceil((j-wing)/3))*.17;
      const radius=(14-j*.66)+(25*t)*Math.pow(.5+.5*Math.cos((theta-.15)*3),2.5);
      ring.push([x+Math.cos(theta)*radius,z+Math.sin(theta)*radius]);
    }
    add([...ring,ring[0]],j<9?17.6:13.2,'wing');
  }
  for(const [radius,height] of [[5.4,11],[3.7,8],[2.4,9],[1.3,14],[.68,21],[.26,12]])
    add(outline(x,z,radius,radius,'ellipse',0),height,'needle');
}
export function operaShell(p,x,z,sign){
  const add=building(p,x,z,'opera',3),a=-sign*Math.PI/10;
  // The two filigree shells step away from a shared courtyard.
  add(outline(x,z,22.5,30,'ellipse',a),6,'foyer');
  add(outline(x,z,21.5,29,'ellipse',a),12,'diagrid');
  for(let j=0;j<6;j++){
    const r=Math.sqrt(1-((j+.5)/6)**2);
    add(outline(x+sign*j,z-j*1.5,21*r,28*r,'ellipse',a),2.4,'ribbon');
  }
}
export function plazaResidence(p,{x,z,w,l,h,y}){
  const add=building(p,x,z,'plaza',x*z<0?1:7,y),rx=w*.5,rz=l*.5;
  const base=y?0:6;
  if(base)add(outline(x,z,rx,rz,'chamfer',0),base,'foyer');
  add(outline(x,z,rx*.91,rz*.91,'ellipse',0),h-base-5,'balcony');
  add(outline(x,z,rx*.78,rz*.78,'ellipse',0),3.5,'crown');
  add(outline(x,z,rx*.67,rz*.67,'ellipse',0),1.5,'band');
}
export function windTower(p,x,z,base){
  const add=building(p,x,z,'wind',3,base);
  add(outline(x,z,3.3,3.3,'chamfer',0),4.2,'arcade');
  add(outline(x,z,3,3,'chamfer',0),3.4,'diagrid');
  add(outline(x,z,3.4,3.4,'chamfer',0),.8,'blade');
}
export function highRise(p,x,z,w,l,h,variant=lotSeed(x,z)%5){
  const a=(lotSeed(x,z)>>>5)%6*Math.PI/30,seed=lotSeed(x,z),rx=w*.5,rz=l*.5;
  const add=building(p,x,z,['dunes','terrace','sail','helix','office'][variant],(seed>>>7)%7+1);
  const ring=(u,v,shape,angle=a,dx=0,dz=0)=>outline(x+dx,z+dz,rx*u,rz*v,shape,angle);
  add(ring(1,1,'chamfer',0),6.8,'foyer');
  if(variant===0){
    add(ring(.8,.83,'ellipse'),h,'curtain');
    add(ring(.74,.78,'ellipse'),4.6,'band');
    add(ring(.58,.62,'ellipse'),3.5,'crown');
  }else if(variant===1){
    for(let i=0;i<4;i++)add(ring(.75-.11*i,.78-.09*i,'chamfer',0,i*rx*.09,0),h*.25,'balcony');
  }else if(variant===2){
    add(ring(.82,.74,'bevel',0),h*.62,'diagrid');
    for(let j=0;j<4;j++)add(ring(.76-j*.13,.65-j*.09,'bevel',0,j*rx*.11,0),h*.095,'diagrid');
    add(ring(.12,.36,'chamfer',0,rx*.43,0),6.8,'blade');
  }else if(variant===3){
    const n=Math.max(3,Math.round(h/9));
    for(let j=0;j<n;j++)add(ring(.65,.65,'chamfer',a+j*.12),h/n,'ribbon');
  }else{
    add(ring(.72,.76,'chamfer',0),h,'curtain');
    add(ring(.6,.64,'chamfer',0),3.6,'crown');
    if(h>55)add(ring(.46,.14,'chamfer',0,0,-rz*.42),6,'blade');
  }
}
export function clearance(p,x,z){
  let room=Infinity;
  for(const r of p.roads)for(let i=1;i<r.path.length;i++)
    room=Math.min(room,distanceTo(x,z,r.path[i-1],r.path[i])-r.width*.5);
  return room;
}
export function infill(p){
  const land=p.colliders.land;
  // Staggered city blocks. Check the entire lot, not just its centre, against roads and the lakes.
  for(let i=0;i<28;i++)for(let j=0;j<27;j++){
    const seed=lotSeed(i+1,j+1),x=-920+i*68+(seed%13-6),z=-905+j*69+((seed>>>5)%13-6);
    if(p.districts.some(d=>Math.hypot(x-d.x,z-d.z)<(d.name==='Fountain Promenade'?170:132)))continue;
    const limit=clearance(p,x,z)-4.5;
    if(limit<13.5)continue;
    const w=28+seed%17,l=29+(seed>>>9)%14;
    const scale=Math.min(1,limit/(Math.hypot(w,l)*.5)),r=Math.hypot(w,l)*.5*scale;
    if(!openGround(p,x,z,r+2))continue;
    if(land.lakes.some(o=>Math.hypot((x-o.x)/(o.rx+r+12),(z-o.z)/(o.rz+r+12))<1.02))continue;
    const h=12+(seed>>>16)%39+(seed%5===0?43:0);
    highRise(p,x,z,w*scale,l*scale,h*(.4+.6*scale));
  }
}
function palm(p,x,z,height,angle){
  if(!openGround(p,x,z,4.6)||clearance(p,x,z)<6.3)return null;
  const y=p.colliders.land.heightAt(x,z);
  const tree={x,z,y,h:height,w:3.3+height*.085,kind:'palm',garden:angle};
  tree.shape=addBlock(p.colliders,{x,z,y0:y,y1:y+height,hx:.32,hz:.32});
  p.trees.push(tree);
  return tree;
}
export function gardenWalks(p){
  for(const r of p.roads)for(let i=1;i<r.path.length;i++){
    const [x,z]=r.path[i-1],[u,v]=r.path[i],length=Math.hypot(u-x,v-z);
    const dx=(u-x)/length,dz=(v-z)/length,angle=Math.atan2(dx,dz);
    for(let d=21;d<length-15;d+=22)for(const sign of [-1,1]){
      const b=(r.width*.5+7)*sign,px=x+dx*d+dz*b,pz=z+dz*d-dx*b;
      const tree=palm(p,px,pz,9+lotSeed(px,pz)%5,angle);
      if(!tree||r.width<18||(d-21)%44||d+11>=length-5)continue;
      const u=px+dx*11-dz*sign*.55,v=pz+dz*11+dx*sign*.55;
      if(!openGround(p,u,v,2)||clearance(p,u,v)<6.05)continue;
      const y=p.colliders.land.heightAt(u,v);
      tree.lantern={x:u,z:v,y,angle,sign};
      tree.lantern.shape=addBlock(p.colliders,{x:u,z:v,y0:y,y1:y+7.4,hx:.18,hz:.18});
    }
  }
  for(const {x,z,name} of p.districts){
    const radius=name==='Central Skyline'?57:name==='Fountain Promenade'?51:76;
    for(let i=0;i<24;i++){
      if(i%3===0)continue;
      const a=tau*i/24;
      palm(p,x+radius*Math.cos(a),z+radius*Math.sin(a),10+i%5,-a);
    }
  }
  for(const lake of p.colliders.land.lakes)for(let i=0;i<42;i++){
    const t=i*tau/42,x=lake.x+(lake.rx+10)*Math.cos(t),z=lake.z+(lake.rz+10)*Math.sin(t);
    palm(p,x,z,10+i%5,-t);
  }
}
