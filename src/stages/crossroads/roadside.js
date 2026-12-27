import {sample} from './routes.js';
import {deckAt} from './deck.js';

// Keep a guard run's post spacing continuous across GIS vertices and streaming cells.
export function roadside(p,data,lines){
 const {land}=p.colliders;
 const guards=p.crossings.guards=[];
 for(const [type,path] of data.guards){
  let start=0;
  for(let j=1;j<path.length;j++){
   const [a,b]=path[j-1],[c,d]=path[j],length=Math.hypot(c-a,d-b);
   if(length<.01)continue;
   const n=Math.ceil(length/7),u=(c-a)/length,v=(d-b)/length;
   for(let i=0;i<n;i++){
    const len=length/n,x=a+u*len*i,z=b+v*len*i;
    guards.push({type,x,z,u,v,len,start,first:j===1&&i===0,last:j===path.length-1&&i===n-1});
    start+=len;
   }
  }
 }
 const signs=p.interstate.signs;
 for(const [k,d,number,desc,side] of data.exits){
  const line=lines[k],i=line.segments.findIndex(s=>s.end>=d);
  const profile=line.profiles?.findLast(q=>q.first<=i);
  if(!profile||!desc)continue;
  const {flow}=profile,station=d-flow*86;
  if(station<0||station>line.len)continue;
  const {x,z,dx,dz}=sample(line,station),u=flow*dx,v=flow*dz;
  if(signs.some(s=>Math.hypot(x-s.x,z-s.z)<180&&s.u*u+s.v*v>.85))continue;
  const y=Math.max(land.heightAt(x,z),deckAt(p,x,z,u,v)?.y??-Infinity);
  const title=desc.replace(/^.*?EXIT TO /,'').replace(/\(\d+[A-Z]?\)/g,'').trim();
  signs.push({x,y,z,u,v,yaw:Math.atan2(u,v),width:profile.width/2+.8,
   regional:true,number,title,sub:side==='LEFT'?'↖  LEFT EXIT':'EXIT  ↗'});
 }
}
