// Original inked architectural treatment over measured footprint rings; no fabricated footprint positions.
import { ShapeUtils, Vector2 } from 'three';
import { TILE } from '../arena/arena-atlas.js';
import { createMeshBuilder } from '../arena/mesh-builder.js';

const PALETTES=[
  [0x985d4c,0xc29c77,0x4a4e51,0x665a58],
  [0x9d927b,0xd1c1a0,0x515e65,0x71695b],
  [0x756c61,0xb6a48d,0x364f59,0x514a47],
  [0x6d7573,0xa7afa3,0x354b55,0x4b565b],
  [0xa58a72,0xd3c0a1,0x51474d,0x786a62],
];
const closed=ring=>ring.slice(0,-1).map(([x,z])=>new Vector2(x,z));
function roof(q,rings,y,color){
  const outer=closed(rings[0]),holes=rings.slice(1).map(closed).filter(r=>r.length>2);
  if(outer.length<3)return;
  const points=[...outer,...holes.flat()];
  for(const [a,b,c] of ShapeUtils.triangulateShape(outer,holes)){
    const A=points[a],B=points[b],C=points[c];
    const cross=(B.x-A.x)*(C.y-A.y)-(B.y-A.y)*(C.x-A.x);
    const v=(cross>0?[A,C,B]:[A,B,C]).map(p=>[p.x,y,p.y]);
    q.quad([...v,v[2]],color,{uv:TILE.panel});
  }
}
function wall(q,a,b,low,high,palette,detail){
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  if(length<.08)return;
  const nx=dz/length,nz=-dx/length,at=(f,y,d=0)=>[a[0]+dx*f+nx*d,y,a[1]+dz*f+nz*d];
  const panel=(u,v,y0,y1,color,d=0,uv=TILE.plain)=>q.quad(
    [at(u,y0,d),at(v,y0,d),at(v,y1,d),at(u,y1,d)],color,{uv});
  const [brick,trim,glass,top]=palette;
  const floors=Math.max(1,Math.floor((high-low)/3.25)),bays=Math.max(1,Math.round(length/3.2));
  if(!detail){
    panel(0,1,low,high,brick,0,TILE.panel);
    panel(0,1,high-.28,high,trim,.025);
    return;
  }
  for(let j=0;j<floors;j++){
    const y0=low+(high-low)*j/floors,y1=low+(high-low)*(j+1)/floors;
    for(let i=0;i<bays;i++){
      const u=i/bays,v=(i+1)/bays,w=v-u;
      panel(u,v,y0,y1,brick,0,TILE.panel);
      if(y1-y0<1.9||length/bays<1.4)continue;
      const sill=y0+(j===0?.35:.75),lintel=y1-.4;
      panel(u+w*.18,v-w*.18,sill,lintel,trim,.024);
      panel(u+w*.23,v-w*.23,sill+.12,lintel-.13,glass,.043);
      panel(u+w*.46,u+w*.51,sill+.12,lintel-.13,trim,.055);
      panel(u+w*.23,v-w*.23,(sill+lintel)*.5,(sill+lintel)*.5+.07,trim,.055);
      panel(u+w*.13,v-w*.13,sill-.08,sill+.04,top,.06);
    }
    if(j===0||j===floors-1||j%4===3)panel(0,1,y1-.18,y1,trim,.035);
  }
  panel(0,1,high-.29,high,trim,.05);
}
export function buildingMesh(structures,detail=true){
  const q=createMeshBuilder();
  for(const s of structures){
    const p=PALETTES[(Math.abs(s.id)+Math.floor((s.roof-s.base)/10))%PALETTES.length];
    for(const rings of s.polygons){
      roof(q,rings,s.roof,p[3]);
      for(const ring of rings)for(let i=1;i<ring.length;i++)wall(q,ring[i-1],ring[i],s.base,s.roof,p,detail);
    }
  }
  return q.build();
}
