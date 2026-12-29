import {impactPool,remains} from './station-rubble.js';
import {Group,Mesh,MeshBasicMaterial,BoxGeometry,Vector3} from 'three';
import {parts} from '../../stages/nyc/station-parts.js';
import {neonBatch} from './vegas-batch.js';

// Extrude from the shared front vertices. Adjacent faces use identical
// coordinates even at the edge of a tapered platform or mezzanine.
function panel(q,front,back,tint,edge=tint){
  q.face(front,tint);
  q.face([...back].reverse(),edge);
  for(let i=0;i<front.length;i++){
    const j=(i+1)%front.length;
    q.face([front[i],back[i],back[j],front[j]],edge);
  }
}

export function stationBatch(g,h,sign){
  const q=neonBatch(),state=h.state??h;
  g.userData.revision=state.revision??0;
  for(const p of parts(h)){
    if(state.broken?.has(p.id)){
      remains(q,p,h.covered);
      continue;
    }
    if(p.kind==='sign')sign(g,...p.args);
    else if(p.kind==='panel'){
      const [points,tint]=p.args,[a,b]=points;
      const dx=b[0]-a[0],dz=b[2]-a[2],k=.045/(Math.hypot(dx,dz)||1);
      panel(q,points,points.map(([x,y,z])=>[x+dz*k,y,z-dx*k]),tint);
    }else if(p.kind==='ceiling'){
      panel(q,p.args,p.args.map(([x,y,z])=>[x,y+.2,z]),0x454345);
    }else if(p.kind==='slab'){
      panel(q,p.args,p.args.map(([x,,z])=>[x,-1.25,z]),0x807e78,0x534e47);
    }else q[p.kind](...p.args);
  }
  g.add(q.mesh());
}

function drone(){
  const q=neonBatch();
  q.box(0,0,0,1.78,.71,1.46,0x252b39);
  q.box(0,.35,0,.94,.38,.91,0xb53523);
  q.box(0,0,-.76,1.31,.2,.075,0xff2c0d,1);
  for(const k of [-1,1]){
    q.box(1.21*k,.09,0,.92,.21,.36,0x7e858d);
    q.drum(k*1.57,0,-.23,.38,.44,.62,10,0xc0471a);
    q.drum(k*1.57,0,-.34,-.23,.38,.39,10,0x47cdff,1);
    q.box(k*.58,-.34,-.56,.24,.22,1.24,0x191d27);
    q.box(k*.58,-.34,-1.19,.21,.21,.09,0xffb029,1);
  }
  return q.mesh();
}
// Shared unit geometry for short-lived tracers, sparks, shields and fragments.
export function firefight(){
  const root=new Group(),enemy=drone(),pool=[],geometry=new BoxGeometry();
  const world=new Group(),impacts=impactPool(world);
  world.add(root);root.add(enemy);
  const forward=new Vector3(0,0,1),direction=new Vector3();
  let used=0;
  function particle(x,y,z,w,h,d,color){
    if(!pool[used]){
      const o=new Mesh(geometry,new MeshBasicMaterial());
      root.add(o);pool.push(o);
    }
    const o=pool[used++];
    o.visible=true;o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,0,0);
    o.material.color.setHex(color);return o;
  }
  world.userData.show=(b,[x,y,z,yaw])=>{
    impacts(b.shots,[x,y,z,yaw]);
    root.position.set(x,y,z);root.rotation.y=yaw;
    used=0;
    const e=b.enemy;
    enemy.visible=!!e;
    if(e){
      enemy.position.set(e.x,e.y,e.z);
      enemy.rotation.z=Math.cos(b.time*1.8)*.17;
      particle(e.x,e.y+.89,e.z,2.3,.12,.08,0x331413);
      particle(e.x,e.y+.89,e.z-.06,2.3*Math.min(1,e.hp/65),.09,.05,0xff3017);
    }
    if(b.guard)for(let i=0;i<22;i++){
      const a=i*Math.PI/11;
      particle(Math.cos(a)*2.6,1.55+Math.sin(a)*1.87,1.7,.56,.14,.12,0x53dfff).rotation.z=a+Math.PI/2;
    }
    const o=b.incoming;
    if(o)particle(o.x*o.z/o.start,1.3+o.z/o.start,o.z,.21,.21,1.58,0xff3711);
    for(const shot of b.shots){
      const {x:X,y:Y,z:Z,life,max,burst}=shot,t=max-life;
      if(t<.095){
        const length=Math.hypot(X,Y-1.35,Z);
        particle(X/2,(Y+1.35)/2,Z/2,.065,.065,length,0xffe156).quaternion.setFromUnitVectors(forward,
          direction.set(X,Y-1.35,Z).normalize());
      }
      if(t>.14)continue;
      for(let i=0;i<7;i++){
        const v=t*(burst?9:4),a=i*2.4,r=(i%4+1)*(.14-t)*.17;
        const px=X+Math.sin(a)*v,py=Y+Math.cos(i*7)*v+3*t-8*t*t,pz=Z+Math.cos(a)*v;
        particle(px,py,pz,r,r,r*1.8,i%3?i%2?0xff5e13:0xffcf42:0x474341).rotation.x=a+t*9;
      }
    }
    while(used<pool.length)pool[used++].visible=false;
  };
  return world;
}
