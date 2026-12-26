// Horizontal ribbed parapets, concrete wall piers and the striped portal beam are based on
// New Haven Register photographs of the Air Rights Garage at York. Bay spacing is estimated.
import { elevation } from './stonework.js';
const cream=0xe1d5bf,stone=0xbaad9a,steel=0x626c75,slate=0x333647,amber=0xe5aa43;

function parking(face,lo,hi,detail){
  const {l,box,rect}=face,r=l/2,n=Math.ceil(l/6.17),w=l/n;
  rect(-r,r,lo,hi,0,slate);
  for(let i=0;i<5;i++){
    const y=hi-i*(hi-lo)/5;
    box(0,r,y-1.21,y,.213,stone);
    if(!detail)continue;
    for(let j=0;j<3;j++)rect(-r,r,y-.35*(j+1),y-.31-.35*j,.232,steel);
    rect(-r,r,y-.082,y,.24,cream);
    rect(-r,r,y-1.41,y-1.235,.038,0x26273b);
  }
  box(0,r,lo,lo+.42,.172,cream);
  for(let i=0;i<n;i++){
    const u=(i+.5)*w-r;
    box(u,Math.min(.21,w*.24),lo,hi-.12,.109,stone);
    if(!detail||w<1.74)continue;
    for(let j=0;j<5;j++){
      const y=hi-j*(hi-lo)/5-1.52;
      box(u,.323,y-.11,y+.33,.165,steel);
      rect(u+.5,u+.98,y-.26,y-.207,.091,0xd5c595);
    }
  }
}

function piers(f,y,h,detail,inside){
  const {l,box,rect}=f,r=l/2,n=Math.max(1,Math.round(l/6.27)),w=l/n;
  rect(-r,r,y-.67,h,0,inside?0x57606c:0x47404a);
  box(0,r,y-.47,y+1.22,.092,stone);
  box(0,r,h-.7,h,.235,cream);
  if(detail&&inside){
    box(0,r,y+1.16,y+1.27,.139,cream);
    for(const v of [y+1.42,h-1.33,h-1.09])box(0,r,v,v+.046,.123,steel);
    for(let i=0;i<n;i++){
      const u=(i+.5)*w-r;
      box(u,.064,y+1.245,h-.691,.17,steel);
      box(u,.193,y+1.76,y+2.148,.201,stone);
    }
  }
  for(let i=0;i<=n;i++){
    const x=(i-n/2)*(l-.55)/n;
    box(x,Math.min(.27,l*.27),y-.54,h,.35,stone);
    if(!detail||w<1.56)continue;
    box(x,.395,h-1.07,h-.65,.48,cream);
    if(inside){
      box(x,.282,y+.34,y+.89,.374,amber);
      box(x,.291,y+.49,y+.626,.397,slate);
    }
  }
}

function bridge(f,y,h,detail){
  const {l,box,rect}=f,r=l/2;
  rect(-r,r,y,h,0,steel);
  box(0,r,y,y+1.082,.129,stone);
  box(0,r,h-.94,h,.149,cream);
  const n=Math.max(1,Math.ceil(l/1.26)),w=l/n;
  if(w<.25)return;
  for(let i=0;i<n;i++){
    const a=i*w-r,b=a+w;
    rect(a+.033,b-.033,y+1.151,h-1.05,.044,i%3?0x56849b:0x4b7089);
    rect(a+.034,b-.034,h-1.47,h-1.07,.067,0x97b2bf);
    if(detail)box(a+.013,.037,y+1.1,h-.95,.089,slate);
  }
}

export function yorkPassage(q,s,detail,triangles){
  if(!s.passage)return false;
  const [rings]=s.polygons,[r]=rings,y=s.base,h=s.roof;
  for(const v of triangles(rings,h)){
    q.quad([...v,v[2]],steel);
    const [a,b,c]=v.map(([x,,z])=>[x,y,z]);
    q.quad([a,c,b,b],stone);
  }
  for(const ring of rings)for(let i=1;i<ring.length;i++){
    const face=elevation(q,ring[i],ring[i-1],-1);
    if(s.passage.kind==='walk')bridge(face,y,h,detail);
    else parking(face,y,h,detail);
  }
  if(s.passage.kind==='walk')return true;
  const {base,west,east}=s.passage;
  for(const ring of [west,east]){
    for(let i=1;i<ring.length;i++){
      const face=elevation(q,ring[i],ring[i-1],-1);
      piers(face,base,y,detail,i===ring.length-1);
    }
  }
  for(const [a,b] of [[6,7],[24,25]]){
    const {box,rect,l}=elevation(q,r[b],r[a],-1);
    box(0,l/2,y,y+1.24,.444,0xc1c8c8);
    for(const t of [.04,1.13])rect(-l/2,l/2,y+t,y+t+.066,.457,amber);
    if(detail)for(let i=-17;i<=17;i++)box(i*.51,.029,y+.11,y+1.125,.484,steel,.444);
  }
  // Fluorescent rows run underneath the four intact stretches of deck, clear of all light wells.
  const portal=elevation(q,r[25],r[24],-1);
  for(const d of [2.36,6.44,19.53,24.79,38.94,43.29,58.07,62.01]){
    portal.box(0,9.37,y-.273,y,-d,steel,-d-.29);
    for(const x of [-6.34,-1.95,1.95,6.34]){
      portal.box(x,.967,y-.357,y-.276,-d+.11,slate,-d-.349);
      const led=(u,t,v)=>portal.at(x+u,y+t,v-d);
      const light=(a,b,c,e)=>q.quad([led(-.876,a,b),led(.876,a,b),led(.876,c,e),led(-.876,c,e)],
        0xffefce,{shade:5.5});
      light(-.433,.059,-.357,.059);
      light(-.433,-.277,-.433,.059);
      light(-.357,-.277,-.433,-.277);
    }
  }
  return true;
}
