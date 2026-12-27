// Hand-keyed poses in degrees. Combat keys are [shoulder, elbow, arm flare, spine twist, duck].
// Air keys are [lead thigh, trailing thigh, forward arm, trailing arm, bank]. Last pair is gait lift and bounce.
import {nightStances,nightTracks} from './nightmares.js';
const tracks={
  ...nightTracks,
  hellblock:['Bell hook',[-32,-107,51,-38,23],[-79,-14,-18,46,13],[-54,13,-81,-29,-9],32,7],
  sawtooth:['Reef breach',[-146,-31,38,49,-18],[-63,-19,17,-41,31],[-87,29,-164,26,18],54,12],
  pallbearer:['Pall sweep',[18,-71,77,-55,6],[-91,-9,-24,52,8],[-28,9,-56,-47,4],22,2],
  gallows:['Tow yank',[-92,-15,58,36,30],[-24,-99,14,-46,-9],[-71,-32,-148,-61,-21],39,4],
  guttermaw:['Drain leap',[19,-106,69,-26,44],[-111,-17,12,22,-17],[-98,-95,-116,-123,2],67,16],
  greasetrap:['Chopping block',[-168,-57,21,18,-9],[-48,-9,8,-24,45],[-44,-51,-95,8,8],37,11],
  tombhaul:['Grave lariat',[-22,-35,101,-65,19],[-89,-11,-35,61,16],[-68,19,-41,-132,26],43,9],
  skidrift:['Apex cut',[-9,-77,31,57,43],[-116,-15,43,-51,-2],[-112,39,-18,-154,-31],61,5],
  skyreaver:['Talon dive',[-119,-52,98,-39,-13],[-45,-16,26,38,53],[-86,-66,9,14,12],47,14],
  blacktop:['Brush stroke',[-37,-88,84,47,26],[-97,-8,-19,-59,6],[-79,2,-133,-25,-17],36,3],
  machwraith:['Mach thrust',[-15,-138,9,-22,15],[-84,-5,1,24,27],[18,37,34,39,-5],26,1],
  warbringer:['Salute chop',[-138,-92,34,-17,4],[-69,-11,13,21,22],[-58,2,-82,-92,6],51,6],
  earthmover:['Bucket scoop',[29,-36,32,-36,51],[-119,-28,24,42,-11],[-61,-72,-28,-83,-13],49,8],
  railreaper:['Coupler slam',[-51,-118,16,46,-12],[-75,-8,4,-39,29],[-47,12,-127,-72,16],44,5],
  frostbite:['Wing fan',[-147,-27,92,51,-14],[-78,-19,52,-56,13],[-26,-29,-28,-21,-8],24,13],
  backdraft:['Firebreak',[-162,-39,52,-32,-4],[-54,-15,-9,34,39],[-75,16,-167,-99,11],42,7],
  skyhook:['Winch lift',[22,-68,51,38,46],[-128,-15,11,-23,-16],[-99,13,-178,-56,23],59,9],
  undertow:['Rip current',[-88,-91,89,-56,12],[-33,-47,-19,51,34],[-29,31,-151,-158,-12],28,10],
  lowblow:['Offbeat swing',[28,-111,36,-52,36],[-98,-14,-5,58,2],[-92,-19,-41,-112,29],65,14],
  graveworm:['Core punch',[-4,-127,56,19,55],[-103,-18,6,-26,9],[-105,-79,-51,-44,-7],57,6],
  'iron-tithe':['Vault drop',[-177,-27,13,8,-18],[-52,-13,2,-12,48],[-56,-59,-149,-136,1],34,10],
  prismwrit:['Refraction',[-101,-95,68,-48,-2],[-92,-4,-11,45,11],[-97,34,-142,-3,32],52,4],
  till:['Curtain call',[-159,-46,84,61,3],[-71,-13,-29,-62,32],[-81,24,-16,-162,-28],63,15],
  punchline:['Seltzer swing',[12,-129,73,63,29],[-106,-21,29,33,-24],[-108,-38,-74,-9,26],62,16],
  highwire:['Wire step',[-128,-24,71,-44,-8],[-99,-3,-16,-48,18],[-116,46,-172,-81,-21],58,3],
};
export const signature=id=>tracks[id][0];
// Resting shoulders, elbows and outward angles in degrees, then spine bank and turn.
const stances={
  ...nightStances,
  sawtooth:[-28,-54,19,31,-43,42,9,-18],
  pallbearer:[7,-15,9,-55,-62,16,-4,12],
  guttermaw:[-25,-27,42,-36,-19,31,3,-9],
  greasetrap:[-48,-34,37,14,-85,41,5,11],
  tombhaul:[-29,-79,47,-13,-59,53,-4,-11],
  skyreaver:[6,-36,39,-34,-59,23,-6,8],
  machwraith:[-34,-8,15,23,-18,26,7,-16],
  earthmover:[3,-25,16,-24,-38,29,-3,15],
  railreaper:[-19,-48,14,16,-97,36,2,-9],
  frostbite:[-23,-16,54,-29,-21,49,-7,14],
  backdraft:[-38,-53,29,8,-46,19,3,-16],
  undertow:[11,-94,39,-18,-47,28,-6,6],
  graveworm:[-21,-42,22,-53,-39,33,6,4],
  'iron-tithe':[-6,-37,27,-7,-38,28,-2,-9],
  prismwrit:[4,-19,31,-36,-89,61,9,-12],
  till:[-46,-53,56,-15,-40,38,-8,24],
  punchline:[-41,-97,44,-30,-88,46,5,17],
  highwire:[-9,-12,62,-14,-17,58,-10,-6],
  hellblock:[-32,-86,23,-15,-107,31,-5,18],
  gallows:[-18,-43,22,12,-19,14,7,-7],
  skidrift:[-17,-23,12,18,-82,39,-9,-19],
  blacktop:[12,-21,16,-28,-68,34,4,9],
  warbringer:[-7,-21,17,-9,-18,18,0,-13],
  skyhook:[-34,-39,18,8,-26,21,-3,-7],
  lowblow:[4,-68,38,-41,-59,52,8,-17],
};
const rad=Math.PI/180;
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const mix=(a,b,t)=>a+(b-a)*t;

