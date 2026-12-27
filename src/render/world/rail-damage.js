import {Group,Mesh,MeshBasicMaterial,BoxGeometry,Vector3} from 'three';
import {section} from '../../stages/nyc/rail-combat.js';
import {neonBatch} from './vegas-batch.js';

// Split long slabs at the same eight-metre boundaries used in the simulation.
export function stationBatch(g,place,hall){
  const q=neonBatch(),{box}=q;
  g.userData.revision=place.revision??0;
  const lost=g.userData.lost=(x,y,z)=>place.broken?.has(section(x,y,z,hall));
  q.box=(x,y,z,w,h,d,c,m=0)=>{
    const end=z+d/2;
    let lo=z-d/2;
    while(lo<end-1e-6){
      const hi=Math.min(end,(Math.floor(lo/8)+1)*8);
      if(!lost(x,y,(lo+hi)/2))box(x,y,(lo+hi)/2,w,h,hi-lo,c,m);
      lo=hi;
    }
  };
  for(const key of place.broken??[]){
    const [k,part]=key.split(':'),z=Number(k)*8+4;
    const wall=part.startsWith('wall'),floor=part==='floor',roof=part==='roof';
    const s=part.includes('-')?-1:1,R=hall?hall.width/2:7;
    const x=wall||!hall?s*(R-.9):0,y=hall?0:-3;
    if(roof||floor)box(0,roof?(hall?.height??7)+.8:y-.45,z,(hall?.width??14.6)+.2,.25,8,0x50483e);
    else box(s*(R+.42),1,z,.28,11,8,0x423e45);
    if(wall||part.startsWith('platform')){
      for(let j=0;j<4;j++){
        box(s*R,1.45,z-3+j*2,.38,7.8,.2,0x676371);
        box(s*(R-.08),2.8,z-3+j*2,.18,.15,.37,0xff6114,1);
      }
      for(let j=0;j<3;j++)box(s*(R-.23),.8+j*.31,z,.19,.16,8,[0xa8502b,0x9b9693,0x666364][j]);
    }
    if(roof){
      for(const k of [-1,1]){
        box(k*R*.55,(hall?.height??7)-.2,z,.27,.34,8,0x82776e);
        box(k*R*.55,(hall?.height??7)-.42,z,.13,.13,2.8,0xff6a27,1);
      }
    }
    for(let i=0;i<20;i++){
      const t=Math.sin(i*7+k*11),u=Math.cos(i*13+k*17);
      const X=x+t*(wall||!hall?1.15:R-.65),Z=z+u*3.45;
      box(X,y+(floor?-.23:.08),Z,.26+Math.abs(t)*.69,.22+.17*u,.47, i%2?0x625b59:0x413e3a);
      if(i%4===0)box(X,y+.21,Z,.13,.095,.24,0xff651a,1);
      if(roof&&i%3===0)box(X,(hall?.height??7)-.34,Z,.065,1.2+u,.065,0x282931);
      if(wall&&i%3===0)box(s*R,1.8+t,Z,.49,.19,.47,0x6c5a4a);
    }
  }
  return q;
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
  root.add(enemy);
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
  root.userData.show=(b,[x,y,z,yaw])=>{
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
        particle(X/2,(Y+1.35)/2,Z/2,.065,.065,length,0xffe156).quaternion.setFromUnitVectors(forward,direction.set(X,Y-1.35,Z).normalize());
      }
      for(let i=0;i<(burst?38:7);i++){
        const v=t*(burst?9:4),a=i*2.4,r=(i%4+1)*life*.26;
        const px=X+Math.sin(a)*v,py=Y+Math.cos(i*7)*v+3*t-8*t*t,pz=Z+Math.cos(a)*v;
        particle(px,py,pz,r,r,r*1.8,i%3?i%2?0xff5e13:0xffcf42:0x474341).rotation.x=a+t*9;
      }
    }
    while(used<pool.length)pool[used++].visible=false;
  };
  return root;
}
