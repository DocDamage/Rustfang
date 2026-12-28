import {interiors as decorateCampus} from '../campus/interiors.js';
import {respond} from '../sports/parks/crowd.js';
import {parkPlay} from './park-play.js';
import {updateBoard} from '../sports/parks/signs.js';
import {parkDetail,parkSurfaces} from './park-surfaces.js';
import {terrainCells} from './stream-cells.js';
import {createRiverCast} from './river-cast.js';
import {installDisplays} from './river-displays.js';
import {clubCast} from './club-cast.js';
import {batchVenueCuts} from './venue-batch.js';
import { nightCast } from './vegas-cast.js';
import { nightInterior } from './vegas-night.js';
import {cutIndex} from './cut-index.js';
import {clubView} from './club-view.js';
import {fragmentSink,localFragmentSink} from './fragment-body.js';
import {clipFractures} from './fracture-clip.js';
import {cityMesh,subwayView} from './nyc.js';
import {summitView} from './corcovado-view.js';
import {griftShow,parkTrains} from './grift-show.js';
import {bridgeParts,updateLeaves} from './washington.js';
import {guardMesh} from './guardrails.js';
import { drawVegas } from './vegas-city.js';
import {tokyoView} from '../tokyo/view.js';
import {transitView} from './transit.js';
import { vegasView } from './vegas-view.js';
import {worldWreckMesh} from './world-wreck.js';
import { westHavenSigns } from './westhaven-signs.js';
import { upperView,updateUpperView } from './upper-view.js';
import { coastMesh,coastLabels } from './coast-view.js';
import { exitFrame } from './exit-signs.js';
import { WORLD_REACH as REACH } from '../../config/look.js';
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
import { indoorLight } from './exhibition-light.js';
import { memorialMesh } from './green.js';
// Bounded streaming of terrain and architecture. Geometry is built only near the camera and freed on departure.
import { DoubleSide, Group, Mesh, MeshLambertMaterial } from 'three';
import { createArenaAtlas } from '../arena/arena-atlas.js';
import { drawPiece } from '../arena/draw-piece.js';
import { createZoneView } from '../arena/zone-view.js';
import { inked } from '../ink/shared.js';
import { buildingMesh } from './architecture.js';
import { terrainTile, groundWindow } from './terrain.js';
import { attachOrthophoto, indexPhotoRoofs } from './orthophoto.js';
import { bridgeMesh } from './bridge-works.js';
import { timberTrees,timberDetail,timberPiece } from './timber-view.js';
import { gildedDetail,gildedPiece,gildedTrees } from './gilded-view.js';
import { mappedMarkMesh, treeMesh } from './dressing.js';


// At street level only stream interiors within sight of a door or a breach.
function roomInRange(r,eye,other,s){
  if(s?.here?.room===r)return true;
  const near=e=>{
    if(!e)return false;
    const [u,v]=r.camera.local(e.x,e.z);
    return Math.abs(u)<r.club.W+7 && v>-12 && v<2*r.club.D+7;
  };
  return near(eye)||near(other);
}
const distance=(eye,item)=>Math.hypot(Math.max(item.x-eye.x,0,eye.x-item.x-item.w),
  Math.max(item.z-eye.z,0,eye.z-item.z-item.l));
