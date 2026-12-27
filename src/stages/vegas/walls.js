// Open a thin shell only on the first penetrating blow. Keep untouched buildings as GIS prisms.
import { addBlock, addPrism, removeShape } from '../../physics/colliders.js';
const clamp=(t,l,r)=>Math.min(r,Math.max(l,t));
const mix=(a,b,t)=>a+(b-a)*t;
export function wallPoint(w,u,y){
  const t=clamp((y-w.low)/(w.high-w.low),0,1);
  const at=i=>mix(mix(w.a[i],w.b[i],u),mix(w.c[i],w.d[i],u),t);
  return [at(0),y,at(1)];
}
function slice(u,v,y,Y){
  return {u,v,y,Y};
}
function face(a,b,c,d,low,high){
  return {a,b,c,d,low,high,panes:[slice(0,1,low,high)]};
}
// Tapered landmarks use the same facets for rendering, impact tests and the breached hull.
export function facets(s){
  const faces=[],{base,roof,outline:a,icon}=s,h=roof-base;
  if(!['sphere','needle','pyramid'].includes(icon)){
    for(const ring of s.polygons[0])for(let j=1;j<ring.length;j++)
      faces.push(face(ring[j-1],ring[j],ring[j-1],ring[j],base,s.eave));
    return faces;
  }
  const scale=(r,t)=>[a.cx+r*Math.cos(t),a.cz+r*Math.sin(t)];
  const circle=(r,n)=>Array.from({length:n},(_,i)=>scale(r,2*Math.PI*i/n));
  let last,prev;
  function band(ring,y){
    if(last)for(let j=0;j<ring.length;j++){
      const k=(j+1)%ring.length;
      faces.push(face(last[j],last[k],ring[j],ring[k],prev,y));
    }
    last=ring;prev=y;
  }
  if(icon==='sphere'){
    const r=78.64,offset=h-r,angle=Math.asin(-offset/r);
    for(let i=0;i<=32;i++){
      const t=mix(angle,Math.PI/2,i/32);
      band(circle(Math.max(.01,r*Math.cos(t)),52),base+offset+r*Math.sin(t));
    }
  }else if(icon==='needle'){
    for(const [v,r] of [[0,18],[228,11],[249,27],[269,17],[269.5,5],[350,.6]])
      band(circle(r,24),base+h*v/350);
  }else{
    for(let i=0;i<=32;i++){
      const k=Math.max(.0001,1-i/32);
      band([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[a.cx+u*k*a.hx,a.cz+v*k*a.hz]),base+i*h/32);
    }
  }
  return faces;
}
// Subtract a rectangle in the wall's own coordinates, leaving at most four non-overlapping pieces.
export function carve(w,l,r,b,t){
  const next=[];
  let cut=false;
  for(const p of w.panes){
    const {u,v,y,Y}=p;
    if(l>=v||r<=u||b>=Y||t<=y){next.push(p);continue;}
    cut=true;
    const L=Math.max(l,u),R=Math.min(r,v);
    if(L>u+.00001)next.push(slice(u,L,y,Y));
    if(R<v-.00001)next.push(slice(R,v,y,Y));
    if(b>y+.015)next.push(slice(L,R,y,b));
    if(t<Y-.015)next.push(slice(L,R,t,Y));
  }
  if(cut){w.panes=next;w.cut=true;}
  return cut;
}
export function cutWall(w,x,y,z,radius,owner){
  const h=clamp(y,w.low,w.high);
  if(Math.abs(y-h)>radius)return false;
  const [u,,v]=wallPoint(w,0,h),[U,,V]=wallPoint(w,1,h);
  const dx=U-u,dz=V-v,l=Math.hypot(dx,dz);
  if(l<.00001)return false;
  const t=((x-u)*dx+(z-v)*dz)/(l*l),k=clamp(t,0,1);
  const normal=((x-u)*dz-(z-v)*dx)/l;
  if(Math.hypot(x-u-k*dx,z-v-k*dz,y-h)>radius+.21)return false;
  const span=Math.sqrt(Math.max(.12,radius*radius-normal*normal));
  // Stepped shoulders expose broken edges without raising a collision lip at the bottom.
  let changed=false;
  for(const [width,height] of [[1,.67],[.84,.89],[.57,1]]){
    const half=span*width/l;
    const bottom=y-span*height;
    const y0=bottom<w.low+.65?w.low:bottom,y1=Math.min(w.high,y+span*height);
    if(!carve(w,t-half,t+half,y0,y1))continue;
    changed=true;
    if(owner){
      const left=clamp(t-half,0,1),right=clamp(t+half,0,1),mid=(left+right)/2;
      (owner.cuts??=[]).push({x:u+dx*mid,z:v+dz*mid,y0,y1,hx:l*(right-left)/2,hz:owner.object?.night?1.15:.34,
        yaw:Math.atan2(-dz,dx),raw:true});
    }
  }
  return changed;
}
function addPane(set,s,w,p){
  const {u,v,y,Y}=p;
  const [x,,z]=wallPoint(w,u,(y+Y)/2),[X,,Z]=wallPoint(w,v,(y+Y)/2);
  const [a,,b]=wallPoint(w,u,y),[A,,B]=wallPoint(w,u,Y);
  const l=Math.hypot(X-x,Z-z);
  if(l<.00001)return;
  const taper=Math.abs((A-a)*(Z-z)-(B-b)*(X-x))/l;
  const n=Math.max(1,Math.ceil(taper/1.7));
  for(let i=0;i<n;i++){
    const low=mix(y,Y,i/n),high=mix(y,Y,(i+1)/n),at=(low+high)/2;
    const [m,,o]=wallPoint(w,u,at),[M,,O]=wallPoint(w,v,at);
    s.shapes.push(addBlock(set,{x:(m+M)/2,z:(o+O)/2,y0:low,y1:high,hx:Math.hypot(M-m,O-o)/2,
      hz:.16+taper/(2*n),yaw:Math.atan2(o-O,M-m),group:s.group}));
  }
}
export function rebuild(set,owner,byShape){
  const s=owner.object;
  const retained=[];
  for(const a of owner.shapes){
    if(a.interior){retained.push(a);continue;}
    byShape.delete(a);
    removeShape(set,a);
  }
  s.shapes=retained;
  if(!s.curved){
    const ceiling=addPrism(set,s.polygons[0],s.eave-.14,s.roof,s.group);
    s.shapes.push(ceiling);
    for(const post of s.posts)s.shapes.push(addBlock(set,post));
  }
  for(const w of s.walls)for(const p of w.panes)addPane(set,s,w,p);
  owner.shapes=s.shapes;
  for(const a of s.shapes)byShape.set(a,owner);
}
export function breach(set,owner,byShape,x,y,z,r,power){
  const s=owner.object;
  if(!s.outline||s.icon==='paris')return false; // Open lattice, no enclosed facade.
  if(power<12){
    const key=[x,y,z].map(a=>Math.floor(a/2)).join(',');
    const hits=s.chips??=new Map();
    const total=(hits.get(key)??0)+power;
    if(total<12){hits.set(key,total);return false;}
    hits.delete(key);power=total;
  }
  const radius=Math.max(1.25,Math.min(16,r*.81+Math.sqrt(power)*.19));
  const walls=s.walls??facets(s);
  let opened=false;
  for(const w of walls)if(cutWall(w,x,y,z,radius,owner))opened=true;
  if(!opened)return false;
  s.walls=walls;
  rebuild(set,owner,byShape);
  return true;
}
