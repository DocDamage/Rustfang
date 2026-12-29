import {interiors as decorateCampus} from '../campus/interiors.js';
import {parkDetail,parkSurfaces} from './park-surfaces.js';
import {installDisplays} from './river-displays.js';
import {batchVenueCuts} from './venue-batch.js';
import {clubView} from './club-view.js';
import {fragmentSink,localFragmentSink} from './fragment-body.js';
import {clipFractures} from './fracture-clip.js';
import { cityMesh } from './nyc.js';
import { griftShow } from './grift-show.js';
import { bridgeParts } from './washington.js';
import {guardMesh} from './guardrails.js';
import { drawVegas } from './vegas-city.js';
import { vegasView } from './vegas-view.js';
import {worldWreckMesh} from './world-wreck.js';
import {evergreen,plantFirs} from './conifers.js';
import {isResortPalm,plantPalms,resortPalm} from './palms.js';
import {foliage,leafDepth} from './foliage.js';
import { westHavenSigns } from './westhaven-signs.js';
import { upperView } from './upper-view.js';
import { coastMesh,coastLabels } from './coast-view.js';
import { exitFrame } from './exit-signs.js';
import { pearlHarborMesh } from './q-bridge.js';
import { hospitalView } from './yale-halls.js';
import { freewayMesh } from './freeway.js';
import { satelliteSigns } from './yale-signs.js';
import { yaleYorkSigns } from './yale-york.js';
import { unhSportsMesh } from './unh-sports.js';
import { guides } from './wayfinding.js';
import { unhEntryMesh,unhEntrySigns } from './unh-entry.js';
import { fuelMesh } from './fuel.js';
import { spanMesh } from './south-spans.js';
import { southSigns } from './south-signs.js';
import { fleaMesh,fleaSigns } from './flea.js';
import { venueView } from './venue-view.js';
import { sundialMesh } from './sundial.js';
import { edgewoodMesh } from './edgewood.js';
import { woosterSigns } from './wooster.js';
import { chapelParkMesh } from './chapel-park.js';
import { poplarSigns,serviceMesh } from './poplar-view.js';
import { riverParkMesh } from './river-park.js';
import { memorialMesh } from './green.js';
import { Group, Mesh } from 'three';
import { drawPiece } from '../arena/draw-piece.js';
import { buildingMesh } from './architecture.js';
import { bridgeMesh } from './bridge-works.js';
import { timberDetail,timberPiece } from './timber-view.js';
import { gildedDetail,gildedPiece } from './gilded-view.js';
import { mappedMarkMesh, treeMesh } from './dressing.js';

const alive=o=>!o.ruin?.down&&!o.coastOwner?.ruin?.down&&!o.host?.ruin?.down;

