import {bronxApproach} from './bronx-approach.js';
import {boards} from './i95-boards.js';
import {sample,nearest,route,routes} from './routes.js';
import {deckAt} from './deck.js';

// Project the sign onto its actual travel direction. Euclidean nearest alone
// frequently picked the opposing lanes at a curved or stacked interchange.
export function signI95(p,city){
 const {cars}=p.transit,signs=p.interstate.signs;
 const ct=cars.find(a=>a.path.name==='95-S')?.path;
 const west=cars.find(a=>a.path.name==='95-N')?.path;
 if(!ct||!west)return;
 const south=city?route(bronxApproach(city,ct.path[0]).reverse().concat(ct.path),9):ct;
 const north=route(west.path.concat(routes[0].path.slice(1)),9);
 const matches=p.exitSurvey=[];
 for(const [node,number,title,sub,x,z,dx,dz] of boards){
  if(!p.sound.westchester&&x< -62730)continue;
  let best;
  for(const [r,dir] of [[south,-1],[north,1]]){
   const {d,min}=nearest(r,x,z),v=sample(r,d);
   const score=min+100*(1-dir*(v.dx*dx+v.dz*dz)/Math.hypot(dx,dz));
   if(!best||score<best.score)best={score,r,dir,d,min};
  }
  const {r,dir,d,min}=best;
  const q=sample(r,Math.max(0,Math.min(r.len,d-dir*89)));
  const u=q.dx*dir,v=q.dz*dir;
  const old=signs.find(s=>!s.border&&!s.node&&s.u*u+s.v*v>.73&&
   Math.hypot(s.x-q.x,s.z-q.z)<204&&String(s.number).split(/[^0-9]+/)[0]===number.split(/[^0-9]+/)[0]);
  if(old){
   old.node=node;
   if(old.regional)Object.assign(old,{number,title,sub:sub||(/LEFT/.test(old.sub)?old.sub:'EXIT')});
  }else{
   const deck=deckAt(p,q.x,q.z,u,v),y=Math.max(p.colliders.land.heightAt(q.x,q.z),deck?.y??-Infinity);
   signs.push({node,number,title,sub:sub||'EXIT',x:q.x,z:q.z,y,u,v,yaw:Math.atan2(u,v),
    regional:true,host:deck?.s,width:deck?.s.width??9});
  }
  matches.push({node,number,north:dir===1,offset:min,added:!old});
 }
}
