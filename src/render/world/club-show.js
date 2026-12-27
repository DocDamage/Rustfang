import {Group,Mesh,MeshBasicMaterial,CylinderGeometry,CircleGeometry,AdditiveBlending} from 'three';
import {clearPose,L,R,hand,step,tool} from '../crowd/pose.js';
import {phraseAt} from '../../stages/clubs/program.js';
import {point} from '../../stages/clubs/session.js';
import {H} from '../../stages/crossroads/ny-rooms.js';

// Return to an open stance on the eighth count so any two figures can be queued.
export function perform(p,q,singer,side){
 clearPose(p,'work');
 const b=q.beat%8,t=Math.PI*b,w=Math.sin(t/4),wave=Math.sin(t/2)*side;
 const accent=Math.sin(t)**2,back=Math.cos(t/2),a=Math.sin(t)*side;
 let reach=.46,up=1.39,arc=.39*wave,kick=0,travel=0;
 p.sway=.09*wave;p.drop=.07*accent;p.look=-.14*wave;
 switch(phraseAt(q)){
  case 'cruise':travel=.46*wave;p.twist=.35*a;reach-=.24*w;break;
  case 'fan':reach+=.29*w;up+=.36*w;arc=.21*a;break;
  case 'twist':p.twist=.73*a;p.turn=.22*wave;up-=.27*w;break;
  case 'bow':p.lean=.84*w*w;p.drop+=.18*w;up-=.53*w;arc*=1-w;break;
  case 'mirror':travel=.31*wave;arc=.51*wave;p.tilt=.21*wave;break;
  case 'spin':p.turn=side*Math.PI*(1-Math.cos(t/4));reach-=.26*w;up+=.43*w;break;
  case 'kick':kick=.89*a*accent;reach+=.18*w;p.lean=-.18*accent;arc*=.3;break;
  case 'break':p.drop+=.36*accent;p.turn=.49*wave;travel=.21*a;break;
  case 'glide':travel=.67*wave;p.tilt=-.21*wave;up-=.29*w;arc=.16*wave;break;
  case 'cross':reach-=.64*accent;p.twist=.43*wave;travel=.24*wave;break;
  case 'snap':p.turn=.4*Math.tanh(5*a);arc=.5*Math.tanh(6*wave);p.nod=.23*accent;break;
  case 'tick':arc=.44*Math.tanh(4*wave);p.tilt=.18*Math.tanh(4*a);up+=.23*accent;break;
  case 'turn':p.turn=side*1.51*wave;reach+=.21*w;break;
  case 'swell':p.rise=.11*w*accent;up+=.46*accent;p.lean=.23*wave;break;
  case 'sail':reach+=.21*w;p.tilt=.29*wave;travel=.38*wave;arc=-.24*wave;break;
  case 'veil':reach-=.38*w;up+=.23*w;arc*=1-w;p.turn=.39*wave;break;
  case 'fall':p.drop+=.45*w;up-=.58*w;p.lean=.32*w;reach+=.22*w;break;
  case 'sway':p.sway=.21*wave;p.twist=.28*wave;arc=.42*a;break;
 }
 p.aside=travel;
 for(const [i,k]of [[L,1],[R,-1]]){
  const lift=Math.max(0,k*kick),stride=Math.max(0,k*a);
  step(p,i,-travel*.29,.09*stride+lift,.14*stride+.57*lift);
  if(singer&&i===R){hand(p,R,-.06,1.52-p.drop,.27,.21);tool(p,'mic',R,-.55);continue;}
  hand(p,i,k*reach,up+k*arc,.21+.11*w*back,.47);
  if(!singer)tool(p,'plume',i,.13,0,-k*(.48+reach));
 }
}
function counter(a,i){
 const {floor:f,room:r}=a,[x,z]=f.bars?.[i]??f.bar,dir=-Math.sign(x);
 return f.island?[-5.46,z,1]:[x-dir*(r.club.ny?1.22:1.53),z+1.28,dir];
}
function stageFor(a,q){
 const stage=a.floor.stages[q.stage];
 return stage?.[2]>=4&&!(q.stage&&['star','palace'].includes(a.room.club.style))?stage:a.floor.stages[0];
}
export function clubShot(s,c,reduced){
 if(!s?.panel)return;
 const a=s.here,{room:r,level}=a,{D}=r.club;
 const pt=(x,z,y)=>point(r,x,z,level*H+y);
 let eye,focus;
 if(s.show||s.target.type==='stage'){
  const [x,z,w]=stageFor(a,s.show??{stage:s.target.index});
  const pan=reduced?0:Math.sin((s.show?.beat??0)*Math.PI/16);
  const solo=w<7.8,lead=solo?Math.min(1.52,w*.26):0;
  eye=pt(x+lead+1.25*pan-.34,z+(solo?3.46:4.16),1.68+.34*pan);
  focus=pt(x+lead,z+.54,r.club.ny?1.28:1.05);
 }else if(s.target.type==='bar'){
  const [x,z,k]=counter(a,s.target.index);
  if(s.panel.voice&&!s.order){
   eye=pt(x+.91*k,z,1.98);
   focus=pt(x,z-.39*k,1.86);
  }else{
  eye=a.floor.island?pt(x+1.89,z+1.46,2.15):pt(x+2.01*k,z+.31*k,2.01);
  focus=pt(x,z-.72*k,1.74);
  }
 }else{
  const j=s.target.index;
  if(s.panel.voice){
   const u=j?-5.43:-4.19;
   eye=pt(u,D-(j?3.39:3.76)-.9,1.59);
   focus=pt(u-.4,D-(j?3.39:3.76),1.49);
  }else{
  eye=pt(j?-5.02:-4.48,D-5.28,1.51);
  focus=pt((j?-5.43:-4.19)-.67,D-3.62,1.33);
  }
 }
 c.position.set(...eye);c.lookAt(...focus);c.updateMatrixWorld();
}

