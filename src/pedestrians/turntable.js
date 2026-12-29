import { CircleGeometry, Color, Mesh, MeshBasicMaterial, PerspectiveCamera, Vector3 } from 'three';
import { createStage } from '../render/stage.js';
import { createMachineMaterial } from '../render/machine-material.js';
import { createSkins } from '../render/skins/skins.js';
import { createPose, clearPose } from '../render/crowd/pose.js';
import { actWalk, actWork } from '../render/crowd/acting.js';
import { bendBones, restOf, supportPose } from '../render/crowd/folk-pose.js';
import { phaseOf } from '../render/crowd/gait.js';
import { makeCast } from './cast.js';
import { leisure } from './leisure.js';

const sizes={face:.61, left:.49, right:.49, feet:.75, body:2.51};
const palms=[new Vector3(),new Vector3()];
const pose=createPose();
function stance(look, mode, time, inspect, activity) {
  const t=time*(look.number ? look.cadence : 1);
  clearPose(pose);
  if (inspect) {
    if (mode==='left' || mode==='right') pose.out=.72;
    return pose;
  }
  if (mode==='idle' && look.number) return leisure(pose,activity,t);
  if (mode==='work') actWork(pose,look.who,t);
  if (mode==='walk' || mode==='run') {
    const speed=mode==='run'?5:1.5;
    actWalk(pose,look.who,phaseOf(t*speed,speed),speed,t,mode==='run');
    pose.travel=t*speed;
    if (look.number) {
      const style=look.mood;
      pose.lean+=style==='Confident'?-.045:style==='Restless'?.06:0;
      pose.look+=style==='Watchful'?.32*Math.sin(t*2):0;
      pose.tilt+=style==='Curious'?.12*Math.cos(t):0;
      pose.nod+=style==='Reserved'?.11:0;
      pose.sway+=style==='Easygoing'?.03*Math.cos(t*3):0;
    }
  }
  return pose;
}

function center({info,head},focus,p) {
  if (focus==='body') return [0,.95,0];
  if (focus==='face') return [head.x,head.top-head.h*.58,head.z];
  if (focus==='feet') return [0,info.feet[0][1]+.04,info.feet[0][2]];
  const i=focus==='left'?0:1, rest=restOf(info);
  const bones=bendBones(rest,p,palms);
  if (info.equipment) supportPose(rest,info,p);
  return new Vector3(...rest.arms[i].palm).applyMatrix4(bones[4+2*i]).toArray();
}

export function turntable(canvas) {
  const stage=createStage(canvas,{quality:'high',resolution:1.5,outline:1,shadowReach:12});
  const {scene,renderer}=stage;
  scene.userData.stageSky.visible=false;
  scene.background=new Color(0xe4dac5);
  scene.fog.near=9000;
  scene.fog.far=9999;
  renderer.shadowMap.enabled=false;
  const camera=new PerspectiveCamera(3,1,.05,500);
  const skins=createSkins(true);
  const props={skins,material:createMachineMaterial(skins.map)};
  const shadows=[-1,1].map(()=>{
    const shape=new Mesh(new CircleGeometry(1,36), new MeshBasicMaterial({color:0xb3a998}));
    shape.scale.set(.36,.046,1);
    scene.add(shape);
    return shape;
  });
  let cast, looks, revision=0, dirty=true, time=0, last=0;
  const state={focus:'body',mode:'stand',spin:false,angle:0,paused:false,compare:true,gear:true,number:1};
  function resize() {
    stage.resize();
    if (stage.software) stage.page.samples=0;
    dirty=true;
  }
  new ResizeObserver(resize).observe(canvas);
  function frame(span,aspect,panel=null) {
    camera.aspect=aspect;
    camera.position.set(0,0,span/(2*Math.tan(Math.PI/120)));
    camera.updateProjectionMatrix();
    stage.follow(0,0,0,camera);
    stage.draw(panel,camera);
  }
  function portraits(tiles) {
    // Render the sixteen live meshes in one pass, then crop their portrait strips for the selector.
    const w=192,h=384;
    renderer.setPixelRatio(1);
    renderer.setSize(8*w,2*h,false);
    for (const s of shadows) s.visible=false;
    cast.begin(0);
    for (let n=0;n<tiles.length;n++) {
      const col=n%8, row=Math.floor(n/8);
      const y=(.5-row)*2.24-1.06;
      cast.draw(n+1,(col-3.5)*1.12,y,0,clearPose(pose));
    }
    cast.end();
    frame(4.48,2);
    for (const [n,tile] of tiles.entries()) {
      const head=cast.fittings[n+1].head;
      const from=Math.max(0,(2.18-head.top-.13)*h/2.24);
      tile.width=156;
      tile.height=200;
      tile.getContext('2d').drawImage(canvas,n%8*w+18,Math.floor(n/8)*h+from,156,200,0,0,156,200);
    }
    resize();
  }
  function draw() {
    const {number,mode,focus,angle,compare}=state;
    const aspect=stage.aspect;
    const inspect=focus!=='body';
    const span=Math.max(sizes[focus],(compare?2:1)*sizes[focus]*(inspect?1.12:.55)/aspect);
    const gap=Math.min(.25*span*aspect,sizes[focus]*.39);
    const split=compare && inspect;
    if (!split) cast.begin(time);
    const ids=compare?[0,number]:[number];
    shadows.forEach((s,i)=>{s.visible=!inspect && i<ids.length;});
    ids.forEach((id,i)=>{
      if (split) cast.begin(time);
      const p=stance(looks[id],inspect?focus:mode,time,inspect,cast.fittings[id].activity);
      const [x,y,z]=center(cast.fittings[id],focus,p);
      const cx=compare && !split?(2*i-1)*gap:0;
      const dx=cx-x*Math.cos(angle)-z*Math.sin(angle);
      shadows[i].position.set(cx,-y,-.43);
      cast.draw(id,dx,-y+p.rise,angle+p.turn,p,state.gear);
      if (split) {
        cast.end();
        frame(span,aspect/2,{x:i/2,y:0,w:.5,h:1,split:true});
      }
    });
    if (split) return;
    cast.end();
    frame(span,aspect);
  }
  function animate(now) {
    const dt=Math.min(.1,(now-last)*.001);
    const moving=state.mode!=='stand' && !state.paused && state.focus==='body';
    if (stage.software && now-last<50 && !dirty) return;
    last=now;
    if (moving) time+=dt;
    if (state.spin) state.angle+=dt*.83;
    if (cast && (moving || state.spin || dirty)) {
      draw();
      dirty=false;
    }
  }
  renderer.setAnimationLoop(animate);
  let grip;
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);
    grip={x:e.clientX,angle:state.angle};
  };
  canvas.onpointermove=e=>{
    if (grip) {
      state.angle=grip.angle+(e.clientX-grip.x)*.016;
      dirty=true;
    }
  };
  canvas.onlostpointercapture=()=>{grip=null;};
  return {
    async load(list,tiles,blocked) {
      const version=++revision;
      const next=await makeCast(list,props,blocked);
      if (version!==revision) {
        next.release();
        return;
      }
      cast?.release();
      cast=next;
      looks=list;
      scene.add(cast.root);
      portraits(tiles);
      draw();
      return cast.fittings;
    },
    style(i,look) {
      cast.style(i,look);
      dirty=true;
    },
    change(patch) {
      if (patch.mode || patch.focus) time=0;
      Object.assign(state,patch);
      dirty=true;
    },
    state,
  };
}
