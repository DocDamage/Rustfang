import {aimWeapons} from './weapon-grip.js';
import {clearTrain,groundFeet} from './ground.js';
import {poseCorrectives} from './correctives.js';
import {secondary} from './secondary.js';
import {Quaternion} from 'three';
const rest=new Quaternion();
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
function share(first,second,rotation,ratio){
  first.quaternion.copy(rest).slerp(rotation,ratio);
  second.quaternion.copy(first.quaternion).invert().multiply(rotation);
}
function expression(rig,pose,now,dt,hurt,down,run,special){
  const {d,expression:mesh,bones}=rig;
  const mix=mesh.morphTargetInfluences,map=mesh.morphTargetDictionary;
  const speed=rig.performed?1-Math.exp(-dt*22):1;
  const seed=rig.phase??=(Array.from(d.id).reduce((a,c)=>(31*a+c.charCodeAt(0))%997,0)/997);
  // A quick close and slower opening. Vary the interval between blinks and
  // let the eyes rest between glances, returning to centre when aiming.
  const period=2.43+seed*1.63;
  const clock=Math.max(0,now)+seed*2.18;
  const cycle=clock%(2*period);
  const phase=cycle<period?cycle:cycle-period-.38;
  const blink=ease(phase/.066)*(1-ease((phase-.086)/.124));
  const gaze=clock%(4.4+seed*1.1);
  const look=(seed>.5?1:-1)*(.51*(ease((gaze-.45)/.11)-ease((gaze-1.21)/.15))
    -.37*(ease((gaze-2.84)/.09)-ease((gaze-3.26)/.13)));
  const breath=run*(.5+.45*Math.sin(now*6.7+seed));
  const set=(key,value,k=speed)=>{const i=map[key];mix[i]+=(value-mix[i])*k;};
  set('Blink',down?1:Math.max(hurt?.73:0,blink),down?speed:1);
  set('Focus',down?0:clamp(pose.weight*.87+pose.shoot*.63+run*.24+(hurt?.53:0)));
  set('Surprise',down?0:hurt?.63:special?.78:pose.air?.31:0);
  const focus=down||rig.reducedMotion?0:1-clamp(pose.weight+pose.shoot+run*.83);
  set('Look',look*focus*(1-mix[map.Blink]),speed);
  set('Shout',down?0:clamp((special?.86:hurt?.55:0)+pose.impact*.96+breath*.29));
  bones.jaw.rotation.x=mix[map.Shout]*(d.hat==='beak'?.1:.21);
}
export function perform(rig,pose,now,dt,hurt,down,run,special,armed=false){
  const {bones:b,hips,chest,face}=rig;
  b.hips.position.copy(hips.position);b.hips.quaternion.copy(hips.quaternion);
  share(b.spine,b.chest,chest.quaternion,.41);
  share(b.neck,b.face,face.quaternion,.37);
  for(const [i,limb] of rig.limbs.entries()){
    const {arm,hand,leg,shin}=limb;
    limb.curl?.(1);
    const side=i?1:-1;
    share(b['clavicle'+i],b['arm'+i],arm.quaternion,.13);
    b['hand'+i].quaternion.copy(hand.quaternion);
    b['leg'+i].quaternion.copy(leg.quaternion);
    b['shin'+i].quaternion.copy(shin.quaternion);
    b['elbow'+i].quaternion.copy(rest).slerp(hand.quaternion,.5);
    b['knee'+i].quaternion.copy(rest).slerp(shin.quaternion,.5);
    const pitch=leg.rotation.x+shin.rotation.x;
    const roll=clamp((shin.rotation.x-.32)*2);
    const toe=pose.grounded?(rig.soles?.[i].long??0):0;
    const plant=pose.air||pose.wall||down?0:1-run*(.15+roll*.5)*(1-.84*toe);
    b['foot'+i].rotation.x=-Math.max(-.51,Math.min(.64+.34*toe,pitch))*plant;
    b['wrist'+i].rotation.set(i?pose.impact*-.27:pose.shoot*.18,side*pose.weight*.095,side*run*.055);
  }
  expression(rig,pose,now,dt,hurt,down,run,special);
  if(armed)aimWeapons(rig,pose);
  poseCorrectives(rig);
  groundFeet(rig,pose.grounded,dt,run);
  secondary(rig,dt,now);
  if(pose.grounded)clearTrain(rig);
  rig.performed=true;
}
