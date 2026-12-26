// YNHH visitor routes, on the existing CT building footprints. See docs/Yale-Halls.md.
// U right when entering, V into the building, in metres. The door points are shared with the facade.
import { inRing,prismCovers } from '../../physics/prisms.js';
import { addBlock,addPrism } from '../../physics/colliders.js';
import { hospitalFixtures } from './yale-fixtures.js';

function space(id,x,z,c,t,y,L,R,D,H,exit){
  const yaw=-Math.atan2(t,c);
  const point=(u,h,v)=>[x+u*c+v*t,y+h,z+u*t-v*c];
  const local=(a,b)=>[c*(a-x)+t*(b-z),t*(a-x)-c*(b-z)];
  const [X,,Z]=point((L+R)/2,0,D/2);
  const w=(R-L)/2+.18,d=D/2+.18;
  const light={x0:X-w,x1:X+w,z0:Z-d,z1:Z+d,y0:y-.22,y1:y+H+.18,yaw};
  return {id,x,z,c,t,y,yaw,point,local,L,R,D,H,signum:-1,door:0,clear:3.02,throat:1.97,exit,light};
}
function york({doors}){
  // One finished slab, with a short grade change under the Children's canopy.
  const floor=doors.find(d=>d.id==='main').y+.105;
  function room(id,name,w,d){
    const {A,B}=doors.find(r=>r.id===id);
    const dx=A[0]-B[0],dz=A[1]-B[1],l=Math.hypot(dx,dz);
    return space(name,(A[0]+B[0])/2,(A[1]+B[1])/2,dx/l,dz/l,floor,-w,w,d,4.62,3.6);
  }
  const a=room('main','yale-atrium',9.65,30);
  const b=room('smilow','yale-smilow',10.4,25);
  const k=room('children','yale-childrens',6.8,23);
  const [X,,Z]=a.point(0,0,a.D);
  const j=space('yale-crossing',X,Z,a.c,a.t,floor,-46,17,66,a.H);
  const end=(r,u)=>{
    const [x,,z]=r.point(u,0,r.D);
    return j.local(x,z);
  };
  // Shared pedestrian spine. Project the skew faces of both Park Street lobbies into its frame.
  // Wall segments omit the three openings. The same edges drive rendering and contact.
  // The architect described a 90 ft square, 45 ft high court with a skylight.
  const h=13.716,d=h*2;
  j.court=h;
  j.path=[end(a,-a.exit),end(a,a.exit),[h,0],[h,d],end(b,-b.exit),end(b,b.exit),
    [6.6,d],[-5.6,d],[-13,37],end(k,-k.exit),end(k,k.exit),[-h,d],[-h,0]];
  j.open=[0,4,9];
  j.light.y1=floor+h+.15;
  return [a,b,k,j];
}
function raphael(site){
  const {x,z,y,yaw}=site.pose(-147.6,31.65);
  const a=space('yale-raphael',x,z,-Math.cos(yaw),Math.sin(yaw),y+.108,-7.6,7.6,14.4,3.91,5.3);
  const [X,,Z]=a.point(0,0,a.D);
  const j=space('yale-verdi',X,Z,a.c,a.t,a.y,-47,33,7.6,a.H);
  j.path=[[-a.exit,0],[a.exit,0],[j.R,0],[j.R,j.D],[j.L,j.D],[j.L,0]];
  j.open=[0];
  return [a,j];
}
function envelope(r){
  if(!r.path){
    const {L,R,D,exit:w,throat:e}=r;
    r.path=[[-e,0],[e,0],[e,2.12],[R,2.12],[R,D],[w,D],[-w,D],[L,D],[L,2.12],[-e,2.12]];
    r.open=[0,5];
  }
  const walls=[];
  r.path.forEach(([u,v],i)=>{
    if(r.open.includes(i))return;
    const [U,V]=r.path[(i+1)%r.path.length];
    walls.push([(u+U)/2,(v+V)/2,Math.hypot(U-u,V-v),Math.atan2(V-v,U-u)]);
  });
  r.walls=walls;
  r.occupies=(u,v)=>inRing(r.path,u,v);
}

