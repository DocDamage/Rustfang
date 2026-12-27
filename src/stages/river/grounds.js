import {parkingRow} from './parking.js';
import {site,steel,stone,cream,gold} from '../elm-city/region/kit.js';
import {openGround} from '../world/plan.js';
function lamp(p,b,u,v){
 const [x,z]=b.at(u,v);
 if(!openGround(p,x,z,1.5))return;
 const s=site(p,x,z,b.a.angle);
 s.box(0,0,.88,.88,0,.85,stone);
 s.box(0,0,.22,.22,.85,6.4,steel);
 s.paint(0,0,.32,.32,5.7,.56,gold);
 s.paint(0,0,3,.69,7.16,.21,steel);
 for(const i of [-1,1])s.paint(i*1.12,0,.62,.58,6.91,.25,cream);
}
function grove(p,b,u,v,n){
 for(let j=0;j<n;j++){
  const [x,z]=b.at(u+Math.sin(j*2.4)*3,v+j*9);
  if(!openGround(p,x,z,2))continue;
  const h=7+j*7%6;
  p.trees.push({x,z,h,y:p.colliders.land.heightAt(x,z),w:h*.32,kind:'broadleaf'});
 }
}
export function finish(p,b){
 const {kind,W,D}=b.a.destination;
 const arena=kind==='arena',outdoor=kind==='tent'||kind==='shed',casino=kind==='fox'||kind==='sun';
 const asphalt=0x525965,marble=0xc1b6a5;
 // The room floors are flush paint on the graded surface. Collision uses that
 // same surface, so a car can roll straight through the portico.
 b.paint(0,0,W*2+3,D*2+3,.008,.012,arena?0x61697c:outdoor?0x705e57:casino?0x703447:0x947d68);
 for(const k of [-1,1]){
  b.paint(k*(W-2),0,2,2*D,.023,.01,arena?cream:marble);
  if(casino)for(let j=0;j<5;j++)b.paint(k*(12+12*j),0,.48,D*2,.026,.01,gold);
 }
 if(W<20)return;
 const depth=kind==='museum'?27:casino?27:12;
 b.paint(0,D+depth*.5,2*W+3,depth,.012,.015,marble);
 b.paint(0,D+depth*.5,12,depth,.03,.01,asphalt);
 for(const k of [-1,1]){
  for(let j=0;j<3&&W-4-j*9>8;j++)lamp(p,b,k*(W-4-j*9),D+4.6);
  b.paint(k*5.4,D+depth*.5,.2,depth,.043,.01,cream);
  for(let u=8;u<W-1;u+=4)b.paint(k*u,D+depth*.5,.09,depth,.03,.01,stone);
 }
 if(arena||outdoor||casino){
  for(const k of [-1,1]){
   b.paint(k*(W+2),0,4,D*2,.016,.012,marble);
   if(outdoor||casino)grove(p,b,k*(W+9),-D+8,Math.floor(D*.2));
  }
 }
 if(casino||kind==='yard'||kind==='museum'){
  const parking=kind==='museum'?52:D+43;
  for(const k of [-1,1]){
   const u=k*(W*.59),span=W*.65;
   const [x,z]=b.at(u,parking);
   if(Math.abs(p.colliders.land.heightAt(x,z)-b.y)>.25)continue;
   b.paint(u,parking,span,21,.03,.018,asphalt);
   for(let j=0;j<span;j+=3.2)for(const v of [-7,7])
    b.paint(u+j-span/2,parking+v,.12,6,.055,.01,cream);
   parkingRow(p,b,u,parking,span);
   for(const v of [-11,11])lamp(p,b,u+k*span*.5,parking+v);
   grove(p,b,k*(W+16),parking+10,6);
  }
 }
}
