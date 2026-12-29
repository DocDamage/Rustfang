import {respond} from '../sports/parks/crowd.js';
import {parkPlay} from './park-play.js';
import {updateBoard} from '../sports/parks/signs.js';
import {createRiverCast} from './river-cast.js';
import {clubCast} from './club-cast.js';
import {batchVenueCuts} from './venue-batch.js';
import { nightCast } from './vegas-cast.js';
import { nightInterior } from './vegas-night.js';
import {cutIndex} from './cut-index.js';
import { fragmentSink } from './fragment-body.js';
import {clipFractures} from './fracture-clip.js';
import { subwayView } from './nyc.js';
import {summitView} from './corcovado-view.js';
import { parkTrains } from './grift-show.js';
import { updateLeaves } from './washington.js';
import {tokyoView} from '../tokyo/view.js';
import {transitView} from './transit.js';
import { updateUpperView } from './upper-view.js';
import { WORLD_REACH as REACH } from '../../config/look.js';
import {palmFinish,setPalmWind} from './palms.js';
import {foliage} from './foliage.js';
import { DoubleSide, Group, MeshLambertMaterial } from 'three';
import { createArenaAtlas } from '../arena/arena-atlas.js';
import { createZoneView } from '../arena/zone-view.js';
import { architecture } from '../architecture.js';
import { terrainTile, groundWindow } from './terrain.js';
import { attachOrthophoto } from './orthophoto.js';
import {createWorldIndex,visibleGroups} from './world-index.js';
import {makeGroup,rioCars} from './world-group.js';

