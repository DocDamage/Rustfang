import {advanceDebris} from './continuous.js';
import {contactBridge} from './debris-contacts.js';
// cannon-es 0.20.0 (MIT). Secondary physics stays out of the combat RNG.
import {floorOf} from './land.js';
import {World,Body,Box,Vec3,SAPBroadphase} from '../vendor/cannon-es/cannon-es.js';
import {queryArea} from './colliders.js';
export const LIMIT=80;
export function createDebris(game){
  const sim=new World({gravity:new Vec3(0,-9.81,0),allowSleep:true});
  const contacts=contactBridge(game,sim);
  sim.solver.iterations=6;
  sim.broadphase=new SAPBroadphase(sim);
  sim.broadphase.useBoundingBoxes=true;
  sim.defaultContactMaterial.friction=.68;
  sim.defaultContactMaterial.restitution=.09;
  const up=new Vec3(0,1,0),pieces=[],fixed=new Map(),near=[];
  function box(x,y,z,hx,hy,hz,yaw,mass=0){
    const b=new Body({mass,collisionFilterGroup:mass?4:1,shape:new Box(new Vec3(hx,hy,hz)),position:new Vec3(x,y,z),
      angularDamping:.24,sleepSpeedLimit:.22,sleepTimeLimit:.45});
    b.quaternion.setFromAxisAngle(new Vec3(0,1,0),yaw);
    sim.addBody(b);return b;
  }
  function remove(i){sim.removeBody(pieces[i].body);pieces.splice(i,1);}
  function clear(){
    contacts.clear();sources.length=0;
    while(pieces.length)remove(0);
    for(const b of fixed.values())sim.removeBody(b);
    fixed.clear();
  }
  let lastTick=-1;
  const sources=[];
  function collect(set,x,z,X,Z,r,top,floor){
    const n=queryArea(set,Math.min(x,X)-r,Math.min(z,Z)-r,Math.max(x,X)+r,Math.max(z,Z)+r,near);
    for(let i=0;i<n&&fixed.size<156;i++){
      const s=near[i];
      if(fixed.has(s)||s.rings||s.easy||!s.hx||!s.hz||s.under||s.rise||s.minY>=top||
        s.maxY<=floor||s.maxY<=s.minY)continue;
      fixed.set(s,box(s.cx,(s.maxY+s.minY)/2,s.cz,s.hx,(s.maxY-s.minY)/2,s.hz,Math.atan2(s.sin,s.cos)));
    }
  }
  function burst({x,y,z,hx=1.6,hy=1.4,hz=.3,yaw=0,floor,kind,color,source,power=16}){
    if(![x,y,z,hx,hy,hz].every(Number.isFinite)||Math.min(hx,hy,hz)<=0)return;
    // GIS shells and their hand-built interiors can overlap. Shed a single load
    // at each contact instead of stacking identical volumes of rigid bodies.
    if(lastTick!==game.tick){sources.length=0;lastTick=game.tick;}
    if(sources.length>=12||sources.some(p=>Math.hypot(p.x-x,p.y-y,p.z-z)<Math.max(.45,p.r)))return;
    const origin={x,y,z,owner:source};
    sources.push({...origin,r:Math.min(3,Math.max(hx,hz,hy))});
    const set=game.colliders,sub=floor!=null;
    floor??=Math.min(y,floorOf(set.land,x,z));
    // Retire distant collision islands during sustained fighting.
    if(fixed.size>=156)for(const [s,b] of fixed){
      if(pieces.some(p=>Math.hypot(p.body.position.x-b.position.x,
        p.body.position.z-b.position.z)<16+b.boundingRadius))continue;
      sim.removeBody(b);fixed.delete(s);
    }
    const key=[Math.round(x/8),Math.round(z/8),Math.round(floor*4),sub].join('/');
    if(!fixed.has(key)&&fixed.size>=164)clear();
    if(!fixed.has(key))fixed.set(key,box(x,floor-.3,z,16,.3,16,0));
    if(!sub)collect(set,x,z,x,z,6,y+hy+3,floor);
    const wood=kind==='tree',metal=kind==='vehicle'||kind==='fixture';
    const density=wood?580:metal?4200:2200;
    const palette=wood?[0x936440,0x71442d]:metal?[0x525861,0x787e86]:[0x86796a,0xaca294,0x60594e];
    const c=Math.cos(yaw),s=Math.sin(yaw);
    // Fit inside the narrowest part of the stepped fracture.
    hx*=.56;hz*=.56;hy*=.59;
    const cells=[{u:0,v:0,w:0,a:Math.min(4,hx),b:Math.min(5,hy),d:Math.min(4,hz)}];
    // Bisect the longest remaining span. Children start separated, with no overlap impulse.
    const splits=pieces.length>=48?5:pieces.length>=24?8:13;
    for(let i=0;i<splits;i++){
      cells.sort((a,b)=>b.a*b.b*b.d-a.a*a.b*a.d);
      const p=cells[0],k=p.a>=Math.max(p.b,p.d)?'a':p.b>=p.d?'b':'d';
      if(p[k]<.22)break;
      const j={a:'u',b:'v',d:'w'}[k],q={...p};
      p[k]*=.5+.125*Math.sin(13*i+1);q[k]-=p[k];
      p[j]-=q[k];q[j]+=p[k];cells.push(q);
    }
    for(const [i,{a,b,d,u,v,w}] of cells.entries()){
      if(pieces.length>=LIMIT)remove(0);
      const body=box(x+c*u+s*w,y+v,z-s*u+c*w,a*.96,b*.96,d*.96,yaw,8*a*b*d*density);
      const speed=Math.min(6,Math.sqrt(power)*.94)*(w===0?(i%2?-1:1):Math.sign(w));
      body.velocity.set(s*speed+u*.55,.5+.23*(i%5),c*speed+w*.55);
      body.angularVelocity.set(Math.sin(i+1)*2,Math.cos(i),speed*.44);
      body.addEventListener('collide',e=>{
        if(!body.dusted&&Math.abs(e.contact.getImpactVelocityAlongNormal())>3){
          body.dusted=true;game.events.emit('debrisContact',body.position);
        }
      });
      body.owner=source;
      // The detached armor begins inside the fighter's simplified hull.
      if(source)body.collisionFilterMask=~2;
      pieces.push({body,sub,source,origin,color:color&&i%3===0?color:palette[i%palette.length],age:0,
        life:Math.max(7,3+Math.sqrt(Math.max(0,y-floor)/4.905)),size:[a*1.92,b*1.92,d*1.92]});
    }
  }
  const on=(type,fn)=>game.events.on(type,fn);
  on("hit",({target:f,x,y,z,heavy,damage,perfect})=>{
    if(!heavy||perfect||!f?.body||!game.fighters?.includes(f)||!(damage>0)||![x,y,z].every(Number.isFinite))return;
    const r=Math.min(.56,f.body.height*.2);
    burst({x,y,z,hx:r,hy:r,hz:r*.45,power:damage,kind:"vehicle",source:f});
  });
  on('fracture',burst);
  on('scar',({x,y,z,power,radius,by})=>{
    if(game.place.kind==='city'&&power>=4){
      const r=Math.min(1.6,radius*.6);
      // Air bursts leave a damage mark but cannot excavate floating ground.
      // Actual wall fragments arrive through the fracture and breach events.
      if(y>floorOf(game.colliders.land,x,z)+r)return;
      burst({x,y,z,hx:r,hy:r,hz:r,power,source:by?.body?by:null});
    }
  });
  on('wallBreach',({x,z,c,t,l,r,impactY})=>burst({x,y:impactY,z,hx:(l+r)*.5,yaw:Math.atan2(-t,c)}));
  function fall(b,kind){
    const low=b.y0??0,hy=Math.min(5,(b.y1-low)*.5);
    burst({x:(b.x0+b.x1)/2,y:low+hy,z:(b.z0+b.z1)/2,hx:(b.x1-b.x0)/2,hz:(b.z1-b.z0)/2,hy,kind});
  }
  on('pieceLands',({piece,tower})=>{
    const {x,z,dx,dz}=tower.plan.frame;
    burst({x:x+dx*piece.s,y:piece.y+2,z:z+dz*piece.s,hx:3,hy:1.8,hz:2,power:36});
  });
  on('smashed',({box})=>fall(box));
  on('fell',({shape:s,kind})=>fall({x0:s.minX,x1:s.maxX,y0:s.minY,y1:s.maxY,z0:s.minZ,z1:s.maxZ},kind));
  on('wallFalls',({box:b,edge:[[x,z],[X,Z]]})=>burst({x:(x+X)/2,z:(z+Z)/2,y:(b.y0+b.y1)/2,
    hx:Math.hypot(X-x,Z-z)/2,hy:(b.y1-b.y0)/2,yaw:Math.atan2(z-Z,X-x)}));
  function tick(dt){
    if(!pieces.length)return;
    for(const [s,b] of fixed)if(typeof s!=='string'&&game.colliders.list[s.index]!==s){
      sim.removeBody(b);fixed.delete(s);
    }
    for(const [s,b] of fixed)if(s.mobile){
      b.position.set(s.cx,(s.minY+s.maxY)/2,s.cz);
      b.quaternion.setFromAxisAngle(up,Math.atan2(s.sin,s.cos));b.aabbNeedsUpdate=true;
    }
    for(const piece of pieces)if(piece.source){
      const b=piece.source.body,{position:p,boundingRadius:r}=piece.body;
      const dx=p.x-b.x,dz=p.z-b.z,c=Math.cos(b.yaw??0),s=Math.sin(b.yaw??0);
      if(!piece.source.alive||p.y>b.y+b.height+r||p.y<b.y-r||
        Math.abs(dx*c-dz*s)>b.radius+r||Math.abs(dx*s+dz*c)>b.radius+b.axle+r){
        piece.source=null;
        piece.body.collisionFilterMask=-1;
      }
    }
    for(const {body,sub} of pieces){
      if(sub||body.sleepState===2)continue;
      const {position:p,velocity:v,boundingRadius:r}=body;
      if((v.x*v.x+v.z*v.z)*dt*dt<.04)continue;
      collect(game.colliders,p.x,p.z,p.x+v.x*dt,p.z+v.z*dt,r,
        p.y+r+Math.max(0,v.y*dt),p.y-r+Math.min(0,v.y*dt));
    }
    contacts.begin(pieces,dt);
    // Keep the number of steps independent of the wall clock and CPU load.
    sim.broadphase.dirty=true;
    const n=pieces.length>24?1:2;
    for(let i=0;i<n;i++)advanceDebris(sim,dt/n);
    contacts.finish(dt);
    for(let i=pieces.length-1;i>=0;i--)if((pieces[i].age+=dt)>pieces[i].life)remove(i);
    if(!pieces.length)clear();
  }
  function replaceBurst(piece){
    for(let j=pieces.length-1;j>=0;j--){
      const sibling=pieces[j];
      if(sibling===piece||sibling.origin!==piece.origin||sibling.fragment)continue;
      piece.body.mass+=sibling.body.mass;
      remove(j);
    }
    piece.body.updateMassProperties();
  }
  return {tick,clear,pieces,burst,replaceBurst};
}
