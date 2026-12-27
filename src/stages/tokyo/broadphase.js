import {Broadphase} from '../../vendor/cannon-es/cannon-es.js';

// Index moving pieces only. An impact can expose thousands of narrow wall
// strips. No two static strips can collide, even when all share a floor.
export class DebrisGrid extends Broadphase {
  collisionPairs(world,left,right){
    const grid=new Map(),moving=[],large=[];
    const cell=n=>Math.floor(n/3);
    const test=(a,b)=>{
      if(a===b||b.lastCandidate===a)return;
      b.lastCandidate=a;
      if(a.aabb.overlaps(b.aabb)&&this.needBroadphaseCollision(a,b)){
        left.push(a);right.push(b);
      }
    };
    const visit=(a,insert)=>{
      if(a.aabbNeedsUpdate)a.updateAABB();
      const {lowerBound:l,upperBound:h}=a.aabb;
      const x=cell(l.x),y=cell(l.y),z=cell(l.z),X=cell(h.x),Y=cell(h.y),Z=cell(h.z);
      if((1+X-x)*(1+Y-y)*(1+Z-z)>256){
        for(const b of moving)test(a,b);
        if(insert)large.push(a);
      }else{
        for(const b of large)test(a,b);
        for(let i=x;i<=X;i++)for(let j=y;j<=Y;j++)for(let k=z;k<=Z;k++){
          const key=(i*65536+k)*2048+j,bucket=grid.get(key);
          if(bucket)for(const b of bucket)test(a,b);
          if(insert){
            if(bucket)bucket.push(a);
            else grid.set(key,[a]);
          }
        }
      }
      if(insert)moving.push(a);
    };
    for(const b of world.bodies)if(b.mass>0){b.lastCandidate=null;visit(b,true);}
    for(const b of world.bodies)if(!b.mass)visit(b,false);
    for(const b of moving)b.lastCandidate=null;
  }
}
