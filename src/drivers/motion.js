import {reducedMotion} from '../core/input/accessibility.js';
import {physicsTier} from './physics-config.js';
import {disposeCages} from './cage.js';
import {Euler,Quaternion} from 'three';
import {aimDriverGun,resetGunAim,saveGunJoint} from './muzzle-pose.js';
import {perform} from './performance.js';
import {prepareSculpt,sculptOf,releaseSculpt} from './sculpts.js';
import {sample} from './choreography.js';
import {buildDriver} from './rig.js';
import {createActor} from '../sports/animate.js';
import {restBody} from '../sports/body.js';
const smooth=(a,b,k)=>a+(b-a)*k;
const sat=x=>Math.min(1,Math.max(0,x));
const blend=(joint,x,y,z,k)=>{
  const r=joint.rotation;
  r.set(smooth(r.x,x,k),smooth(r.y,y,k),smooth(r.z,z,k));
};
export function poseDriver(rig,f,m,now,dt,shot){
  resetGunAim(rig);
  if(rig.gunRaise)rig.gunRaise.blend=0;
  const {root,hips,chest,face,d,limbs}=rig;
  if(rig.flies)rig.flies.rotation.set(Math.sin(now*6)*.31,now*2.8,Math.cos(now*8)*.22);
  const k=rig.ready?1-Math.exp(-19*dt):1;rig.ready=true;
  rig.travel=(rig.travel??0)+m.moved;
  const stride=rig.travel*d.pace*2.62,run=sat(Math.hypot(f.body.vx,f.body.vz)/9),wave=Math.sin(stride)*run;
  const breath=Math.sin(now*(2.7+d.pace)), air=!f.body.grounded;
  const {on:slide}=f.slide,swim=f.body.afloat,climb=f.climb.active;
  const pose=sample(d,f,now,stride,run);
  const spin=(now-f.trick.at)/f.trick.time, trick=spin>=0&&spin<1?f.trick.name:'';
  const turn=trick?spin*Math.PI*2*f.trick.way:0;
  const landing=sat(1-(now-f.marks.land)*5),down=f.state==='down'||!f.alive;
  const hurt=f.state==='stagger'||f.state==='air',dive=f.dash.time>0||f.evade.time>0;
  const raise=shot&&now-shot.at<.12&&!down&&!hurt&&!air&&!slide&&!swim&&!climb&&!dive&&
    !f.tie.kind&&!f.hold.target&&!f.swing.kind&&!f.gear.on&&f.shield.until<=now;
  rig.gunCanAim=!down&&!f.tie.kind&&!f.hold.target;
  const special=f.super.on||f.sign.on;
  const swing=special?Math.sin(now*15):0, sway=(d.style-2.5)*.045;
  root.position.set(m.x,m.y,m.z);root.rotation.y=m.yaw;
  hips.position.y=smooth(hips.position.y,down?.23:slide?.39:(rig.stand??.81*d.legs+.1)+
    pose.bob-landing*.14+(trick?.26:0),k);
  hips.rotation.set((trick==='backflip'?-turn:trick==='frontflip'||trick==='roll'?turn:0),
    trick==='corkscrew'?turn:0,trick==='sideflip'?turn:0);
  blend(chest,down?-1.49:slide?-.86:swim?1.06:hurt?-.46:
    pose.pitch(dive?.83:climb?.3:.1+run*.21+breath*.024+landing*.27),
    pose.yaw(sway+.15*wave+swing*.68),pose.lean+(dive?sway*3:-wave*.09),k);
  blend(face,-.13-.1*run+.04*breath,Math.sin(now*d.pace)*.126-sway,-sway+hurt*.23,k);
  for(let i=0;i<2;i++){
    const {arm,hand,leg,shin,items}=limbs[i],q=i*2-1;
    const {hip,knee,arm:lift,elbow,flare,twist}=pose.limb(i);
    blend(leg,down?1.4:hip,0,q*(.103+(d.width-1)*.15),k);
    blend(shin,knee+landing*.6,0,0,k);
    blend(arm,lift,twist,flare,k);
    blend(hand,elbow,0,0,k);
    if(i===0&&raise&&!special){
      const target=rig.gunRaise??={};
      target.blend=.76*(1-Math.max(0,now-shot.at)/.12);
      target.arm=lift;target.twist=twist;target.flare=flare;target.elbow=elbow;
    }
    items.forEach((item,j)=>{
      item.visible=j===f.driver.index;
      if(!item.visible)return;
      const kick=.044*Math.min(1,pose.shoot)**3,held=item.userData.palm;
      // A held gun lies along the forearm, so its slide travels up the arm.
      if(!i)item.children[0].position[held?'y':'z']=held?kick:-kick;
      if(!held)blend(item,i?1.18-pose.impact*1.2:-(lift+elbow)*.88,0,0,k);
    });
  }
  if(rig.bones){
    pose.grounded=!air&&!swim&&!slide&&!climb&&!down&&!pose.wall&&!trick&&!f.gear.on&&!f.swing.kind;
    perform(rig,pose,now,dt,hurt,down,run,special,true);
  }
  rig.impactMotion?.(f.state==='stagger'&&f.alive,now,rig.dynamics?.reset);
}
const turnEuler=new Euler(),previewArm=new Quaternion(),previewHand=new Quaternion(),previewClavicle=new Quaternion();
const neutral=new Quaternion(),goal=new Quaternion();
const setJoint=(rig,node,value)=>{
  saveGunJoint(rig,node);
  node.quaternion.copy(value);
};

