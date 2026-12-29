import {isResortPalm} from './palms.js';
import {localFragmentSink} from './fragment-body.js';
import {clipFractures} from './fracture-clip.js';
import {coastMesh} from './coast-view.js';
import {Vector3,CanvasTexture,Group,Mesh,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace} from 'three';
import {createMeshBuilder} from '../arena/mesh-builder.js';
import {tube} from './freeway.js';
import {tau,gold,red,milk,cyan,blue,ink,candy} from '../../stages/world/grift-kit.js';

function oval(q,[x,y,z],w,h,d,c,n=12){
  const f=(j,i)=>{
    const t=i*tau/n,u=j*tau/n;
    return [x+w*Math.cos(t)*Math.cos(u),y+h*Math.sin(u),z+d*Math.sin(t)*Math.cos(u)];
  };
  for(let j=-n/4;j<n/4;j++)for(let i=0;i<n;i++)
    q.quad([f(j,i),f(j+1,i),f(j+1,i+1),f(j,i+1)],c);
}
function board(g,a){
  const {text,at,w,d,col}=a.board,canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#'+col.toString(16).padStart(6,'0');ctx.fillRect(0,0,512,128);
  ctx.strokeStyle='#fff2b6';ctx.lineWidth=4;ctx.strokeRect(8,8,496,112);
  ctx.fillStyle='#fff7d8';ctx.font='900 88px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.shadowColor='#221435';ctx.shadowOffsetY=5;ctx.fillText(text,256,66,462);
  const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;
  const m=new Mesh(new PlaneGeometry(w,d),new MeshBasicMaterial({map}));
  m.rotation.y=a.angle;m.position.set(...at);g.add(m);
}
function cabin(solid,c,r){
  const q=createMeshBuilder();
  tube(q,[0,-r,0],[0,0,0],r*.72,c,8,r);
  tube(q,[0,0,0],[0,r*.72,0],r*.93,ink,8,r*.78);
  tube(q,[0,r*.72,0],[0,r,0],r,milk,8,r*.64);
  for(let i=0;i<4;i++){
    const x=Math.cos(i*tau/4)*r,z=Math.sin(i*tau/4)*r;
    tube(q,[x,0,z],[x*.78,r*.74,z*.78],.1,gold);
  }
  return new Mesh(q.build(),solid);
}
export function syncCabin(mesh,s,world){
  mesh.userData.cabin=true;
  if(s.gone){mesh.visible=false;return;}
  const start=mesh.userData.applied??0;
  if(!s.cuts||s.cuts.length===start)return;
  const cuts=s.cuts.slice(start).map(q=>({...q,z:q.z/mesh.scale.z,hz:q.hz/mesh.scale.z}));
  const before=mesh.geometry;
  clipFractures(mesh,cuts,true,localFragmentSink(world));
  if(before!==mesh.geometry)before.dispose();
  mesh.userData.applied=s.cuts.length;
}
function carousel(g,a,solid,world){
  const q=createMeshBuilder(),rotor=new Group(),wheel=a.motion==='wheel',orbit=a.motion==='orbit';
  rotor.position.set(a.x,wheel?37:6,a.z);g.add(rotor);
  const cars=[];
  for(let i=0;i<16;i++){
    const t=i*tau/16,x=Math.cos(t),z=Math.sin(t),col=candy[i%5];
    if(wheel){
      for(const k of [-1,1]){
        const f=(u,r)=>[r*Math.cos(u),r*Math.sin(u),k*2.4];
        for(const r of [29,32])tube(q,f(t,r),f(t+tau/16,r),.55,r===29?red:gold);
        tube(q,f(t,0),f(t,32),.26,milk);
        tube(q,f(t,29),f(t+tau/16,32),.27,cyan);
      }
      tube(q,[32*x,32*z,-2.5],[32*x,32*z,2.5],.4,ink);
      const car=cabin(solid,col,2.2);car.position.set(x*32,z*32-2.2,0);cars.push(car);rotor.add(car);
    }else{
      const r=orbit?19:12;
      tube(q,[0,3,0],[r*x,orbit?0:3,r*z],.3,gold);
      tube(q,[r*x,3,r*z],[r*x,-5,r*z],.16,milk);
      const car=cabin(solid,col,orbit?2.4:1.6);car.position.set(x*r,-2,z*r);
      cars.push(car);rotor.add(car);
    }
  }
  if(wheel)tube(q,[0,0,-5],[0,0,5],4,red,16);
  rotor.add(new Mesh(q.build(),solid));
  return ()=>{
    if(wheel)rotor.rotation.z=a.rotation;
    else rotor.rotation.y=a.rotation;
    const inverse=rotor.quaternion.clone().invert();
    cars.forEach((car,i)=>{
      const s=a.pods[i];
      car.position.set(s.cx-a.x,(s.minY+s.maxY)/2-rotor.position.y,s.cz-a.z);
      car.position.applyQuaternion(inverse);
      if(wheel)car.rotation.z=-a.rotation;
      else car.rotation.y=-a.rotation;
      syncCabin(car,s,world);
    });
  };
}
function thrillView(g,a,solid,world){
  const {pods,type,h,c}=a.thrill;
  const machines=pods.map((s,i)=>{
    const car=cabin(solid,i%2?gold:c,2);
    if(type==='ship')car.scale.z=2.5;
    g.add(car);
    const q=createMeshBuilder();
    tube(q,[0,0,0],[0,1,0],type==='swing'?.16:.58,i%2?milk:c);
    const arm=new Mesh(q.build(),solid);g.add(arm);
    return {s,car,arm};
  });
  return ()=>{
    for(const {s,car,arm} of machines){
      const y=(s.minY+s.maxY)/2;
      car.position.set(s.cx,y,s.cz);car.rotation.y=Math.atan2(s.sin,s.cos);
      syncCabin(car,s,world);arm.visible=!s.gone;
      arm.position.set(a.x,type==='drop'?y:h,a.z);
      arm.scale.y=arm.position.distanceTo(car.position);
      arm.quaternion.setFromUnitVectors(up,delta.subVectors(car.position,arm.position).normalize());
    }
  };
}
const up=new Vector3(0,1,0),delta=new Vector3();
export function parkTrains(plan,solid,world){
  const g=new Group(),pairs=[];
  for(const {cars,rail,color} of plan.trains)cars.forEach((car,i)=>{
    const m=cabin(solid,i?(color??cyan):red,rail?1.8:1.35);
    m.scale.z=rail?2.45:1.25;g.add(m);pairs.push([m,car]);
  });
  g.userData.sync=()=>{
    for(const [m,car] of pairs){
      const s=car.shape;m.visible=!car.ruin?.down;
      m.position.set(s.cx,(s.minY+s.maxY)/2,s.cz);
      m.rotation.set(car.pitch,car.yaw,0,'YXZ');syncCabin(m,s,world);
    }
  };
  return g;
}
function coconuts(q,a,detail){
  const count=a.art.filter(part=>part[0]==='ball');
  const top=a.collision[0].maxY;
  for(let i=0;i<count.length;i++){
    const [,[x,y,z]]=count[i];
    const u=a.x+(x-a.x)*.79,v=a.z+(z-a.z)*.81;
    const h=y-(.11+i*.071),tint=[0x817144,0x71683f,0x8d7d4b][i];
    tube(q,[a.x,top-.13,a.z],[u,h+.29,v],detail?.074:.088,0x756940,detail?6:4,.045);
    oval(q,[u,h,v],.3+i*.028,.38-i*.019,.29+(i%2)*.036,tint,detail?12:8);
    if(detail)oval(q,[u,h+.289,v],.128,.104,.14,0x6f5639,8);
  }
}
export function griftShow(g,items,detail,solid,world,replacePalms=false){
  const q=createMeshBuilder(),motions=[];
  for(const a of items){
    if(a.bumper){
      const m=new Mesh(coastMesh([a],detail),solid),yaw=a.boxes[0].yaw;
      m.geometry.translate(-a.bumper.startX,0,-a.bumper.startZ);
      const cuts=[];
      for(const [i,s] of a.collision.entries())for(const q of s.cuts??[]){
        const v=q.z-(i===2?1:0),h=(s.minY+s.maxY)/2;
        cuts.push({...q,x:q.x*Math.cos(yaw)+v*Math.sin(yaw),z:v*Math.cos(yaw)-q.x*Math.sin(yaw),
          yaw,y0:q.y0+h,y1:q.y1+h});
      }
      m.position.set(a.x,0,a.z);m.rotation.y=a.angle-yaw;
      clipFractures(m,cuts,true,localFragmentSink(world));
      motions.push(()=>{m.position.set(a.x,0,a.z);m.rotation.y=a.angle-yaw;});
      g.add(m);
    }
    if(a.thrill)motions.push(thrillView(g,a,solid,world));
    if(a.motion)motions.push(carousel(g,a,solid,world));
    if(a.board&&(detail||a.board.w>7))board(g,a);
    if(replacePalms&&isResortPalm(a)){coconuts(q,a,detail);continue;}
    for(const [kind,...args] of a.art??[]){
      if(kind==='pipe')tube(q,...args);
      if(kind==='panel')q.quad(...args);
      if(kind==='ball')oval(q,...args,args[1]>6?24:detail?12:8);
    }
  }
  g.add(new Mesh(q.build(),solid));
  if(motions.length)g.userData.showtime=time=>motions.forEach(fn=>fn(time));
}