// Author to the simulation clock so a slow kit stays in anticipation until its hit frame.
export function sample(d,f,now,stride,speed){
  const [,load,hit,leap,lift,bounce]=tracks[d.id],{move,time}=f.attack;
  const {body,climb}=f,wall=climb.run>0,side=Math.sign(climb.side)||1;
  const phase=move?time/Math.max(.001,move.startup):0;
  const prep=move?ease(phase*1.65):0;
  const through=move?ease((phase-.57)/.43):0;
  const release=move?ease((time-move.startup-move.active)/Math.max(.06,move.recovery)):0;
  const weight=prep*(1-release),impact=through*(1-release);
  const heavy=/H/.test(move?.input||''),slot=f.driver.slot;
  const shoot=Math.max(0,1-(now-f.arms.firedAt)*5);
  const slam=move?.kind==='spike'||/slam|plunge|smash/i.test(move?.id);
  const rising=!slam&&(move?.kind==='launch'||/uppercut/i.test(move?.id));
  const reverse=(move?.input?.replace(/[^LH]/g,'').length||1)%2===0;
  const sweep=move?.kind==='swing'||/hook|sweep|waltz/i.test(move?.id);
  const keyed=i=>{
    let a=load[i],b=hit[i];
    // Rotate the individual strike into the attack plane. Two-handed slams finish below the belt.
    if(i===0&&slam){a=-145+a*.17;b=-25+b*.21;}
    if(i===0&&rising){a=18+a*.19;b=-91+b*.34;}
    if(i===2&&sweep){a+=29;b-=22;}
    if(i===4&&slam){a=-12+a*.15;b=42+b*.38;}
    if(i===4&&rising){a=34+a*.29;b=-12+b*.16;}
    if(i===3&&reverse){a=-a;b=-b;}
    return rad*mix(a,b,through);
  };
  const tuck=ease((body.vy+12)/18),cycle=Math.sin(stride);
  const air=!(body.grounded||body.afloat||climb.active||f.gear.on||f.swing.kind);
  const reach=Math.sin(now*(4+d.pace*3))*(climb.up||climb.side?1:.08);
  const hang=f.swing.kind||f.gear.on;
  const roll=rad*leap[4],lean=wall?side*.53:air?roll:hang?roll*.64:f.slide.on?-roll:0;
  const duck=body.grounded&&f.jump.charging?ease(f.jump.time*4):0;
  const kick=move&&/kick|boot|knee|stomp|heel/i.test(move.id);
  const stance=stances[d.id];
  const rest=stance&&!air&&!wall&&!body.afloat&&!climb.active&&!hang&&!f.slide.on&&
    !f.dash.time&&!f.evade.time&&!f.tie.kind&&!f.hold.target&&!f.super.on&&!f.sign.on&&f.shield.until<=now?
    (1-ease(speed*2.4))*(1-duck)*(1-weight)*(1-shoot):0;
  const idle=i=>rest?stance[i]*rad*rest:0;
  return {
    air,wall,lean:lean+idle(6),impact,weight,shoot,kick,
    bob:bounce*.006*Math.abs(cycle)*speed-duck*lift*.004,
    pitch:x=>mix(x+duck*.48,keyed(4)+(heavy?.09:0),weight),
    yaw:y=>mix(y+idle(7),keyed(3)*(heavy?1.1:.93)+roll*(slot-1)*.32,weight),
    limb(i){
      const q=i*2-1,step=q*cycle*speed;
      let hip=-lift*rad*step-.14,knee=.27+Math.max(0,-step)*lift*.022;
      let arm=.62*step-.26,elbow=-.57-.21*step,flare=q*.18,twist=0;
      if(rest){
        arm=arm*(1-rest)+idle(i*3);
        elbow=elbow*(1-rest)+idle(i*3+1);
        flare=flare*(1-rest)+q*idle(i*3+2);
      }
      if(air){
        hip=rad*leap[i]*(.54+tuck*.56);knee=.39+tuck*(.36+lift*.012);
        arm=rad*leap[2+i];flare=q*(d.hat==='moth'||d.hat==='beak'?1.48:.44+roll*.53);
      }
      if(climb.active||wall){
        const stroke=wall?step:reach*q;
        hip=-.67-stroke*.69;knee=.84+stroke*.57;
        arm=wall?(side===q?-.38:step-.72):-2.29+stroke*.66+roll*.28;
        flare=q*(wall&&side===q?1.29:.33);elbow=-.67-stroke*.41;
      }else if(hang){
        arm=-2.99+(i?.14:.03)+roll*.32;elbow=-.18;
        hip=rad*leap[i]*.69+Math.sin(f.swing.angle)*.44;knee=.63+q*roll;
      }else if(body.afloat){
        const stroke=now*(3.7+d.pace*1.7)+i*Math.PI;
        hip=.44*Math.sin(stroke*3+i*Math.PI);knee=.49+.37*Math.cos(stroke*3);
        arm=-1.12+Math.sin(stroke)*1.65;flare=q*(.79+Math.cos(stroke)*.66);elbow=-.54-.42*Math.sin(stroke);
      }else if(f.slide.on){
        const lead=(roll>0)===!!i;
        hip=lead?-1.39:-.68;knee=lead?.14:1.51;arm=lead?-.98:.38;flare=q*.51;
      }else if(f.dash.time>0||f.evade.time>0){
        hip=rad*leap[i];knee=i?.82:.32;arm=rad*leap[2+i]*.73;flare=q*.56;
      }else if(duck){hip-=duck*.82;knee+=duck*1.5;arm+=duck*.58;}
      if(f.shield.until>now){arm=-.86;elbow=-1.49;flare=-q*.21;}
      else if(f.tie.kind||f.hold.target){arm=-1.18;elbow=-.44;}
      else if(f.super.on||f.sign.on){arm=-1.48+Math.sin(now*15)*q;flare=q*(.92+roll*.37);}
      else if(!i&&shoot>0){
        const recoil=shoot*(.19+slot*.11);
        arm=-1.08-recoil;elbow=-.49+recoil*.46;flare=-.09+roll*.18;
      }else if(kick&&i){
        hip=mix(hip,-1.45-roll*.51,weight);knee=mix(knee,mix(1.63,.06,through),weight);
        flare+=.64*weight;
      }else if(move&&(i||slam)){
        arm=mix(arm,keyed(0)+(slot-1)*.18*(1-through),weight);
        elbow=mix(elbow,keyed(1),weight);flare=mix(flare,q*keyed(2),weight);
        twist=-keyed(3)*weight*.65;
        if(!slam&&reverse)flare+=.38*impact;
        if(rising){hip-=.3*weight*(1-through);knee+=.51*weight*(1-through);}
      }else if(move){arm+=weight*.43;flare-=impact*.5;}
      return {hip,knee,arm,elbow,flare,twist};
    },
  };
}
