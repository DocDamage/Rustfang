import {newYork} from '../sports/grounds.js';
import {installParks,sportStarts,ballparkParcels} from '../sports/map.js';
import {venueParcels} from '../crossroads/ny-clubs.js';
import {commuterRail} from './commuter.js';
import {traffic} from '../vegas/traffic.js';
import {terminal,railways} from './terminal.js';
import {bridgeLevel,crossings} from './crossings.js';
import {nycData,streamNYC,ground} from './atlas.js';
import {createWorldPlan,setCombatSites,nearestOpen,openGround} from '../world/plan.js';
import {decks} from '../vegas/decks.js';
import {tunnels,viaducts} from '../rio/tunnels.js';
import {landmarks} from './landmarks.js';
import {square,parks,streetLife} from './square.js';
import {subway} from './subway.js';

export const nycStarts=[
  ['New York City · Times Square',-34,4],['NYC · Duffy Square',3,-99],
  ['NYC · Times Sq–42 St',-105,201],['NYC · Empire State Building',-21,1021],
  ['NYC · One World Trade Center',-2322,5019],['NYC · Liberty Island',-4981,7671],
  ['NYC · Grand Central Terminal',645,664],['NYC · Penn Station',-707,822],
  ['NYC · Bryant Park',129,489],['NYC · Central Park',1024,-1122],
  ['NYC · Harlem',3347,-5537],['NYC · SoHo',-1151,3900],['NYC · Chinatown',-940,4609],
  ['NYC · Tribeca',-2043,4733],['NYC · Wall Street',-2186,5674],
  ['Brooklyn · DUMBO',-369,6074],['Brooklyn · Williamsburg',2677,4817],
  ['Brooklyn · Barclays Center',856,8329],['Brooklyn · Coney Island',-661,20154],
  ['Queens · Astoria',4632,-1558],['Queens · Flushing',14159,-839],['Queens · Bayside',17566,-1180],
  ['Bronx · Fordham',7307,-11249],['Bronx · Hunts Point',8531,-6068],
  ['Staten Island · St. George',-7602,12700],['Staten Island · Richmond',-12944,20477],
  ['NYC · Grand Central Madison',817,315],['NYC · Metro-North',682,555],
  ['Queens · Jamaica Station',14926,6469],['Brooklyn · Atlantic Terminal',800,8262],
  ...newYork.map(a=>[a.name,a.x,a.z])
];
export function nycWorld(name=nycStarts[0][0],linked=false){
  const atlas=nycData(),land=ground(atlas),data=ballparkParcels(linked?venueParcels(atlas,land):atlas);
  const p=createWorldPlan(name,'nyc','nyc',{minX:-25980,minZ:-18980,maxX:25980,maxZ:30980},land);
  p.nyc=data;p.streamTerrain=true;p.coast=[];p.roads=data.roads;
  tunnels(p);streamNYC(p);
  landmarks(p);terminal(p);railways(p);square(p);streetLife(p);parks(p);subway(p);
  p.bridgeLevel=bridgeLevel;
  decks(p,p.roads.filter(r=>r.flag===1).map(r=>({...r,layer:Math.max(1,r.layer)})));
  viaducts(p);crossings(p);
  commuterRail(p);
  installParks(p,true);
  p.districts=nycStarts.map(([name,x,z])=>({name,x,z}));
  const ordered=p.districts.slice().sort((a,b)=>Number(b.name===name)-Number(a.name===name));
  setCombatSites(p,ordered.map(d=>[d.x,d.z,grid(p,d)]));
  p.plan.startDistricts=[p.plan.starts];
  sportStarts(p,name);
  p.blocks.trim(true);
  p.fleet=traffic(p);
  return p;
}
// Aim each start along a clear lane. Nearest dry ground alone leaves the front
// of a long car wedged against the Penn Station or ferry terminal walls.
export function grid(p,d){
  const out=[];
  for(let j=0;j<160&&out.length<6;j++){
    const r=j?16+7*Math.sqrt(j):0,a=j*2.39996;
    const spot=nearestOpen(p,d.x+Math.sin(a)*r,d.z+Math.cos(a)*r,3.1,j?28:160);
    if(!spot)continue;
    const [x,z]=spot;
    if(out.some(([u,v])=>Math.hypot(u-x,v-z)<12))continue;
    let length=0,yaw=0;
    for(let i=0;i<24;i++){
      const angle=-.506+i*Math.PI/12;
      let distance=0;
      for(let t=2;t<=18;t+=2){
        if(!openGround(p,x+t*Math.sin(angle),z+t*Math.cos(angle),2.2))break;
        distance=t;
      }
      if(distance>length){length=distance;yaw=angle;}
      if(length===18)break;
    }
    if(length>=8)out.push([x,z,yaw]);
  }
  if(out.length!==6)throw Error('Missing NYC spawn lane at '+d.name);
  return out;
}
