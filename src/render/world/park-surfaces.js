import {inked} from '../ink/shared.js';
import {CanvasTexture,Mesh,MeshLambertMaterial,PlaneGeometry,SRGBColorSpace} from 'three';

const tau=2*Math.PI,white='#fff6de',clay='#ba764b';
function artwork(a){
 const {w,d,sport}=a;
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
 canvas.width=1024;canvas.height=Math.round(1024*d/w);
 c.translate(512,canvas.height/2);
 c.scale(512/w,canvas.height/(2*d));c.lineWidth=.11;
 const accent='#'+a.color.toString(16).padStart(6,'0');
 const fill=(x,z,W,D,col)=>{c.fillStyle=col;c.fillRect(x-W/2,z-D/2,W,D);};
 const line=(x,z,X,Z,width=.11,col=white)=>{
  c.beginPath();c.moveTo(x,z);c.lineTo(X,Z);c.strokeStyle=col;c.lineWidth=width;c.stroke();
 };
 const ring=(x,z,r,col,from=0,to=tau)=>{
  c.beginPath();c.arc(x,z,r,from,to);
  if(col){c.fillStyle=col;c.fill();}
  else{c.strokeStyle=white;c.lineWidth=.11;c.stroke();}
 };
 function box(x,z,W,D){
  c.strokeStyle=white;c.lineWidth=.11;c.strokeRect(x-W/2,z-D/2,W,D);
 }
 function text(label,z,h){
  c.font='900 '+h+'px sans-serif';c.textAlign='center';c.textBaseline='middle';
  c.fillStyle=white;c.fillText(label,0,z,w*1.6);
 }
 if(sport==='basketball'){
  fill(0,0,2*w,2*d,accent);fill(0,0,15,28,a.style==='rucker'?'#32846d':'#51667d');
  for(let i=0;i<2;i++){
   fill(0,-11.1,4.9,5.8,'#ba502e');box(0,-11.1,4.9,5.8);
   ring(0,-8.2,1.8);ring(0,-12.43,6.75,null,0,Math.PI);
   for(const k of [-1,1]){
    line(k*6.75,-14,k*6.75,-12.43);
    for(let j=0;j<4;j++)line(k*2.45,-12.5+j,k*2.75,-12.5+j);
   }
   c.rotate(Math.PI);
  }
  box(0,0,15,28);line(-7.5,0,7.5,0);ring(0,0,2.1,accent);ring(0,0,2.1);
  ring(0,0,1.85);text(a.style==='rucker'?'155':a.style==='cage'?'IV':'RF',0,1.12);
  text(a.title.toUpperCase(),15.65,1.1);
 }else if(sport==='tennis'){
  fill(0,0,20,36,'#29735c');fill(0,0,10.97,23.77,accent);
  box(0,0,10.97,23.77);box(0,0,8.23,23.77);box(0,0,8.23,12.8);
  line(0,-6.4,0,6.4);text(a.title.toUpperCase(),14.5,1);
 }else{
  if(a.major){c.beginPath();c.arc(0,0,71.8,0,tau);c.clip();}
  for(let j=0;j<20;j++)fill(0,d*(-.95+j*.1),2*w,d*.102,j%2?'#498346':'#518d50');
  if(sport==='baseball'||sport==='softball'){
   const z=a.plate,r=sport==='baseball'?19.4:12.93;
   ring(0,z-r,r*1.37,clay);
   c.save();c.translate(0,z);c.rotate(Math.PI/4);
   fill(-r*.707,-r*.707,r*1.414,r*1.414,'#48884a');
   c.restore();
   for(const k of [-1,1]){
    line(0,z,k*r,z-r,2.2,clay);line(k*r,z-r,0,z-2*r,2.2,clay);
    line(0,z,k*w,z-w,.19);
    ring(k*r,z-r,1.8,clay);fill(k*r,z-r,.74,.74,white);
    box(k*1.28,z,1.35,2.44);
   }
   ring(0,z-r,2.75,clay);fill(0,z-r,.83,.32,white);
   ring(0,z-2*r,1.8,clay);fill(0,z-2*r,.74,.74,white);fill(0,z,.68,.62,white);
   ring(0,z,2.9);
   text(a.style==='heritage'?'HERITAGE FIELD':a.title.toUpperCase(),-d*.67,d*.073);
  }else if(sport==='soccer'){
   box(0,0,58,92);ring(0,0,9.15);ring(0,0,.29,white);line(-29,0,29,0);
   for(const k of [-1,1]){
    box(0,k*37.75,40.32,16.5);box(0,k*43.25,18.32,5.5);ring(0,k*35,.25,white);
   }
  }else{
   for(const k of [-1,1]){
    fill(0,k*50.29,48.77,9.144,accent);text(a.title.toUpperCase(),k*50.29,4.6);
   }
   box(0,0,48.77,109.73);
   for(let j=-50;j<=50;j++){
    const z=j*.9144;
    if(j%5===0)line(-24.38,z,24.38,z,.16);
    for(const k of [-1,1]){
     line(k*6,z,k*6.65,z,.14);
     if(j%10===0&&Math.abs(j)<50){c.save();c.translate(17*k,z);c.rotate(-k*Math.PI/2);text(50-Math.abs(j),0,2.2);c.restore();}
    }
   }
  }
 }
 return canvas;
}
export function parkSurfaces(g,items){
 for(const a of items){
  if(!a.field&&!a.drive)continue;
  const canvas=a.field?artwork(a.field):document.createElement('canvas');
  let geo,angle=a.angle;
  if(a.field){
   const {w,d}=a.field;
   geo=new PlaneGeometry(w*2,d*2);geo.rotateX(-Math.PI/2);geo.rotateY(angle);
   geo.translate(a.x,a.y+.065,a.z);
  }else{
   const {start,end,land}=a.drive,l=end-start;
   canvas.width=256;canvas.height=512;
   const c=canvas.getContext('2d');
   c.fillStyle='#565759';c.fillRect(0,0,256,512);
   for(const x of [0,222]){c.fillStyle='#b3a895';c.fillRect(x,0,34,512);}
   for(const x of [40,212]){c.fillStyle='#eee1c8';c.fillRect(x,0,4,512);}
   c.fillStyle='#f5bf46';for(let i=0;i<l/6;i++)c.fillRect(126,i*3072/l,4,1536/l);
   geo=new PlaneGeometry(9,l,6,Math.ceil(l/1.5));geo.rotateX(-Math.PI/2);geo.translate(0,0,(end+start)/2);
   geo.rotateY(angle);geo.translate(a.x,0,a.z);
   const v=geo.attributes.position;
   for(let i=0;i<v.count;i++)v.setY(i,land.heightAt(v.getX(i),v.getZ(i))+.09);
   geo.computeVertexNormals();
  }
  const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;map.anisotropy=4;
  g.add(new Mesh(geo,inked(new MeshLambertMaterial({map,alphaTest:.5,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-3}),{lift:.7,line:.22})));
 }
}