function free(root,shared){
  const maps=new Set();
  root.userData.released=true;
  root.traverse(o=>{
    if(o.isInstancedMesh)o.dispose();
    o.geometry?.dispose();
    if(o.material&&o.material!==shared){if(o.material.map)maps.add(o.material.map);o.material.dispose();}
  });
  for(const map of maps){
    map.dispose();
    // Release private canvas backing stores immediately during cross-city travel.
    if(map.userData.parkSurface)map.image.width=map.image.height=1;
  }
}
export function createWorldView(place,skins,world,quality){
  const root=new Group(),atlas=createArenaAtlas(),zones=createZoneView();
  let play=null,shortCourt=null,field=null;
  // Edgewood's back fence is between the baseline player and the lens.
  // Cull only that wire section during a match. The collider stays intact.
  function inShot(part){
    if(!shortCourt||part.kind!=='fence')return true;
    const a=shortCourt,c=Math.cos(a.yaw),s=Math.sin(a.yaw);
    const x=part.x-a.x,z=part.z-a.z,v=x*s+z*c;
    return !(v>0&&v<14&&Math.abs(x*c-z*s)<part.l*.5+3&&Math.abs(Math.cos(a.yaw-part.yaw))<.3);
  }
  const solid=inked(new MeshLambertMaterial({map:atlas,vertexColors:true,side:DoubleSide}));
  const rooms=[],content=new Group();root.add(content,zones.root);
  let riverCast=null,clubPlayers=null,cast=null,trains=null,transit=null,plan=null,areas=[],groups=new Map(),resident=new Map(),seen=0;
  let nearbyTerrain,damage=cutIndex();
  let panorama=null,CHUNK=200,child=null;
  const chunkKey=(x,z)=>Math.floor(x/CHUNK)+','+Math.floor(z/CHUNK);
  const dirty=new Set(), interiors=new WeakMap();
  function focused(s,eye,now){
    const a=s.here.room,room=interiors.get(a);
    if(!clubPlayers?.root.visible||!room?.parent||!room.parent.parent||plan!==world.place)return;
    let parent=room;
    while(parent&&parent!==root)parent=parent.parent;
    if(parent!==root)return;
    clubPlayers.update([a],eye,now,world,true);
    return {room,actors:clubPlayers.root};
  }
  const alive=o=>!o.ruin?.down&&!o.coastOwner?.ruin?.down&&!o.host?.ruin?.down;
  function groupAt(x,z){
    const k=chunkKey(x,z);
    if(!groups.has(k))groups.set(k,{key:k,x:Math.floor(x/CHUNK)*CHUNK,z:Math.floor(z/CHUNK)*CHUNK,
      w:CHUNK,l:CHUNK,structures:[],parts:[],trees:[],bridges:[],marks:[]});
    return groups.get(k);
  }
  function makeGroup(group,detail){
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
    else if((plan.nyc||plan.rio||plan.orlando)&&group.parts.some(p=>p.vegas))drawVegas(g,{structures:[],parts:group.parts.filter(p=>p.vegas)},detail);
    else if(theme==='vegas')vegasView(g,group.parts,detail);
    const palms=theme==='vegas'||theme==='gilded';
    const trees=theme==='timber'?timberTrees:palms?gildedTrees:treeMesh;
    const piece=theme==='timber'?timberPiece:theme==='gilded'?gildedPiece:part=>drawPiece(part);
    const extra=theme==='timber'?timberDetail:theme==='gilded'?gildedDetail:null;
    const geo=extra?.(group,plan,detail);
    if(geo)g.add(new Mesh(geo,solid));
    for(const site of group.upper??[])g.add(upperView(site,solid,world));
    if(group.whSigns&&detail)g.add(westHavenSigns(group.whSigns));
    if(group.coast&&typeof document!=='undefined'){
      parkSurfaces(g,group.coast);
      decorateCampus(g,group.coast,plan.colliders.land);
    }
    if(group.coast){
      g.add(new Mesh(coastMesh(plan.resort?group.coast.filter(a=>!a.bumper):group.coast,detail),solid));
      const labels=detail?group.coast:group.coast.filter(a=>a.bill?.parkGate);
      if(labels.length)g.add(coastLabels(labels));
    }
    if(detail&&plan.riverVenues&&group.coast)installDisplays(g,group.coast,world);
    if((plan.nyc||plan.resort||plan.rio)&&group.coast)griftShow(g,group.coast,detail,solid,world);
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
    else if(!plan.vegas&&group.structures.length)g.add(new Mesh(buildingMesh(group.structures,detail),solid));
    if(group.marks.length&&!plan.geo?.ortho)g.add(new Mesh(mappedMarkMesh(group.marks,plan.colliders.land),solid));
    for(const work of group.bridges)g.add(new Mesh(bridgeMesh(work),solid));
    if(group.trees.length){
      const near=!lowDetail&&detail&&(!(plan.extensionTiles||plan.rio)||group.trees.length<100);
      g.add(new Mesh(trees(group.trees,near),solid));
    }
    for(const part of group.parts){
      if(part.vegas)continue;
      const geo=piece(part,detail);if(geo)g.add(new Mesh(geo,solid));
    }
    // Damage and fragments use the parent map's frame even for NYC
    // batches built in their own local coordinates.
    if(plan.renderChild)g.position.set(plan.dx,0,plan.dz);
    const cuts=damage.query(g);
    if(cuts.length)clipFractures(g,cuts,false,fragmentSink(world));
    if(detail)for(const o of group.coast??[])if(o.club){
      const room=clubView(o);
      g.add(room);interiors.set(o,room);
      const strikes=o.ruin?.detailCuts;
      if(strikes?.length)clipFractures(room,strikes,false,fragmentSink(world));
      else if(cuts.length)clipFractures(room,cuts,false,fragmentSink(world));
      if(strikes?.length||cuts.length)batchVenueCuts(room);
    }
    if(plan.renderChild)g.position.set(0,0,0);
    g.traverse(o=>{if(o.isMesh){o.castShadow=detail;o.receiveShadow=true;}});
    if(group.parks&&typeof document!=='undefined'){
      g.userData.compactPark=quality?.step===3;
      g.userData.parkBoards=[];g.userData.crowds=[];
      for(const a of group.parks){
        const adjacent=field&&field!==a;
        const detailRoot=parkDetail(g,a,plan.colliders.land,adjacent);
        detailRoot?.traverse(o=>{if(o.userData.parkScore)g.userData.parkBoards.push(o);if(o.userData.pulse)g.userData.crowds.push(o);});
      }
    }
    return g;
  }
  function show(next){
    if(plan===next)return;
    if(child){
      root.remove(child.root);free(child.root,solid);child=null;
    }
    damage=cutIndex();
    CHUNK=next.nyc?90:next.rio?52:quality?.step===3&&(next.sound||next.vegas||next.geo)?80:200;
    if(panorama){root.remove(panorama);free(panorama,solid);panorama=null;}
    for(const item of resident.values())free(item.mesh,solid);
    resident.clear();content.clear();groups.clear();areas=[];plan=next;seen=0;dirty.clear();
    if(riverCast){root.remove(riverCast.root);free(riverCast.root,solid);riverCast=null;}
    if(clubPlayers){root.remove(clubPlayers.root);free(clubPlayers.root,solid);clubPlayers=null;}
    if(cast){root.remove(cast.root);free(cast.root,solid);cast=null;}
    if(trains){root.remove(trains);free(trains,solid);}
    trains=plan.nyc?subwayView(plan):plan.resort?parkTrains(plan,solid,world):plan.services?rioCars(plan,solid,world):null;
    if(trains)root.add(trains);
    if(transit){root.remove(transit.root);free(transit.root,solid);}
    const vehicles=plan.fleet??plan.transit;
    transit=vehicles?transitView(vehicles,!!(plan.nyc||plan.sound)):null;
    if(transit)root.add(transit.root);
    rooms.length=0;
    if(plan.blocks){
      if(!plan.rio&&!plan.nyc)for(const [id,x,z] of plan.blocks.centers)(groupAt(x,z).indices??=[]).push(id);
    }
    if(!plan.blocks||plan.sound)for(const s of plan.structures){
      if(s.sound)continue;
      if(s.fuelRoof||s.unhSport)continue;
      if(s.venue)rooms.push(s.venue.light);
      if(s.unhRooms)for(const r of s.unhRooms)rooms.push(r.light);
      if(s.hospital)rooms.push(...s.hospital.lights);
      if(s.hall||s.church)rooms.push(indoorLight(s));
      const a=s.shapes[0];groupAt(a.cx,a.cz).structures.push(s);
    }
    for(const site of plan.upperPublic??[])(groupAt(site.x,site.z).upper??=[]).push(site);
    for(const a of plan.sports??[]){
      // The connected NYC child owns its field geometry in local metres.
      if(plan.nycPlan?.sports.some(b=>b.host&&b.host===a.host))continue;
      (groupAt(a.x,a.z).parks??=[]).push(a);
    }
    for(const a of plan.coast??[]){
      // The stands must stream with their seats and spectators, even on a short draw distance.
      const center=a.parkCenter??a;
      (groupAt(center.x,center.z).coast??=[]).push(a);
      if(a.kind==='pavilion'&&!a.ruin?.down){
        a.reviewLight={x0:a.x-a.w/2,x1:a.x+a.w/2,z0:a.z-a.d/2,z1:a.z+a.d/2,
          y0:a.y-.2,y1:a.y+5.5,yaw:a.yaw};
        rooms.push(a.reviewLight);
      }
    }
    for(const a of plan.whSigns??[])(groupAt(a.x,a.z).whSigns??=[]).push(a);
    for(const part of plan.parts)groupAt(part.piece.x,part.piece.z).parts.push(part);
    for(const t of plan.trees)groupAt(t.x,t.z).trees.push(t);
    for(const b of plan.bridgeWorks??[])groupAt(b.x,b.z).bridges.push(b);
    for(const m of plan.streetMarks??[])groupAt(m.x,m.z).marks.push(m);
    for(const p of plan.fairHaven?.poles??[])(groupAt(p.x,p.z).poles??=[]).push(p);
    for(const s of plan.fairHaven?.signs??[])(groupAt(s.x,s.z).signs??=[]).push(s);
    for(const o of plan.edgewood?.parts??[])(groupAt(o.x,o.z).edgewood??=[]).push(o);
    for(const s of plan.fuel??[])(groupAt(s.x,s.z).fuel??=[]).push(s);
    for(const s of plan.interstate?.signs??[])(groupAt(s.x,s.z).exits??=[]).push(s);
    if(plan.pearlHarbor)groupAt(plan.pearlHarbor.x,plan.pearlHarbor.z).qBridge=plan.pearlHarbor;
    for(const r of plan.crossings?.guards??[])(groupAt(r.x,r.z).guards??=[]).push(r);
    for(const s of plan.interstate?.sections??[])(groupAt(s.x,s.z).freeway??=[]).push(s);
    for(const s of plan.corridors?.spans??[])(groupAt(s.x,s.z).spans??=[]).push(s);
    for(const j of plan.corridors?.junctions??[])if(j.poles.length)(groupAt(j.x,j.z).junctions??=[]).push(j);
    for(const s of plan.guides??[])(groupAt(s.x,s.z).guides??=[]).push(s);
    if(plan.unhSports)groupAt(plan.unhSports.x,plan.unhSports.z).unhSports=plan.unhSports;
    if(plan.unhEntry)groupAt(plan.unhEntry.x,plan.unhEntry.z).unhEntry=plan.unhEntry;
    if(plan.flea)groupAt(plan.flea.x,plan.flea.z).flea=plan.flea;
    if(plan.sundial)groupAt(plan.sundial.x,plan.sundial.z).sundial=plan.sundial;
    if(plan.geo){
      if(plan.chapelPark)groupAt(plan.chapelPark.x,plan.chapelPark.z).chapelPark=plan.chapelPark;
      if(plan.riverPark)groupAt(plan.riverPark.x,plan.riverPark.z).riverPark=plan.riverPark;
      if(plan.green)groupAt(plan.green.x,plan.green.z).memorial=plan.green;
      const photos=new Map((plan.geo.ortho?.tiles??[]).map(t=>[t.x+','+t.z,t]));
      for(const {meta,bytes} of plan.geo.cover)areas.push({key:'t'+meta.x+','+meta.z,
        x:-3400+meta.x*800-(meta.x>=9?400:0),z:-2700+meta.z*800-(meta.z>=7?200:0),w:meta.width,l:meta.height,
        cover:{meta,bytes},
        photo:photos.get(meta.x+','+meta.z)});
      if(plan.northAreas)areas.push(...plan.northAreas);
      if(photos.size)indexPhotoRoofs(areas,plan.structures);
    }else{
      const b=plan.colliders.bounds;
      for(const w of plan.timberWorks??[])(groupAt(w.x,w.z).timberWorks??=[]).push(w);
      for(const {x,z,rx,rz} of plan.colliders.land.lakes??[]){
        for(let u=x-rx-12;u<x+rx+12+CHUNK;u+=CHUNK)
          for(let v=z-rz-12;v<z+rz+12+CHUNK;v+=CHUNK)groupAt(u,v);
      }
      if(!plan.renderChild&&!plan.streamTerrain)for(let x=b.minX;x<b.maxX;x+=250)for(let z=b.minZ;z<b.maxZ;z+=250)
        areas.push({key:'t'+x+','+z,x,z,w:Math.min(250,b.maxX-x),l:Math.min(250,b.maxZ-z)});
    }
    nearbyTerrain=terrainCells(areas);
    zones.show(plan.zones);
    if(plan.renderChild)return;
    const start = world?.bout && world.hero ? world.hero.body : plan.spawn;
    update(start,[],0,0,-1,null,true);
  }
  function update(eye,points,dt,now,ridden,otherEye,first=false){
    zones.update(dt,now);
    if(plan.tokyo)return tokyoView(plan,content,resident,solid,free,eye,otherEye,first);
    if(world?.place===plan&&world.sports?.here&&!play){play=parkPlay();root.add(play.root);}
    play?.update(world?.sports,now-world?.time);
    const game=world?.sports?.match;
    // Several CT campus courts and indoor venues can share the same chunk.
    // While locked in a match, only that field needs its detailed crowd and signs.
    // Restore the whole block (including walk-in interiors) when the match ends.
    const nextField=quality?.step===3&&plan.unhSports&&plan.sports?.includes(game?.site)?game.site:null;
    if(nextField!==field){
      for(const [key,item] of resident){
        const a=item.area;
        if(a.parks?.includes(field)||a.parks?.includes(nextField)||
          (!field||!nextField)&&(a.parks||a.structures?.some(s=>s.unhRooms)))dirty.add(key);
      }
      field=nextField;
    }
    const court=plan.edgewood&&game?.kind==='pickleball'?game.site:null;
    if(court!==shortCourt){
      shortCourt=court;
      for(const [key,item] of resident)if(item.area?.edgewood)dirty.add(key);
    }
    if(plan.nycPlan){
      const c=plan.nycPlan;
      const eyes=[eye,otherEye].filter(Boolean).map(c.local).filter(b=>b.x<26500&&b.z> -17500);
      if(eyes.length){
        const fresh=!child;
        if(fresh){
          child=createWorldView(c,skins,world,quality);child.show(c);
          child.root.position.set(c.dx,0,c.dz);root.add(child.root);
        }
        child.root.visible=true;
        child.update(eyes[0],[],dt,now,ridden,eyes[1],fresh);
      }else if(child)child.root.visible=false;
    }
    const onPeak=plan.nyc?eye:plan.rio&&[eye,otherEye].find(e=>e&&(
      Math.hypot(e.x-24567,e.z-3555)<155||
      (e.y>65&&e.x>28900&&e.x<30200&&e.z>3200&&e.z<4100)));
    if(onPeak&&panorama&&Math.hypot(onPeak.x-panorama.userData.x,onPeak.z-panorama.userData.z)>(plan.nyc?155:215)){
      root.remove(panorama);free(panorama,solid);panorama=null;
    }
    if(onPeak&&!panorama){panorama=summitView(plan,onPeak.x,onPeak.z,quality?.step===3);root.add(panorama);}
    if(panorama)panorama.visible=!!onPeak;
    transit?.update(eye,otherEye);
    trains?.userData.sync();
    const range=plan.nyc?(plan.viewDistance??440):plan.rio?(plan.viewDistance??350):plan.vegas?490:plan.extensionTiles?Math.min(REACH,plan.viewDistance??380):REACH;
    // Reduce resident draw batches under sustained GPU pressure without
    // changing terrain scale, damage persistence or simulation distances.
    const low=quality?.step===3;
    const reach=low?Math.min(range,world?.sports?.match?Math.max(94,world.sports.match.h+25):195):range;
    const detailReach=plan.nyc?155:plan.rio?36:plan.extensionTiles?150:260;
    let visibleAreas=nearbyTerrain(eye,otherEye,reach);
    if(plan.streamTerrain){
      const tiles=new Map();
      for(const e of [eye,otherEye])if(e){
        for(let i=Math.floor((e.x-reach)/250);i<=Math.floor((e.x+reach)/250);i++)
          for(let j=Math.floor((e.z-reach)/250);j<=Math.floor((e.z+reach)/250);j++){
            if(plan.extensionTiles){plan.extensionTiles(tiles,i,j);continue;}
            const key='t'+i+','+j;
            tiles.set(key,{key,x:i*250,z:j*250,w:250,l:250,north:true,photo:plan.photoTile?.(i,j)});
          }
      }
      visibleAreas=[...visibleAreas,...tiles.values()];
    }
    // Damage changes only the owning chunks and adjoining terrain/shadow/roof tiles.
    const changes=plan.ruinChanges??[];
    for(;seen<changes.length;seen++){
      const {box:b,object}=changes[seen];
      damage.track(object.ruin);
      const overlap=a=>b.x1+55>=a.x&&b.x0-55<=a.x+a.w&&b.z1+55>=a.z&&b.z0-55<=a.z+a.l;
      for(const [key,item] of resident){
        const a=item.area;
        if(item.terrain){
          if(overlap(a)){
            dirty.add(key);
            // Ground deformation and road reconstruction still rebuild the tile.
            // Ordinary object damage only changes its projected shadow.
            if(!object.ruin||plan.vegas)item.rebuildGround=true;
          }
          continue;
        }
        if(overlap(a)||(a.whSigns??[]).some(s=>s.host===object)||a.structures?.includes(object)||
          a.coast?.includes(object)||a.upper?.includes(object)||a.parts?.includes(object)||
          a.trees?.includes(object))dirty.add(key);
      }
      if(object.ruin?.down){
        const lights=[...(object.hospital?.lights??[]),...(object.unhRooms??[]).map(r=>r.light),...(object.venue?
          [object.venue.light]:[]),...(object.reviewLight?[object.reviewLight]:[])];
        for(const light of lights){const i=rooms.indexOf(light);if(i>=0)rooms.splice(i,1);}
      }
    }
    for(const item of resident.values())if(item.area?.upper||item.mesh.userData.hasUpper)updateUpperView(item.mesh,world);
    const dist=b=>Math.hypot((b.x0+b.x1)*.5-eye.x,(b.z0+b.z1)*.5-eye.z);
    if(rooms.length>4)rooms.sort((a,b)=>dist(a)-dist(b));
    // Both split-screen passes share one scene. Keep a tile while either driver can see it.
    const nearest=otherEye ? area=>Math.min(distance(eye,area),distance(otherEye,area)) : area=>distance(eye,area);
    const desired=new Map();
    for(const area of visibleAreas)if(nearest(area)<reach)desired.set(area.key,{area,terrain:true});
    // Query only nearby cells in the municipal index, including both split-screen players.
    let candidates=groups;
    if(plan.nyc||plan.rio||plan.sound||groups.size>120){
      candidates=new Map();
      for(const e of [eye,otherEye])if(e)
        for(let i=Math.floor((e.x-reach)/CHUNK);i<=Math.floor((e.x+reach)/CHUNK);i++)
          for(let j=Math.floor((e.z-reach)/CHUNK);j<=Math.floor((e.z+reach)/CHUNK);j++){
            const key=i+','+j;
            if(plan.sound||(!plan.nyc&&!plan.rio)){if(groups.has(key))candidates.set(key,groups.get(key));continue;}
            // Reuse the map's spatial index instead of allocating 948k render entries at startup.
            const {xs,zs,index}=plan.nyc??plan.rio,x=i*CHUNK,z=j*CHUNK;
            const group=groupAt(x,z);
            if(!group.indices){
              group.indices=[];
              for(let u=Math.floor(x/100);u<=Math.floor((x+CHUNK)/100);u++)
                for(let v=Math.floor(z/100);v<=Math.floor((z+CHUNK)/100);v++)
                  for(const id of index.tiles.get(u*1000+v)??[]){
                    const prop=plan.nyc&&id>=xs.length?plan.nyc.furniture[id-xs.length]:null;
                    const X=prop?prop[0]:xs[id]/4,Z=prop?prop[1]:zs[id]/4;
                    if(Math.floor(X/100)===u&&Math.floor(Z/100)===v&&
                      Math.floor(X/CHUNK)===i&&Math.floor(Z/CHUNK)===j)group.indices.push(id);
                  }
            }
            candidates.set(key,group);
          }
    }
    for(const [key,group] of candidates){
      const d=nearest(group);
      if(d<reach)desired.set(key,{area:group,terrain:false,detail:!field&&d<(low?Math.min(58,detailReach):detailReach)});
    }
    if(plan.night&&typeof document!=='undefined')for(const r of plan.night.rooms){
      const key='night:'+r.club.title;
      const area={x:r.x-18,z:r.z-18,w:36,l:36};
      if(nearest(area)>(resident.has(key)?64:52))continue;
      const host=plan.blocks.get(r.index);
      if(low&&!host.ruin?.stage&&!host.detailCuts?.length&&!roomInRange(r,eye,otherEye,world?.clubs))continue;
      if(!host.ruin?.down)desired.set(key,{area,night:r});
    }
    for(const [key,item] of resident)if(!desired.has(key)){
      content.remove(item.mesh);free(item.mesh,solid);resident.delete(key);dirty.delete(key);
    }
    const sorted=[...desired].filter(([k,v])=>dirty.has(k)||!resident.has(k)||resident.get(k).detail!==v.detail)
      .sort((a,b)=>Number(dirty.has(b[0])&&!b[1].terrain)-Number(dirty.has(a[0])&&!a[1].terrain)||
        nearest(a[1].area)-nearest(b[1].area));
    // First load is complete. Later updates limit new mesh work each frame.
    for(const [key,item] of sorted.slice(0,first?sorted.length:3)){
      const old=resident.get(key);
      if(old?.terrain&&!old.rebuildGround&&old.mesh.material?.refreshShadow){
        old.mesh.material.refreshShadow();
        dirty.delete(key);
        continue;
      }
      if(old){content.remove(old.mesh);free(old.mesh,solid);}
      const scarred=plan.vegas&&item.terrain&&plan.colliders.land.scars.get(item.area.x,item.area.z).length;
      const step=plan.resort?2:plan.vegas?(scarred?2.5:10):item.area.cover||item.area.north?4:5;
      const mesh=item.night?nightInterior(item.night):item.terrain?terrainTile(plan,item.area,step,low):makeGroup(item.area,item.detail);
      if(item.night){
        interiors.set(item.night,mesh);
        const cuts=damage.query(mesh);
        if(cuts.length){clipFractures(mesh,cuts,false,fragmentSink(world));batchVenueCuts(mesh);}
      }
      if(item.terrain&&item.area.photo)attachOrthophoto(mesh,item.area,low);
      content.add(mesh);resident.set(key,{mesh,step,detail:item.detail,area:item.area,terrain:item.terrain});dirty.delete(key);
    }
    for(const {mesh} of resident.values())if(mesh.userData.parkBoards){
      for(const crowd of mesh.userData.crowds)respond(crowd,world?.sports,now);
      for(const board of mesh.userData.parkBoards)updateBoard(board,game);
    }
    for(const item of resident.values())if(item.terrain&&(item.area.cover||item.area.north))
      groundWindow(item.mesh.geometry,item.area,item.step,eye,otherEye,low?reach:0);
    if(world?.clubs&&world.place===plan&&skins?.layerOf&&typeof document!=='undefined'){
      const near=world.clubs.rooms.filter(a=>(!a.camera||resident.has('night:'+a.club.title)||world.clubs.here?.room===a)&&
        (Math.hypot(eye.x-a.x,eye.z-a.z)<69||(otherEye&&Math.hypot(otherEye.x-a.x,otherEye.z-a.z)<69)));
      if(!clubPlayers&&near.length){clubPlayers=clubCast(skins,world.clubs.rooms);root.add(clubPlayers.root);}
      clubPlayers?.update(near,eye,now,world);
    }
    if(plan.night&&skins?.layerOf&&typeof document!=='undefined'){
      if(!cast&&plan.night.rooms.some(r=>resident.has('night:'+r.club.title))){
        cast=nightCast(plan,skins);root.add(cast.root);
      }
      cast?.update(resident,now);
    }
    if(plan.riverVenues&&world?.place===plan&&skins?.layerOf&&typeof document!=="undefined"){
      if(world.river?.room&&!riverCast){riverCast=createRiverCast(skins);root.add(riverCast.root);}
      riverCast?.update(world.river,eye,world.time);
    }
    if(plan.coco)for(const item of resident.values())item.mesh.userData.waterTick?.(world?.coco,now);
    if(plan.riverVenues)for(const item of resident.values())item.mesh.userData.riverTick?.();
    if(plan.resort)for(const item of resident.values())item.mesh.userData.showtime?.(now);
    if(plan.washington)for(const item of resident.values())if(item.mesh.userData.leaves)updateLeaves(item.mesh);
  }
  function releaseStream(){
    if(!plan?.tokyo)return;
    for(const item of resident.values())free(item.mesh,solid);
    resident.clear();content.clear();plan=null;
  }
  return {root,show,update,rooms,focused,releaseStream};
}

function rioCars(plan,solid,world){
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
}
