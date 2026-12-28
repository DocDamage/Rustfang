import {BufferGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial,MeshLambertMaterial,DoubleSide,
 CylinderGeometry,Group,SphereGeometry,TorusGeometry,CanvasTexture,PlaneGeometry,SRGBColorSpace} from 'three';
import {inked} from '../ink/shared.js';
import {at} from '../../stages/sports/grounds.js';
import {buoys} from '../../stages/coco/session.js';
import {current,slide,colors,docks,rides,tau} from '../../stages/coco/park.js';
import {white,iron,wood,steel,sun,sides,red,pi} from '../sports/parks/kit.js';
const aqua=0x18bad0,foam=0xaffcff;
function piece(g,geo,col,x,y,z){
 const mesh=new Mesh(geo,inked(new MeshLambertMaterial({color:col,side:DoubleSide}),{lift:.68,line:.26}));
 mesh.position.set(x,y,z);g.add(mesh);return mesh;
}
// Follow exactly the same cross sections and grade as the ride physics.
function chute(k,i){
 const v=[],indices=[];
 for(let j=0;j<=110;j++){
  const t=j/110,[x,z,h]=slide(i,t);
  for(let n=0;n<=16;n++){
   const a=(n/16-.5)*pi;
   v.push(x,h+2.57*(1-Math.cos(a)),z+2.57*Math.sin(a));
   const b=j*17+n;
   if(j&&n)indices.push(b-18,b-17,b,b-18,b,b-1);
  }
  if(!j)continue;
  const [X,Z,H]=slide(i,(j-1)/110);
  if(j%18===0)k.rod(x,z,.05,x,z,h,.21,steel);
  for(const s of sides)k.rod(x,z+s*2.57,h+2.57,X,Z+s*2.57,H+2.57,.11,white);
  for(const s of [-.54,0,.54])k.rod(x,z+s,h+.04,X,Z+s,H+.04,.19,s?aqua:foam);
 }
 const geo=new BufferGeometry();geo.setAttribute('position',new Float32BufferAttribute(v,3));
 geo.setIndex(indices);geo.computeVertexNormals();
 piece(k.root,geo,colors[i],0,0,0);
}
function theater(root){
 const canvas=document.createElement('canvas');canvas.width=480;canvas.height=270;
 const c=canvas.getContext('2d'),map=new CanvasTexture(canvas);
 map.colorSpace=SRGBColorSpace;map.userData.parkSurface=true;
 const screen=new Mesh(new PlaneGeometry(12.5,7.3),new MeshBasicMaterial({map,toneMapped:false}));
 screen.position.set(42.71,5,11);screen.rotation.y=-pi/2;root.add(screen);
 let last=-1;
 return (t,second)=>{
  const frame=Math.floor(t*18);
  if(frame===last)return;
  last=frame;
  const sky=c.createLinearGradient(0,0,0,270);
  sky.addColorStop(0,second?'#ea4162':'#0bcde3');sky.addColorStop(1,second?'#392658':'#142353');
  c.fillStyle=sky;c.fillRect(0,0,480,270);
  if(second){
   c.fillStyle='#ffdc7b';c.beginPath();c.arc(310,100,65,0,tau);c.fill();
   for(let j=0;j<5;j++){
    c.fillStyle=['#7d317a','#59367c','#352458','#182549','#0e193d'][j];
    c.beginPath();c.moveTo(0,270);
    for(let x=0;x<=490;x+=3)c.lineTo(x,128+j*26+24*Math.sin(x*.025+t*(j+1)+j));
    c.lineTo(490,270);c.fill();
   }
  }else for(let j=0;j<14;j++){
   const x=(t*(32+j*2)+j*157)%585-57,y=45+(j*61)%184+14*Math.sin(t*2+j);
   c.fillStyle=j%2?'#ffbb23':'#fa795c';c.beginPath();c.ellipse(x,y,20,10,0,0,tau);c.fill();
   c.beginPath();c.moveTo(x-13,y);c.lineTo(x-30,y-9);c.lineTo(x-30,y+9);c.fill();
   c.fillStyle='#1b2642';c.beginPath();c.arc(x+12,y-2,3,0,tau);c.fill();
  }
  c.fillStyle='white';c.font='bold 16px sans-serif';c.fillText(second?'DUSK   /   PACIFIC':'REEF   /   LIFE',18,26);
  map.needsUpdate=true;
 };
}
export function waterPark(k,group){
 const {box,rod,oval,root,label}=k;
 box(0,0,.015,97,65,.08,0xefd8ae);
 // Street frontage. Keep the original portal open underneath the resort marquee.
 box(0,34.8,6.8,21,2.3,14.3,0x157c8c);
 box(0,36,9,18.9,.25,6.5,0x952930);
 label(0,36.25,12.35,18.6,5.94,'COCO KEY',0xb5312b,0,0xffdd72);
 label(0,36.08,8.03,17.5,1.98,'WATER RESORT   /   WATERBURY',0x105369);
 for(const t of sides){
  for(const x of [11,20,29,38,46]){
   box(x*t,34,.2,1.2,1.9,20.75,0xf7cd75);
   box(x*t,34,20.7,1.85,2.15,.68,white);
  }
  for(let j=0;j<4;j++){
   const x=t*(15.5+j*8.95);
   box(x,33.63,6.5,8.16,.4,13.83,[0x00959d,0xf08939,0xf0b12a,0x137c9b][j]);
   for(let i=-1;i<=1;i++){
    box(x+i*2.36,33.97,8.3,2.28,.26,8.7,white);
    box(x+i*2.36,34.16,8.55,2.06,.18,8.2,0x315d74);
    for(const h of [11,14])box(x+i*2.36,34.31,h,2.25,.12,.15,white);
   }
   box(x,34.6,17.29,8.1,2.6,.45,red);
   for(let i=0;i<6;i++)box(x-3.64+i*1.33,35.91,17.07,.66,.15,.67,white);
  }
  for(const x of [17,38]){
   const u=t*x;
   box(u,39,.02,4.7,4.7,.72,white);
   box(u,39,.75,4.41,4.41,.18,0x487037);
   rod(u,39,.87,u+t,39,10.24,.44,wood);
   for(let j=0;j<9;j++){
    const a=j*tau/9;
    oval(u+t+Math.cos(a)*2.3,39+Math.sin(a)*2.3,10.3+j%2*.67,6.9,1.85,.89,j%2?0x91b837:0x206940,-a);
   }
  }
 }
 for(let i=0;i<3;i++){
  chute(k,i);
  const z=-20+i*10;
  box(-36,z,12.6,6,7,.4+i,colors[i]);
  label(-32.55,z,4,7.2,1.45,rides[i].toUpperCase(),colors[i],pi/2,iron);
  box(-31,z,.101,4,5,.05,colors[i]);
 }
 for(let i=-42;i<=42;i+=7){
  box(i,0,18.4,.39,65,.48,white);
  for(let v=-30;v<32;v+=10){
   box(i,v,18,.75,4,.23,0xffefae);
   rod(i,v,18.6,i,v+5,20.81,.1,steel);
   rod(i,v+5,20.81,i,v+10,18.6,.1,steel);
  }
 }
 for(const [x,z,w,d] of [[26,-10,13,29],[39,-19,12,15],[36,11,12,16],[0,15,20,9]]){
  box(x,z,.1,w+.72,d+.72,.34,white);
  box(x,z,.44,w,d,.16,aqua);
  for(let i=0;i<32;i++)box(x+(k.rng()-.5)*(w-1.8),z+(k.rng()-.5)*(d-1),.604,1.13,.08,.01,foam,k.rng()*.7);
 }
 for(let j=0;j<150;j++){
  const a=j*tau/150,[x,z]=current(a);
  const angle=Math.atan2(7.7*Math.sin(a),29*Math.cos(a));
  box(x,z,.1,1.48,5.74,.41,white,angle);
  box(x,z,.51,1.49,4.97,.1,aqua,angle);
 }
 for(let i=3;i<8;i++){
  const [x,z]=docks[i];
  label(i===3?-12:x,z-3,i===4?6.94:3.6,7,1.21,rides[i],0x144e65);
 }
 for(const t of sides){
  for(let m=0;m<5;m++){
   const u=t*(8+m*3.7);
   box(u,27,.2,2.64,4,.49,m%2?white:0x34acaa);
   box(u,28.7,.68,2.64,.4,.8,m%2?white:0x34acaa);
  }
  for(let j=0;j<10;j++){
   box(-6+j*1.32,15+t*2.9,6,.13,.13,2,red);
   box(-6+j*1.32,15+t*2.9,7.9,1.33,.16,.13,white);
  }
  for(const [x,z] of [[-43,-19],[-42,15],[13,14],[43,24],[17,-26]]){
   rod(x,z,0,x+.8,z,8,.37,wood);
   for(let j=0;j<7;j++){
    const a=j*tau/7;
    oval(x+.8+2*Math.cos(a),z+2*Math.sin(a),8.2+t*.49,5.2,1.54,.73,t>0?0x80b742:0x247d50,-a);
   }
  }
 }
 label(0,32.46,9.8,26,4.18,'COCO KEY    /    WATERBURY',0xb32a33,pi);
 label(-20,28.1,3.1,8,1.3,'KEY WEST   /   GRILL',0x10647b);
 // Cabana fronts, scalloped awnings and a second row of windows under the eaves.
 for(let j=-5;j<=5;j++){
  const x=j*8.3,tint=[0x04a2a0,0xff775d,0xf3b73d,0x3e76ad][(j+5)%4];
  if(j!==0){
   box(x,-32.31,.2,8.15,.83,10,tint);
   for(const u of sides){
    box(x+u*1.8,-31.85,2.33,2.5,.33,4.45,white);
    box(x+u*1.8,-31.63,2.53,2.22,.22,4.05,0x236480);
    box(x+u*1.8,-31.47,4.54,2.3,.14,.18,white);
   }
   for(let l=0;l<10;l++)box(x+l*.81-3.64,-31.17,7.38,.81,2.4,.59,l%2?white:tint);
  }
  for(const t of sides){
   box(x,t*32.41,11.2,8.07,.33,6.38,white);
   box(x,t*32.15,11.51,7.68,.31,5.84,0x64c3d9);
   box(x,t*31.91,11.46,.27,.23,5.95,white);
   box(x,t*31.91,14,7.8,.22,.24,white);
  }
 }
 box(55,0,.08,13,15,.16,0xf0cf99);
 box(55,0,.24,10.4,10.4,.36,aqua);
 for(let j=0;j<18;j++){
  const a=j*pi/9;
  rod(55+5*Math.cos(a),5*Math.sin(a),.59,55+5*Math.cos(a+pi/9),5*Math.sin(a+pi/9),.59,.51,white);
  rod(39+4.6*Math.cos(a),-19+4.6*Math.sin(a),.59,39+4.6*Math.cos(a+pi/9),-19+4.6*Math.sin(a+pi/9),.59,.51,white);
 }
 for(let j=-3;j<=3;j++){
  box(-20+j*1.36,27.25,1.18,1.13,.72,.08,white);
  oval(-20+j*1.36,27.26,1.36,.88,.6,.24,j%2?sun:red);
  box(-20+j*1.36,28.12,3.97,1.33,3.9,.26,j%2?white:red);
 }
 for(let j=0;j<3;j++){
  const x=-35+j*2.4;
  box(x,27.1,.1,2,1.65,3.35,iron);
  box(x,26.22,1.45,1.81,.19,1.58,colors[j]);
  box(x,25.99,1.14,2,.82,.34,colors[j]);
  rod(x,25.81,1.35,x,25.81,1.81,.068,steel);
  oval(x,25.81,1.82,.31,.29,.29,red);
 }
 label(-32.6,26.2,4.31,8,1.55,'SPLASH   /   ARCADE',0x144e65,pi);
 const lamps=colors.map((col,j)=>piece(root,new SphereGeometry(.46,8,6),col,-35+j*2.4,2.31,25.92));
 const bucket=new Group();bucket.position.set(0,10.5,14);root.add(bucket);
 piece(bucket,new CylinderGeometry(2.43,1.79,3.5,16),sun,0,0,0);
 piece(bucket,new TorusGeometry(2.42,.14,6,32),red,0,1.71,0).rotation.x=pi/2;
 const raft=piece(root,new TorusGeometry(.91,.29,8,32),sun,0,0,0);
 raft.rotation.x=pi/2;
 const target=piece(root,new TorusGeometry(.94,.22,8,26),red,0,0,0);
 target.rotation.x=pi/2;
 const bubbles=Array.from({length:36},()=>piece(root,new SphereGeometry(.18,5,4),foam,0,0,0));
 const film=theater(root);
 group.userData.waterTick=(s,t)=>{
  const i=s?.active?s.index:-1;
  const spill=i===4&&s.splash>.42;
  bucket.rotation.x=spill?2.2:Math.sin(t*1.4)*.2;
  for(const [j,l] of lamps.entries())l.scale.setScalar(i===8&&s.lit===j?1.35:.45);
  raft.visible=i>=0&&i<8&&i!==4&&i!==5;
  if(raft.visible)raft.position.set(s.pose[0],s.pose[2]+.31,s.pose[1]);
  target.visible=i===5;
  if(target.visible){
   const [u,v]=buoys[s.score%5];target.position.set(u,.93+Math.sin(t*5)*.13,v);
  }
  for(const [j,b] of bubbles.entries()){
   const f=(j*.119+t*1.2)%1,a=j*2.4;
   if(spill)b.position.set(2*Math.cos(a),10-9*f,13+2*Math.sin(a));
   else{
    const [x,z]=s?.splash?s.pose:current(t*.25+j*tau/36);
    const r=s?.splash?f*4:1.5;
    b.position.set(x+Math.sin(a)*r,.67+Math.sin(f*pi)*(s?.splash?2.5:.18),z+Math.cos(a)*r);
   }
  }
  film(t,i===7&&s.shot);
 };
 group.userData.waterTick(null,0);
}
export function rideView(s,c){
 const [x,z,h,a]=s.pose;
 const [u,v]=at(s.park,x,z);
 const yaw=a+s.park.yaw;
 const [X,Z]=at(s.park,x-7*Math.sin(a),z-7*Math.cos(a));
 if(s.index===4){
  const [a,b]=at(s.park,9,26),[x,z]=at(s.park,0,14);
  c.position.set(a,s.park.y+5,b);c.lookAt(x,s.park.y+5,z);c.fov=58;
 }else if(s.index===8){
  const [a,b]=at(s.park,-32.6,17.4),[x,z]=at(s.park,-32.6,26);
  c.position.set(a,s.park.y+3.3,b);c.lookAt(x,s.park.y+2.1,z);c.fov=45;
 }else if(s.index===7){
  const [a,b]=at(s.park,39,11),[x,z]=at(s.park,42.7,11);
  c.position.set(a,s.park.y+5,b);c.lookAt(x,s.park.y+5,z);c.fov=91;
 }else{
  c.position.set(X,s.park.y+h+(s.index===5?11:4.1),Z);
  c.lookAt(u+1.5*Math.sin(yaw),s.park.y+h+1,v+1.5*Math.cos(yaw));c.fov=69;
 }
 c.near=.15;c.updateProjectionMatrix();c.updateMatrixWorld();
}
