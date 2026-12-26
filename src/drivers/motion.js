import {buildDriver} from './rig.js';
const smooth=(a,b,k)=>a+(b-a)*k;
const sat=x=>Math.min(1,Math.max(0,x));
const blend=(joint,x,y,z,k)=>{
  const r=joint.rotation;
  r.set(smooth(r.x,x,k),smooth(r.y,y,k),smooth(r.z,z,k));
};
export function poseDriver(rig,f,m,now,dt){
  const {root,hips,chest,face,d,limbs}=rig;
  if(rig.flies)rig.flies.rotation.set(Math.sin(now*6)*.31,now*2.8,Math.cos(now*8)*.22);
  const k=rig.ready?1-Math.exp(-19*dt):1;rig.ready=true;
  rig.travel=(rig.travel??0)+m.moved;
  const stride=rig.travel*d.pace*2.62,run=sat(Math.hypot(f.body.vx,f.body.vz)/9),wave=Math.sin(stride)*run;
  const breath=Math.sin(now*(2.7+d.pace)), air=!f.body.grounded;
  const climb=f.climb.active, swim=f.body.afloat, slide=f.slide.on, cable=f.swing.kind||f.gear.on;
  const a=f.attack,move=a.move,wind=move?sat(a.time/Math.max(.04,move.startup)):0;
  const cut=move?Math.sin(Math.PI*sat((a.time-move.startup*.44)/(.18+move.active))):0;
  const kick=move&&/kick|boot|knee|stomp|heel/i.test(move.id);
  const shot=sat(1-(now-f.arms.firedAt)*5),block=f.shield.until>now;
  const spin=(now-f.trick.at)/f.trick.time, trick=spin>=0&&spin<1?f.trick.name:'';
  const turn=trick?spin*Math.PI*2*f.trick.way:0;
  const landing=sat(1-(now-f.marks.land)*5),down=f.state==='down'||!f.alive;
  const hurt=f.state==='stagger'||f.state==='air',dive=f.dash.time>0||f.evade.time>0;
  const special=f.super.on||f.sign.on, grapple=f.tie.kind||f.hold.target;
  const swing=special?Math.sin(now*15):0, sway=(d.style-2.5)*.045;
  root.position.set(m.x,m.y,m.z);root.rotation.y=m.yaw;
  hips.position.y=smooth(hips.position.y,down?.23:slide?.39:.81*d.legs+.1+
    .048*Math.abs(wave)-landing*.14+(trick?.26:0),k);
  hips.rotation.set((trick==='backflip'?-turn:trick==='frontflip'||trick==='roll'?turn:0),
    trick==='corkscrew'?turn:0,trick==='sideflip'?turn:0);
  blend(chest,down?-1.49:slide?-.86:swim?1.06:hurt?-.46:dive?.83:climb?.3:.1+run*.21+breath*.024+landing*.27,
    sway+.15*wave+cut*(d.style%2?1:-1)*.89+swing*.68,dive?sway*3:-wave*.09,k);
  blend(face,-.13-.1*run+.04*breath,Math.sin(now*d.pace)*.126-sway,-sway+hurt*.23,k);
  for(let i=0;i<2;i++){
    const {arm,hand,leg,shin,items}=limbs[i],q=i*2-1,step=wave*q;
    const cycle=climb?Math.sin(now*9)*q:step;
    const knee=slide?(i?.08:-1.2):kick&&i?-1.59*cut:air?(i?-.92:.21):-.77*cycle-.17;
    blend(leg,down?1.4:knee,0,q*(.103+(d.width-1)*.15),k);
    blend(shin,slide?.1:air?.96:.31+Math.max(0,-cycle)*.83+landing*.6,0,0,k);
    const strike=i&&move&&!kick, aim=!i&&shot>0;
    let lift=.61*cycle-.27, bend=-.57-.19*cycle, spread=q*.18;
    if(climb||cable){lift=-2.6+cycle*.52;bend=-.29;spread=q*.38;}
    else if(swim){lift=Math.sin(now*6+Math.PI*i)*1.8;spread=q*.95;}
    else if(block){lift=-.86;bend=-1.49;spread=-q*.21;}
    else if(grapple){lift=-1.18;bend=-.44;}
    else if(special){lift=-1.48+swing*q;spread=q*.92;}
    else if(aim){lift=-1.16-shot*.26;bend=-.46;}
    else if(strike){
      const arc=[.22,1.12,-.82,.61,-1.21,.97][d.style]+(d.pace-1)*.48;
      lift=-.41-wind*.41-cut*(.82+arc*.63);spread=q*(.32+arc*(1-cut));bend=-1.16+cut*.97;
    }else if(air){spread=q*(d.hat==='moth'||d.hat==='beak'?1.45:.78);lift=.26;}
    blend(arm,lift,cut*q*.44,spread,k);blend(hand,bend,0,0,k);
    items.forEach((item,j)=>{item.visible=j===f.driver.index;
      item.rotation.x=i?1.18-cut*1.2:-(lift+bend)*.88;});
  }
}
export function driverLayer(scene){
  const cache=new Map();
  return {
    clear(){for(const r of cache.values())if(r)r.root.visible=false;},
    draw(view,now,dt){
      const f=view.fighter;if(!f.driver)return;
      const key=f.def.id+(f.variant?'-alt':'');
      if(!cache.has(key)){
        try{
          const rig=buildDriver(f.def.id,!!f.variant);scene.add(rig.root);cache.set(key,rig);
        }catch(error){console.error('Driver unavailable, using original fighter',key,error);cache.set(key,null);}
      }
      const rig=cache.get(key);if(!rig)return;
      rig.root.visible=view.group.visible;view.group.visible=false;
      poseDriver(rig,f,view.motion,now,dt);
    },
  };
}
