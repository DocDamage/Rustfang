import {links} from './links.js';
import {grid,trees,buildings} from './meriden-data.js';
import {roads,ramps} from './connections.js';
import {site,stone,steel,cream,red,gold,green,blue,glass,wood} from '../elm-city/region/kit.js';
import {addBlock} from '../../physics/colliders.js';
import {addFootprint} from '../world/plan.js';
const abutments=[[9181,-26530,3.97],[9237,-26465,3.07]];
const clamp=x=>Math.min(1,Math.max(0,x));
export function elevation(x,z){
 const u=x-7000,v=z+27750,edge=Math.min(u,v,2750-u,1500-v);
 if(edge<=0)return 0;
 const i=Math.floor(u/5),j=Math.floor(v/5),a=u/5-i,b=v/5-j,k=i+j*551;
 const h=((1-a)*((1-b)*grid[k]+b*grid[k+551])+a*((1-b)*grid[k+1]+b*grid[k+552]))*.1;
 // Match the surrounding highway datum along the perimeter.
 const blend=clamp(edge/240);
 let y=(h-48)*blend;
 if(x>8700&&x<9240&&z< -26690&&z> -27100){
  const t=clamp(Math.min(x-8700,9240-x,z+27100,-26690-z)/40);
  y+=t*(7-y);
 }
 if(Math.abs(x-8475)<52&&Math.abs(z+26720)<32){
  const t=clamp(Math.min(52-Math.abs(x-8475),32-Math.abs(z+26720))/14);
  y+=t*(17-y);
 }
 // Fill the two abutments at the Lewis Avenue overpass where the DEM samples the cut below.
 for(const [a,b,level] of abutments){
  const t=clamp((18-Math.hypot(x-a,z-b))/10);
  y+=t*Math.max(0,level-y);
 }
 return y;
}
export function photoTile(i,j){
 if(i>=28&&i<39&&j>=-111&&j< -105)return {file:'meriden/'+((j+111)*11+i-28)+'.webp'};
}
function convenience(p){
 const angle=-Math.PI/2-.29;
 const a=site(p,8489.4,-26717,angle,17+(p.geo?48:0));
 a.frame(18,16,6,cream,7);
 for(const [i,col] of [green,0xff7417,red].entries())a.paint(0,8.55,18,.4,4.4+i*.45,.45,col);
 a.sign('7-ELEVEN',0,9,6.8);
 for(const s of [-1,1]){
  const k=site(p,...a.at(s*5,0),angle,17+(p.geo?48:0));
  k.box(0,0,1.5,10,0,1.4,steel);
  for(let i=-4;i<=4;i++)for(let j=0;j<3;j++)
   k.paint(0,i,1.6,.7,1.4+j*.45,.4,[red,gold,blue,green][(i+j+4)%4]);
 }
 const c=site(p,8458,-26725,angle,17+(p.geo?48:0));
 c.box(0,0,22,11,6,.65,cream);
 for(const [i,col] of [green,0xff7324,red].entries())c.paint(0,0,22.3,11.3,6.1+i*.16,.16,col);
 for(const u of [-8,0,8]){
  const b=site(p,...c.at(u,0),angle,17+(p.geo?48:0));
  b.box(0,0,.6,.6,0,6,steel);
  for(const v of [-2,2]){
   b.box(0,v,1.4,.9,0,2.1,red);b.paint(0,v,1.5,1,1,.85,cream);
   b.paint(0,v,1.52,.7,1.35,.34,steel);
  }
 }
}
function mall(p,id,ring){
 // One continuous roof on the measured outline. Leave passages through the long exterior bays.
 addFootprint(p,[id,p.geo?69:21,p.geo?70:22,1,[[ring]]]);
 for(let i=1;i<ring.length;i++){
  const [x,z]=ring[i-1],[X,Z]=ring[i],l=Math.hypot(X-x,Z-z);
  if(l<.05)continue;
  const b=site(p,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x),p.geo?55:7);
  const door=l>32?16:0;
  for(const s of [-1,1])b.box(s*(l+door)/4,0,(l-door)/2,.85,-1,15,stone);
  if(door){
   b.box(0,0,16,1,7,7,cream);b.paint(0,0,19,6,7,.5,steel);
   b.sign('MERIDEN MALL',0,.6,9);
  }
  b.paint(0,0,l,1,12,1.4,red);
 }
 const center=site(p,8986,-26899,-.116,p.geo?55:7);
 center.paint(0,0,391,28,.01,.06,cream);
 center.paint(0,0,27,244,.03,.06,cream);
 for(const s of [-1,1])for(let i=-8;i<=8;i++){
  if(Math.abs(i)<2||i>7)continue;
  const [x,z]=center.at(i*22,27*s);
  const k=site(p,x,z,-.116+(s===1?Math.PI:0),p.geo?55:7);
  k.box(0,-8,21,1,0,9,stone);
  for(const side of [-1,1]){
   k.box(side*10,0,1,17,0,9,cream);
   k.box(side*7,8,6,1,0,5,glass);
   k.box(side*6,0,2,10,0,1.3,wood);
   for(let n=-3;n<=3;n+=2)k.paint(side*6,n,1.6,1.2,1.3,1.6,[gold,red,green,blue][(n+3)/2]);
  }
  k.box(0,8,21,1,5,3,[red,blue,green,steel][(i+8)%4]);
  k.sign(['ARCADE','SNEAKERS','FOOD COURT','RECORDS'][(i+8)%4],0,8.7,6.5);
 }
 for(const s of [-1,1]){
  const g=site(p,...center.at(0,s*75),-.116,p.geo?55:7);
  g.box(0,0,66,68,7,.7,stone);
  g.box(-23,-s*50,13,32,0,7.7,steel,s===1?0:Math.PI,true,true);
  for(const u of [-28,28])for(const v of [-27,27])g.box(u,v,2,2,0,7,steel);
 }
}
export function meriden(p){
 p.photoTile=photoTile;
 for(const [name,width,path] of [...roads,...links])p.roads.push({name,width,path});
 for(const [name,type,path] of ramps)p.roads.push({name,type,path,width:type==='2WR'?13:9});
 for(const [id,h,ring] of buildings){
  if(id===1045681||id===1045673)continue;
  if(id===1084682){mall(p,id,ring);continue;}
  const ys=ring.map(([x,z])=>p.colliders.land.heightAt(x,z));
  addFootprint(p,[id,Math.min(...ys)-.4,Math.max(...ys)+h,1,[[ring]]]);
 }
 for(const [x,z,h] of trees){
  const y=p.colliders.land.heightAt(x,z),shape=addBlock(p.colliders,{x,z,hx:.3,hz:.3,y0:y,y1:y+4});
  p.trees.push({x,y,z,h,w:h*.27,shape,kind:'broadleaf'});
 }
 convenience(p);
 if(!p.geo?.regionalData?.inventory)overpass(p,8433.8,-26765,8461,-26852,17.8,19,18);
 if(!p.geo?.regionalData?.inventory)overpass(p,9164,-26541,9262,-26482,4.1,3.16,17);
 if(!p.geo?.regionalData?.inventory)overpass(p,9155,-26514,9233,-26467,4.2,3.15,17);
 for(const [label,x,z] of [['UNDERCLIFF RD',8452,-26900],['CHAMBERLAIN HWY',8430,-26723],
  ['LEWIS AVE',9268,-26635],['MERIDEN MALL',8965,-26741]]){
  const a=site(p,x,z);a.box(0,0,.35,.35,0,7,steel);a.sign(label,0,.3,6);
 }
}