// Presentation happens after the rider's original pose has supplied gameplay hand contacts.
export function presentDriverGun(rig,shot,now){
  if(!shot||!rig?.gunCanAim||!rig.root.visible)return;
  const target=rig.gunRaise,bones=rig.bones;
  if(target?.blend>0){
    const {arm,hand,items}=rig.limbs[0],w=target.blend,mesh=items[shot.slot];
    previewArm.copy(arm.quaternion).slerp(goal.setFromEuler(turnEuler.set(target.arm,target.twist,target.flare)),w);
    previewHand.copy(hand.quaternion).slerp(goal.setFromEuler(turnEuler.set(target.elbow,0,0)),w);
    if(bones){
      previewClavicle.copy(neutral).slerp(previewArm,.13);
      setJoint(rig,bones.clavicle0,previewClavicle);
      setJoint(rig,bones.arm0,previewClavicle.invert().multiply(previewArm));
      setJoint(rig,bones.hand0,previewHand);
      setJoint(rig,bones.elbow0,goal.copy(neutral).slerp(previewHand,.5));
    }else{
      setJoint(rig,arm,previewArm);
      setJoint(rig,hand,previewHand);
    }
    saveGunJoint(rig,mesh);
    if(!mesh.userData.palm)
      mesh.quaternion.slerp(goal.setFromEuler(turnEuler.set(-(target.arm+target.elbow)*.88,0,0)),w);
  }
  aimDriverGun(rig,shot,now);
}

// A guest uses the selected driver's rig even when a vehicle brought them to the deck.
function ridePose(rig,f,s,now,dt){
 resetGunAim(rig);
 rig.gunCanAim=false;
 const {root,hips,chest,face,limbs}=rig;
 const swim=s.index===5,standing=s.index===4,fast=s.index<3;
 const rock=Math.sin(s.time*4),pump=Math.min(1,s.splash*3);
 // Match the raft on the entry tick and on every switch between attractions.
 root.position.set(f.body.x,f.body.y,f.body.z);root.rotation.y=f.yaw;
 hips.position.y=standing?(rig.stand??1):swim?.18:.47+rock*.055;
 hips.rotation.set(swim?1.24:0,0,fast?rock*.11:0);
 chest.rotation.set(swim?0:standing?.2*pump:-.24,0,.04*rock);
 face.rotation.set(swim?-1.05:.13,Math.sin(s.time)*.16,0);
 for(const [i,{arm,leg,hand,shin,items}] of limbs.entries()){
  const side=i?1:-1,wave=s.time*6+i*Math.PI;
  arm.rotation.set(swim?wave%(Math.PI*2):standing?-1.6+pump:fast?-2.5+.22*rock:-.65,0,side*(swim?.4:fast?.61:1.12));
  hand.rotation.set(swim?-.62:-.27,0,0);
  leg.rotation.set(swim?.29*Math.cos(wave):standing?0:-1.66+.09*side*rock,0,side*.19);
  shin.rotation.set(swim?.36:standing?.11:.55,0,0);
  for(const item of items)item.visible=false;
 }
 rig.impactMotion?.(false,now,true);
 if(rig.bones)perform(rig,{weight:0,shoot:0,impact:0,air:true},now,dt,false,false,swim?.6:0,fast);
}
export function driverLayer(scene,options={}){
  const cache=new Map();
  function retire(key,r){
    cache.delete(key);
    if(!r)return;
    r.actor?.dispose();
    disposeCages(r);
    scene.remove(r.root);
    r.root.traverse(o=>o.geometry?.dispose());
    r.skeleton?.dispose();
    if(r.root.userData.sculpt)releaseSculpt(r.d);
  }
  let frame=0;
  return {
    clear(fighters=[]){
      // Keep the last match's active cast and a couple of fast switches. Never discard
      // a model that was visible in the preceding render or is about to enter play.
      for(const [key,r] of cache){
        const unused=cache.size>8&&(!r||r.lastFrame<frame-1);
        if(unused&&!fighters.some(f=>f.driver&&f.def.id+(f.variant?"-alt":"")===key))retire(key,r);
        else if(r){resetGunAim(r);r.root.visible=false;r.actor?.hide();}
      }
      frame++;
    },
    draw(view,now,dt,water,{shot,distance2=0,compact=false}={}){
      view.driverRig=null;
      const f=view.fighter;if(!f.driver&&!water?.active)return;
      const key=f.def.id+(f.variant?'-alt':'');
      // Reinforcements can enter after match loading. Swap in the bake on the next frame.
      const old=cache.get(key);
      if(old&&!old.root.userData.sculpt&&sculptOf(old.d)){
        retire(key,old);
      }
      if(!cache.has(key)){
        prepareSculpt(f.def.id,!!f.variant);
        try{
          const rig=buildDriver(f.def.id,!!f.variant);scene.add(rig.root);cache.set(key,rig);
        }catch(error){console.error('Driver unavailable, using original fighter',key,error);cache.set(key,null);}
      }
      const rig=cache.get(key);if(!rig)return;
      rig.lastFrame=frame;
      rig.physicsQuality=physicsTier(rig.previewQuality??options.physicsQuality,distance2,compact);
      rig.reducedMotion=reducedMotion(options);
      rig.root.visible=view.group.visible;view.group.visible=false;
      // Someone playing a sport moves by its book instead of the fighting one.
      if(water?.active){
        rig.actor?.hide();ridePose(rig,f,water,now,dt);
      }else if(f.athlete){
        resetGunAim(rig);
        rig.gunCanAim=false;
        rig.actor??=createActor(rig,scene);rig.playing=true;
        rig.actor.update(f,view.motion,now,dt);
        if(!rig.root.visible)rig.actor.hide();
      }else{
        if(rig.playing){restBody(rig);rig.playing=false;}
        poseDriver(rig,f,view.motion,now,dt,shot);
      }
      view.driverRig=rig;
      return rig.root;
    },
  };
}
