import {dice,pi,sides} from './kit.js';
import {gridiron} from '../../world/unh-turf.js';
const chalk='#fff9e4',gold='#ffc861',blue='#0a3154';
export function profile(a){
 const k=a.sport,t=a.title,small=k==='pickleball',campus=t.startsWith('UNH'),edge=t.startsWith('Edgewood');
 const hoop=k==='basketball',soft=k==='softball',diamond=soft||k==='baseball';
 const w=a.w??(hoop?8.67:small?5.32:k==='tennis'?7.35:diamond?soft?34:46:edge?26:31);
 const d=a.d??(hoop?(a.rim+2.3):small?8:k==='tennis'?17.4:diamond?soft?33:46:(a.goal+2));
 const primary=a.color??(campus||t.includes('Haven')?0x143f79:edge?0x11574c:0x173959);
 const accent='#'+primary.toString(16).padStart(6,'0');
 const abbrev=a.style==='rucker'?'155':a.style==='cage'?'IV':t.replace(/Park|Field|Stadium|Athletic Complex/g,
   '').trim().split(' ').map(s=>s[0]).join('').slice(0,3);
 return {w,d,primary,accent,abbrev,campus,edge,small,diamond,soft,shift:diamond&&!a.name?-(d-7):0};
}

function grain(c,seed,turf){
 const r=dice(seed),s=document.createElement('canvas');
 s.width=s.height=256;
 const ctx=s.getContext('2d'),img=ctx.createImageData(256,256);
 for(let i=0;i<img.data.length;i+=4){
  const brightness=r()>.57?255:0;
  img.data[i]=img.data[i+1]=img.data[i+2]=brightness;img.data[i+3]=r()*(turf?35:24);
 }
 ctx.putImageData(img,0,0);
 c.save();c.resetTransform();c.fillStyle=c.createPattern(s,'repeat');c.globalCompositeOperation='source-atop';
 c.fillRect(0,0,c.canvas.width,c.canvas.height);c.restore();
}
export function paint(a,compact=false,adjacent=false){
 const {w,d,shift,accent,abbrev,edge,campus,soft,small,diamond}=profile(a);
 const k=a.sport,title=a.title.toUpperCase(),rng=dice(title);
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
 const scale=Math.min(w>20?18:59,(adjacent?320:compact?1024:1664)/(2*Math.max(w,d)));
 canvas.width=Math.round(2*w*scale);canvas.height=Math.round(2*d*scale);
 c.translate(canvas.width/2,canvas.height/2);c.scale(canvas.width/(2*w),canvas.height/(2*d));c.translate(0,-shift);
 const fill=(x,z,W,D,col)=>{c.fillStyle=col;c.fillRect(x-W/2,z-D/2,W,D);};
 const line=(x,z,X,Z,weight=.085,col=chalk)=>{
  c.beginPath();c.moveTo(x,z);c.lineTo(X,Z);c.strokeStyle=col;c.lineWidth=weight;c.stroke();
 };
 const ring=(x,z,r,col,from=0,to=pi*2,weight=.087)=>{
  c.beginPath();c.arc(x,z,r,from,to);
  if(col){c.fillStyle=col;c.fill();}
  else{c.strokeStyle=chalk;c.lineWidth=weight;c.stroke();}
 };
 const box=(x,z,W,D,weight=.085)=>{c.strokeStyle=chalk;c.lineWidth=weight;c.strokeRect(x-W/2,z-D/2,W,D);};
 function word(label,x,z,width,h,ink=chalk,angle=0){
  c.save();c.translate(x,z);c.rotate(angle);
  c.font='italic 900 96px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';
  c.scale(Math.min(width/c.measureText(label).width,h/54),h/70);
  c.fillStyle=ink;c.fillText(label,0,0);c.restore();
 }
 function shadow(x,z,r){
  const g=c.createRadialGradient(x,z,0,x,z,r);g.addColorStop(0,'#04152566');g.addColorStop(1,'#04152500');
  fill(x,z,r*2,r*2,g);
 }
 if(k==='basketball'){
  const street=a.style==='rucker',cage=a.style==='cage',base=a.name?14:a.rim+.44;
  const lane=a.indoor?accent:street?'#db622f':cage?'#487499':edge?'#4b8b8a':'#bc512f';
  fill(0,0,w*2,d*2,accent);fill(0,0,15,base*2,street?'#217766':cage?'#273747':'#38617a');
  if(a.indoor){
   for(let i=0;i<60;i++){
    const x=-7.375+i*.25;
    fill(x,0,.25,base*2,['#dca468','#e6b97e','#eaba84','#dbad77'][i%4]);
    for(let j=0;j<4;j++)fill(x,-base+rng()*2+j*6.9,.25,.018,'#805b42');
   }
  }
  for(const sign of sides){
   c.save();if(sign===1)c.rotate(pi);
   const rim=base-.44,arc=base-1.57;
   fill(0,-base+.27,13.5,.54,'#ffffff10');
   ring(0,-arc,6.75,'#ffffff13',0,pi);
   fill(0,-base+2.9,4.9,5.8,lane);box(0,-base+2.9,4.9,5.8);
   ring(0,-base+5.8,1.8,null,0,pi);
   c.setLineDash([.32,.23]);ring(0,-base+5.8,1.8,null,pi,2*pi);c.setLineDash([]);
   ring(0,-arc,6.75,null,0,pi);ring(0,-rim,1.25,null,0,pi);
   for(const n of sides){
    line(n*6.75,-base,n*6.75,-arc);
    for(let j=0;j<4;j++)line(n*2.45,-base+1.5+j,n*2.76,-base+1.5+j,.12);
    for(let j=0;j<8;j++)line(n*(4+j*.36),-base-.3,n*(4.15+j*.36),-base-.59,.11,gold);
    shadow(n*9,-7,3.1);
   }
   word(title,0,-base-.88,10,.72);
   word(a.street?.toUpperCase()??'NEW HAVEN',-8.02,0,11,.39,gold,-pi/2);
   shadow(0,-base-1.12,1.55);c.restore();
  }
  box(0,0,15,base*2);line(-7.5,0,7.5,0);
  ring(0,0,2.08,accent);ring(0,0,2.08);ring(0,0,1.88);
  word(abbrev,0,-.05,3.07,1.12);word(street?'HARLEM':cage?'THE CAGE':'RUSTFANG',0,.9,2.35,.27,gold);
  // Worn paint and shoe marks concentrated under the hoops.
  for(let i=0;i<660;i++){
   const x=(rng()-.5)*13,z=(rng()-.5)*base*1.95;
   line(x,z,x+rng()*.21,z+rng()*.15,.012+rng()*.022,'#12172224');
  }
 }else if(k==='tennis'||small){
  const W=small?6.1:10.97,D=small?13.41:23.77;
  fill(0,0,w*2,d*2,campus?'#1e6c69':a.arena?'#29806d':'#287060');
  fill(0,0,W,D,small?'#216b9c':campus?'#164589':'#2757a6');
  if(small){
   fill(0,0,W,4.26,'#51a7b3');box(0,0,W,4.26);
   for(const s of sides)line(0,2.13*s,0,D/2*s);
  }else{
   box(0,0,8.23,D);box(0,0,8.23,12.8);line(0,-6.4,0,6.4);
   for(const s of sides)line(0,s*11.885,0,s*11.52);
  }
  box(0,0,W,D);
  for(const s of sides){
   word(title,0,s*(small?7.4:14.35),W*1.22,small?.43:.91,chalk,s===1?0:pi);
   shadow(s*(W/2+.59),0,1.6);
  }
  for(let j=0;j<14;j++)line(-W/2,-.04*j,W/2,-.04*j,.04,'#00122a26');
 }else{
  if(a.major){c.beginPath();c.arc(0,0,72.6,0,2*pi);c.clip();}
  const turf=['#38864c','#458e4f','#3d884a','#398146'];
  for(let i=0;i<24;i++)fill(0,shift+d*((i+.5)/12-1),2*w,d/12+.06,turf[i%4]);
  c.save();c.rotate(.6);
  for(let i=-19;i<20;i+=2)fill(i*d/8,0,d/8,4*d,'#b5d26614');
  c.restore();
  if(diamond){
   const z=a.plate,r=soft?12.93:19.4,clay=soft?'#c77745':'#bb704a',fence=a.major?117:soft?54:a.name?72:90;
   c.save();c.translate(0,z);
   ring(0,0,fence-2,null,pi*1.25,pi*1.75,3.6);c.strokeStyle='#c39767';c.stroke();
   c.beginPath();c.moveTo(-2,3);c.lineTo(-r-7,-r+1);c.arc(0,-r,r+7,pi,2*pi);c.lineTo(2,3);c.closePath();
   c.fillStyle=clay;c.fill();
   if(!soft){
    c.save();c.translate(0,-r);c.rotate(pi/4);fill(0,0,r*1.414-2.7,r*1.414-2.7,'#3a884d');c.restore();
   }
   for(const s of sides){
    ring(s*r,-r,2.65,clay);line(0,0,s*fence*.72,-fence*.72,.19);
    box(s*1.21,0,1.26,2.34,.132);ring(s*9,2,1.71);box(s*(r+6),-r+4,1.2,5.8);
    word(abbrev,s*9,2,2,.8,gold);
   }
   ring(0,-2*r,2.7,clay);ring(0,0,3.1,clay);
   for(const s of sides){box(s*1.21,0,1.26,2.34,.132);line(.28*s,-.15,4*s,-4,.16);}
   const mz=soft?-13.1:-18.44;
   ring(0,mz,2.77,clay);if(soft)ring(0,mz,2.44);
   for(let j=0;j<440;j++){
    const x=(rng()-.5)*2.7,y=(rng()-.5)*1.6+(j%2?mz:0);
    line(x,y,x+rng()*.25,y+rng()*.12,.05,'#63342141');
   }
   word(title,0,-2*r-10,w*1.2,2.3,'#e9efc1b0');
   c.restore();
  }else if(k==='soccer'){
   const W=a.pitchWidth??29,H=a.goal??46;
   box(0,0,2*W,2*H,.14);ring(0,0,9.15);ring(0,0,.25,chalk);line(-W,0,W,0,.14);
   for(const s of sides){
    box(0,s*(H-8.25),40.32,16.5,.14);box(0,s*(H-2.75),18.32,5.5,.14);ring(0,s*(H-11),.24,chalk);
    c.save();if(s===1)c.rotate(pi);ring(0,-H+11,9.15,null,.646,pi-.646,.14);
    ring(-W,-H,1,null,0,pi/2);ring(W,-H,1,null,pi/2,pi);c.restore();
    shadow(0,s*H,4);word(title,s*(W+1),0,17,.78,chalk,s*pi/2);
   }
  }else if(title.startsWith('DELLA'))gridiron(c);
  else{
   const yard=.9144,W=24.384;
   for(const s of sides){
    fill(0,s*50.29,2*W,9.144,accent);
    word(title.startsWith('YALE')?'YALE':'WILBUR CROSS',0,s*50.29,41,5.2,chalk,s>0?0:pi);
    fill(s*27,0,2.8,48,accent);word(title,s*27,0,36,1.29,chalk,s*pi/2);
   }
   box(0,0,W*2,109.73,.23);
   for(let i=-50;i<=50;i++){
    const z=i*yard;
    if(i%5===0)line(-W,z,W,z,.14);
    for(const s of sides){
     for(const u of [6.1,23.4])line(s*(u-.31),z,s*(u+.31),z,.11);
     if(i%10===0&&Math.abs(i)<50)word(String(50-Math.abs(i)),s*17,z,3.2,1.9,chalk,-s*pi/2);
    }
   }
   ring(0,0,5.4,accent);ring(0,0,5.18);word(title.startsWith('YALE')?'Y':'WC',0,0,7.6,5.2);
  }
 }
 grain(c,title,w>20);
 return canvas;
}