// Retain every original perimeter return. Split those inside each portal, including the steps at Chapel.
function podium(set,s,rooms){
  const podium=s.shapes[0],base=podium.minY;
  podium.minY=rooms[0].y+rooms[0].H;
  for(const ring of podium.rings)for(let i=1;i<ring.length;i++){
    const [a,b]=ring[i-1],[e,f]=ring[i],dx=e-a,dz=f-b,len=Math.hypot(dx,dz);
    const add=(lo,hi)=>{
      if(len*(hi-lo)<.002)return;
      addBlock(set,{x:a+dx*(lo+hi)/2,z:b+dz*(lo+hi)/2,hx:len*(hi-lo)/2,hz:.06,
        y0:base,y1:podium.minY,yaw:-Math.atan2(dz,dx),group:s.group});
    };
    const door=rooms.find(r=>r.exit&&Math.hypot((a+e)/2-r.x,(b+f)/2-r.z)<len/2+4);
    if(!door){add(0,1);continue;}
    const [u,v]=door.local(a,b),[U,V]=door.local(e,f);
    if(Math.max(Math.abs(v),Math.abs(V))>2.1){add(0,1);continue;}
    if(Math.abs(U-u)<.001){
      if(Math.abs(u)>door.throat)add(0,1);
      continue;
    }
    const low=(-door.throat-u)/(U-u),high=(door.throat-u)/(U-u);
    add(0,Math.min(1,Math.min(low,high)));
    add(Math.max(0,Math.max(low,high)),1);
  }
}
// Preserve the podium outside the atrium. Its original wing is convex and crosses the court,
// so split just the lower portion into strips at the four sides. Do not touch the CT roof.
function courtVoid(set,s,r,solid){
  const {y,H,point,local,court:m}=r;
  const world=([u,v])=>{const [x,,z]=point(u,0,v);return [x,z];};
  const hole=[[-m,0],[m,0],[m,2*m],[-m,2*m],[-m,0]].map(world);
  const deck=s.shapes[0];
  deck.rings=[...deck.rings,hole];
  solid(0,m,2*m,2*m,m,m+.17);
  for(const sign of [-1,1]){
    solid(sign*m,m,.14,2*m,H,m);
    solid(0,m+sign*m,2*m,.14,H,m);
  }
  const [cx,,cz]=point(0,0,m);
  const wing=s.yaleYork.wings.find(w=>w.style==='atrium'&&inRing(w.ring,cx,cz));
  const {shape,lo,ring}=wing;
  shape.minY=y+m;
  let rest=ring.slice(0,-1).map(p=>local(...p));
  for(const side of [p=>p[0]+m,p=>m-p[0],p=>p[1],p=>2*m-p[1]]){
    const outer=[],inner=[];
    for(let i=0;i<rest.length;i++){
      const a=rest[i],b=rest[(i+1)%rest.length],u=side(a),v=side(b);
      (u>=0?inner:outer).push(a);
      if((u>=0)!==(v>=0)){
        const p=a.map((n,j)=>n+(b[j]-n)*u/(u-v));
        inner.push(p);outer.push(p);
      }
    }
    if(outer.length>=3)addPrism(set,[[...outer,outer[0]].map(world)],lo,shape.minY,s.group);
    rest=inner;
  }
}
function install(plan,s,rooms){
  const {colliders:set}=plan;
  s.hospital={rooms,lights:rooms.map(r=>r.light)};
  podium(set,s,rooms);
  for(const r of rooms){
    envelope(r);
    const {x,z,y,H,point,yaw,throat,clear}=r;
    const ring=r.path.map(([u,v])=>{const [a,,b]=point(u,0,v);return [a,b];});
    r.floor=addPrism(set,[[...ring,ring[0]]],y-.52,y,s.group);
    function solid(u,v,w,d,b,h,angle=0){
      const [X,,Z]=point(u,0,v);
      addBlock(set,{x:X,z:Z,hx:w/2,hz:d/2,y0:y+b,y1:y+h,yaw:yaw+angle,group:s.group});
    }
    if(r.court)courtVoid(set,s,r,solid);
    for(const [u,v,w,angle] of r.walls)solid(u,v,w,.12,-.3,H,angle);
    if(r.exit){
      solid(0,.12,throat*2,4.1,clear,H);
      if(r.id==='yale-childrens'){
        const [X,,Z]=point(0,0,-1.4);
        addBlock(set,{x:X,z:Z,hx:throat,hz:1.4,y0:set.land.heightAt(x,z)-.05,y1:y,
          yaw:yaw+Math.PI,wedge:true,group:s.group});
      }
    }
    r.fixtures=hospitalFixtures(r);
    for(const f of r.fixtures)solid(...f);
    plan.hospitalRooms.push(r);
  }
}
export function mapYaleHalls(plan){
  const rooms=plan.hospitalRooms=[];
  for(const s of plan.structures){
    if(s.yaleYork)install(plan,s,york(s.yaleYork));
    if(s.raphael?.kind==='main')install(plan,s,raphael(s.raphael));
  }
  const land=plan.colliders.land;
  for(const key of ['heightAt','visualHeightAt']){
    const sample=land[key],pad=key==='heightAt'?0:1.3;
    land[key]=(x,z)=>{
      const original=sample(x,z);
      for(const r of rooms){
        if(Math.abs(r.x-x)>100||Math.abs(r.z-z)>100||original<r.y-.2)continue;
        const [u,v]=r.local(x,z);
        if(u>r.L-pad&&u<r.R+pad&&v>0&&v<r.D+pad&&prismCovers(r.floor,x,z,pad))return Math.min(original,r.y-.2);
      }
      return original;
    };
  }
}
