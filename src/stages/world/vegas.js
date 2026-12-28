import { nightlife, openNightDoors, nightStreet } from '../vegas/nightlife.js';
import { breach, facets } from '../vegas/walls.js';
import { traffic } from '../vegas/traffic.js';
import { buildingStream } from '../vegas/stream.js';
import { neighborhood } from '../vegas/life.js';
// © OpenStreetMap contributors (ODbL) and USGS 3DEP. See docs/world-tour/vegas/README.md for provenance.
import { addBlock, addPrism } from '../../physics/colliders.js';
import { createWorldPlan, openGround } from './plan.js';
import { bounds, vegasMap, landOf } from '../vegas/map.js';
import { decks, fixture, solid } from '../vegas/decks.js';

export const vegasStarts=[
  ['Fountain Lake',-69,180],['Welcome Sign',27,3440],['Pyramid',-81,2020],
  ['Tropicana',-93,1440],['Casino Run',-31,-403],['High Roller',384,-432],
  ['Sphere',912,-826],['North Strip',478,-2550],['Tower',1360,-3780],
  ['Arts District',1632,-5207],['Fremont',2427,-6474],['I-15',-878,1295],
  ['Chinatown',-2171,-1456],['Paradise Palms',4060,-2080],['UNLV',2530,674],
  ['Neon Museum',3200,-7243],['Pinball Hall',192,3096],['Convention Center',1719,-2272],
  ['Huntridge',3088,-4900],['Container Park',2930,-6134],['Fashion Show',-38,-1440],
  ['Red Light District',-410,-2148],
].map(([name,x,z])=>['Vegas • '+name,x,z]);
const landmarks=new Map([[27858544,'pyramid'],[27831699,'paris'],[135457469,'needle'],
  [976405284,'sphere'],[543633658,'gate']]);