// The bare-earth model drops to the lower pavement at crossings. Restore the separate upper
// surface with a thin slab and preserve clearance for the lower road.
function overpass(p,x,z,X,Z,y,Y,width){
 if(p.geo){y+=48;Y+=48;}
 const len=Math.hypot(X-x,Z-z),yaw=Math.atan2(X-x,Z-z);
 const a=site(p,(x+X)/2,(z+Z)/2,yaw,0);
 const count=Math.ceil(len/3);
 for(let i=0;i<count;i++){
  const t=(i+.5)/count,h=y+(Y-y)*t,v=(t-.5)*len;
  a.paint(0,v,width,len/count+.02,h-.8,.8,steel);
  for(const s of [-1,1]){
   a.paint(s*(width/2-.55),v,.18,len/count,h,.035,cream);
   if(i%3===0)a.paint(s*3,v,.15,len/count,h,.035,cream);
  }
 }
 const deck=addBlock(p.colliders,{x:a.a.x,z:a.a.z,hx:width/2,hz:len/2,
  yaw:yaw+(Y<y?Math.PI:0),y0:Math.min(y,Y)-.8,y1:Math.max(y,Y)});
 deck.deckY=Math.min(y,Y);deck.rise=Math.abs(Y-y)/len;deck.crossing=true;
 deck.slopeX=deck.rise*deck.sin;deck.slopeZ=deck.rise*deck.cos;
 a.a.collision.push(deck);
}
