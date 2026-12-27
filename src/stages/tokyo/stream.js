import {groves} from './woods.js';
import {bridgeProfile,pylons} from './bridge.js';
import {tunnelGrid} from './tunnels.js';
import {fitRoom} from './interiors.js';
import {landmarks,towerShapes} from './towers.js';
import {addBlock,addPrism,removeShape} from '../../physics/colliders.js';
import {fetchPage,readPage} from './pages.js';

const pageKey=(x,z)=>Math.floor(x/2000)+'_'+Math.floor(z/2000);
const cellKey=(x,z)=>Math.floor(x/250)+','+Math.floor(z/250);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createStream(plan,load=fetchPage){
  const set=plan.colliders,land=set.land,pages=new Map(),cells=new Map(),pending=new Map(),history=new Map();
  const tubes=tunnelGrid(plan);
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
  function bind(o){
    const owner=ruin.bind(o,o.shapes,o.kind,history.get(o.id));
    if(o.host&&owner)(o.host.ruin.children??=[]).push(owner);
  }
  function create(o,c){
    o.cell=c;
    if(o.fitting||o.bore){if(ruin)bind(o);return;}
    if(o.tower)towerShapes(set,o,serial++);
    else if(o.rings){
      const ring=o.rings[0];
      let lo=Infinity,hi=-Infinity;
      for(const [x,z] of ring){
        const h=level(x,z);lo=Math.min(lo,h);hi=Math.max(hi,h);
      }
      o.base=lo-.35;o.roof=Math.max(hi+1,(hi+lo)*.5+o.h);
      o.group=serial++;o.polygons=[o.rings];o.arch={name:o.name||'Tokyo building'};
      if(!fitRoom(set,o,lo,hi))o.shapes=[addPrism(set,o.rings,o.base,o.roof,o.group)];
    }else if(o.a){
      if(!plan.island)bridgeProfile(o,level);
      const [x,z]=o.a,[X,Z]=o.b,dx=X-x,dz=Z-z,len=Math.hypot(dx,dz);
      const s=addBlock(set,{x:(x+X)/2,z:(z+Z)/2,hx:o.width/2,hz:len/2+.08,
        yaw:Math.atan2(dx,dz),y0:Math.min(o.y0,o.y1)-.65,y1:Math.max(o.y0,o.y1)});
      s.deckY=o.y0;s.rise=(o.y1-o.y0)/(2*s.hz);s.slopeX=s.rise*s.sin;s.slopeZ=s.rise*s.cos;s.merge=true;s.crossing=true;
      o.shapes=[s];
      const base=level(s.cx,s.cz);
      pylons(set,o);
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
      o.shapes=[addBlock(set,{x,z,hx:r,hz:r,y0:o.y,y1:o.y+o.h})];
    }
    if(ruin)bind(o);
  }
  function retire(c){
    for(const o of c.objects){
      if(o.bore)tubes.remove(o);
      if(o.ruin){
        const {health,strength,stage,down,debris}=o.ruin;
        if(health<strength)history.set(o.id,{health,stage,down,debris});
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
        if(wanted.has(key))pages.set(key,readPage(key,data));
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
      c.dented=dents.has(k);cells.set(k,c);
      for(const o of c.objects)create(o,c);
    }
  }
  async function prime(eyes){
    sync(eyes,true);await Promise.all([...pending.values()]);last='';sync(eyes);
  }
  function tick(world){
    const eyes=world.fighters.map(f=>f.body);
    sync(eyes);
    return eyes.every(e=>cells.has(cellKey(e.x,e.z)));
  }
  function attach(api){
    ruin=api;
    for(const c of cells.values())for(const o of c.objects)bind(o);
  }
  function supports(object,damage){
    // Each breached panel removes one third of the floor's support.
    if(object.panel)damage(object.host.ruin,.34);
    if(!object.pylon)return;
    for(const c of cells.values())for(const span of c.objects){
      if(span.suspended&&Math.abs(span.station-object.pylon)<75)damage(span.ruin,1);
    }
  }
  return {cells,pages,history,prime,tick,attach,crater,supports};
}