function architecture(p,index){
  const land=p.colliders.land;
  const [id,name,kind,h,levels,min,rings]=p.vegas.buildings[index];
  let low=Infinity,high=-Infinity,area=0;
  const points=rings[0];
  for(let j=0;j<points.length;j++){
    const [x,z]=points[j],y=land.terrain(x,z);
    low=Math.min(low,y);high=Math.max(high,y);
    if(j)area+=points[j-1][0]*z-points[j-1][1]*x;
  }
  area=Math.abs(area/2);
  const icon=landmarks.get(id),canopy=kind==='roof'||kind==='carport';
  const house=/^(house|detached|bungalow|semidetached_house|terrace)$/.test(kind)||
    (kind==='yes'&&!name&&area<350);
  const typical=canopy?4.4:house?4.2+(id%5===0?3:0):kind==='apartments'?10.5:
    kind==='garage'||area<85?3.4:area<550?5.5:area<2400?8:13;
  const {roofs}=p.vegas,k=5*index;
  const measured=roofs[k+1]/10,relief=roofs[k+2]/10,form=roofs[k+3]&255;
  const paint=(roofs[k+3]>>8)*65536+roofs[k+4];
  const published=id===114703388?155.8:id===976405284?366*.3048:0;
  const height=published||h||measured||(levels?levels*3.3:icon==='gate'?10:typical);
  const base=min?high+min:canopy?high+height-1.2:low-.25;
  const grade=min||canopy?high:(high+low)*.5;
  const roof=Math.max(base+.45,high+.4,grade+height);
  const simple=rings.length===1&&!icon;
  const crown=form===2?Math.min(18,Math.sqrt(area)*.61):form===3?(id===43875964?19:Math.sqrt(area)*.5):0;
  const slope=form!==1&&points.length===5&&(house||form>=4)?(measured?relief:1.8):0;
  const pitch=simple&&roof-base>3?Math.min((roof-base)*(crown?.42:.27),crown||slope):0;
  const group=100000+index,a=addPrism(p.colliders,rings,base,roof,group);
  const curved=['sphere','needle','pyramid'].includes(icon);
  const s={id,group,base,roof,paint,form,polygons:[rings],shapes:[a],outline:a,posts:[],levels,eave:roof-pitch,curved};
  p.structures.push(s);
  Object.assign(s,{arch:{name},kind,house,icon,
    levelSource:published?'published':h?'tag':measured?'lidar':levels?'levels':'estimate'});
  // Step the collision shell inward with the profile of the pyramid.
  if(icon==='pyramid'){
    const step=(roof-base)/16;
    a.maxY=base+step;
    for(let i=1;i<16;i++){
      const k=1-i/16;
      const ring=points.map(([x,z])=>[a.cx+(x-a.cx)*k,a.cz+(z-a.cz)*k]);
      s.shapes.push(addPrism(p.colliders,[ring],base+i*step,base+(i+1)*step,s.group));
    }
  }
  if(icon==='sphere'||icon==='needle'){
    const faces=facets(s),n=icon==='sphere'?52:24;
    for(let i=0;i<faces.length;i+=n){
      const f=faces[i],ring=faces.slice(i,i+n).map(w=>w.a);
      ring.push(ring[0]);
      if(!i){
        a.rings=[ring];a.maxY=f.high;
      }else s.shapes.push(addPrism(p.colliders,[ring],f.low,f.high,s.group));
    }
  }
  if(canopy&&area>12)for(const t of [.08,.92]){
    const x=a.cx+(a.hx>a.hz?a.hx:0)*(2*t-1),z=a.cz+(a.hz>=a.hx?a.hz:0)*(2*t-1);
    const post={x,z,hx:.21,hz:.21,y0:low-.3,y1:base,group:s.group};
    s.posts.push(post);s.shapes.push(addBlock(p.colliders,post));
  }
  const site=p.night.sites.get(id);
  if(site)openNightDoors(p,s,site);
  return s;
}
function streetLife(p){
  const land=p.colliders.land;
  const sizes={street_lamp:[.25,.25,8],traffic_signals:[.55,.6,1.4],bus_stop:[.36,.32,3.1],
    bench:[1.85,.6,1],waste_basket:[.55,.55,1],fountain:[3,3,1.3]};
  for(const [id,x,z,kind,name] of p.vegas.points){
    const y=land.heightAt(x,z);
    if(kind==='tree'){
      const h=6+id%8,shape=addBlock(p.colliders,{x,z,y0:y,y1:y+h,hx:.24,hz:.24});
      p.trees.push({x,z,y,w:3.4,h,kind:'palm',shape});
    }else if(sizes[kind]||id===1485974042){
      const type=id===1485974042?'welcome':kind;
      const [w,d,h]=sizes[type]??[7.6,.6,7.6],base=y+(type==='traffic_signals'?5:0);
      const f=fixture(p,type,x,z);
      Object.assign(f,{y:base,name,w,d,h});
      solid(p,f,x,z,w,d,base,base+h);
      if(type==='traffic_signals'){
        // Junction nodes identify the signal, not a pole in the driving lane.
        for(const [dx,dz] of [[10,0],[-10,0],[0,10],[0,-10]]){
          if(openGround(p,x+dx,z+dz,.5)){
            f.arm=[x+dx,land.heightAt(x+dx,z+dz),z+dz];
            solid(p,f,x+dx,z+dz,.26,.26,f.arm[1],base+h);
            break;
          }
        }
      }
    }
  }
  const wheel=fixture(p,'wheel',362,-546);
  const y=wheel.y=land.terrain(362,-546);
  wheel.angle=1.36;
  solid(p,wheel,362,-546,164,6,y+5,y+167,wheel.angle);
  solid(p,wheel,362,-546,46,10,y,y+85,wheel.angle);
  // Shared endpoints keep the continuous LED vault closed as the street slopes downhill.
  const count=8,dx=47.35,dz=24.16,span=Math.hypot(dx,dz);
  const grade=i=>land.terrain(2231+dx*i,-6574+dz*i);
  for(let i=0;i<count;i++){
    const x=2231+dx*(i+.5),z=-6574+dz*(i+.5);
    const c=fixture(p,'canopy',x,z);
    c.angle=-Math.atan2(dz,dx);
    c.screen={i,count,span,start:grade(i),end:grade(i+1)};
    c.y=land.terrain(x,z);
    solid(p,c,x,z,span,28,Math.min(c.screen.start,c.screen.end)+20,
      Math.max(c.screen.start,c.screen.end)+27,c.angle);
    for(const side of [-1,1])solid(p,c,x+side*14*Math.sin(c.angle),z+side*14*Math.cos(c.angle),
      .9,.9,c.y,c.y+21);
  }
  const lake=p.vegas.areas.get(-200,70).find(a=>a.name==='Fountains of Bellagio');
  if(lake){
    const ring=lake.rings[0],X=ring.map(t=>t[0]),Z=ring.map(t=>t[1]);
    const x=(Math.min(...X)+Math.max(...X))/2,z=(Math.min(...Z)+Math.max(...Z))/2;
    const pump=fixture(p,'jets',x,z);
    pump.y=land.terrain(x,z);
    solid(p,pump,x,z,8,140,pump.y-3.5,pump.y+.25);
  }
}
// Sample street centrelines, keeping spawn and approach clear even where roads cross bridge ramps.
function starts(p,name){
  for(const [label,x,z] of vegasStarts){
    const candidates=[],fremont=label.endsWith('Fremont');
    const ways=new Set();
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
      for(const r of p.vegas.streets.get(x+i*250,z+j*250))ways.add(r);
    for(const r of ways){
      if(r.walk&&!(fremont&&r.name==='Fremont Street'&&r.kind==='pedestrian'))continue;
      for(let i=1;i<r.path.length;i++){
        const [u,v]=r.path[i-1],dx=r.path[i][0]-u,dz=r.path[i][1]-v;
        const n=Math.ceil(Math.hypot(dx,dz)/14);
        for(let j=0;j<n;j++){
          const a=u+dx*j/n,b=v+dz*j/n,d=Math.hypot(a-x,b-z);
          if(d>310)continue;
          const penalty=r.kind==='service'?90:label.endsWith('I-15')&&r.kind!=='motorway'?150:0;
          const reverse=label.endsWith('Red Light District')&&dz>0;
          candidates.push({a,b,yaw:reverse?Math.atan2(-dx,-dz):Math.atan2(dx,dz),score:d+penalty,street:r.name});
        }
      }
    }
    const local=[];
    for(const {a,b,yaw,street} of candidates.sort((a,b)=>a.score-b.score)){
      if(local.some(([u,v])=>Math.hypot(a-u,b-v)<36)||!openGround(p,a,b,3))continue;
      if(!local.length){
        if(![8,18,29].every(t=>openGround(p,a+t*Math.sin(yaw),b+t*Math.cos(yaw),2)))continue;
        p.districts.push({name:label,x:a,z:b,street});
      }
      local.push([a,b,yaw]);
      if(local.length===6)break;
    }
    if(local.length!==6)throw Error('Missing starts for '+label);
    (p.plan.startDistricts??=[]).push(local);
    p.pickups.push(...local.map(([a,b,yaw])=>[a+4*Math.sin(yaw),b+4*Math.cos(yaw)]));
  }
  p.plan.starts=p.plan.startDistricts[Math.max(0,p.districts.findIndex(d=>d.name===name))];
  if(name!=='Las Vegas')p.plan.startDistricts=[p.plan.starts];
  const [x,z,yaw]=p.plan.starts[0],{heightAt}=p.colliders.land;
  p.spawn={x,z,yaw,y:heightAt(x,z)};
  p.homes=p.plan.starts.slice(1,4).map(([x,z,yaw])=>({x,z,yaw,y:heightAt(x,z),spar:''}));
}
export function vegasWorld(name='Las Vegas'){
  const data=vegasMap();
  const p=createWorldPlan(name,'vegas','vegas',bounds,landOf(data));
  p.vegas=data;p.roads=data.roads;
  nightlife(p);decks(p);streetLife(p);
  p.blocks=buildingStream(p,architecture);
  p.blocks.breach=breach;
  nightStreet(p);
  starts(p,name);
  p.life=neighborhood(p);
  p.fleet=traffic(p);
  p.blocks.trim(true);
  return p;
}
