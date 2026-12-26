// Original inked architectural treatment over measured footprint rings; no fabricated footprint positions.
import { ShapeUtils, Vector2 } from 'three';
import { TILE } from '../arena/arena-atlas.js';
import { createMeshBuilder } from '../arena/mesh-builder.js';

import { facade, styleOf } from './facades.js';
import { hallMesh } from './hall-view.js';
import { roofHeight } from '../../physics/roof-profile.js';
import { crownMesh } from './crown-view.js';
import { isCenterFront, centerChurchFront } from './center-church.js';
import { unitedChurchMesh } from './united-church-view.js';
const closed=ring=>ring.slice(0,-1).map(([x,z])=>new Vector2(x,z));
function clip(points,p,sign){
  const value=a=>sign*(a.x*p.nx+a.y*p.nz-p.mid);
  const result=[];
  for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length],u=value(a),v=value(b);
    if(u>=0)result.push(a);
    if((u>=0)!==(v>=0))result.push(a.clone().lerp(b,u/(u-v)));
  }
  return result;
}
export function roofTriangles(rings,y,profile=null){
  const result=[];
  const outer=closed(rings[0]),holes=rings.slice(1).map(closed).filter(r=>r.length>2);
  if(outer.length<3)return result;
  const points=[...outer,...holes.flat()];
  for(const [a,b,c] of ShapeUtils.triangulateShape(outer,holes)){
    const A=points[a],B=points[b],C=points[c];
    const cross=(B.x-A.x)*(C.y-A.y)-(B.y-A.y)*(C.x-A.x);
    const tri=cross>0?[A,C,B]:[A,B,C];
    const parts=profile?[clip(tri,profile,1),clip(tri,profile,-1)]:[tri];
    for(const part of parts)for(let j=1;j<part.length-1;j++){
      const v=[part[0],part[j],part[j+1]].map(p=>[p.x,profile?roofHeight(profile,p.x,p.y):y,p.y]);
      result.push(v);
    }
  }
  return result;
}
function roof(q,rings,y,color,profile=null){
  for(const v of roofTriangles(rings,y,profile))q.quad([...v,v[2]],color,{uv:TILE.panel});
}
export function buildingMesh(structures,detail=true){
  const q=createMeshBuilder();
  for(const s of structures){
    const p=styleOf(s);
    if(s.crown){crownMesh(q,s);continue;}
    if(s.church){
      unitedChurchMesh(q,s,detail);
      for(const rings of s.polygons){
        roof(q,rings,s.roof,p[3],s.church.profile);roof(q,rings,s.church.floor,0x745439);
      }
      continue;
    }
    if(s.hall){hallMesh(q,s);for(const rings of s.polygons)roof(q,rings,s.roof,p[3]);continue;}
    for(const [index,rings] of s.polygons.entries()){
      const profile=s.shapes[index]?.roofProfile;
      roof(q,rings,s.roof,p[3],profile);
      for(const ring of rings){
        const area=ring.slice(1).reduce((v,b,i)=>v+ring[i][0]*b[1]-b[0]*ring[i][1],0);
        const normal=(area>0?1:-1)*(ring===rings[0]?1:-1);
        for(let i=1;i<ring.length;i++){
          const a=ring[i-1],b=ring[i],hi=profile?.eave??s.roof;
          if(isCenterFront(s,a,b)){centerChurchFront(q,a,b,s.base,hi,profile);continue;}
          facade(q,a,b,s.base,hi,s,detail,normal);
          if(profile){
            const points=[a,b],u=a[0]*profile.nx+a[1]*profile.nz,v=b[0]*profile.nx+b[1]*profile.nz;
            if((u-profile.mid)*(v-profile.mid)<0){
              const t=(profile.mid-u)/(v-u);
              points.splice(1,0,[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);
            }
            for(let k=1;k<points.length;k++){
              const A=points[k-1],B=points[k];
              q.quad([[A[0],hi,A[1]],[B[0],hi,B[1]],
                [B[0],roofHeight(profile,...B),B[1]],[A[0],roofHeight(profile,...A),A[1]]],p[0],{uv:TILE.panel});
            }
          }
        }
      }
    }
  }
  return q.build();
}
