import {site,cream,steel,wood,brick,gold,blue,red,green,stone} from '../elm-city/region/kit.js';

function path(p,x,z,X,Z,w,c){
 const n=Math.ceil(Math.hypot(x-X,z-Z)/3);
 const yaw=Math.atan2(X-x,Z-z),b=site(p,(x+X)/2,(z+Z)/2,yaw);
 for(let i=0;i<n;i++){
  const t=(i+.5)/n,h=p.colliders.land.heightAt(x+(X-x)*t,z+(Z-z)*t);
  b.paint(0,(t-.5)*Math.hypot(x-X,z-Z),w,Math.hypot(x-X,z-Z)/n+.08,h-b.y+.04,.055,c);
 }
}
function shelter(p,x,z,r,color,yaw){
 const b=site(p,x,z,yaw);
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4;
  b.box(Math.cos(a)*r,Math.sin(a)*r,.28,.28,-.45,3.85,cream);
  b.paint(0,0,r*1.92,r*.68,3.27,.24,cream,a);
 }
 for(let j=0;j<9;j++)for(let k=0;k<2;k++){
  const radius=(r+.75)*(1-j/10);
  b.paint(0,0,radius*1.91,radius*1.36,3.51+j*.214,.23,color,k*Math.PI/4);
 }
 b.paint(0,0,.45,.45,5.4,.54,cream);
 return b;
}
function bench(b,x,z,a){
 for(let j=-1;j<2;j++)b.paint(x+j*.17*Math.cos(a),z-j*.17*Math.sin(a),.15,1.93,.47,.09,wood,a);
 for(const side of [-1,1])b.paint(x+Math.sin(a)*.65*side,z+Math.cos(a)*.65*side,.46,.12,0,.48,steel,a);
}
function greenSquare(p){
 for(const [x,z,X,Z,w] of [[3869,3707,4054,3635,1.65],[3913,3624,4016,3759,1.8],
  [3913,3624,4040,3643,2.2],[3913,3624,3880,3700,2.3],[3982,3639,3976,3668,1.5],
  [3931,3681,3925,3702,10]])path(p,x,z,X,Z,w,0xbeb4a2);
 shelter(p,3931,3681,5.1,0x3c5352,.28);
 for(const [x,z] of [[3917,3631],[3976,3665],[3995,3727]]){
  const b=site(p,x,z,.3);
  for(let j=0;j<3;j++)b.box(0,0,3-j*.45,2.1-j*.32,-.3+j*.31,.6,stone);
  b.box(0,0,1.07,.85,.9,2.32,0x848382);b.paint(0,.46,1,.08,1.5,1.1,0x705439);
 }
 const flag=site(p,3916,3630);
 flag.paint(0,0,.13,.13,0,13,steel);
 for(let j=0;j<13;j++)flag.paint(1.38,0,2.74,.06,10.9+.115*j,.117,j%2?cream:red);
 flag.paint(.56,0,1.12,.09,11.59,.81,blue);
 for(const [x,z] of [[3924,3634],[3946,3640],[3964,3643],[3900,3670],[3894,3685],[3972,3680],[3987,3729]]){
  const b=site(p,x,z);bench(b,0,0,1.35);
  b.paint(2,0,.15,.15,0,3.2,steel);b.paint(2,0,.51,.51,3.2,.57,cream);b.paint(2,0,.61,.61,3.77,.14,steel);
 }
}
function beach(p){
 const pavilion=shelter(p,3785,6926,7.12,0x894939,-.21);
 for(let j=-2;j<=2;j++){
  pavilion.paint(j*2,0,.85,3,.79,.1,wood);
  for(const side of [-1,1])bench(pavilion,j*2+.72*side,0,0);
 }
 const pad=site(p,3791.5,6945.5);
 for(let i=0;i<6;i++)pad.paint(0,0,15.4,5.7,.04,.08,0x84c7ce,i*Math.PI/6);
 for(let j=0;j<3;j++){
  const a=j*2.094;
  const x=4*Math.sin(a),z=4*Math.cos(a);
  pad.box(x,z,.23,.23,0,2.18,[gold,red,blue][j]);pad.paint(x,z,1.1,1.1,2.18,.18,[blue,gold,red][j]);
 }
 const play=site(p,3773,6952,-.19);
 for(const side of [-1,1]){
  for(const d of [-1,1])play.box(side*1.6,d*1.6,.16,.16,-.2,3.6,blue);
  for(let j=0;j<8;j++)play.paint(side*(1.9+j*.4),0,.48,1.26,1.58-j*.2,.2,red);
 }
 play.paint(0,0,3.45,3.45,1.62,.2,gold);
 play.paint(0,0,4,4,3.36,.23,green);
 for(const [x,z]of [[3740,7004],[3854,6982],[3911,6973]]){
  const b=site(p,x,z,-.2);
  for(const i of [-1,1])for(const j of [-1,1])b.box(i*.68,j*.55,.13,.13,-.2,2.66,cream);
  b.paint(0,0,1.8,1.66,2.25,.18,red);b.paint(0,-.67,1.85,.14,2.4,.9,cream);
  for(let j=0;j<6;j++)b.paint(0,.88+j*.22,1.1,.25,1.98-j*.34,.11,wood);
 }
 for(const [x,z,X,Z]of [[3851,7026,3855,7059],[3729,7049,3736,7073],[3974,7004,3981,7032]]){
  for(let j=0;j<17;j++){
   const t=j/16,b=site(p,x+(X-x)*t,z+(Z-z)*t,1.7*j);
   b.box(0,0,3+Math.sin(j),3.2,-2,2.6+.38*Math.sin(j*5),j%2?0x756f69:0x948575);
  }
 }
 for(let i=-8;i<=8;i++){
  const b=site(p,3661+i*2.72,6940-i*.52,-.19);
  for(const side of [-1,1])b.paint(0,side*8,.1,5.2,.08,.035,cream);
 }
}
export function eastParks(p){greenSquare(p);beach(p);}
