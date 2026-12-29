import {finish} from './finishes.js';
import {iron,steel,white,sun,wood,sides,red,pi} from '../sports/parks/kit.js';
const light=0xfdf9ed,slate=0x253e49,oak=0xa56e44;
const accents={science:0x238c82,digital:0x3679b4,music:0x844759,shop:0xdd6e32,art:0xa04c85,seminar:0x41738b};
const hex=n=>'#'+n.toString(16).padStart(6,'0');
function surfaces(k,c){
 const ink=hex(c.color),accent=c.east?'#ffd141':'#7ec7e7';
 finish(k,10,10.4,320,320,({rect,grid,shadow,stamp})=>{
  rect(0,0,10,10.4,c.east?'#dccbad':'#c6c5bc');
  grid(.625,.65,'#726d642f',.03);
  for(const s of sides){
   rect(s*4.7,0,.54,10.4,ink);
   rect(s*4.37,0,.053,10.4,ink);
   shadow(s*4.96,0,3,21,.42);shadow(0,s*5.16,16,2.5,.4);
   for(const t of sides){
    shadow(s*2.56,t*1.58,5.72,2.88,.52);
    for(const a of sides)shadow(s*2.56+a*.8,t*1.58-.91,1.68,1.68,.55);
   }
  }
  for(const {u,v,h} of c.rooms)stamp(u,v,h+.054,v<0?pi:0);
 });
 finish(k,10,8.44,320,256,({rect,shadow,grid,stamp})=>{
  rect(0,0,10,8.44,c.east?'#d6c9af':'#d6dad9');grid(.5,.5275,'#87837559');
  for(const t of sides){
   rect(0,t*3.73,10,1,ink);rect(0,t*3.13,10,.17,accent);
   for(let i=-4;i<=4;i++)rect(i,t*2.93,.41,.18,ink);
   shadow(0,t*3.78,21,2.7,.57);
  }
  shadow(5,0,2,11,.08);shadow(-5,0,2,11,.08);
  for(const h of [0,5])for(let j=-5;j<=5;j++)stamp(10*j,0,h+.055);
 });
 finish(k,10,11.1,256,288,({rect,grid,shadow,stamp})=>{
  rect(0,0,10,11.1,c.east?'#d6c9af':'#d6dad9');
  grid(.5,.53,'#87837559');
  for(const s of sides){
   rect(s*4.23,0,.47,11.1,ink);shadow(s*4.33,0,3,20);
   for(const h of [0,5]){
    stamp(0,s*9.72,h+.052);
    stamp(0,s*9.72,h+4.64);
    stamp(s*57.3,0,h+.051,0,false,4.57,29.5);
   }
  }
 });
 finish(k,6.2,6.2,384,384,({c:g,rect,type,stamp})=>{
  rect(0,0,6.2,6.2,ink);
  for(const [r,col] of [[3,accent],[2.87,ink],[2.31,accent],[2.23,ink]]){
   g.fillStyle=col;g.beginPath();g.arc(0,0,r,0,2*pi);g.fill();
  }
  type(0,-.18,2.96,c.east?'EH':'H',accent,3.76);
  type(0,1.29,.42,c.east?'YELLOWJACKETS':'ACADEMICS','#ffffff',3.24);
  for(let j=0;j<24;j++){
   const a=j*pi/12;rect(2.59*Math.cos(a),2.59*Math.sin(a),.13,.13,'#ffffff');
  }
  for(const h of [0,5])for(const s of sides)stamp(0,s*8,h+.07,s<0?pi:0);
 });
 finish(k,10,10.4,256,256,({rect,grid,stamp})=>{
  rect(0,0,10,10.4,'#bab8b2');grid(1,1.04,'#858881',.045);
  for(const t of sides)for(const s of sides){
   rect(2.4*s,t*1.82,.85,2.83,'#949b99');
   rect(2.4*s,t*1.82,.74,2.72,'#fffbea');
   for(let i=0;i<11;i++)rect(3.66*s,t*3+i*.055,.85,.028,'#515a61');
  }
  for(const {u,v,h} of c.rooms)stamp(u,v,h+4.64);
  for(let j=-5;j<=5;j++)for(const h of [0,5])stamp(j*10,0,h+4.65,0,false,10,8.5);
 });
 // A locker bank is one panel per side, complete with louvres, trim and combination locks.
 finish(k,1.64,2.01,192,256,({c:g,rect,stamp})=>{
  rect(0,0,1.64,2.01,'#112746');
  for(let j=-1;j<=1;j++){
   const x=j*.548;
   rect(x,0,.515,1.97,j===0?'#396b99':ink);
   rect(x,-.955,.507,.027,accent);
   rect(x,-.79,.22,.082,'#d8dcd6');
   for(let i=0;i<4;i++)for(const s of sides)rect(x,s*(.51+i*.065),.28,.024,'#0f2132');
   rect(x+.13,0,.119,.237,'#bac6cb');
   g.beginPath();g.arc(x+.13,-.024,.048,0,2*pi);g.fillStyle='#1b2431';g.fill();
  }
  for(const {u,h,v} of c.rooms)for(const s of sides)stamp(u+s*4.02,Math.sign(v)*3.446,h+1.04,v>0?pi:0,true);
 });
}
function posters(k,c){
 const names={science:'ELEMENTS',digital:'PIXEL  /  RGB',music:'SCORE',art:'COLOR STUDY',
   shop:'ELEVATION',seminar:'READ  •  WRITE'};
 for(const [type,name] of Object.entries(names)){
  finish(k,3.49,2.21,384,240,({c:g,rect,type:print,stamp})=>{
   const tone=hex(accents[type]);
   rect(0,0,3.49,2.21,'#fff8e6');rect(0,-.83,3.49,.55,tone);
   print(0,-.82,.36,name,'#ffffff',3.2);
   if(type==='science'){
    const elements='H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Fe Ni Cu Zn Ag Au I Br Cr Mn'.split(' ');
    elements.forEach((el,j)=>{
     const x=j%10*.33-1.48,y=Math.floor(j/10)*.48-.23;
     rect(x,y,.31,.45,['#d2dfad','#d5e8ea','#ffc47a','#89cabe'][j%4]);
     print(x,y,.205,el,'#113448');
    });
   }else if(type==='music'){
    for(let i=-2;i<=2;i++)rect(0,.27+.14*i,3.16,.022,'#273448');
    for(let i=0;i<9;i++){
     const x=-1.4+i*.33,z=.39+.14*Math.sin(i*2);
     g.fillStyle=tone;g.beginPath();g.ellipse(x,z,.126,.086,-.55,0,2*pi);g.fill();rect(x+.11,z-.28,.029,.54,tone);
    }
   }else if(type==='seminar'){
    for(const s of sides){
     rect(s*.75,.25,1.45,1.27,'#d9d4c6');
     for(let j=0;j<6;j++)rect(s*.75,-.17+j*.15,1.17-(j%3)*.1,.055,tone);
    }
   }else if(type==='shop'){
    rect(0,.26,3.32,1.49,'#174978');
    for(let i=0;i<3;i++)for(const r of [.26,.51]){
     g.strokeStyle='white';g.lineWidth=.022;g.beginPath();g.arc(i-1,.21,r,0,pi*2);g.stroke();
     rect(i-1,.21,.02,1.22,'#b4ebed');rect(i-1,.21,1.19,.02,'#b4ebed');
    }
   }else for(let j=0;j<12;j++)rect(j*.26-1.43,.21,.24,1.28,'hsl('+j*30+',76%,54%)');
   for(const r of c.rooms)if(r.type===type)stamp(r.u-4.85,r.v,r.h+2.46,pi/2,true);
  });
 }
}
function workshop(k,r){
 const {u,v,h,type}=r,s=Math.sign(v),{box,rod,oval}=k,col=accents[type];
 // Sliding-door base cabinets and an open display over the work surface.
 const x=u+4.43,z=s*12.29;
 box(x,z,h,.77,3.46,.99,oak);
 box(x,z,h+.99,.97,3.58,.12,slate);
 for(let j=0;j<3;j++){
  const a=z-1.16+j*1.16;
  box(x-.4,a,h+.14,.06,1.09,.77,0xd9bc8c);
  box(x-.45,a,h+.76,.05,.36,.048,steel);
 }
 for(const y of [1.82,2.55,3.28])box(x+.1,z,h+y,.62,3.62,.08,oak);
 for(let j=0;j<14;j++){
  const a=z-1.48+j%7*.49,y=h+1.9+Math.floor(j/7)*.73;
  if(type==='science'){
   rod(x+.09,a,y,x+.09,a,y+.38,.163,j%2?0x508886:0x965320);
   box(x+.08,a,y+.11,.31,.28,.12,white);
   rod(x+.09,a,y+.38,x+.09,a,y+.46,.15,slate);
  }else box(x+.06,a,y,.52,.41,.34+(j%3)*.07,[red,col,sun,slate,white][j%5]);
 }
 // A suspended projector, lens, chalk tray, wall dado and an instructor station.
 rod(u,v,h+3.66,u,v,h+4.65,.052,steel);
 box(u,v,h+3.47,.86,.64,.24,light);
 rod(u+.21,v,h+3.58,u+.21,v+s*.42,h+3.58,.096,iron);
 box(u,s*13.99,h+1,1,.15,.11,slate);
 for(const a of sides){
  box(u+a*4.84,v,h+.03,.12,10.34,.24,slate);
  box(u+a*4.84,v,h+1.22,.12,10.34,.12,col);
 }
 box(u-2.45,s*13.01,h+.92,2.84,1,.13,wood);
 for(const a of sides)box(u-2.45+a,s*13.01,h,.63,.84,.92,oak);
 box(u-2.16,s*13.01,h+1.07,1.14,.62,.058,slate);
 box(u-2.16,s*12.71,h+1.09,1.14,.07,.68,iron);
 box(u-2.16,s*12.66,h+1.16,1,.035,.51,col);
 if(type==='science'){
  for(let j=0;j<5;j++){
   const x=u-3.04,z=s*(13+.24*Math.sin(j*1.26)),a=x+.24*Math.cos(j*1.26);
   rod(x,s*13,h+1.6,a,z,h+1.53+.32*Math.sin(j*2),.036,steel);
   oval(a,z,h+1.53+.32*Math.sin(j*2),.25,.25,.25,j%2?red:white);
  }
 }else if(type==='shop'){
  for(let j=0;j<4;j++){
   const a=u-3.51+j*.26;
   rod(a,s*13,h+1.05,a,s*13,h+1.64,.082,steel);
   box(a,s*13,h+1.63,.21,.31,.13,col);
  }
 }
}
function commonsHall(k,c){
 const {box,rod,label,oval}=k,{color,east}=c;
 for(const h of [0,5])for(const s of sides){
  // Lit trophy cases flanking the front and rear lobbies.
  const x=s*4.42;
  for(const t of sides){
   const z=t*9;
   box(x+s*.32,z,h+.12,.21,6,3.07,color);
   for(const y of [.23,.82,1.83,2.93])box(x,z,h+y,.82,6,.1,y===2.93?white:oak);
   for(const a of sides)box(x,z+2.92*a,h+.29,.88,.16,2.64,oak);
   for(let j=-3;j<=3;j++)for(const y of [.91,1.92]){
    const v=z+j*.77,col=j%2?sun:0xbac3cf;
    box(x,v,h+y,.44,.55,.15,slate);
    rod(x,v,h+y+.15,x,v,h+y+.49,.061,col);
    oval(x,v,h+y+.55,.45,.55,j%2?.56:.39,col);
    rod(x,v,h+y+.7,x,v,h+y+.77,.23,col);
   }
   label(x-s*.35,z,h+3.42,5.47,.58,east?'YELLOWJACKETS   /   HONORS':'ACADEMICS   /   HONORS',
     color,-s*pi/2,east?sun:white);
  }
  for(const x of [s*6,s*26,s*46]){
   for(const t of sides)rod(x,t*1.58,h+3.97,x,t*1.58,h+4.69,.033,iron);
   box(x,0,h+3.29,.16,4,.76,color);
   for(const t of sides)label(x+t*.093,0,h+3.67,3.85,.64,h?'SCIENCE   •   STUDIO':'HUMANITIES   •   MEDIA',
     color,t*pi/2,east?sun:white);
  }
 }
}
export function learning(k,c){
 surfaces(k,c);posters(k,c);commonsHall(k,c);
 for(const r of c.rooms)workshop(k,r);
}
