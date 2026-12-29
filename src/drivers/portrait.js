import {design} from './atelier/cast.js';
// Cached Blender portraits keep the menu independent of full 3D asset loading.
import {Group,Color} from 'three';
import {head} from './sculpt.js';
import {suit} from './roster.js';
const cache=new Map();
export function portrait(id,alt){
  const name=id+(alt?'-alt':'');
  const revised=['hellblock','sawtooth','pallbearer','gallows','guttermaw','greasetrap',
    'skidrift','tombhaul','skyreaver','blacktop','machwraith','railreaper','earthmover'];
  const revision=revised.includes(id)?'?v=4':'';
  return globalThis.RUSTFANG_PORTRAITS?.[name]??('assets/drivers/'+name+'.webp'+revision);
}
export function fallbackPortrait(id,alt){
  const key=id+Boolean(alt);
  if(cache.has(key))return cache.get(key);
  const d=suit(id,alt),g=new Group(),canvas=document.createElement('canvas'),n=224;
  canvas.width=canvas.height=n;
  const ctx=canvas.getContext('2d',{willReadFrequently:true}),col=new Color();
  ctx.fillStyle='#'+col.setHex(d.color).getHexString();ctx.fillRect(0,0,n,n);
  ctx.fillStyle='#20152664';
  for(let y=0;y<n;y+=7)for(let x=0;x<n;x+=7)ctx.fillRect(x,y,3,3);
  head(g,d);
  const geo=g.children[0].geometry;
  geo.rotateY(-.31);geo.rotateZ(.09);
  if(design(d)){
    geo.computeBoundingBox();
    const {min,max}=geo.boundingBox;
    const scale=1.07/Math.max(max.x-min.x,max.y-min.y);
    geo.translate(-(min.x+max.x)/2,-(min.y+max.y)/2,0);
    geo.scale(scale,scale,scale);geo.translate(0,55/196,0);
  }
  const {position:p,color:c,normal:m}=geo.attributes;
  const depth=i=>p.getZ(i)+p.getZ(i+1)+p.getZ(i+2),faces=[];
  for(let i=0;i<p.count;i+=3)if(m.getZ(i)>0)faces.push(i);
  ctx.lineJoin='round';
  for(const i of faces.sort((a,b)=>depth(a)-depth(b))){
    const light=m.getY(i)*.69-m.getX(i)*.56+m.getZ(i)*.49;
    const gain=light>.48?1:light<-.15?.065:.43;
    ctx.fillStyle='#'+col.fromBufferAttribute(c,i).multiplyScalar(gain).getHexString();
    ctx.strokeStyle=m.getZ(i)<.24?'#201323':ctx.fillStyle;
    ctx.lineWidth=m.getZ(i)<.24?2.6:1;
    ctx.beginPath();
    for(let j=i;j<i+3;j++)ctx.lineTo(112+196*p.getX(j),167-196*p.getY(j));
    ctx.closePath();ctx.fill();ctx.stroke();
  }
  geo.dispose();const url=canvas.toDataURL();cache.set(key,url);return url;
}
