// Keep OSM node identities in projected metres, including T junctions in the middle of a way.
// Clipping is done on each texture tile. Truncating a polyline at the boundary can sever a street.
import { eastWays,eastSpans,eastStreets } from './east-shore.js';
import { mapInterstate } from './interstate.js';
import { universityWays,universitySigns } from './university.js';
import { addBlock } from '../../physics/colliders.js';
import { openGround } from '../world/plan.js';
import { southSpans } from './south-spans.js';

const mainRoutes=['Ella T. Grasso Boulevard','Boston Post Road','Campbell Avenue','First Avenue','Columbus Avenue',
  'Woodward Avenue','Townsend Avenue','Dixwell Avenue','Whalley Avenue','Sherman Parkway','Shelton Avenue',
    'Winchester Avenue','Bassett Street','Lighthouse Road','Fort Hale Road','Ocean Avenue',
    'Captain Thomas Boulevard','Beach Street','Park Street','Benham Hill Road','Jones Hill Road','Platt Avenue',
    'West Spring Street','Main Street'];
const majors=['motorway','trunk','primary','secondary','tertiary'];
const cell=(x,z)=>Math.floor(x/50)*512+Math.floor(z/50);
function dimensions(t){
  const rank=mainRoutes.indexOf(t.name),main=rank!==-1;
  const link=t.highway.endsWith('_link'),one=t.oneway==='yes'||t.oneway==='-1';
  const fast=t.highway==='motorway',major=majors.includes(t.highway);
  const lanes=Number(t.lanes)||(fast?3:one?1:rank===0||rank===1?4:2);
  const typical=lanes*3.24+(fast?3.3:major?2.07:link?1.53:one?2.52:1.15);
  const minor=['footway','path','cycleway','pedestrian','track'].includes(t.highway);
  const namedWidth=parseFloat(t.width);
  const width=t.campusWidth??(Number.isFinite(namedWidth)&&namedWidth>=1&&namedWidth<=24?namedWidth:minor?
    (t.highway==='cycleway'?2.8:t.highway==='track'?3.5:2.1):t.highway==='service'?5.76:typical);
  return {width,one,lanes,main,fast,major,link,minor};
}
function laneIndex(roads){
  const grid=new Map();
  for(const {g,width} of roads)for(let i=1;i<g.length;i++){
    const [x,z]=g[i-1],[X,Z]=g[i],dx=X-x,dz=Z-z,d=dx*dx+dz*dz;
    if(d<.0001)continue;
    const r=width*.5+.59,s={x,z,dx,dz,d,r};
    for(let u=Math.floor((Math.min(x,X)-r)/50);u<=Math.floor((Math.max(x,X)+r)/50);u++){
      for(let v=Math.floor((Math.min(z,Z)-r)/50);v<=Math.floor((Math.max(z,Z)+r)/50);v++){
        const k=u*512+v;
        if(!grid.has(k))grid.set(k,[]);
        grid.get(k).push(s);
      }
    }
  }
  return (x,z)=>{
    const local=grid.get(cell(x,z));
    if(local)for(const s of local){
      const u=x-s.x,v=z-s.z,t=Math.max(0,Math.min(1,(u*s.dx+v*s.dz)/s.d));
      if((u-t*s.dx)**2+(v-t*s.dz)**2<s.r*s.r)return true;
    }
    return false;
  };
}
export function mapCorridors(plan){
  const {roads:original,points}=plan.geo.south,{colliders}=plan;
  const network=original.slice();
  if(plan.geo.campus){
    const ids=new Set(network.map(r=>r[0]));
    for(const w of plan.geo.campus.ways){
      const h=w[1].highway;
      if(!ids.has(w[0])&&h&&!['footway','path','pedestrian','service','track'].includes(h))network.push(w);
    }
    network.push(...universityWays(plan));
  }
  const extra=plan.geo.interstate,ids=new Set(network.map(w=>w[0])),approaches=new Set();
  if(extra){
    for(const w of extra.roads){
      if(!ids.has(w[0]))network.push(w);
      approaches.add(w[0]);
    }
    const existing=new Set(network.map(w=>w[0]));
    for(const [id,t,p] of extra.ways){
      if(!existing.has(id))network.push([id,t,p.map(([x,z])=>[x,z])]);
    }
  }
  const east=eastWays(plan,network);
  const expanded=new Set(),seen=new Set(network.map(w=>w[0]));
  const add=w=>{expanded.add(w[0]);if(!seen.has(w[0])){network.push(w);seen.add(w[0]);}};
  for(const segment of [plan.geo.north,plan.geo.point,plan.geo.wh])for(const w of segment?.roads??[])add(w);
  if(plan.geo.north)for(const f of plan.geo.osm.features){
    const t=f.tags,g=f.geometry;
    if(t.highway&&g?.length>1&&!['path','footway','steps','cycleway','pedestrian','track'].includes(t.highway)&&
      (['Dixwell Avenue','Whalley Avenue','Sherman Parkway'].includes(t.name)||
       g.some(([x,z])=>x>=-2600&&x<=600&&z<=-1350&&z>=-3500)))add([f.id,t,g]);
  }
  const medical=new Set();
  if(plan.geo.medical){
    const ids=new Set(network.map(r=>r[0]));
    for(const [id,t,g] of plan.geo.medical){
      if(t.highway==='traffic_signals')continue;
      medical.add(id);
      if(!ids.has(id))network.push([id,{...t,medical:true},g]);
    }
  }
  const decks=new Set(extra?.ways.map(w=>w[0]));
  const roads=[],nodes=new Map(),junctions=[],signals=new Set();
  const spans=[...southSpans(plan,network),...eastSpans(plan,network)];
  const lights=[...points,...(plan.geo.medical??[]),...(plan.geo.east?.points??[]),...(extra?.points??[]),
    ...(plan.geo.north?.points??[]),...(plan.geo.point?.points??[]),...(plan.geo.wh?.points??[])];
  for(const [,t,g] of lights)if(t.highway==='traffic_signals')signals.add(String(g[0]));
  const primary=new Set();
  for(const [,t,g] of network)if(mainRoutes.includes(t.name))for(const p of g)primary.add(String(p));
  const explicit=id=>medical.has(id)||approaches.has(id)||east.has(id)||expanded.has(id);
  const names=new Set(['Alling Street','Dana Street','Kimberly Avenue','Congress Avenue','Elm Street']);
  for(const [,t,g] of network)if(g.some(p=>primary.has(String(p)))&&t.name)names.add(t.name);
  for(const [id,t,g] of network){
    if(g.length<2)continue;
    const style=dimensions(t);
    // West Haven's Main Street is the through route. East Haven has a separate street of the same name.
    if(t.name==='Main Street'&&g.every(([x])=>x>0))style.main=false;
    if(!explicit(id)&&!style.main&&!names.has(t.name)&&!g.some(p=>primary.has(String(p)))&&!style.link&&!style.fast&&
      !g.some(([x,z])=>x< -2500||z>2025))continue;
    const xs=g.map(p=>p[0]),zs=g.map(p=>p[1]);
    const road={id,t,g,...style,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)};
    road.overpass=decks.has(id);
    roads.push(road);
    if(!t.name||style.fast||style.minor)continue;
    for(let i=0;i<g.length;i++){
      const [x,z]=g[i],key=String(g[i]);
      if(plan.geo.wh){
        if(x<=-9790||x>=4990||z>=8290||z<=-3490)continue;
      }else{
        if(x<=-5790||x>=4990||z>=(plan.geo.point?7490:6690)||z<=(plan.geo.north?-3490:-2690)||x< -4190&&(z<510||z>=
          3490))continue;
        if(x< -1000&&z>=5090||x>=3390&&z>=2690)continue;
      }
      if(!nodes.has(key))nodes.set(key,[]);
      nodes.get(key).push({road,i});
    }
  }
  const inRoad=laneIndex(roads);
  for(const [key,arms] of nodes){
    const {road:r,i}=arms.find(e=>e.road.main)??arms.find(e=>e.road.major)??arms[0];
    const cross=arms.find(e=>e.road.t.name!==r.t.name)?.road;
    const signal=signals.has(key)||cross?.t.name==='Pruden Street';
    if(!cross||!r.main&&!signal&&!explicit(r.id)&&!names.has(r.t.name))continue;
    const [x,z]=r.g[i],a=r.g[Math.max(0,i-1)],b=r.g[Math.min(i+1,r.g.length-1)];
    const dist=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(dist<.01)continue;
    const dx=(b[0]-a[0])/dist,dz=(b[1]-a[1])/dist,poles=[];
    const along=cross.width/2+1.73,offset=r.width/2+1.31;
    for(const side of [1,-1]){
      for(let n=0;n<11;n++){
        const u=x+side*(dx*(along+n)-dz*offset),v=z+side*(dz*(along+n)+dx*offset);
        if(inRoad(u,v)||!openGround(plan,u,v,.37))continue;
        const y=colliders.land.heightAt(u,v);
        const pole={x:u,z:v,y,side};poles.push(pole);
        const shape=addBlock(colliders,{x:u,z:v,hx:.13,hz:.13,y0:y-.27,y1:y+(signal?7.12:3.37)});
        (plan.destructibleFixtures??=[]).push({object:pole,shapes:[shape]});
        break;
      }
      if(!signal&&poles.length)break;
    }
    junctions.push({x,z,dx,dz,signal,poles,width:r.width,along,main:r.t.name,side:cross.t.name});
  }
  const onStreet=laneIndex(roads.filter(r=>!r.fast&&!r.minor&&r.t.highway!=='motorway_link'));
  plan.corridors={roads,junctions,inRoad,spans,onStreet};
  eastStreets(plan);
  mapInterstate(plan);
  if(plan.university)universitySigns(plan);
  interstateSigns(plan);
}

// Southbound approach to Exit 44. Highway ramps are tagged New London and New York City in OSM.
function interstateSigns(plan){
  const {land}=plan.colliders,items=[];
  for(const [a,b,yaw,turn,title,subtitle] of [
    [-1694.23,2643.3,Math.PI+.276,1,'SOUTH','New York'],
    [-1645.36,2720.3,Math.PI+.20,-1,'NORTH','New London'],
  ]){
    const before=plan.colliders.list.length;
    const y=land.heightAt(a,b),site={x:a,z:b,yaw,y,title,subtitle,turn,route:true};
    for(const side of [-1,1]){
      const x=a+side*1.82*Math.cos(yaw),z=b-side*1.82*Math.sin(yaw);
      addBlock(plan.colliders,{x,z,hx:.08,hz:.08,y0:y-1.2,y1:y+4.6,yaw});
    }
    addBlock(plan.colliders,{x:a,z:b,hx:2.46,hz:.096,y0:y+2.17,y1:y+4.63,yaw});
    items.push(site);(plan.destructibleFixtures??=[]).push({object:site,shapes:plan.colliders.list.slice(before)});
  }
  plan.guides=[...items,...(plan.university?.markers??[])];
}
