// Depth-averaged gravity waves on a staggered grid. Cell width 1 m, height
// in metres relative to still water, east/south face fluxes in m²/s.
import { floorOf, waterAt } from './land.js';
export const N = 64;
const size = N*N;
const field = () => new Float32Array(size);
export function grid(x,z) {
  return {x:Math.floor(x)-N/2,z:Math.floor(z)-N/2,h:field(),u:field(),v:field(),depth:field(),age:1};
}

function move(g,x,z) {
  const next=grid(x,z), dx=next.x-g.x,dz=next.z-g.z;
  for(let j=0;j<N;j++) for(let i=0;i<N;i++) {
    if(i+dx<0||i+dx>=N||j+dz<0||j+dz>=N)continue;
    const a=j*N+i,b=a+dx+N*dz;
    next.h[a]=g.h[b];next.u[a]=g.u[b];next.v[a]=g.v[b];
  }
  return next;
}

function bathymetry(g,land) {
  for(let j=0;j<N;j++) for(let i=0;i<N;i++) {
    const x=g.x+i,z=g.z+j,k=j*N+i;
    const depth=waterAt(land,x,z)-floorOf(land,x,z);
    g.depth[k]=depth>0?Math.min(8,depth):0;
    if(!g.depth[k])g.h[k]=0;
  }
  g.age=0;
}

// Moving hulls displace water outwards. Equal and opposite volume changes
// are applied through faces, including when a hull is adjacent to shore.
export function impulse(g,x,z,strength) {
  const i=Math.round(x-g.x),j=Math.round(z-g.z);
  if(i<1||j<1||i>=N-1||j>=N-1)return;
  const k=i+j*N;
  g.u[k]+=strength;g.u[k-1]-=strength;
  g.v[k]+=strength;g.v[k-N]-=strength;
}

export function advance(g,dt,wx=0,wz=0) {
  const {h,u,v,depth:d}=g;
  // Semi-implicit bottom friction; quadratic wind stress / density.
  const wind=.001225*.0015*Math.hypot(wx,wz),drag=1/(1+.56*dt);
  for(let k=0;k<size;k++) {
    const a=d[k];
    if(!a){u[k]=v[k]=0;continue;}
    const right=(k%N!==N-1)&&d[k+1],down=k<size-N&&d[k+N];
    u[k]=right?drag*(u[k]+dt*(wind*wx-9.81*Math.min(a,right)*(h[k+1]-h[k]))):0;
    v[k]=down?drag*(v[k]+dt*(wind*wz-9.81*Math.min(a,down)*(h[k+N]-h[k]))):0;
  }
  for(let k=0;k<size;k++)if(d[k]) {
    h[k]+=dt*((k%N?u[k-1]:0)+(k>=N?v[k-N]:0)-u[k]-v[k]);
  }
}

export function tickFluid(world,dt) {
  const b=world.hero?.body,land=world.colliders.land;
  if(!b||!land||(!land.waterAt&&!world.sinking)){world.fluid=null;return;}
  let g=world.fluid;
  if(!g){
    if(!b.afloat && !world.fighters.some(f=>f.body.afloat))return;
    g=grid(b.x,b.z);
  }
  if(Math.max(Math.abs(b.x-g.x-N/2),Math.abs(b.z-g.z-N/2))>10)g=move(g,b.x,b.z);
  world.fluid=g;
  if((g.age+=dt)>.33)bathymetry(g,land);
  const air=world.air;
  if(air?.rain>.03) {
    const t=world.tick;
    impulse(g,g.x+(t*23%N),g.z+((t*37+Math.floor(t/N))%N),.095*air.rain);
  }
  for(const f of world.fighters)if(f.body.afloat&&f.alive){
    const a=f.body;
    impulse(g,a.x,a.z,f.swims?dt*Math.min(2,.14*Math.hypot(a.vx,a.vz)):Math.min(1.5,a.landSpeed*.08));
  }
  advance(g,dt,air?.wx,air?.wz);
}

export function sampleFluid(g,b,wave) {
  if(!g)return;
  const x=b.x-g.x,z=b.z-g.z,i=Math.floor(x),j=Math.floor(z);
  if(i<1||j<1||i>=N-2||j>=N-2)return;
  const k=i+j*N,{h,u,v,depth}=g;
  if(!depth[k])return;
  const a=x-i,c=z-j;
  wave.height+=(1-c)*((1-a)*h[k]+a*h[k+1])+c*((1-a)*h[k+N]+a*h[k+N+1]);
  wave.dx+=(h[k+1]-h[k-1])*.5;
  wave.dz+=(h[k+N]-h[k-N])*.5;
  wave.velocity+=u[k-1]-u[k]+v[k-N]-v[k];
}
