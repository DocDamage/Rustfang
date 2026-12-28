import {DebrisGrid} from "./broadphase.js";
import {ObjectCollisionMatrix,World,Body,Vec3,Box,Sphere} from '../../vendor/cannon-es/cannon-es.js';
import {queryArea} from '../../physics/colliders.js';
import {hull,fixedShape,plate} from './solids.js';
import {sections} from './section.js';
import {materials,substance} from './materials.js';

const density=new Map([[materials.wood,600],[materials.steel,7850],[materials.glass,2490],[materials.brick,1710]]);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
export function dynamics(plan){
  const set=plan.colliders,space=new World({gravity:new Vec3(0,-9.81,0),allowSleep:true});
  space.broadphase=new DebrisGrid();
  // Sparse pair history avoids a quadratic matrix across streamed statics.
  space.collisionMatrix=new ObjectCollisionMatrix();
  space.collisionMatrixPrevious=new ObjectCollisionMatrix();
  space.solver.iterations=6;
  space.defaultContactMaterial.friction=.64;
  space.defaultContactMaterial.restitution=.13;
  const pieces=[],fixed=new Map(),actors=new Map(),near=[];
  const stats={created:0,contacts:0,pairs:0,fighters:0,secondary:0};
  let generation=0,dirty=false,clock=0;
  function remove(p){
    space.removeBody(p.body);pieces.splice(pieces.indexOf(p),1);generation++;
  }
  function spawn(A,B,mat,energy=4,velocity=null){
    const solid=hull(A,B);
    if(!solid)return;
    const {center,shape,volume}=solid;
    // Small chips keep their mass and visible cut hull. During a burst use
    // an equivalent-volume contact sphere to keep the solver affordable.
    const proxy=pieces.length>=64&&shape.boundingSphereRadius<1.4?
      new Sphere(Math.cbrt(3*volume/(4*Math.PI))):shape;
    const body=new Body({position:center,shape:proxy,mass:volume*(density.get(mat.base??mat)??2250),
      sleepSpeedLimit:.34,sleepTimeLimit:.65,angularDamping:.25});
    const i=++stats.created,angle=i*2.39996;
    body.angularVelocity.set(Math.cos(angle)*2,Math.sin(angle*3),Math.sin(angle)*1.7);
    if(body.boundingRadius>2)body.angularVelocity.scale(1.6/body.boundingRadius,body.angularVelocity);
    body.velocity.set(Math.cos(angle)*energy,.22*energy*(i%4),Math.sin(angle)*energy);
    if(velocity)body.velocity.vadd(velocity,body.velocity);
    body.addEventListener('collide',e=>{
      stats.contacts++;
      if(e.body.mass>0)stats.pairs++;
    });
    // A local copy supports a second split after arbitrary translation and spin.
    const local=face=>face.map(p=>new Vec3(...p).vsub(center));
    pieces.push({body,shape,mat,A:local(A),B:local(B),life:0,rest:0});
    space.addBody(body);generation++;dirty=true;
  }
  function chips({point,depth,deck,mat,holes},power){
    for(const ring of holes){
      // Under load eject the complete clipped convex region in one piece.
      if(pieces.length>42||holes.length>4){
        const side=h=>ring.map(p=>point(...p,h));
        spawn(side(deck?0:depth*.5),side(deck?-depth:-depth*.5),mat,Math.min(8,Math.sqrt(power)*.83));
        continue;
      }
      const center=ring.reduce(([a,b],[x,z])=>[a+x/ring.length,b+z/ring.length],[0,0]);
      for(let j=0;j<ring.length;j++){
        const side=h=>[center,ring[j],ring[(j+1)%ring.length]].map(p=>point(...p,h));
        spawn(side(deck?0:depth*.5),side(deck?-depth:-depth*.5),mat,Math.min(8,Math.sqrt(power)*.83));
      }
    }
  }
  function block(x,y,z,hx,hy,hz,mat,yaw=0,kick=1.4){
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const face=h=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+c*u*hx+s*v*hz,y+h,z-s*u*hx+c*v*hz]);
    spawn(face(-hy),face(hy),mat,kick);
  }
  function collapse(host,low,high){
    const active=host.storeys.levels.filter(l=>l.y>=low&&l.y<high);
    const size=Math.max(5,Math.sqrt(host.shell.hx*host.shell.hz*active.length/3.6));
    const faces=sections(host.rings);
    for(const level of active){
      for(const face of level.slab.cut?.pieces??faces)
        plate(face,level.y,.17,(a,b)=>spawn(a,b,materials.concrete,1.8),size);
      for(const wall of level.walls){
        if(wall.brokenBeforeFall)continue;
        const s=wall.cut?.s??wall.shapes[0],mat=substance(wall);
        if(wall.cut){
          const {point,depth,pieces}=wall.cut;
          for(const ring of pieces){
            const side=d=>ring.map(([u,v])=>point(u,v,d));
            spawn(side(-depth/2),side(depth/2),mat,3.1);
          }
          continue;
        }
        const n=Math.ceil(s.hz*2/Math.min(9,size));
        const bottom=level.y+.02,top=level.top-.02;
        const edge=(k,y)=>{
          const offset=k&&k<n?Math.sin(k*7.7+level.n)*.16:0;
          return s.hz*(2*(k+(y===top?offset:-offset))/n-1);
        };
        for(let k=0;k<n;k++){
          const side=d=>[[k,bottom],[k+1,bottom],[k+1,top],[k,top]].map(([j,y])=>{
            const u=edge(j,y);
            return [s.cx+u*s.sin+d*s.cos,y,s.cz+u*s.cos-d*s.sin];
          });
          spawn(side(-.11),side(.11),mat,3.4);
        }
      }
    }
  }
  function blast(x,y,z,radius,power){
    if(power<=0)return;
    const point={x,y,z};
    let energy=power;
    for(const p of pieces.slice()){
      const {body,A,B,mat}=p,dist=distance(point,body.position);
      if(dist>radius+body.boundingRadius)continue;
      body.wakeUp();p.rest=0;
      const d=body.position.vsub(new Vec3(x,y,z));
      d.y+=.42;d.normalize();
      d.scale(Math.min(16,Math.sqrt(power)*1.6),d);
      body.velocity.vadd(d,body.velocity);
      if(p.life<.15||energy<10||body.boundingRadius<.19||dist>radius+body.boundingRadius*.6)continue;
      const pos=v=>body.pointToWorldFrame(v).toArray();
      const lengths=A.map((v,j)=>v.distanceTo(A[(j+1)%A.length]));
      const i=lengths.indexOf(Math.max(...lengths));
      if(lengths[i]<.18)continue;
      // Triangulate broad plates, or bisect a shard along its longest edge.
      function split(face){
        const list=face.map(pos);
        if(list.length>3)return list.slice(2).map((v,k)=>[list[0],list[k+1],v]);
        const a=list[i],b=list[(i+1)%3],c=list[(i+2)%3],m=a.map((v,k)=>(v+b[k])*.5);
        return [[a,m,c],[m,b,c]];
      }
      energy-=10+Math.cbrt(body.mass);remove(p);stats.secondary++;
      const other=split(B);
      split(A).forEach((part,k)=>spawn(part,other[k],mat,1.2,body.velocity));
    }
  }
  function sync(){
    const used=new Set(),zones=new Set();
    const add=(key,make)=>{
      used.add(key);
      if(fixed.has(key))return;
      const b=make();if(!b)return;
      b.collisionFilterGroup=2;b.collisionFilterMask=1;space.addBody(b);fixed.set(key,b);
    };
    for(const {body} of pieces){
      const {x,y,z}=body.position,r=body.boundingRadius+2;
      const zone=[Math.floor(x/4),Math.floor(y/4),Math.floor(z/4),Math.ceil(r)].join('/');
      if(zones.has(zone))continue;
      zones.add(zone);
      const n=queryArea(set,x-r-4,z-r-4,x+r+4,z+r+4,near);
      for(let j=0;j<n;j++){
        const s=near[j];
        if(s.maxY<y-r-5||s.minY>y+r+5||s.maxY<=s.minY)continue;
        add(s,()=>fixedShape(s));
      }
      // Terrain tiles sit below the correct bore or basement when underground.
      if(y-r-6>set.land.heightAt(x,z))continue;
      for(let i=Math.floor((x-r-4)/4);i<=Math.floor((x+r+4)/4);i++)
        for(let j=Math.floor((z-r-4)/4);j<=Math.floor((z+r+4)/4);j++){
          const X=i*4+2,Z=j*4+2,tube=set.land.tubeAt(X,Z,y);
          const h=tube?tube.at(X,Z)-.65:set.land.heightAt(X,Z);
          add(i+'/'+j+'/'+h.toFixed(2),()=>new Body({position:new Vec3(X,h-.4,Z),shape:new Box(new Vec3(2,.4,2))}));
        }
    }
    for(const [s,b] of fixed)if(!used.has(s)){
      space.removeBody(b);fixed.delete(s);
    }
  }
  function tick(world,dt){
    if(!pieces.length&&!fixed.size&&!actors.size)return;
    for(const p of pieces.slice()){
      p.life+=dt;
      p.rest=p.body.sleepState===Body.SLEEPING?p.rest+dt:0;
      const {x,z}=p.body.position;
      if(p.rest>9||p.life>32||!plan.tokyo.cells.has(Math.floor(x/250)+','+Math.floor(z/250)))remove(p);
    }
    if(dirty||!pieces.length||++clock%5===0){
      sync();dirty=false;
    }
    for(const [f,b] of actors)if(!pieces.length||!world.fighters.includes(f)){
      space.removeBody(b);actors.delete(f);
    }
    if(!pieces.length)return;
    for(const f of world.fighters){
      const a=f.body;
      if(!actors.has(f)){
        const b=new Body({type:Body.KINEMATIC,shape:new Sphere(.98),collisionFilterGroup:4,collisionFilterMask:1});
        b.addEventListener('collide',e=>{
          stats.fighters++;
          const scale=Math.min(.38,e.body.mass/(1200+e.body.mass));
          for(const k of ['x','y','z'])a['v'+k]+=Math.max(-5,Math.min(5,(e.body.velocity[k]-a['v'+k])*scale));
        });
        actors.set(f,b);space.addBody(b);
      }
      const b=actors.get(f);
      b.position.set(a.x,a.y+.92,a.z);b.velocity.set(a.vx,a.vy,a.vz);b.aabbNeedsUpdate=true;
    }
    space.step(pieces.length>75?1/60:1/90,dt,8);
  }
  return {tick,blast,block,collapse,chips,pieces,stats,get generation(){return generation;},
    invalidate(){dirty=true;}};
}