// Bounded streaming of terrain and architecture. Geometry is built only near the camera and freed on departure.
function free(root,shared){
  const maps=new Set();
  root.userData.released=true;
  root.traverse(o=>{
    if(o.isInstancedMesh)o.dispose();
    if(o.userData.sharedConifers||o.userData.sharedPalmGeometry)return;
    o.geometry?.dispose();
    const material=o.material;
    if(material&&material!==shared&&material!==foliage&&material!==palmFinish&&!material.userData?.worldStreet){
      if(material.map)maps.add(material.map);
      material.dispose();
    }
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
  const surface=options=>architecture(new MeshLambertMaterial({map:atlas,vertexColors:true,side:DoubleSide}),options);
  const solid=surface();
  let street;
  // One street material is kept through rebuilt chunks and changes of place.
  function streetSolid(){
    if(!street){
      street=surface({street:true});
      street.userData.worldStreet=true;
    }
    return street;
  }
  const rooms=[],content=new Group();root.add(content,zones.root);
  let riverCast=null,clubPlayers=null,cast=null,trains=null,transit=null,plan=null,
    resident=new Map(),seen=0;
  let index,damage=cutIndex();
  let panorama=null,child=null;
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
  function show(next){
    if(plan===next)return;
    if(child){
      root.remove(child.root);free(child.root,solid);child=null;
    }
    damage=cutIndex();
    if(panorama){root.remove(panorama);free(panorama,solid);panorama=null;}
    for(const item of resident.values())free(item.mesh,solid);
    resident.clear();content.clear();plan=next;seen=0;dirty.clear();
    if(riverCast){root.remove(riverCast.root);free(riverCast.root,solid);riverCast=null;}
    if(clubPlayers){root.remove(clubPlayers.root);free(clubPlayers.root,solid);clubPlayers=null;}
    if(cast){root.remove(cast.root);free(cast.root,solid);cast=null;}
    if(trains){root.remove(trains);free(trains,solid);}
    trains=plan.nyc?subwayView(plan):plan.resort?parkTrains(plan,solid,world):plan.services?
      rioCars(plan,solid,world):null;
    if(trains)root.add(trains);
    if(transit){root.remove(transit.root);free(transit.root,solid);}
    const vehicles=plan.fleet??plan.transit;
    transit=vehicles?transitView(vehicles,!!(plan.nyc||plan.sound)):null;
    if(transit)root.add(transit.root);
    index=createWorldIndex(plan,quality,rooms);
    zones.show(plan.zones);
    if(plan.renderChild)return;
    const start = world?.bout && world.hero ? world.hero.body : plan.spawn;
    update(start,[],0,0,-1,null,true);
  }
  function update(eye,points,dt,now,ridden,otherEye,first=false){
    setPalmWind(world?.air);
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
    const range=plan.nyc?(plan.viewDistance??440):plan.rio?(plan.viewDistance??350):plan.vegas?
      490:plan.extensionTiles?Math.min(REACH,plan.viewDistance??380):REACH;
    // Reduce resident draw batches under sustained GPU pressure without
    // changing terrain scale, damage persistence or simulation distances.
    const low=quality?.step===3;
    const reach=low?Math.min(range,world?.sports?.match?Math.max(94,world.sports.match.h+25):195):range;
    let visibleAreas=index.nearbyTerrain(eye,otherEye,reach);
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
            if(object.ruin?.down&&a.roofs?.some(roof=>roof.host===object))item.refreshPhotoRoof=true;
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
    for(const item of resident.values())if(item.area?.upper||
      item.mesh.userData.hasUpper)updateUpperView(item.mesh,world);
    const dist=b=>Math.hypot((b.x0+b.x1)*.5-eye.x,(b.z0+b.z1)*.5-eye.z);
    if(rooms.length>4)rooms.sort((a,b)=>dist(a)-dist(b));
    const {desired,nearest}=visibleGroups(index,eye,otherEye,world,reach,low,field,visibleAreas,resident);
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
        if(old.refreshPhotoRoof){
          old.mesh.userData.refreshPhotoRoof?.();
          old.refreshPhotoRoof=false;
        }
        dirty.delete(key);
        continue;
      }
      const keepSigns=old?.mesh.userData.tenantSigns&&old.detail===item.detail&&!item.terrain;
      if(old&&!keepSigns){content.remove(old.mesh);free(old.mesh,solid);}
      const scarred=plan.vegas&&item.terrain&&plan.colliders.land.scars.get(item.area.x,item.area.z).length;
      const step=plan.resort?2:plan.vegas?(scarred?2.5:10):item.area.cover||item.area.north?4:5;
      const mesh=item.night?nightInterior(item.night):item.terrain?terrainTile(plan,item.area,step,low):
        makeGroup(item.area,item.detail,{plan,quality,solid,streetSolid,world,damage,interiors,
          field,inShot,previous:keepSigns?old.mesh:null,palmDistance:nearest(item.area)});
      if(keepSigns){content.remove(old.mesh);free(old.mesh,solid);}
      if(item.night){
        interiors.set(item.night,mesh);
        const cuts=damage.query(mesh);
        if(cuts.length){clipFractures(mesh,cuts,false,fragmentSink(world));batchVenueCuts(mesh);}
      }
      if(item.terrain&&item.area.photo)attachOrthophoto(mesh,item.area,low);
      content.add(mesh);resident.set(key,{mesh,step,detail:item.detail,area:item.area,terrain:item.terrain});
      dirty.delete(key);
    }
    let palmUpdates=first?Infinity:3;
    for(const {mesh,area} of resident.values()){
      if(palmUpdates>0&&mesh.userData.syncPalms?.(quality?.step??0,nearest(area)))palmUpdates--;
      mesh.userData.firs?.(eye,otherEye,low);
      if(!mesh.userData.parkBoards)continue;
      for(const crowd of mesh.userData.crowds)respond(crowd,world?.sports,now);
      for(const board of mesh.userData.parkBoards)updateBoard(board,game);
    }
    for(const item of resident.values())if(item.terrain&&(item.area.cover||item.area.north))
      groundWindow(item.mesh.geometry,item.area,item.step,eye,otherEye,low?reach:0);
    if(world?.clubs&&world.place===plan&&skins?.layerOf&&typeof document!=='undefined'){
      const near=world.clubs.rooms.filter(a=>(!a.camera||resident.has('night:'+a.club.title)||
        world.clubs.here?.room===a)&&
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
    resident.clear();content.clear();plan=null;index=null;
  }
  return {root,show,update,rooms,focused,releaseStream};
}
