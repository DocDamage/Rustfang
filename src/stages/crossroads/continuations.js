import {decodeBytes} from '../elm-city/load.js';

// CT 2023 ground tiles use the same metre grid as the surface profiles.
// Feather the edge of each inset into the regional heightfield.
export function insetTerrain(data,raw){
 const grid=new Map();
 for(const [x,z,r,step,encoded] of data.grids){
  const bytes=decodeBytes(encoded),h=new Int16Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/2);
  const n=2*r/step+1;
  if(h.length!==n*n)throw Error('Invalid crossing heightfield');
  for(let i=Math.floor((x-r)/256);i<=Math.floor((x+r)/256);i++)
   for(let j=Math.floor((z-r)/256);j<=Math.floor((z+r)/256);j++){
    const key=i*4096+j;
    if(!grid.has(key))grid.set(key,[]);
    grid.get(key).push({x,z,r,step,h,n});
   }
 }
 return (x,z)=>{
  let y=raw(x,z);
  const blocks=grid.get(Math.floor(x/256)*4096+Math.floor(z/256));
  if(!blocks)return y;
  for(const b of blocks){
   const dx=x-b.x,dz=z-b.z,d=b.r-Math.max(Math.abs(dx),Math.abs(dz));
   if(d<=0)continue;
   const u=(dx+b.r)/b.step,v=(dz+b.r)/b.step,i=Math.floor(u),j=Math.floor(v);
   const a=u-i,c=v-j,k=i+b.n*j,h=b.h;
   const row=m=>h[m]*(1-a)+h[m+1]*a;
   const t=Math.min(1,d/72);
   y+=((row(k)*(1-c)+row(k+b.n)*c)/50-y)*t*t*(3-2*t);
  }
  return y;
 };
}

const boundaries=new Map([[145,171],[172,154]]);
export function acrossBoundary(k,first){
 return first?[...boundaries.values()].includes(k):boundaries.has(k);
}
export function meetDecks(log){
 for(const [a,b] of boundaries){
  const last=log.added.find(q=>q[1]===a&&q[3]>=log.lines[a].len-.01)?.[4].at(-1);
  const first=log.added.find(q=>q[1]===b&&q[2]===0)?.[4][0];
  if(!last||!first||Math.hypot(...last.b.map((v,i)=>v-first.a[i]))>.02)
   throw Error('Discontinuous bridge at '+a);
  last.next=first;first.prev=last;
  log.seams.push([last,first]);
 }
}

// Adjust only the approach-side portion of an existing profile, preserving
// the far abutment. Include the surveyed continuation in the same deck mesh.
export function continuation(points,ext,k){
 const end=ext.first?points[0]:points.at(-1),delta=ext.y-end[2];
 for(const p of ext.first?points.slice().reverse():points){
  const t=Math.max(0,1-Math.hypot(p[0]-end[0],p[1]-end[1])/(k===321?65:115));
  p[2]+=delta*t*t*(3-2*t);
 }
 const run=ext.run.map(q=>q[1]);
 return ext.first?run.reverse():run;
}

export function bearings(id,length,origin,piers){
 if(id!=='00135'&&id!=='00327')return piers.map(([m,s])=>[m+origin,s]);
 const out=[];
 if(id==='00327'){
  for(const m of [12,25,38.76,69.24,99.72,145.74,176.22,206.7,237.18,249,262])
   for(const side of [-1,1])out.push([origin+m,side]);
  return out;
 }
 const count=14;
 for(let i=1;i<count;i++){
  for(const side of [-1,1])out.push([origin+i*length/count,side]);
 }
 return out;
}
