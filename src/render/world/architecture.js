import {breachedFace} from '../ruin/breach.js';
import {communityHouse} from './rio-houses.js';
import { raphaelFront } from './yale-raphael.js';
import { yaleYork } from './yale-york.js';
import { satelliteFront } from './yale-satellites.js';
import { medicalFront } from './medical.js';
import { unhCore } from './unh-core.js';
import { cutDoor } from './venue-door.js';
import { yorkPassage } from './york-passage.js';
import { cooganFront } from './coogan.js';
import { allingtownFront } from './allingtown.js';
import { woosterFront } from './wooster.js';
import { yorkFront } from './york.js';
import { grandWall } from './grand-shops.js';
import { houseWall } from './poplar-houses.js';
import { fairFronts } from './fair-fronts.js';
import { campus,financialCenter } from './green-fronts.js';
import { taftWall,phelpsGate } from './college-street.js';
import { harkness } from './harkness.js';
import { trinityWall } from './trinity.js';
// Original inked architectural treatment over measured footprint rings; no fabricated footprint positions.
import { ShapeUtils, Vector2 } from 'three';
import { TILE } from '../arena/arena-atlas.js';
import { createMeshBuilder } from '../arena/mesh-builder.js';

import { facade, styleOf } from './facades.js';
import {streetFacade,streetFront,streetGable} from './street-facades.js';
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
export function buildingMesh(structures,detail=true,{street=false,compact=false}={}){
  const q=createMeshBuilder();
  for(const s of structures){
    if(s.coastalPavilion)continue;
    if(s.community){communityHouse(q,s,detail,roof);continue;}
    const p=styleOf(s);
    if(s.shell){
      roof(q,s.polygons[0],s.roof,p[3]);
      for(const w of s.walls){
        if(w.cut)breachedFace(w,(points,hex)=>q.quad(points,hex),p[0]);
        else facade(q,w.a,w.b,s.base,s.roof,s,detail);
      }
      continue;
    }
    if(s.gate)phelpsGate(q,s);
    if(s.taft){
      for(const [rings,lo,hi,base] of [[s.polygons[0],s.base,s.taft.podium,true],
        [s.taft.wing,s.taft.podium,s.roof,false]]){
        roof(q,rings,hi,p[3]);
        for(const ring of rings){
          const area=ring.slice(1).reduce((v,b,i)=>v+ring[i][0]*b[1]-b[0]*ring[i][1],0);
          for(let i=1;i<ring.length;i++)taftWall(q,ring[i-1],ring[i],lo,hi,area>0?1:-1,base);
        }
      }
      continue;
    }
    const front=cutDoor(q,s.venue);
    if(yaleYork(q,s,detail,roofTriangles))continue;
    if(raphaelFront(q,s,detail))continue;
    if(medicalFront(q,s,detail,roofTriangles))continue;
    if(satelliteFront(q,s,detail))continue;
    if(unhCore(q,s,detail))continue;
    if(allingtownFront(q,s,detail))continue;
    if(woosterFront(front,s,detail))continue;
    if(yorkFront(front,s,detail))continue;
    if(yorkPassage(q,s,detail,roofTriangles))continue;
    if(cooganFront(q,s,detail))continue;
    if(fairFronts(q,s,detail))continue;
    if(s.carillon){harkness(q,s);continue;}
    if(s.crown){crownMesh(q,s);continue;}
    if(s.church){
      unitedChurchMesh(q,s,detail);
      for(const rings of s.polygons){
        roof(q,rings,s.roof,p[3],s.church.profile);roof(q,rings,s.church.floor,0x745439);
      }
      continue;
    }
    if(s.hall){hallMesh(q,s,detail);for(const rings of s.polygons)roof(q,rings,s.roof,p[3]);continue;}
    const everyday=street&&!s.venue&&!s.gate&&!s.poplar
      &&['house','urban','retail','industrial'].includes(s.arch?.family);
    const streetEntry=everyday?streetFront(s):null;
    for(const [index,rings] of s.polygons.entries()){
      const profile=s.shapes[index]?.roofProfile;
      roof(q,rings,s.roof,p[3],profile);
      if(s.arcade)roof(q,rings,s.base,0xe7d6ba);
      for(const ring of rings){
        const area=ring.slice(1).reduce((v,b,i)=>v+ring[i][0]*b[1]-b[0]*ring[i][1],0);
        const normal=(area>0?1:-1)*(ring===rings[0]?1:-1);
        for(let i=1;i<ring.length;i++){
          const a=ring[i-1],b=ring[i],hi=profile?.eave??s.roof;
          if(s.gate&&(a===s.gate.A||a===s.gate.C))continue;
          if(s.gate){campus(q,a,b,s.base,hi,normal,detail);continue;}
          if(s.id===1215373){financialCenter(q,a,b,s.base,hi,normal,detail);continue;}
          if(grandWall(q,a,b,s,hi,normal,detail))continue;
          if(isCenterFront(s,a,b)){centerChurchFront(q,a,b,s.base,hi,profile);continue;}
          if(s.id===1191443)trinityWall(q,a,b,s,hi,normal,detail);
          else if(everyday)streetFacade(q,a,b,s.base,hi,s,detail&&!compact,normal,a===streetEntry);
          else if(!s.poplar||!houseWall(q,a,b,s,hi,normal,detail,profile))facade(q,a,b,s.base,hi,s,detail,normal);
          if(profile){
            const points=[a,b],u=a[0]*profile.nx+a[1]*profile.nz,v=b[0]*profile.nx+b[1]*profile.nz;
            if((u-profile.mid)*(v-profile.mid)<0){
              const t=(profile.mid-u)/(v-u);
              points.splice(1,0,[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);
            }
            for(let k=1;k<points.length;k++){
              const A=points[k-1],B=points[k];
              const ya=roofHeight(profile,...A),yb=roofHeight(profile,...B);
              if(Math.max(ya,yb)<=hi+.001)continue;
              const v=[[A[0],hi,A[1]],[B[0],hi,B[1]],[B[0],yb,B[1]],[A[0],ya,A[1]]];
              if(ya<=hi+.001)v.push(v.shift());
              if(everyday&&s.id!==1191443)streetGable(q,v,s,a);
              else q.quad(v,s.id===1191443?0x936442:s.poplar?.wall??p[0]);
            }
          }
        }
      }
    }
  }
  return q.build();
}
