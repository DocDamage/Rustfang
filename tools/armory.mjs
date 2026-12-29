import * as T from 'three';
import {DRIVERS,suit} from '../src/drivers/roster.js';
import {buildDriver} from '../src/drivers/rig.js';
import {finishGear} from '../src/drivers/crests.js';
import {buildPieces} from '../src/render/shapes.js';
import {ARMS_MODELS,ARMS_COLORS} from '../src/render/arms/arms-models.js';
import {CONTESTANT_WEAPON_MODELS as duel} from '../src/render/crowd/contestant-gear.js';
import {gearColors} from '../src/render/crowd/contestant-figure.js';
import {COLORS} from '../src/garage/colors.js';
import twin from '../src/garage/guns/twin.js';
import flamer from '../src/garage/guns/flamer.js';
import nailgun from '../src/garage/guns/nailgun.js';
import shotgun from '../src/garage/guns/shotgun.js';

const el=id=>document.getElementById(id);
const canvas=el('view'),owner=el('owner'),part=el('part'),alt=el('alt');
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(2,devicePixelRatio));
const scene=new T.Scene(),turn=new T.Group(),cam=new T.OrthographicCamera(-1,1,1,-1,.001,40);
scene.add(turn,new T.HemisphereLight(0xfff6ed,0xbfcad7,1.22));
for(const pos of [[-3,4,1],[3,1,-3],[-1,-1,3]]){
  const l=new T.DirectionalLight(0xfff5ef,pos[1]<0?.45:2.05);
  l.position.set(...pos);scene.add(l);
}
cam.position.set(-5,0,0);cam.lookAt(0,0,0);
const render=()=>renderer.render(scene,cam);
const mounts={twin,nailgun,shotgun,flamer};
const metal={...COLORS};
for(const [name,hex] of Object.entries({iron:0x424859,steel:0x969fa0,dark:0x191a21,chrome:0xb4b5b9,
  seam:0x17191c,brass:0xb28847,rubber:0x222328,copper:0xae613e}))metal[name]={hex};
function model(shape,palette){
  return finishGear(new T.Mesh(buildPieces(shape.flat(6),palette,()=>0)),true);
}
for(const d of Object.values(DRIVERS))owner.add(new Option(d.name,d.id));
owner.value='undertow';
let rig,span=1,zoom=1,width=1,height=1,at=0,drag;
const pretty=s=>s.replace(/[A-Z]/g,v=>' '+v).replace(/^./,v=>v.toUpperCase());
function rack(){
  if(rig)rig.root.traverse(o=>o.geometry?.dispose());
  const d=suit(owner.value,alt.checked);
  rig=buildDriver(d.id,alt.checked);
  part.replaceChildren();
  function list(label,values){
    const group=document.createElement('optgroup');
    group.label=label;
    for(const [key,name] of Object.entries(values))group.append(new Option(name,label+'/'+key));
    part.append(group);
  }
  list('Driver',[...d.items,'Yard Pistol','Breaker Rifle','Scrap Scatter','Pipe','Street Sign','Crowbar']);
  list('Mount',{twin:'Twin Machine Guns',nailgun:'Nail Gun',shotgun:'Scrap Shotgun',flamer:'Flamethrower'});
  for(const [name,items] of [['Arena',ARMS_MODELS],['Duel',duel]]){
    list(name,Object.fromEntries(Object.keys(items).map(key=>[key,pretty(key)])));
  }
  part.selectedIndex=at;show();
}
function resize(){
  width=canvas.clientWidth;height=canvas.clientHeight;
  renderer.setSize(width,height,false);
  const extent=span*.64/zoom,aspect=width/height;
  cam.right=extent*Math.max(1,aspect/1.8);cam.left=-cam.right;
  cam.top=cam.right/aspect;cam.bottom=-cam.top;
  cam.updateProjectionMatrix();render();
}
function reset(){
  zoom=1;turn.position.set(0,0,0);turn.rotation.set(0,.32,.15,'ZXY');resize();
}
function show(){
  at=part.selectedIndex;
  turn.traverse(o=>o.geometry?.dispose());turn.clear();
  const [kind,key]=part.value.split('/');
  const group=new T.Group();
  if(kind==='Driver'){
    const mesh=rig.limbs[Math.floor(at/3)%2].items[at%3+(at>=6?3:0)].children[0];
    group.add(new T.Mesh(mesh.geometry.clone(),mesh.material));
  }else if(kind==='Mount'){
    for(const item of mounts[key]({guns:{},driver:owner.value}).pieces){
      const m=model(item.shape,metal);
      if(item.at)m.position.fromArray(item.at.p);
      group.add(m);
    }
  }else if(kind==='Arena'){
    const m=model(ARMS_MODELS[key],ARMS_COLORS);
    if(key==='health'||key==='lightning')m.rotation.y=-Math.PI/2;
    group.add(m);
  }else{
    const m=model(duel[key],gearColors);
    m.geometry.rotateX(-Math.PI/2);
    if(!/Nine|Call|Laser|stream|Stinger|Popper|Clapper/.test(key))m.geometry.rotateZ(Math.PI/2);
    group.add(m);
  }
  const box=new T.Box3().setFromObject(group),v=box.getSize(new T.Vector3());
  group.position.sub(box.getCenter(new T.Vector3()));turn.add(group);
  span=Math.max(v.z,v.x,v.y*1.8);
  el('title').textContent=part.selectedOptions[0].text;
  el('number').textContent=kind.toUpperCase()+'  /  '+String(at+1).padStart(2,'0');
  reset();
}
function step(dir){
  part.selectedIndex=(at+dir+part.length)%part.length;show();
}
function magnify(s,x=0,y=0){
  const old=zoom;
  zoom=T.MathUtils.clamp(zoom*s,.7,18);
  turn.position.z+=x*cam.right*(old/zoom-1);
  turn.position.y+=y*cam.top*(old/zoom-1);resize();
}
canvas.onwheel=e=>{
  e.preventDefault();
  const r=canvas.getBoundingClientRect();
  magnify(Math.exp(-e.deltaY*.0015),2*(e.clientX-r.left)/width-1,1-2*(e.clientY-r.top)/height);
};
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,pan:e.shiftKey||e.button===2};
};
canvas.onpointermove=e=>{
  if(!drag)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(drag.pan){
    turn.position.z+=2*dx*cam.right/width;turn.position.y-=2*dy*cam.top/height;
  }else{
    turn.rotation.y+=dx*.009;turn.rotation.z-=dy*.009;
  }
  drag.x=e.clientX;drag.y=e.clientY;render();
};
canvas.onlostpointercapture=()=>{drag=null;};
canvas.oncontextmenu=e=>e.preventDefault();
canvas.ondblclick=reset;
el('prev').onclick=()=>step(-1);el('next').onclick=()=>step(1);
el('plus').onclick=()=>magnify(1.5);el('minus').onclick=()=>magnify(1/1.5);
el('reset').onclick=reset;
part.onchange=show;owner.onchange=alt.onchange=rack;
window.onresize=resize;rack();
