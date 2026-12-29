import {fracture,dropSeveredPosts} from './component-fracture.js';
import {cutShell,settleShell} from './load-path.js';
import {leaveCurve} from '../physics/ride.js';
// Persistent, spatially queried World Tour destruction. No mutation of the source GIS/cache.
import {addBlock,covers,queryArea,removeShape} from '../physics/colliders.js';
import {CAR} from '../core/fighter.js';
import {SMALL} from '../config/ruin.js';
const active=(set,s)=>set.list[s.index]===s;
const bounds=shapes=>shapes.reduce((b,s)=>({
  x0:Math.min(b.x0,s.minX),x1:Math.max(b.x1,s.maxX),
  y0:Math.min(b.y0,s.minY),y1:Math.max(b.y1,s.maxY),
  z0:Math.min(b.z0,s.minZ),z1:Math.max(b.z1,s.maxZ)
}),{x0:Infinity,x1:-Infinity,y0:Infinity,y1:-Infinity,z0:Infinity,z1:-Infinity});
const gap=(p,a,b)=>Math.max(a-p,0,p-b);
const hit=(s,x,y,z,r)=>gap(y,s.minY,s.maxY)<=r&&covers(s,x,z,r);
export function createWorldRuin(world){
  const p=world.place,set=p.colliders,byShape=new Map(),owners=[],groups=new Map(),near=[];
  for(const s of set.list)if(s.group>=0){
    if(!groups.has(s.group))groups.set(s.group,[]);
    groups.get(s.group).push(s);
  }
  p.ruinChanges=[];
  const pending=new Map();
  const shells=!!(p.nyc||p.rio||p.geo?.regionalData);
  function resolveSupport(){
    for(const [o,due] of pending){
      if(world.time<due.at)continue;
      pending.delete(o);
      if(o.down)continue;
      if(due.post){
        dropSeveredPosts(o,set,byShape,world.events);
        if(!o.shapes.length)collapse(o,due.by);
        else changed(o);
        continue;
      }
      const result=settleShell(o,set,byShape,(box,edge)=>world.events.emit('wallFalls',{box,edge}));
      if(result.failed)collapse(o,due.by);
      else if(result.changed)changed(o);
    }
  }
  function bind(object,shapes,kind,saved){
    const own=[...new Set(shapes)].filter(s=>active(set,s)&&!byShape.has(s)&&!s.indestructible);
    if(!own.length)return;
    const box=bounds(own),w=box.x1-box.x0,d=box.z1-box.z0,h=box.y1-box.y0;
    const strength=kind==='tree'?18:kind==='vehicle'?55:kind==='fixture'?35:
      kind==='coast'?Math.min(180,45+Math.sqrt(w*d)*4):
      Math.min(740,45+Math.sqrt(Math.max(1,w*d))*3.5+h*3);
    const o={object,shapes:own,kind,box,strength,health:strength,stage:0,down:false,debris:[]};
    object.ruin=o;o.index=owners.length;owners.push(o);
    if(saved){
      Object.assign(o,saved);
      if(o.down){
        for(const s of own)removeShape(set,s);
        o.fragments=o.debris.map(spec=>addBlock(set,spec));
        return o;
      }
    }
    for(const s of own)byShape.set(s,o);
    return o;
  }
  // Associate custom coastal clusters first: they can share a surveyed roof with a pavilion.
  for(const c of p.coast??[])bind(c,c.collision??[],'coast');
  for(const c of p.fuel??[])bind(c,c.collision??[],'coast');
  for(const s of p.structures??[]){
    if(s.coastalPavilion||s.fuelRoof)continue;
    bind(s,[...s.shapes,...(groups.get(s.group)??[])],'building');
  }
  if(p.resort||p.rio)for(const c of p.coast)if(c.host?.ruin&&c.ruin)(c.host.ruin.children??=[]).push(c.ruin);
  for(const part of p.parts)bind(part,groups.get(part.group)??[],'part');
  for(const t of p.trees??[])if(t.shape){
    const owner=bind(t,[t.shape],'tree');
    if(t.lantern?.shape){
      const light=bind(t.lantern,[t.lantern.shape],'fixture');
      if(light&&owner)(owner.children??=[]).push(light);
    }
  }
  for(const w of p.timberWorks??[])bind(w,groups.get(w.group)??[],'coast');
  for(const s of p.interstate?.sections??[])bind(s,s.collision??[],'coast');
  for(const s of p.corridors?.spans??[])bind(s,s.collision??[],'coast');
  for(const b of p.bridgeWorks??[])bind(b,b.collision??[],'fixture');
  for(const site of p.upperPublic??[]){
    const o=bind(site,site.collision??[],'fixture');
    const host=p.structures.find(s=>s.hospital?.rooms.includes(site.room)||s.unhRooms?.includes(site.room));
    if(o&&host?.ruin){site.host=host;(host.ruin.children??=[]).push(o);}
  }
  for(const entry of p.destructibleFixtures??[])bind(entry.object,entry.shapes,entry.kind??'fixture');
  for(const route of p.trains??[])for(const a of route.segments)
    a.ruin.children=route.cars.map(car=>car.ruin);
  if(p.blocks){
    p.blocks.attach=(s,kind='building')=>bind(s,s.shapes,kind);
    p.blocks.detach=s=>{
      const o=s.ruin;
      if(!o)return;
      for(const shape of o.shapes)byShape.delete(shape);
      const last=owners.pop();
      if(last!==o){last.index=o.index;owners[last.index]=last;}
    };
  }
  if(p.fleet){
    p.fleet.attach=a=>bind(a,[a.shape],'vehicle');
    p.fleet.detach=p.blocks.detach;
    for(const a of p.fleet.cars)if(!a.crash)p.fleet.attach(a);
  }
  function changed(o){
    if(o.kind==='vehicle')return;
    if(o.object.cell)o.object.cell.revision++;
    else p.ruinChanges.push(o);
    if(p.nycPlan&&o.box.x0<p.nycPlan.dx+26000&&o.box.z1>p.nycPlan.dz-19000){
      const {dx,dz}=p.nycPlan,b=o.box;
      p.nycPlan.ruinChanges.push({object:o.object,box:{x0:b.x0-dx,x1:b.x1-dx,z0:b.z0-dz,z1:b.z1-dz}});
    }
    api.shape++;
    if(p.vegas)set.revision=api.shape;
  }
  function collapse(o,by,vx=0,vz=0){
    if(o.down)return false;
    pending.delete(o);
    o.down=true;o.stage=3;o.health=0;
    for(const child of o.children??[])collapse(child,by,vx,vz);
    p.tokyo?.supports(o.object,(owner,fraction)=>damage(owner,owner.strength*fraction,by,vx,vz));
    if(o.kind==='building'){
      const rooms=[...(o.object.hospital?.rooms??[]),...(o.object.unhRooms??[]),
        ...(o.object.venue?[o.object.venue]:[])];
      for(const r of rooms){const i=p.indoorRooms?.indexOf(r)??-1;if(i>=0)p.indoorRooms.splice(i,1);}
    }
    const b=o.box,x=(b.x0+b.x1)/2,z=(b.z0+b.z1)/2;
    for(const s of o.shapes)if(active(set,s)){
      if(o.object.shell||p.blocks?.breach&&o.kind==='building')byShape.delete(s);
      removeShape(set,s);
    }
    if(o.kind==='part'){
      const part=o.object;
      for(const c of part.curves){const i=set.curves.indexOf(c);if(i>=0)set.curves.splice(i,1);}
      const lists=[[p.zones,part.zones],[world.perches.bars,part.bars],[world.perches.ropes,part.ropes]];
      for(const [list,items] of lists)for(const item of items){
        const i=list.indexOf(item);if(i>=0)list.splice(i,1);
      }
      for(const f of world.fighters){
        if(part.curves.includes(f.body.ride?.curve)){
          leaveCurve(f.body);f.body.ride.curve=null;f.body.ride.over=false;
        }
        if([...part.bars,...part.ropes].includes(f.swing?.bar))f.swing.kind='';
      }
      world.events.emit('perches',world.perches);
    }
    // Low, navigable fragments persist and have genuine collision. Don't leave debris in water or
    // replace a tall structure with a single impassable block.
    const w=b.x1-b.x0,d=b.z1-b.z0,h=b.y1-b.y0;
    if(p.kind!=='arena'&&!o.object.interior&&!o.object.tubeFace&&(o.kind==='building'||
      o.kind==='part'||o.kind==='coast')){
      const building=o.kind==='building';
      const count=Math.min(building?18:12,Math.max(1,Math.ceil(Math.sqrt(w*d)/(building?1.35:3))));
      for(let i=0;i<count;i++){
        const radius=building?.43*Math.sqrt((i+.25)/count):.32;
        const u=x+w*radius*Math.sin(i*2.399+1),v=z+d*radius*Math.cos(i*2.399+1);
        const y=o.object.bore?o.object.at(u,v):set.land.heightAt(u,v);
        if(!o.object.bore&&y<(set.land.waterAt?.(u,v)??-Infinity))continue;
        const footprint=o.object.shell||p.blocks?.breach&&o.object.walls?o.object.outline:null;
        if(footprint?!covers(footprint,u,v,0):!o.shapes.some(s=>covers(s,u,v,0)))continue;
        const hx=Math.min(building?1.85:1.45,w*.16),hz=Math.min(1.45,d*.16);
        const high=Math.min(1.1,Math.max(building?.46:.22,h*.06))*(.55+(i%3)*.19);
        if(hx<.12||hz<.12)continue;
        const spec={x:u,z:v,y0:y,y1:y+high,hx,hz,yaw:i*2.399,color:[0x655f56,0x9a8a72,0x74685f][i%3]};
        const rubble=addBlock(set,spec);
        if(o.object.cell)(o.fragments??=[]).push(rubble);
        o.debris.push(spec);
      }
    }
    changed(o);
    // The failed slab or shell already emits the collapse event.
    if(o.object.interior&&(o.object.host.falling||o.object.host.ruin?.down))return true;
    // Clear dependent signs/rooms on refresh and use existing rubble/dust/sound event listeners.
    if(o.kind==='building')world.events.emit('smashed',{box:b,group:o.object,by,vx,vz,name:o.object.arch?.name??
      'structure'});
    else world.events.emit('fell',{kind:o.kind,shape:{minX:b.x0,maxX:b.x1,minY:b.y0,maxY:b.y1,
      minZ:b.z0,maxZ:b.z1,cx:x,cz:z},by});
    return true;
  }
  function damage(o,amount,by,vx=0,vz=0,local=false){
    if(!o||o.down||!(amount>0)||p.tokyo&&world.bout?.mode?.rules.destructible===false)return false;
    o.health=Math.max(0,o.health-amount);
    if(o.health===0)return collapse(o,by,vx,vz);
    const stage=o.health/o.strength<=.35?2:o.health/o.strength<=.7?1:0;
    if(stage!==o.stage){o.stage=stage;if(!local)changed(o);}
    return false;
  }
  function strike(o,x,y,z,radius,power,by,vx=0,vz=0){
    if(p.tokyo){
      if(!o||o.down||world.bout?.mode?.rules.destructible===false||power<=0)return false;
      if(vx||vz)p.tokyo.detail(x,y,z,radius,power);
      if(damage(o,p.tokyo.fatigue(o.object,power),by,vx,vz))return true;
      p.tokyo.impact(o,x,y,z,radius,power,(target,ratio)=>damage(target,target.strength*ratio,by,vx,vz));
      return o.down;
    }
    if(!o||power>=o.health||o.down||!(power>0))return damage(o,power,by,vx,vz);
    let localPower=power;
    if(power<2&&o.kind!=='vehicle'&&o.kind!=='tree'&&!o.object.shell){
      const key=[x,y,z].map(Math.round).join(',');
      const chips=o.chips??=new Map();
      const accumulated=(chips.get(key)??0)+power;
      if(accumulated<2){chips.set(key,accumulated);return damage(o,power,by,vx,vz);}
      chips.delete(key);
      localPower=accumulated;
    }

    const shell=o.kind==='building'&&(shells||p.blocks?.breach);
    const open=shell&&(p.blocks?.breach?p.blocks.breach(set,o,byShape,x,y,z,radius,power):
      cutShell(o,x,y,z,radius,power,set,byShape));
    const cut=!open&&fracture(o,set,byShape,x,y,z,radius,localPower,world.events);
    if(cut){
      if(!o.shapes.length)return collapse(o,by,vx,vz);
      if(o.shapes.some(s=>s.post)&&!pending.has(o))pending.set(o,{at:world.time+.36,by,post:true});
      if(cut==='mobile')api.shape++;
      else changed(o);
      damage(o,power,by,vx,vz,true);return true;
    }
    if(open){
      if(o.object.shell){
        if(!pending.has(o))pending.set(o,{at:world.time+.36,by});
        const hit=o.object.breaks.at(-1);
        world.events.emit('wallBreach',{...hit,impactY:y});
      }
      changed(o);
      if(!o.shapes.length||o.object.walls.every(w=>!w.panes.length))return collapse(o,by,vx,vz);
    }
    return damage(o,power,by,vx,vz)||open;
  }
  function impact(o,b,r,power,by,vx,vz){
    if(!b.wall)return damage(o,power,by,vx,vz);
    const d=(b.radius??1)+(b.axle??0);
    return strike(o,b.x-b.wall.nx*d,b.y+1.25,b.z-b.wall.nz*d,r,power,by,vx,vz);
  }
  const api={
    trafficHit(a,amount){if(a.ruin?.kind==='vehicle')damage(a.ruin,amount,null);},
    bind,
    unbind(o){
      for(const s of o.shapes)byShape.delete(s);
      for(const s of o.fragments??[])if(active(set,s))removeShape(set,s);
      const last=owners.pop();
      if(last!==o){owners[o.index]=last;last.index=o.index;}
    },
    owners,byShape,shape:0,towers:[],dangers:[],
    hulls:{roomAt(){return null;},blast(){}},
    hurt(x,y,z,radius,power,by){
      if(p.tokyo&&world.bout?.mode?.rules.destructible===false)return;
      p.tokyo?.detail(x,y,z,radius,power);
      p.tokyo?.debris.blast(x,y,z,radius,power);
      p.tokyo?.crater(x,y,z,radius,power);
      const n=queryArea(set,x-radius,z-radius,x+radius,z+radius,near),hits=new Set();
      for(let i=0;i<n;i++)if(hit(near[i],x,y,z,radius)){
        const o=byShape.get(near[i]);if(o)hits.add(o);
      }
      for(const o of hits)strike(o,x,y,z,radius,power,by);
      const box=set.land?.crater?.(x,y,z,radius,power);
      if(box)changed({box,object:set.land});
    },
    burst(b,by){
      const o=byShape.get(b.wall.shape);return impact(o,b,p.tokyo?1.35:3,Math.max(18,b.wall.speed*3.2),by,b.vx,b.vz);
    },
    punch(b,by){
      const n=queryArea(set,b.x-1,b.z-1,b.x+1,b.z+1,near);
      for(let i=0;i<n;i++)if(Math.abs(near[i].maxY-b.y)<.75&&covers(near[i],b.x,b.z,0)){
        const o=byShape.get(near[i]);
        if(o)return strike(o,b.x,b.y,b.z,p.tokyo?1.45:1.8,Math.max(25,Math.abs(b.vy)*3),by);
      }
      return false;
    },
    ram(f,wall,vx,vz){
      if(f.form!==CAR||wall.speed<SMALL.speed)return false;
      const o=byShape.get(wall.shape);
      if(!impact(o,f.body,p.tokyo?1.4:3.8,wall.speed*3.1,f,vx,vz))return false;
      f.body.vx=vx*SMALL.keep;f.body.vz=vz*SMALL.keep;wall.hit=false;return true;
    },
    tick(dt){p.tokyo?.debris.tick(world,dt);resolveSupport();p.blocks?.trim();p.moveRides?.(world.time);},
  };
  p.tokyo?.attach(api);
  return api;
}
