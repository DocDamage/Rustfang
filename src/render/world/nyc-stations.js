import {CanvasTexture,Group,Mesh,MeshBasicMaterial,BoxGeometry,SRGBColorSpace} from 'three';
import {stationBatch} from './rail-damage.js';

const bullets={1:'#da2627',2:'#da2627',3:'#da2627',7:'#a32a98',A:'#1757c1',C:'#1757c1',E:'#1757c1',
  S:'#697280',N:'#edb721',Q:'#edb721',W:'#edb721',R:'#edb721'};
function sign(g,x,y,z,yaw,width,height,title,lines=[],bg='#12161c'){

  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle=bg;ctx.fillRect(0,0,768,128);
  ctx.fillStyle='white';ctx.fillRect(0,5,768,3);
  ctx.font='bold 62px sans-serif';ctx.textBaseline='middle';
  ctx.fillText(title,18,70,720-90*lines.length);
  ctx.textAlign='center';
  lines.forEach((line,i)=>{
    const u=812-90*(lines.length-i);
    ctx.beginPath();ctx.arc(u,68,41,0,Math.PI*2);ctx.fillStyle=bullets[line]??'#357e59';ctx.fill();
    ctx.fillStyle='white';ctx.fillText(line,u,71,72);
  });
  const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;
  const o=new Mesh(new BoxGeometry(width,height,.035),new MeshBasicMaterial({map}));
  o.position.set(x,y,z);o.rotation.y=yaw;g.add(o);
}

export function stationHall(h){
  const g=h.platform?platform(h.platform,h):new Group();
  if(!h.platform)stationBatch(g,h,sign);
  const [x,z]=h.platform?.origin??[h.x,h.z];
  g.position.set(x,h.floor??-16,z);g.rotation.y=h.yaw;g.userData.hall=h;
  return g;
}
export function platform(r,h=r.deck){
  const g=new Group();
  stationBatch(g,h,sign);
  return g;
}
