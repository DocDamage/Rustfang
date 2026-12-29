import {CanvasTexture,Mesh,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace,DoubleSide} from 'three';
import {inked} from '../../ink/shared.js';
import {profile} from './paint.js';
import {dice,pi} from './kit.js';
const cream='#fff3d4',orange='#ffb13c',night='#0a1b31';
function type(c,label,x,y,w,h,color=cream,face='italic 900'){
 c.fillStyle=color;c.font=face+' 96px Arial,sans-serif';
 c.textAlign='center';c.textBaseline='middle';
 c.save();c.translate(x,y);c.scale(w/c.measureText(label).width,h/69);c.fillText(label,0,0);c.restore();
}
export function graphics(kit,a){
 const {accent,abbrev}=profile(a),maps=new Map(),name=a.title.toUpperCase();
 const home=a.campus?.split(' · ')[0].toUpperCase()??a.name?.split(' · ')[0].toUpperCase()??(a.title.startsWith('UNH')?
   'WEST HAVEN':'NEW HAVEN');
 function panel(id,x,z,y,w,h,angle,draw,ratio=6){
  if(!maps.has(id)){
   const canvas=document.createElement('canvas');canvas.width=ratio<=4?768:1024;
   canvas.height=Math.round(canvas.width/ratio);
   const c=canvas.getContext('2d');c.scale(canvas.width/960,canvas.height/240);
   draw(c);
   const map=new CanvasTexture(canvas);map.userData.parkSurface=true;map.colorSpace=SRGBColorSpace;map.anisotropy=4;
   maps.set(id,inked(new MeshBasicMaterial({map,side:DoubleSide,alphaTest:.47}),{line:.15}));
  }
  const p=new Mesh(new PlaneGeometry(w,h),maps.get(id));p.rotation.y=angle;p.position.set(x,y,z);
  p.name='Venue • '+id;kit.root.add(p);return p;
 }
 function mural(x,z,y,w,h,r){
  panel('mural',x,z,y,w,h,r,c=>{
   c.fillStyle=accent;c.fillRect(0,0,960,240);
   const rand=dice(name);
   for(let i=0;i<42;i++){
    const t=i*24,H=26+rand()*109;
    c.fillStyle='#092739';c.fillRect(t,240-H,23,H);
    for(let j=0;j<6;j++)if(rand()>.5&&H>18+j*16){
     c.fillStyle=rand()>.4?'#efa73f':'#74c1ad';c.fillRect(t+4,248-H+j*16,5,7);
    }
   }
   for(const x of [104,856]){
    c.beginPath();c.arc(x,119,78,0,2*pi);c.fillStyle=orange;c.fill();
    c.strokeStyle=night;c.lineWidth=5;c.stroke();
    for(let i=-1;i<=1;i++)for(const s of [-1,1]){
     c.beginPath();c.moveTo(x-76,119);c.quadraticCurveTo(x,119+s*i*124,x+76,119);c.stroke();
    }
    c.beginPath();c.moveTo(x,42);c.lineTo(x,196);c.stroke();
   }
   const words=a.style==='rucker'?['155TH','HARLEM']:a.style==='cage'?['WEST 4TH','THE CAGE']:
    a.name?[name.split(' ')[0],'PARK']:name.replace(' PARK','').split(' ');
   for(const s of [-1,1]){
    const word=words[s===-1?0:1],x=480+s*171;
    type(c,word,x+4,128,214,76,night);type(c,word,x,120,214,76);
    c.fillStyle=orange;c.fillRect(x-108,181,216,7);
   }
   c.fillStyle=cream;for(let y=4;y<=237;y+=227)c.fillRect(0,y,960,5);
  });
 }
 function ribbon(x,z,y,w,h,r,variant=0){
  panel('band'+variant,x,z,y,w,h,r,c=>{
   c.fillStyle=variant===1?orange:variant===2?night:accent;c.fillRect(0,0,960,240);
   const tint=variant===1?night:cream;
   for(const s of [0,1]){
    c.save();c.translate(s*960,0);c.scale(1-2*s,1);c.fillStyle=tint;
    for(let j=0;j<4;j++){
     c.beginPath();c.moveTo(24+j*31,0);c.lineTo(43+j*31,0);
     c.lineTo(70+j*31,120);c.lineTo(43+j*31,240);c.lineTo(24+j*31,240);c.lineTo(52+j*31,120);c.fill();
    }c.restore();
   }
   type(c,variant===1?home:variant===2?'PARK   SERIES':name,480,123,590,116,tint);
  });
 }
 function board(x,z,y,w,h,r=0){
  panel('scoreboard',x,z,y,w,h,r,c=>{
   c.fillStyle=night;c.fillRect(0,0,960,240);
   c.fillStyle=accent;c.fillRect(6,6,948,80);
   type(c,name,480,48,669,53);
   for(const s of [-1,1]){
    c.fillStyle='#172e45';c.fillRect(260+s*236,96,440,133);
    type(c,s<0?'HOME':'VISITORS',478+s*236,121,151,25,orange,'900');
    type(c,'00',478+s*236,186,105,64,cream,'900');
   }
   c.fillStyle=orange;c.fillRect(0,0,960,5);c.fillRect(0,235,960,5);
  },w/h).userData.parkScore={title:a.title,sport:a.sport};
 }
 function mesh(x,z,y,w,h,r){
  panel('woven',x,z,y,w,h,r,c=>{
   c.strokeStyle='#152637';c.lineWidth=1.45;
   for(const s of [-1,1])for(let u=-320;u<1290;u+=13){
    c.beginPath();c.moveTo(u,0);c.lineTo(u+s*197,240);c.stroke();
   }
  },4);
 }
 return {board,mural,ribbon,mesh};
}

// Update only on a score change, including the return to free roam.
export function updateBoard(p,m){
 const s=p.userData.parkScore,map=p.material.map;
 const score=m?.site.title===s.title&&m.kind===s.sport?m.score:[0,0],id=score.join('/');
 if(id===s.last)return;
 s.last=id;
 const c=map.image.getContext('2d');
 for(const side of [-1,1]){
  const x=478+side*236;
  c.fillStyle='#172e45';c.fillRect(x-118,145,236,80);
  type(c,String(score[side<0?0:1]).padStart(2,'0'),x,186,105,64,cream,'900');
 }
 map.needsUpdate=true;
}
