import {secondary} from './secondary.js';
import {Quaternion} from 'three';
const rest=new Quaternion();
const clamp=x=>Math.min(1,Math.max(0,x));
function share(first,second,rotation,ratio){
  first.quaternion.copy(rest).slerp(rotation,ratio);
  second.quaternion.copy(first.quaternion).invert().multiply(rotation);
}
function expression(rig,pose,now,dt,hurt,down,run,special){
  const {d,expression:mesh,bones}=rig;
  const mix=mesh.morphTargetInfluences,map=mesh.morphTargetDictionary;
  const speed=rig.performed?1-Math.exp(-dt*22):1;
  const seed=rig.phase??=(Array.from(d.id).reduce((a,c)=>(31*a+c.charCodeAt(0))%997,0)/997);
  const period=2.43+seed*1.63;
  const phase=(Math.max(0,now)+seed*2.18)%period;
  const blink=clamp(1-Math.abs(phase-.126)/.093);
  const look=Math.tanh(Math.sin(now*1.81+seed*7)*3)*.62;
  const breath=run*(.5+.45*Math.sin(now*6.7+seed));
  const set=(key,value,k=speed)=>{const i=map[key];mix[i]+=(value-mix[i])*k;};
  set('Blink',down?1:Math.max(hurt?.73:0,blink),down?speed:1);
  set('Focus',down?0:clamp(pose.weight*.87+pose.shoot*.63+run*.24+(hurt?.53:0)));
  set('Surprise',down?0:hurt?.63:special?.78:pose.air?.31:0);
  set('Look',look*(1-pose.weight)*(1-mix[map.Blink]),1-Math.exp(-dt*10));
  set('Shout',down?0:clamp((special?.86:hurt?.55:0)+pose.impact*.96+breath*.29));
  bones.jaw.rotation.x=mix[map.Shout]*(d.hat==='beak'?.1:.21);
}
export function perform(rig,pose,now,dt,hurt,down,run,special){
  const {bones:b,hips,chest,face}=rig;
  b.hips.position.copy(hips.position);b.hips.quaternion.copy(hips.quaternion);
  share(b.spine,b.chest,chest.quaternion,.41);
  share(b.neck,b.face,face.quaternion,.37);
  for(const [i,limb] of rig.limbs.entries()){
    const {arm,hand,leg,shin}=limb;
    const side=i?1:-1;
    share(b['clavicle'+i],b['arm'+i],arm.quaternion,.13);
    b['hand'+i].quaternion.copy(hand.quaternion);
    b['leg'+i].quaternion.copy(leg.quaternion);
    b['shin'+i].quaternion.copy(shin.quaternion);
    b['elbow'+i].quaternion.copy(rest).slerp(hand.quaternion,.5);
    b['knee'+i].quaternion.copy(rest).slerp(shin.quaternion,.5);
    const plant=pose.air||pose.wall||down?0:1-run*.65;
    b['foot'+i].rotation.x=-Math.max(-.51,Math.min(.51,leg.rotation.x+shin.rotation.x))*plant;
    b['wrist'+i].rotation.set(i?pose.impact*-.27:pose.shoot*.18,side*pose.weight*.095,side*run*.055);
  }
  expression(rig,pose,now,dt,hurt,down,run,special);
  secondary(rig,dt,now);
  rig.performed=true;
}
