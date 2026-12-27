// One texture and one draw per nearby venue. All illuminated surfaces use the
// match clock, so paused matches and split-screen cameras share the same frame.
import {CanvasTexture,LinearFilter,Mesh,MeshBasicMaterial,SRGBColorSpace} from 'three';
import {reelFaces,symbols} from '../../stages/river/games.js';
import {createMeshBuilder} from '../arena/mesh-builder.js';

const paper='#fff2cb',night='#0c1429',amber='#ffae48',ice='#63fcf2';
function label(c,text,x,y,size,width,color=paper){
 c.fillStyle=color;c.font='900 '+size+'px sans-serif';c.textAlign='center';c.textBaseline='middle';
 c.fillText(text,x,y,width);
}
function scoreboard(c,a,world){
 const time=Math.floor(world.time),title=a.destination.title;
 const color=a.x<0?'#e4424c':'#2073be';
 const seconds=String(time%60).padStart(2,'0');
 c.fillStyle=color;c.fillRect(0,0,1024,91);
 label(c,title,512,52,64,965);
 label(c,String(Math.floor(time/60)).padStart(2,'0')+':'+seconds,512,210,174,530,amber);
 label(c,'LIVE',141,164,42,184,ice);
 label(c,String(world.fighters.filter(f=>f.alive).length),141,240,86,175);
 label(c,'KOs',883,164,42,184,ice);
 label(c,String(world.fighters.reduce((n,f)=>n+(f.kills||0),0)),883,240,86,175);
 c.fillStyle=color;c.fillRect(0,308,1024,76);
 label(c,'R U S T F A N G     /     A R E N A',512,348,46,925);
}
function show(c,a,t,show){
 const {kind,title}=a.destination;
 const style={
  sun:'UNCASVILLE',fox:'MASHANTUCKET',theater:'MASHANTUCKET',arena:'UNCASVILLE',
  drama:'HARTFORD',rock:'HARTFORD',loft:'HARTFORD',club:'BLACK ROCK',
  tent:'BRIDGEPORT',shed:'HARTFORD',classic:a.x<0?'BRIDGEPORT':'HARTFORD'
 }[kind];
 const text=show?show.artist.toUpperCase():kind==='sun'?'WOLF DEN':kind==='fox'?'GREAT CEDAR':title;
 const hue='#'+a.concertRig.accent.toString(16).padStart(6,'0');
 const gradient=c.createLinearGradient(0,0,1024,360);
 gradient.addColorStop(0,hue);gradient.addColorStop(.47,'#201541');gradient.addColorStop(1,'#d03676');
 c.fillStyle=gradient;c.fillRect(0,0,1024,384);
 c.save();c.beginPath();c.rect(0,0,1024,384);c.clip();
 c.translate(512,189);
 for(let i=0;i<17;i++){
  const r=34*((i+t*.95)%17);
  const circles=['sun','arena','loft','shed','club'].includes(kind);
  c.save();c.rotate(circles?0:.35*Math.sin(t*.38+i*.27)+Math.PI/4);
  c.lineWidth=i%4===0?7:2;c.strokeStyle=i%2?hue:'#ffddae';
  c.globalAlpha=.52;
  if(circles){
   c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();
  }else if(kind==='fox'||kind==='theater'||kind==='classic'){
   c.strokeRect(-r,-r,2*r,2*r);
  }else{
   c.fillStyle=hue;c.fillRect(-r,-540,10,1080);c.fillRect(r,-540,10,1080);
  }
  c.restore();
 }
 c.restore();
 for(let i=0;i<64;i++){
  const v=16+64*(.5+.5*Math.sin(i*.7+t*2.6))*(.6+.4*Math.cos(i*.43-t*4));
  c.fillStyle=i%3===0?paper:hue;c.fillRect(i*16,384-v,12,v);
 }
 c.fillStyle='#0a1029de';c.fillRect(52,112,920,149);
 label(c,show?show.song.toUpperCase():'•   '+style.split('').join(' ')+'   •',512,143,28,665,ice);
 label(c,text,512,212,84,864);
 c.fillStyle='#0b13324d';
 for(let y=0;y<384;y+=6)c.fillRect(0,y,1024,1);
}
function reels(c,t,game,index){
 for(let slot=0;slot<5;slot++){
  const i=slot===4?index:slot;
  const x=slot*256,col=['#ed4f6e','#0cacbd','#a95be5','#ec9d38'][i];
  c.fillStyle=col;c.fillRect(x,384,256,128);
  c.fillStyle=night;c.fillRect(x+6,390,244,116);
  label(c,['RUBY','TIDAL','NOVA','GOLD'][i],x+128,410,29,224,col);
  for(let j=0;j<3;j++){
   c.fillStyle=paper;c.fillRect(x+19+j*75,430,67,69);
   label(c,slot===4?symbols[reelFaces(game)[j]]:['7','♦','★','♣'][(i+j*3)%4],x+52+j*75,469,53,55,j===1?col:'#ac244a');
  }
  for(let j=0;j<8;j++){
   c.fillStyle=(j+Math.floor(t*4))%4?col:paper;
   c.fillRect(x+10+j*30,389,20,5);
  }
 }
}
export function installDisplays(group,items,world){
 const animate=[];
 for(const a of items){
  if(!a.destination||(!a.concertRig&&!a.rink))continue;
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
  const c=canvas.getContext('2d'),q=createMeshBuilder();
  const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;
  map.generateMipmaps=false;map.minFilter=LinearFilter;
  function panel(x,y,z,w,h,turn=0,uv=[.002,.254,.998,.997]){
   const p=(u,v)=>[x+Math.cos(turn)*u*w,y+v*h,z-Math.sin(turn)*u*w];
   q.quad([p(-.5,-.5),p(.5,-.5),p(.5,.5),p(-.5,.5)],0xffffff,{uv});
  }
  if(a.rink||a.destination.kind==='arena'){
   for(let j=0;j<4;j++){
    const angle=j*Math.PI/2;
    panel(Math.sin(angle)*6.62,17.18,Math.cos(angle)*6.62,12.66,5.09,angle);
   }
  }
  if(a.concertRig){
   const {w,z,h}=a.concertRig;
   panel(0,h*.5+.37,z-2.21,w*.75,h-3.24,0,a.cabinets?[.002,.254,.798,.997]:undefined);
  }
  const faces=[];
  if(a.cabinets)canvas.width=1280;
  for(const {u,v,i,k} of a.cabinets??[]){
   const uv=[i*.2+.003,.004,i*.2+.197,.244];
   for(const side of [k,-k]){
    faces.push({u,v,i,side});panel(u+side*1.542,2.51,v,2.27,.98,side*Math.PI/2,uv);
   }
  }
  const mesh=new Mesh(q.build(),new MeshBasicMaterial({map}));
  mesh.rotation.y=a.angle;mesh.position.set(a.x,a.y,a.z);
  mesh.userData.riverDisplay=a.destination.name;
  group.add(mesh);
  let last=-1,lit=-1;
  const original=mesh.geometry;
  function select(id){
   // Change just the four vertices of the active machine, never its neighbors.
   if(id===lit||mesh.geometry!==original)return;
   const uv=original.attributes.uv;
   for(const n of [lit,id])if(n>=0){
    const x=(n===id?4:faces[n].i)*.2;
    for(let i=0;i<4;i++)uv.setX((1+n)*4+i,x+([1,2].includes(i)?.197:.003));
   }
   uv.needsUpdate=true;lit=id;
  }
  function draw(){
   const tick=Math.floor(world.time*(a.rink?2:10));
   if(last===tick)return;
   last=tick;c.fillStyle=night;c.fillRect(0,0,1024,512);
   const s=world.river?.room===a?world.river:null;
   if(a.rink&&!s?.show)scoreboard(c,a,world);
   else show(c,a,s?.show?.seconds??world.time,s?.show);
   if(a.cabinets){
    const t=s?.target;
    select(s?.game?.type==='slots'?faces.findIndex(f=>f.u===t.u&&f.v===t.v&&f.side===t.side):-1);
    reels(c,world.time,s?.game,t?.i??0);
   }
   map.needsUpdate=true;
  }
  draw();animate.push(draw);
 }
 if(animate.length)group.userData.riverTick=()=>{for(const fn of animate)fn();};
}