export function makeGroup(group,detail,{plan,quality,solid,streetSolid,world,damage,interiors,field,inShot,
  previous,palmDistance}){
  if(group.indices)group={...group,structures:group.structures.concat(group.indices.map(plan.blocks.get))};
  // Damage lives in match coordinates. The child renders local geometry,
  // including breached walls and rubble, under a translated parent.
  const view=o=>{
    if(!plan.renderChild||!o.ruin?.stage&&!o.proxy?.shell&&!o.ruin?.cuts)return o;
    const local=q=>({...q,x:q.x-plan.dx,z:q.z-plan.dz});
    const ruin={...o.ruin,debris:o.ruin.debris.map(local),cuts:o.ruin.cuts?.map(local)};
    if(!o.proxy?.shell)return {...o,ruin};
    const {walls,breaks,eave}=o.proxy;
    const pt=([x,z])=>[x-plan.dx,z-plan.dz];
    return {...o,ruin,shell:true,eave,breaks:breaks.map(local),
      walls:walls.map(w=>({...w,a:pt(w.a),b:pt(w.b)}))};
  };
  if(plan.renderChild){
    group={...group};
    for(const k of ['structures','parts','trees','coast'])if(group[k])group[k]=group[k].map(view);
  }
  const original=group;
  group={...group};
  for(const key of ['structures','parts','trees','coast','upper','whSigns','fuel','bridges','freeway','spans',
    'poles','signs','guides','exits','edgewood'])if(group[key])group[key]=group[key].filter(alive);
  for(const key of ['unhSports','unhEntry','flea','sundial','chapelPark','riverPark','memorial',
    'qBridge'])if(group[key]&&!alive(group[key]))group[key]=null;
  const g=new Group(),theme=plan.stage.theme,lowDetail=quality?.step===3;
  const wrecks=[...original.structures,...original.parts,...original.trees,...(original.coast??[]),
    ...(original.upper??[]),...(original.fuel??[]),...original.bridges,...(original.freeway??[]),
    ...(original.spans??[]),...(original.timberWorks??[])];
  if(wrecks.some(o=>o.ruin?.stage||o.shell))g.add(new Mesh(worldWreckMesh(wrecks,detail),solid));
  if(plan.vegas)drawVegas(g,group,detail,lowDetail);
  else if((plan.nyc||plan.rio||plan.orlando)&&group.parts.some(p=>p.vegas))drawVegas(g,
    {structures:[],parts:group.parts.filter(p=>p.vegas)},detail);
  else if(theme==='vegas')vegasView(g,group.parts,detail);
  const piece=theme==='timber'?timberPiece:theme==='gilded'?gildedPiece:part=>drawPiece(part);
  const extra=theme==='timber'?timberDetail:theme==='gilded'?gildedDetail:null;
  const geo=extra?.(group,plan,detail);
  if(geo)g.add(new Mesh(geo,solid));
  for(const site of group.upper??[])g.add(upperView(site,solid,world));
  if(group.whSigns&&detail){
    const items=group.whSigns,prior=previous?.userData.tenantSigns;
    const keep=prior?.clean&&prior.items.length===items.length&&prior.items.every((s,i)=>s===items[i])
      &&!damage.query(prior.node).length;
    const node=keep?prior.node:westHavenSigns(items);
    g.userData.tenantSigns={items,node,clean:true};
    g.add(node);
  }
  if(group.coast&&typeof document!=='undefined'){
    parkSurfaces(g,group.coast);
    decorateCampus(g,group.coast,plan.colliders.land);
  }
  const resortPalms=plan.resort?group.coast?.filter(isResortPalm):null;
  if(group.coast){
    const coast=plan.resort?group.coast.filter(a=>!a.bumper&&!isResortPalm(a)):group.coast;
    g.add(new Mesh(coastMesh(coast,detail),solid));
    const labels=detail?group.coast:group.coast.filter(a=>a.bill?.parkGate);
    if(labels.length)g.add(coastLabels(labels));
  }
  if(detail&&plan.riverVenues&&group.coast)installDisplays(g,group.coast,world);
  if((plan.nyc||plan.resort||plan.rio)&&group.coast)griftShow(g,group.coast,detail,solid,world,!!plan.resort);
  if(group.poles)g.add(new Mesh(serviceMesh(group.poles,detail),solid));
  if(group.signs)poplarSigns(g,group.signs,solid,detail);
  for(const s of group.fuel??[])g.add(new Mesh(fuelMesh(s,detail),solid));
  if(group.guards)g.add(new Mesh(guardMesh(group.guards,plan.colliders.land,detail),solid));
  if(group.freeway){
    const fixed=bridgeParts(g,group.freeway,detail,solid,world);
    if(fixed.length)g.add(new Mesh(freewayMesh(fixed,detail),solid));
  }
  if(group.qBridge)g.add(new Mesh(pearlHarborMesh(group.qBridge,detail),solid));
  for(const s of group.exits??[])if(!s.host?.ruin?.down)g.add(exitFrame(s));
  for(const s of group.spans??[])g.add(new Mesh(spanMesh(s,detail),solid));
  if(group.junctions)g.add(southSigns(group.junctions.map(j=>({...j,poles:j.poles.filter(alive)})),detail));
  if(group.guides)g.add(guides(group.guides));
  if(group.unhSports)g.add(new Mesh(unhSportsMesh(group.unhSports,detail&&!lowDetail),solid));
  if(group.unhEntry){
    g.add(new Mesh(unhEntryMesh(group.unhEntry,detail),solid));
    if(detail)g.add(unhEntrySigns(group.unhEntry));
  }
  if(group.flea){
    g.add(new Mesh(fleaMesh(group.flea,detail),solid));
    if(detail)g.add(fleaSigns(group.flea));
  }
  if(group.sundial)g.add(new Mesh(sundialMesh(group.sundial,detail),solid));
  if(group.edgewood)g.add(new Mesh(edgewoodMesh(group.edgewood.filter(inShot),detail),solid));
  if(group.chapelPark)g.add(new Mesh(chapelParkMesh(group.chapelPark,detail),solid));
  if(group.riverPark)g.add(new Mesh(riverParkMesh(group.riverPark,detail),solid));
  if(group.memorial)g.add(new Mesh(memorialMesh(group.memorial,detail),solid));
  if(!plan.vegas&&detail&&group.structures.length){
    for(const s of group.structures)if(s.hospital)g.add(hospitalView(s.hospital));
    for(const s of group.structures)if(s.venue)g.add(venueView(s.venue));
    if(!field)for(const s of group.structures)for(const r of s.unhRooms??[])g.add(venueView(r));
    const care=satelliteSigns(group.structures);
    if(care)g.add(care);
    const panels=yaleYorkSigns(group.structures);
    if(panels)g.add(panels);
    const signs=woosterSigns(group.structures);
    if(signs)g.add(signs);
  }
  if(plan.nyc&&group.structures.length)cityMesh(g,group.structures,detail,lowDetail);
  else if(!plan.vegas&&group.structures.length){
    const street=theme==='elm';
    const buildings=buildingMesh(group.structures,detail,{street,compact:lowDetail});
    g.add(new Mesh(buildings,street?streetSolid():solid));
  }
  if(group.marks.length&&!plan.geo?.ortho)g.add(new Mesh(mappedMarkMesh(group.marks,plan.colliders.land),solid));
  for(const work of group.bridges)g.add(new Mesh(bridgeMesh(work),solid));
  const firs=group.trees.filter(evergreen);
  const palms=group.trees.filter(t=>t.kind==='palm'),rest=group.trees.filter(t=>t.kind!=='palm'&&!evergreen(t));
  if(resortPalms?.length)palms.push(...resortPalms.map(resortPalm));
  if(rest.length){
    const near=!lowDetail&&detail&&(!(plan.extensionTiles||plan.rio)||group.trees.length<100);
    const canopy=new Mesh(treeMesh(rest,near),foliage);
    canopy.customDepthMaterial=leafDepth;
    g.add(canopy);
  }
  for(const part of group.parts){
    if(part.vegas)continue;
    const geo=piece(part,detail);if(geo)g.add(new Mesh(geo,solid));
  }
  // Damage and fragments use the parent map's frame even for NYC
  // batches built in their own local coordinates.
  if(plan.renderChild)g.position.set(plan.dx,0,plan.dz);
  const cuts=damage.query(g);
  if(cuts.length){
    if(g.userData.tenantSigns)g.userData.tenantSigns.clean=false;
    clipFractures(g,cuts,false,fragmentSink(world));
  }
  if(detail)for(const o of group.coast??[])if(o.club){
    const room=clubView(o);
    g.add(room);interiors.set(o,room);
    const strikes=o.ruin?.detailCuts;
    if(strikes?.length)clipFractures(room,strikes,false,fragmentSink(world));
    else if(cuts.length)clipFractures(room,cuts,false,fragmentSink(world));
    if(strikes?.length||cuts.length)batchVenueCuts(room);
  }
  if(plan.renderChild)g.position.set(0,0,0);
  // Trees fall as units. Keep the shared meshes out of the building fracture pass.
  if(firs.length)plantFirs(g,firs,detail);
  if(palms.length)plantPalms(g,palms,detail,quality?.step??0,palmDistance);
  g.traverse(o=>{if(o.isMesh){o.castShadow=detail;o.receiveShadow=true;}});
  if(group.parks&&typeof document!=='undefined'){
    g.userData.compactPark=quality?.step===3;
    g.userData.parkBoards=[];g.userData.crowds=[];
    for(const a of group.parks){
      const adjacent=field&&field!==a;
      const detailRoot=parkDetail(g,a,plan.colliders.land,adjacent);
      detailRoot?.traverse(o=>{
        if(o.userData.parkScore)g.userData.parkBoards.push(o);
        if(o.userData.pulse)g.userData.crowds.push(o);
      });
    }
  }
  return g;
}

export function rioCars(plan,solid,world){
  const root=new Group();
  const cars=plan.services.map(({car})=>{
    const g=new Group();
    g.add(new Mesh(coastMesh([car],true),solid));
    griftShow(g,[car],true,solid,world);
    root.add(g);
    let applied=0;
    return ()=>{
      g.position.set(car.shape.cx,car.shape.maxY,car.shape.cz);
      g.rotation.y=car.yaw;
      const cuts=car.shape.cuts;
      if(cuts?.length>applied){
        const h=(car.shape.maxY-car.shape.minY)/2;
        clipFractures(g,cuts.slice(applied).map(q=>({...q,y0:q.y0-h,y1:q.y1-h,
          hx:q.hx+.12,hz:q.hz+.12})),true,localFragmentSink(world));
        applied=cuts.length;
      }
      g.visible=!car.ruin?.down;
    };
  });
  root.userData.sync=()=>cars.forEach(sync=>sync());
  return root;
}
