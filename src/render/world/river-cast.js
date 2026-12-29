import {createFelt} from './river-felt.js';
import {Group,Mesh,MeshBasicMaterial,CylinderGeometry,CircleGeometry,AdditiveBlending} from 'three';
import {FOLK,ROLES,firstOf} from '../../config/folk.js';
import {MARK} from '../../config/ink.js';
import {createFolk} from '../crowd/folk.js';
import {createPose,clearPose,L,R,hand} from '../crowd/pose.js';
import {actWork} from '../crowd/acting.js';
import {createMachineMaterial} from '../machine-material.js';
import {perform} from './club-show.js';
import {point} from '../../stages/clubs/session.js';
import {performance} from '../../stages/river/playbill.js';
import {actOf} from '../../config/musicians.js';
import {createStageActs} from './stage-act.js';

const roles=['Lounge Singer','Rock Guitarist','Jazz Musician','Stage Dancer','Casino Dealer',
  'Festival Fan','Goth Clubber','Date Night'];
function lighting(root){
 const rig=new Group();
 const sources=[-2,-1,1,2].map(i=>{
  function add(geometry,alpha){
   const mesh=new Mesh(geometry,new MeshBasicMaterial({color:0xffffff,opacity:alpha,
    blending:AdditiveBlending,depthWrite:false,transparent:true,toneMapped:false}));
   rig.add(mesh);return mesh;
  }
  const cone=add(new CylinderGeometry(.1,1.23,1,16,1,true),.13);
  const pool=add(new CircleGeometry(1.22,24),.51);
  pool.rotation.x=-Math.PI/2;
  return {cone,pool,i};
 });
 root.add(rig);
 return (a,q)=>{
  const {z,w,h,accent}=a.concertRig;
  rig.position.set(...point(a,0,z+1.53,1.33));rig.rotation.y=a.angle;
  for(const {cone,pool,i} of sources){
   const left=w*.126*i,right=i*1.15+Math.sin(q.beat*Math.PI/8+i)*w*.104,height=h-2.72;
   cone.position.set((left+right)*.5,height*.5,0);
   cone.scale.y=Math.hypot(height,right-left);cone.rotation.z=Math.atan2(right-left,height);
   pool.position.x=right;
   cone.material.color.setHex(q.flash&&q.good?0xffefba:i%2?accent:0xe695ca);
   cone.material.opacity=.13+.04*Math.cos(q.beat*Math.PI);
   pool.material.color.copy(cone.material.color);
  }
 };
}
export function createRiverCast(skins){
 const pose=createPose(),root=new Group(),ids=[];
 for(const role of roles){
  const k=ROLES.findIndex(r=>r.name===role);
  for(let i=0;i<4;i++)ids.push(firstOf(k)+i%ROLES[k].count);
 }
 const folks=createFolk(root,ids.map(id=>FOLK[id]),0x832a28,{mark:MARK.people,lift:.8,line:.8},
  {material:createMachineMaterial(skins.map),skins});
 root.name='Connecticut live';root.userData.loaded=folks.prepare();
 const light=lighting(root),felt=createFelt(root),acts=createStageActs(skins);
 root.add(acts.root);
 /** The booked act, each of them on their own mark. */
 function headline(a,q,z,side){
  for(const {id,place} of actOf(q.act).members){
   const k=place==='left'?-1:1;
   const [x,v,y,turn]={lead:[-Math.min(a.concertRig.w*.12,2.13),z+1.97,1.31,0],riser:[0,z-.64,1.79,0]}[place]
    ??[k*side,z+1.36,1.31,-k*.23];
   acts.put(q.act,id,q,(dx,dz)=>point(a,x+dx,v+dz,y),a.angle+turn,place==='riser');
  }
 }
 function update(session,eye,time){
  const a=session?.room;
  root.visible=!!(a&&!a.ruin?.down&&folks.ready);
  if(!root.visible)return;
  const q=performance(a,time,session),{z,w}=a.concertRig;
  const beat=q.beat,side=Math.min(w*.27,6);
  light(a,q);felt(session);
  const booked=acts.ready(q.act),act=booked&&actOf(q.act);
  acts.begin(eye,time);folks.begin(eye,time);
  let actor=0;
  function add(role,x,v,y,angle,variant,action){
   const slot=role*4+(q.index+variant)%4,id=slot+ids.length*(actor++ + q.index*96);
   if(action)action();
   else actWork(pose,ids[slot],role===4?time:beat*(role===2?.55:.56)+variant*.04);
   const [X,Y,Z]=point(a,x+pose.aside,v+pose.ahead,y+pose.rise);
   folks.at(id,X,Y,Z,a.angle+angle+pose.turn,pose.pitch,pose.roll,pose);
  }
  // A central lead, two instrumentalists, percussion and optional dancers.
  // A solo artist has the house band to either side.
  const alone=!booked||act.members.length<2;
  if(booked)headline(a,q,z,side);
  else add(0,-Math.min(w*.12,2.13),z+1.97,1.31,0,0,()=>perform(pose,q,true,1));
  for(const k of [-1,1]){
   const role=q.style==='dance'?3:q.style==='jazz'?(k<0?2:1):1;
   if(alone)add(role,k*side,z+1.36,1.31,-k*.23,k+1,role===3?()=>perform(pose,q,false,k):null);
   if(w>=26&&(!booked||act.dancers))add(3,k*Math.min(w*.37,9),z+.46,1.31,-k*.13,k+2,()=>perform(pose,q,false,k));
  }
  // Whoever has no drummer of their own gets the one who comes with the drums.
  if(!booked||!act.members.some(m=>m.place==='riser'))add(5,0,z-.64,1.79,0,0,()=>{
   clearPose(pose,'work');pose.nod=.19*Math.sin(beat*Math.PI*2);
   for(const i of [L,R])hand(pose,i,i?-.39:.39,1.4+.34*Math.sin(beat*Math.PI*2+i*Math.PI),.56,.35);
  });
  // Fans stay on the wings so that the audience camera and driving aisle stay clear.
  for(const k of [-1,1])for(let i=0;i<(w<24?4:10);i++){
   add(5+i%3,k*(Math.min(w*.37,7.8)+i%3*.92),z+5.1+Math.floor(i/3)*1.17,0,Math.PI+k*.34,i,()=>{
    clearPose(pose,'work');
    const t=beat*Math.PI+i*2;
    pose.sway=Math.sin(t)*.13;pose.rise=Math.max(0,Math.sin(t*2))*(q.flash?.23:.068);
    for(const arm of [L,R])hand(pose,arm,(arm?1:-1)*(.28+.17*Math.sin(t)),1.6+.4*Math.cos(t+arm),.29,.45);
   });
  }
  for(const [i,table] of (a.tables??[]).entries()){
   add(4,table.u,table.v-1.89,.29,0,i,()=>{
    actWork(pose,ids[16+i%4],time+i*.85);
    // The actual game table replaces the dealer's portable prop.
    pose.count=0;
   });
  }
  folks.end();acts.end();root.userData.count=actor+(booked?act.members.length:0);
 }
 return {root,update};
}
export function riverShot(s,c,reduced){
 const a=s.room,t=s.target;
 let eye,aim;
 if(s.show){
  const {z,w}=a.concertRig;
  const pan=reduced?0:Math.sin(s.show.beat*Math.PI/16);
  const range=Math.min(w*.36,9);
  const lead=-Math.min(w*.12,2.13);
  const shots=[[pan*1.5,z+range+1,3.65],[lead+1.33+pan*.36,z+4.87,2.96],[-range*.59,z+4.42,3.2]];
  eye=point(a,...shots[s.show.view]);
  aim=point(a,s.show.view===1?lead:0,z+1.62,s.show.view===0?3.27:2.59);
 }else if(t.type==='slots'){
  eye=point(a,t.u+t.side*4.29,t.v+.71,2.75);
  aim=point(a,t.u+t.side*1.53,t.v-t.side*.88,2.27);
 }else{
  eye=point(a,t.u+.64,t.v+2.3,2.19);
  aim=point(a,t.u+1.1,t.v-.7,1.56);
 }
 c.position.set(...eye);c.lookAt(...aim);c.updateMatrixWorld();
}