export function houseEffects(root){
 const rig=new Group(),glass=new Group();
 root.add(rig,glass);
 function mesh(parent,geometry,color,alpha=1){
  const m=new Mesh(geometry,new MeshBasicMaterial({color,toneMapped:false,
   ...(alpha<1?{opacity:alpha,transparent:true,depthWrite:false,blending:AdditiveBlending}:{})}));
  parent.add(m);return m;
 }
 const spots=[-1,1].map(k=>{
  const beam=mesh(rig,new CylinderGeometry(.075,1.23,5.8,24,1,true),0xffffff,.12);
  const pool=mesh(rig,new CircleGeometry(1.24,32),0xffffff,.39);
  pool.rotation.x=-Math.PI/2;
  return {k,beam,pool};
 });
 function cylinder(x,y,z,rt,rb,h,color){
  const m=mesh(glass,new CylinderGeometry(rt,rb,h,16),color);
  m.position.set(x,y,z);return m;
 }
 cylinder(0,.01,0,.17,.17,.02,0xe6ae66);
 cylinder(0,.04,0,.089,.094,.045,0xffead3);
 const cup=cylinder(0,.17,0,.115,.088,.23,0xe32a69);
 cylinder(0,.29,0,.118,.118,.02,0xffecca);
 cylinder(.05,.36,0,.012,.012,.22,0xff6c94).rotation.z=-.24;
 cylinder(-.08,.31,0,.072,.072,.024,0xc2e868).rotation.x=1.5;
 return s=>{
  rig.visible=!!s?.show;glass.visible=!!s?.served&&s.here.level===s.served.level;
  if(!rig.visible&&!glass.visible)return;
  const a=s.here,{room:r,level}=a;
  if(glass.visible){
   const [x,z,k]=counter(a,s.served.bar);
   glass.position.set(...point(r,x+(a.floor.island?.86:1.13)*k,z+.17*k,level*H+1.408));
   cup.material.color.setHex([r.club.red,0xffae46,0x8a2146,0x85d6ed][s.served.i]);
  }
  if(!rig.visible)return;
  const q=s.show,[x,z,w]=stageFor(a,q);
  rig.position.set(...point(r,x,z,level*H+(r.club.ny?.59:.35)));rig.rotation.y=r.angle;
  for(const {k,beam,pool}of spots){
   const end=k*w*.23*Math.cos(q.beat*Math.PI/4),top=k*w*.28;
   beam.position.set((top+end)/2,2.9,0);beam.rotation.z=Math.atan2(end-top,5.8);
   beam.scale.y=Math.hypot(5.8,end-top)/5.8;
   pool.position.x=end;
   const col=q.flash&&q.good?0xffefac:(k*Math.cos(q.beat*Math.PI/8)>0?r.club.red:r.club.gold);
   beam.material.color.setHex(col);pool.material.color.copy(beam.material.color);
   beam.material.opacity=.12+.05*Math.cos(q.beat*Math.PI*2);
  }
 };
}
