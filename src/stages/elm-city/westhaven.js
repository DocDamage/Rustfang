// Connecticut DOT municipal boundary, CT ECO terrain and OSM streets. No interior/entrance changes.
import { loadElmFile } from './load.js';
import { loadSouth } from './south.js';
import { addBlock } from '../../physics/colliders.js';
import { addFootprint } from '../world/plan.js';

export const WH_PARTS=['whwest','whmid','whpost','whbeach','wheast','whseam'];
export const tileX=m=>-3400+m.x*800-(m.x>=9?400:0);
export const tileZ=m=>-2700+m.z*800-(m.z>=7?200:0);
const key=(x,z)=>x+','+z;
export async function loadWestHaven(){
  const manifest=await loadElmFile('westhaven/manifest.json');
  const [network,supplement,...parts]=await Promise.all([loadElmFile(manifest.network.file),
    loadElmFile(manifest.supplement.file),...WH_PARTS.map(n=>loadSouth(false,n))]);
  if(network.roads.length!==manifest.roads||network.places.length!==manifest.places||supplement.length!==
    manifest.supplement.places)throw Error('Incomplete West Haven network');
  const tiles=new Map();
  for(const part of parts){
    const [a,b,c,d]=part.manifest.boundsEN;
    part.rect=[a-291000,205200-d,c-291000,205200-b];
    for(const t of part.tiles)tiles.set(key(t.meta.x,t.meta.z),{part,meta:t.meta});
  }
  const places=network.places.slice();
  for(const q of supplement){
    if(!places.some(p=>p[1].toLowerCase()===q.name.toLowerCase()&&Math.hypot(p[4]-q.x,
      p[5]-q.z)<110))places.push([q.id,q.name,q.category,q.kind,q.x,q.z,q.building]);
  }
  return {...network,places,supplement,manifest,parts,tiles};
}
export function whTile(wh,x,z){
  if(!wh)return;
  const c=Math.floor((x+3400)/800),r=z>=2700?7+Math.floor((z-2700)/800):Math.floor((z+2700)/800);
  return wh.tiles.get(key(c,r));
}
// Blend each new block into the neighbouring source at a shared edge with a 2 m half-cell transition.
export function whHeight(wh,x,z,legacy,legacyCovered=()=>true){
  let t=whTile(wh,x,z);
  // An exact outer tile vertex belongs to the last surveyed tile, not an unrelated clamped grid.
  if(!t&&wh){
    const onX=Math.abs((x+3400)/800-Math.round((x+3400)/800))<1e-7;
    const row=z>=2700?(z-2700)/800:(z+2700)/800;
    const onZ=Math.abs(row-Math.round(row))<1e-7;
    if(onX||onZ)for(const [u,v] of [[-.001,0],[0,-.001],[-.001,-.001],[.001,.001]]){
      t=whTile(wh,x+u,z+v);if(t)break;
    }
  }
  if(!t)return;
  const p=t.part,[a,b,c,d]=p.rect;
  let h=p.base(x,z);
  for(const [dist,X,Z] of [[x-a,a-.001,z],[c-x,c+.001,z],[z-b,x,b-.001],[d-z,x,d+.001]]){
    if(dist>=2)continue;
    const other=whTile(wh,X,Z)?.part;
    if(!other&&!legacyCovered(X,Z))continue;
    const f=(2-Math.max(0,dist))*(other?.base? .25 : .5);
    h=h*(1-f)+f*(other?other.base(X,Z):legacy(X,Z));
  }
  return h;
}
function inside(ring,x,z){
  let yes=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[c,d]=ring[j];
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)yes=!yes;
  }
  return yes;
}
export function inMilford(wh,x,z){
  return wh.milford.reduce((hit,r)=>hit!==inside(r,x,z),false);
}
export function addWestHaven(plan){
  const wh=plan.geo.wh;if(!wh)return;
  const ids=new Set(plan.structures.map(s=>s.id));
  for(const t of wh.parts)for(const b of t.buildings){
    if(ids.has(b[0]))continue;
    const r=b[4][0][0],x=r.reduce((n,p)=>n+p[0],0)/r.length,z=r.reduce((n,p)=>n+p[1],0)/r.length;
    if(inMilford(wh,x,z))continue;
    ids.add(b[0]);addFootprint(plan,b);
  }
  if(plan.geo.regionalData)return;
  // Keep the playable collision limit on the actual Milford municipal line, not an arbitrary tile seam.
  const set=plan.colliders;
  const wall=(a,b)=>{
    const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.05)return;
    addBlock(set,{x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,hx:.075,hz:l/2+.03,y0:-100,y1:250,yaw:Math.atan2(dx,dz)});
  };
  for(const r of wh.boundary)for(let i=1;i<r.length;i++)wall(r[i-1],r[i]);
  // The terrain union determines the outer boundary. Never place a wall at a shared tile edge.
  const tiles=new Map(plan.geo.cover.map(t=>[key(t.meta.x,t.meta.z),t.meta]));
  for(const m of tiles.values()){
    const x=tileX(m),z=tileZ(m),X=x+m.width,Z=z+m.height;
    for(const [dx,dz,a,b] of [[-1,0,[x,z],[x,Z]],[1,0,[X,z],[X,Z]],[0,-1,[x,z],[X,z]],[0,1,[x,Z],[X,Z]]]){
      if(dz===-1&&plan.northAreas&&(z===-3500||z===-2700&&x>=-4200&&X<=3400))continue;
      if(dx&&plan.northAreas&&z===-3500)continue;
      if(!tiles.has(key(m.x+dx,m.z+dz)))wall(a,b);
    }
  }
}
