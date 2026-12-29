// The survey heights of a slip road and its carriageway were filtered independently. Where a ramp leaves or joins
// the inside of another path, bring it to that surface and keep it there while the two still overlap, so neither
// deck stands as a wall across the other's lane. Works on [name,type,id,town,lanes,profiles,path] records.
const CELL=64,REACH=85;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>t*t*(3-2*t);
/** The closest point of a path to x, z: { gap, y, u, v } with the heading there. */
export function closest(path,x,z){
 let best=null;
 for(let i=1;i<path.length;i++){
  const [a,b,h]=path[i-1],[A,B,H]=path[i],dx=A-a,dz=B-b,l=dx*dx+dz*dz;
  if(!l)continue;
  const t=clamp(((x-a)*dx+(z-b)*dz)/l),gap=Math.hypot(a+t*dx-x,b+t*dz-z);
  if(best&&gap>=best.gap)continue;
  const n=Math.sqrt(l);
  best={gap,y:h+(H-h)*t,u:dx/n,v:dz/n};
 }
 return best;
}
function pathsNear(records,pad=1){
 const grid=new Map();
 for(const r of records){
  const path=r[6];
  for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],[X,Z]=path[i];
   for(let a=Math.floor((Math.min(x,X)-pad)/CELL);a<=Math.floor((Math.max(x,X)+pad)/CELL);a++)
    for(let b=Math.floor((Math.min(z,Z)-pad)/CELL);b<=Math.floor((Math.max(z,Z)+pad)/CELL);b++){
     const key=a*65536+b;
     if(!grid.has(key))grid.set(key,new Set());
     grid.get(key).add(r);
    }
  }
 }
 return (x,z)=>grid.get(Math.floor(x/CELL)*65536+Math.floor(z/CELL))??[];
}
/** Moves one end of a path to a height that depends on the place, easing out along the way. */
export function settle(path,end,target){
 const run=end?path.slice().reverse():path,at=[0];
 for(let i=1;i<run.length;i++)at.push(at[i-1]+Math.hypot(run[i][0]-run[i-1][0],run[i][1]-run[i-1][1]));
 const reach=Math.min(REACH,at.at(-1)/2);
 for(const [i,q] of run.entries()){
  const t=1-at[i]/reach;
  if(t<=0)break;
  const {y,gap}=target(q[0],q[1]);
  // Follow the actual grade of the host while still inside its lanes.
  const weight=Math.max(t,clamp((10-gap)/5)*Math.min(1,t*3));
  q[2]+=(y-q[2])*ease(weight);
 }
}
export function slipRoads(records){
 const near=pathsNear(records);
 let count=0;
 // Main carriageways never move. Branches of branches follow once their own host is in place.
 for(const pass of ['main','ramp'])for(const r of records){
  const [,type,,,,,path]=r;
  if(type==='M'||type==='B')continue;
  for(const end of [0,1]){
   const q=end?path.at(-1):path[0],n=end?path.at(-2):path[1];
   const len=Math.hypot(n[0]-q[0],n[1]-q[1])||1;
   let host=null,off=.5;
   for(const o of near(q[0],q[1])){
    if(o===r||o[1]==='B'||(o[1]==='M')!==(pass==='main'))continue;
    // Two ramps that share an end are levelled with each other already.
    if(pass==='ramp'&&[o[6][0],o[6].at(-1)].some(([x,z])=>x===q[0]&&z===q[1]))continue;
    const c=closest(o[6],q[0],q[1]);
    if(!c||c.gap>off||Math.abs(c.y-q[2])>3.6)continue;
    if(Math.abs((n[0]-q[0])*c.u+(n[1]-q[1])*c.v)<.6*len)continue;
    off=c.gap;host=o;
   }
   if(!host||pass==='ramp'&&onMain(near,r,q))continue;
   settle(path,end,(x,z)=>closest(host[6],x,z));
   count++;
  }
 }
 return count;
}
const onMain=(near,r,q)=>[...near(q[0],q[1])].some(o=>o!==r&&o[1]==='M'&&closest(o[6],q[0],q[1])?.gap<.5);
/**
 * A ramp that ends on an ordinary street has to reach the pavement there, not stop a step above or below it.
 * Returns the adjusted paths by record; the survey itself is shared between matches and stays as it is.
 */
export function touchDown(records,land,decks){
 const near=pathsNear(records,12),out=new Map();
 for(const r of records){
  const path=r[6];
  if(r[1]==='M'||r[1]==='B')continue;
  for(const end of [0,1]){
   const [x,z,y]=end?path.at(-1):path[0],off=land.heightAt(x,z)-y;
   if(Math.abs(off)<.05||Math.abs(off)>3.6)continue;
   if(decks(x,z)?.some(s=>Math.hypot(s.x-x,s.z-z)<s.len/2+12))continue;
   if([...near(x,z)].some(o=>o!==r&&closest(o[6],x,z)?.gap<12))continue;
   if(!out.has(r))out.set(r,path.map(q=>q.slice()));
   settle(out.get(r),end,(a,b)=>({y:land.heightAt(a,b),gap:Infinity}));
  }
 }
 return out;
}
