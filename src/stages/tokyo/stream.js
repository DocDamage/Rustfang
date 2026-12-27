import {truss} from './truss.js';
import {compound,carve} from './volume.js';
import {dynamics} from './dynamics.js';
import {loaded,ligament} from './supports.js';
import {fatigue,substance} from './materials.js';
import {character} from './architecture.js';
import {nearestEdge} from '../../physics/prisms.js';
import {cutMember} from './fracture.js';
import {furnish,cycleFloor} from './storeys.js';
import {subway,gates} from './access.js';
import {ACT} from '../../core/input/actions.js';
import {groves} from './woods.js';
import {bridgeProfile,pylons} from './bridge.js';
import {tunnelGrid} from './tunnels.js';
import {fitRoom} from './interiors.js';
import {landmarks,towerShapes} from './towers.js';
import {addBlock,addPrism,removeShape,covers} from '../../physics/colliders.js';
import {fetchPage,readPage} from './pages.js';

const pageKey=(x,z)=>Math.floor(x/2000)+'_'+Math.floor(z/2000);
const cellKey=(x,z)=>Math.floor(x/250)+','+Math.floor(z/250);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createStream(plan,load=fetchPage){
  const set=plan.colliders,land=set.land,pages=new Map(),cells=new Map(),pending=new Map(),history=new Map();
  const tubes=tunnelGrid(plan),debris=dynamics(plan);
  const dents=new Map(),bounds=set.bounds;
  let serial=1,ruin=null,last='',wanted=new Set(),failed=0;
  function page(x,z){return pages.get(pageKey(x,z));}
  function cover(x,z){return page(x,z)?.cover(x,z)??0;}
  const level=(x,z)=>page(x,z)?.height(x,z)??0;
  function depth(x,z){
    const list=dents.get(cellKey(x,z));
    if(!list)return 0;
    let d=0;
    for(const a of list)d=Math.max(d,a.h*Math.max(0,1-((x-a.x)**2+(z-a.z)**2)/a.r2));
    return d;
  }
  function street(x,z){
    const tube=land.tubeAt(x,z);
    return tube?tube.at(x,z)-.10:level(x,z)-depth(x,z);
  }
  Object.assign(land,{cover,street,depth,level,
    heightAt:(x,z)=>cover(x,z)===2?level(x,z)-4:street(x,z),
    waterAt:(x,z)=>cover(x,z)===2?level(x,z)-.15:-Infinity});
  function crater(x,y,z,radius,power){
    if(power<7||radius<2||Math.abs(street(x,z)-y)>radius||cover(x,z)===2)return;
    const r=clamp(radius,3.5,16),h=clamp(power*.026,.35,r*.32);
    const dent={x,z,h,r2:r*r};
    for(let i=Math.floor((x-r)/250);i<=Math.floor((x+r)/250);i++)
      for(let j=Math.floor((z-r)/250);j<=Math.floor((z+r)/250);j++){
        const key=i+','+j;
        if(!dents.has(key))dents.set(key,[]);
        const list=dents.get(key);
        if(list.some(a=>a.h>=h&&a.r2>=dent.r2&&Math.hypot(a.x-x,a.z-z)<1))continue;
        list.push(dent);
        const c=cells.get(key);if(c){c.revision++;c.dented=true;}
      }
  }
  const scars=new Map();
  function imprint({x,y,z,hx,hy,hz,yaw=0}){
    const cut={x,z,hx,hz,yaw,y0:y-hy,y1:y+hy};
    const reach=hx+hz+24;
    for(let i=Math.floor((x-reach)/250);i<=Math.floor((x+reach)/250);i++)
      for(let j=Math.floor((z-reach)/250);j<=Math.floor((z+reach)/250);j++){
        const key=i+','+j,c=cells.get(key);
        if(!scars.has(key))scars.set(key,[]);
        const list=scars.get(key);
        if(list.some(t=>Math.abs(t.x-x)<.001&&Math.abs(t.z-z)<.001&&t.y0<=cut.y0&&
          t.y1>=cut.y1&&t.hx>=hx&&t.hz>=hz&&t.yaw===yaw))continue;
        list.push(cut);
        if(c){c.scars=list;c.revision++;}
      }
  }
  function detail(x,y,z,radius,power){
    if(!(power>0))return;
    const r=Math.max(.075,radius*.46+Math.sqrt(power)*.045);
    imprint({x,y,z,hx:r,hy:r,hz:r,yaw:Math.sin(x+z)*.46});
  }
  const visited=new Set();
  function activate(o,loading=false){
    const ready=furnish(plan,o,child=>{
      o.cell.objects.push(child);
      if(ruin&&!loading)bind(child);
    });
    if(ready)visited.add(o.id);
    return ready;
  }
  function bind(o){
    const owner=ruin.bind(o,o.shapes,o.kind,history.get(o.id));
    if(owner?.strikes&&!owner.down){
      o.profile??=o.shapes[0];
      if(o.rings&&!o.storeys)o.post=true;
      for(const hit of owner.strikes)carve(plan,owner,hit,true,hit.supportsOnly);
    }
    if(owner?.breakSpec&&!owner.down)cutMember(plan,owner,0,0,0,0,0,owner.breakSpec);
    if(o.cut&&o.interior==='wall')o.ligament=ligament(o.cut);
    if(o.interior==='slab'&&owner?.down)lowerRoof(o);
    if(o.host&&owner)(o.host.ruin.children??=[]).push(owner);
  }
  function create(o,c){
    o.cell=c;
    if(o.fitting||o.bore){if(ruin)bind(o);return;}
    if(o.observation){
      o.shapes=[addPrism(set,o.rings,o.base,o.roof,o.group)];
      activate(o,true);
    }else if(o.tower)towerShapes(set,o,serial++);
    else if(o.rings){
      character(o);
      const ring=o.rings[0];
      let lo=Infinity,hi=-Infinity;
      for(const [x,z] of ring){
        const h=level(x,z);lo=Math.min(lo,h);hi=Math.max(hi,h);
      }
      o.high=hi;o.base=lo-.35;o.roof=Math.max(hi+Math.max(1,Math.min(o.h,2.55)),(hi+lo)*.5+o.h);
      o.group=serial++;o.polygons=[o.rings];o.arch={name:o.name||'Tokyo building'};
      if(!fitRoom(set,o,lo,hi))o.shapes=[addPrism(set,o.rings,o.base,o.roof,o.group)];
      if(visited.has(o.id)){
        activate(o,true);
        if(plan.suites?.id===o.id)plan.suites=o;
      }
    }else if(o.a){
      if(!plan.island)bridgeProfile(o,level);
      const [x,z]=o.a,[X,Z]=o.b,dx=X-x,dz=Z-z,len=Math.hypot(dx,dz);
      const s=addBlock(set,{x:(x+X)/2,z:(z+Z)/2,hx:o.width/2,hz:len/2+.08,
        yaw:Math.atan2(dx,dz),y0:Math.min(o.y0,o.y1)-.65,y1:Math.max(o.y0,o.y1)});
      s.deckY=o.y0;s.rise=(o.y1-o.y0)/(2*s.hz);s.slopeX=s.rise*s.sin;s.slopeZ=s.rise*s.cos;s.merge=true;s.crossing=true;
      o.shapes=[s];
      const base=level(s.cx,s.cz);
      pylons(set,o);
      if(o.cable)truss(set,o);
      if(!o.suspended&&len>8&&s.minY>base+3){
        o.pier=addBlock(set,{x:s.cx,z:s.cz,y0:base-4,y1:s.minY,hx:.62,hz:.62});
        o.shapes.push(o.pier);
      }
    }else{
      // A signal node is usually on the lane centreline. Put the support at
      // the curb and hang its light over the mapped stop position.
      if(o.mark==='s'){
        const axis=c.roads.find(r=>r.type<2&&[r.a,r.b].some(([x,z])=>x===o.x&&z===o.z));
        if(axis){
          const dx=axis.b[0]-axis.a[0],dz=axis.b[1]-axis.a[1];
          const shift=(axis.width*.5+.5)/Math.hypot(dx,dz);
          o.stop=[o.x,o.z];o.x+=dz*shift;o.z-=dx*shift;
        }
      }
      const {x,z,mark}=o;
      o.y=level(x,z);o.w=3.8;o.h=o.wild?7+Math.abs(x%9):mark==='t'?6+Math.abs(x%3):mark==='v'?1.9:5;
      const r=mark==='v'?.48:mark==='t'?.21:.105;
      o.material=mark==='t'?'wood':'steel';
      o.shapes=[addBlock(set,{x,z,hx:r,hz:r,y0:o.y,y1:o.y+o.h})];
      if(mark==='t'){
        const radius=o.wild?o.w*.34:2.07;
        o.shapes.push(addBlock(set,{x,z,hx:radius,hz:radius,y0:o.y+o.h*.47,y1:o.y+o.h}));
      }else if(mark!=='v'){
        const [X,Z]=o.stop??[x,z];
        o.shapes.push(addBlock(set,{x:X,z:Z,hx:mark==='s'?.85:.65,hz:.19,y0:o.y+o.h-.29,y1:o.y+o.h+.29}));
      }
    }
    if(o.mark||o.tower)o.profile=o.shapes[0];
    if(o.a&&!o.bore){o.profile=o.shapes[0];for(const s of o.shapes.slice(1))s.support=true;}
    if(ruin)bind(o);
  }
  function retire(c){
    for(const o of c.objects){
      if(o.storeys?.basement)set.land.basements.delete(o);
      if(o.bore)tubes.remove(o);
      if(o.ruin){
        const {health,strength,stage,down,debris,breakSpec,strikes}=o.ruin;
        if(health<strength||breakSpec||strikes||o.storeys)history.set(o.id,{health,strength,stage,down,debris,breakSpec,strikes});
        ruin.unbind(o.ruin);
      }
      for(const s of o.shapes)if(set.list[s.index]===s)removeShape(set,s);
    }
  }
  function sync(eyes,initial=false){
    const id=eyes.map(e=>Math.floor(e.x/40)+','+Math.floor(e.z/40)).join('/');
    if(!initial&&last===id&&(!failed||performance.now()<failed))return;
    last=id;failed=0;
    const needed=new Map();wanted=new Set();
    for(const e of eyes){
      const x=clamp(e.x,bounds.minX,bounds.maxX-1),z=clamp(e.z,bounds.minZ,bounds.maxZ-1);
      for(let i=Math.floor((x-800)/250);i<=Math.floor((x+800)/250);i++)
        for(let j=Math.floor((z-800)/250);j<=Math.floor((z+800)/250);j++){
          const a=i*250,b=j*250;
          if(bounds.cut&&a>=bounds.cut.x&&b<bounds.cut.z)continue;
          if(a<bounds.minX||b<bounds.minZ||a>=bounds.maxX||b>=bounds.maxZ)continue;
          const key=pageKey(a,b);
          wanted.add(key);
          const d=Math.hypot(Math.max(a-x,0,x-a-250),Math.max(b-z,0,z-b-250));
          if(d<465)needed.set(i+','+j,{a,b,key});
        }
    }
    for(const [key,c] of cells)if(!needed.has(key)){retire(c);cells.delete(key);}
    for(const key of pages.keys())if(!wanted.has(key))pages.delete(key);
    for(const key of wanted)if(!pages.has(key)&&!pending.has(key)){
      pending.set(key,load(key).then(data=>{
        if(wanted.has(key))pages.set(key,readPage(key,data,plan.details?.(key)));
        last='';
      }).catch(err=>{
        if(initial)throw err;
        console.error(err);failed=performance.now()+2000;
      }).finally(()=>pending.delete(key)));
    }
    for(const [k,{a,b,key}] of needed)if(!cells.has(k)&&pages.has(key)){
      const c=pages.get(key).decode((a/250+400)%8,(b/250+400)%8);
      if(!plan.island)landmarks(c);
      if(plan.island||a<-40000)groves(c,land);
      tubes.append(c,k);
      c.scars=scars.get(k);c.dented=dents.has(k);cells.set(k,c);
      for(const o of c.objects)create(o,c);
    }
    gates(plan,cells);
  }
  async function prime(eyes){
    sync(eyes,true);await Promise.all([...pending.values()]);last='';sync(eyes);
  }
  function tick(world){
    plan.tokyo.time=world.time;
    const eyes=world.fighters.map(f=>f.body);
    sync(eyes);
    return eyes.every(e=>cells.has(cellKey(e.x,e.z)));
  }
  function attach(api){
    ruin=api;plan.ruinMap=api.byShape;
    for(const c of cells.values())for(const o of c.objects)bind(o);
  }
  function lowerRoof({host,level}){
    if(level.y>=host.roof)return;
    host.roof=level.y;
    if(host.cut&&!host.ruin.down){
      for(const s of host.shapes){plan.ruinMap.delete(s);removeShape(set,s);}
      const slab=addPrism(set,host.rings,host.roof-.18,host.roof,host.group);
      host.shapes=[slab];host.ruin.shapes=[slab];host.shell=slab;plan.ruinMap.set(slab,host.ruin);
      host.cut=null;host.ruin.breakSpec=null;
    }
    const top=host.shapes[0];top.maxY=host.roof;top.minY=host.roof-.18;
  }
  function supports(object,damage){
    debris.invalidate();
    if(object.interior==='wall'&&!object.host.falling&&!object.host.ruin.down)object.brokenBeforeFall=true;
    if(!object.host?.falling&&!object.host?.ruin?.down&&!object.storeys&&object.interior!=='slab'){
      const s=object.cut?.s??object.profile??object.shapes[0];
      const mat=substance(object);
      const h=s.maxY-s.minY;
      if(object.rings&&!object.observation){
        // Unopened shells shed facade panels without first instantiating furniture.
        for(const ring of object.rings)for(let i=1;i<ring.length;i++){
          const [x,z]=ring[i-1],[X,Z]=ring[i],l=Math.hypot(X-x,Z-z);
          if(l<.08)continue;
          const n=Math.ceil(h/Math.max(4,h/6));
          for(let j=0;j<n;j++)debris.block((x+X)/2,s.minY+h*(j+.5)/n,(z+Z)/2,.1,h*.48/n,l*.48,
            mat,Math.atan2(X-x,Z-z),2.6);
        }
      }else{
        const n=Math.min(10,Math.max(2,Math.ceil(h/3)));
        for(let j=0;j<n;j++)debris.block(s.cx,s.minY+h*(j+.5)/n,s.cz,
          Math.min(s.hx*.93,6),Math.max(.025,h*.46/n),Math.min(s.hz*.93,6),mat,Math.atan2(s.sin,s.cos),2.4);
      }
    }
    if(object.storeys){
      for(const l of object.storeys.levels){
        const owner=l.slab.ruin;
        for(const s of owner.fragments??[])if(set.list[s.index]===s)removeShape(set,s);
        owner.fragments=[];owner.debris=[];
      }
      debris.collapse(object,object.storeys.levels[0].y,object.roof);
    }
    if(object.panel)damage(object.host.ruin,.34);
    if(object.tubeFace)damage(object.host.ruin,1);
    if(object.interior==='wall')loaded(object,damage);
    if(object.interior==='slab'){
      const {host,level}=object;
      if(host.ruin.down||host.falling)return;
      host.falling=true;
      for(const l of host.storeys.levels.slice(level.n+1)){
        const owner=l.slab.ruin;
        for(const s of owner.fragments??[])if(set.list[s.index]===s)removeShape(set,s);
        owner.fragments=[];owner.debris=[];
      }
      debris.collapse(host,level.y,host.roof);
      lowerRoof(object);
      for(const l of host.storeys.levels.slice(level.n)){
        for(const part of [...l.items,...l.walls])damage(part.ruin,1);
        if(!l.slab.ruin.down)damage(l.slab.ruin,1);
      }
      host.falling=false;
      if(level.n>0){
        // Only the newly exposed top can hold debris. Reuse the existing
        // streaming rubble records so a lower failure can release it again.
        const owner=object.ruin;
        for(const [i,item] of level.items.slice(0,16).entries()){
          const s=item.cut?.s??item.profile??item.shapes[0];
          const spec={x:s.cx,z:s.cz,y0:level.y,y1:level.y+.19+(i%5)*.11,
            hx:Math.min(.74,s.hx),hz:Math.min(.5,s.hz),yaw:i*1.58+.32,color:[0x8b796f,0x554940,0x788292][i%3]};
          (owner.fragments??=[]).push(addBlock(set,spec));
          owner.debris.push(spec);
        }
      }
      if(level.n===0)damage(host.ruin,1);
    }
    if(!object.pylon)return;
    for(const c of cells.values())for(const span of c.objects){
      if(span.suspended&&Math.abs(span.station-object.pylon)<75)damage(span.ruin,1);
    }
  }
  function interact(f,cmd){
    if(!(cmd.pressed&ACT.horn)||subway(f,cells))return;
    cycleFloor(plan,f,cmd.held&ACT.shield,activate);
  }
  function impact(owner,x,y,z,radius,power,damage){
    const o=owner.object;
    const hit={x,y,z,r:Math.max(.08,radius*.62+Math.sqrt(power)*.067)*substance(o).yield};
    if(compound(o)){
      o.profile??=o.shapes[0];
      if(carve(plan,owner,hit))damage(owner,1);
      return;
    }
    if(o.a&&!o.bore&&o.profile){
      if(o.shapes.some(s=>s.support))carve(plan,owner,hit,false,true);
      const deck=o.profile;
      if(y<deck.minY-radius||y>deck.maxY+radius||!covers(deck,x,z,radius))return;
    }
    if(!o.rings||o.storeys){
      const spent=cutMember(plan,owner,x,y,z,radius,power);
      if(spent)return damage(owner,1);
      if(o.interior==='wall'&&o.cut)loaded(o,damage);
      if(o.interior==='slab'&&o.cut&&o.level.walls.length)loaded(o.level.walls[0],damage);
      if(o.interior==='slab'&&o.cut&&!o.ruin.down){
        for(const item of o.level.items){
          const s=item.cut?.s??item.profile??item.shapes[0];
          if(!item.ruin.down&&!o.shapes.some(a=>covers(a,s.cx,s.cz,0)))damage(item.ruin,1);
        }
      }
      return;
    }
    // Resolve first contact with an unvisited facade to the same wall that
    // an occupant would hit from inside. A rooftop strike can also open
    // a previously unvisited structure without a prior horn interaction.
    if(y>=o.roof-.24){
      if(activate(o)||o.post)impact(owner,x,y,z,radius,power,damage);
      return;
    }
    if(y<(o.room?.y??o.high))return;
    const edge=nearestEdge(o.rings,x,z);
    if(!edge||edge.distance>radius+.4)return;
    if(!activate(o)){
      if(o.post){o.profile??=o.shapes[0];if(carve(plan,owner,hit))damage(owner,1);}
      return;
    }
    const level=o.storeys.levels.find(l=>y>=l.y-.18&&y<=l.top);
    const wall=level?.walls.find(w=>{
      const s=w.shapes[0],u=edge.x-s.cx,v=edge.z-s.cz;
      return Math.abs(u*s.sin+v*s.cos)<=s.hz&&Math.abs(u*s.cos-v*s.sin)<.01;
    });
    if(wall?.ruin)impact(wall.ruin,x,y,z,radius,power,damage);
  }
  return {time:0,debris,imprint,detail,impact,fatigue,activate,interact,cells,pages,history,prime,tick,attach,crater,supports};
}
