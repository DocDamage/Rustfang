// UTM 11N. Metres east of 664500 and south of 3998000. Elevations are metres above the 550 m datum.
import { indexBuildings } from './stream.js';
import { inPolygon } from '../../physics/prisms.js';
const folder = new URL('../../../assets/stages/vegas/', import.meta.url);
export const bounds = { minX: -4000, maxX: 5500, minZ: -8000, maxZ: 4500 };
let source, loading, assets;
async function read(file) {
  const url = new URL(file + '.gz', folder);
  const bytes = url.protocol === 'file:' && typeof process !== 'undefined'
    ? new Uint8Array(await (await import('node:fs/promises')).readFile(url))
    : await fetch(url).then(async r => {
      if (!r.ok) throw Error('Missing Vegas asset ' + file);
      return new Uint8Array(await r.arrayBuffer());
    });
  const stream = new Blob([bytes]).stream();
  const result = new Response(bytes[0] === 31 && bytes[1] === 139 ?
    stream.pipeThrough(new DecompressionStream('gzip')) : stream);
  return result.arrayBuffer();
}
function index() {
  const tiles = new Map();
  const key = (i,j) => i*1000+j;
  return {
    get(x,z) { return tiles.get(key(Math.floor(x/250), Math.floor(z/250))) ?? []; },
    add(points, item, pad = 0) {
      let left=Infinity, right=-Infinity, near=Infinity, far=-Infinity;
      for (const [x,z] of points) {
        left=Math.min(left,x); right=Math.max(right,x); near=Math.min(near,z); far=Math.max(far,z);
      }
      for (let i=Math.floor((left-pad)/250);i<=Math.floor((right+pad)/250);i++) {
        for (let j=Math.floor((near-pad)/250);j<=Math.floor((far+pad)/250);j++) {
          const k=key(i,j);
          if (!tiles.has(k)) tiles.set(k,[]);
          tiles.get(k).push(item);
        }
      }
    },
  };
}
function metres(points) {
  for (const v of points) { v[0]/=10; v[1]/=10; }
  return points;
}
const paths = new Set(['footway','pedestrian','steps','cycleway','path','bridleway','track']);
async function preload(){
  // Keep the booth's copy packed. Other arenas never allocate Vegas coordinate objects.
  const data={};
  for(const file of ['heights.bin','roofs.bin','places.json','roads.json','buildings.json'])data[file]=await read(file);
  assets=data;
}
function decode() {
  const json=file=>JSON.parse(new TextDecoder().decode(assets[file]));
  const heights = new Int16Array(assets['heights.bin']);
  if (heights.length !== 951*1251) throw Error('Bad Vegas terrain dimensions');
  const areas=index(), water=index(), streets=index();
  const {grounds,points}=json('places.json');
  for(const [kind,name,rings] of grounds) {
    rings.forEach(metres);
    areas.add(rings[0],{kind,name,rings},2);
    if(kind==='water')water.add(rings[0],rings);
  }
  const roads=(json('roads.json')).map(([id,kind,name,tagWidth,count,oneway,layer,line])=>{
    const walk=paths.has(kind), fast=kind.startsWith('motorway');
    const lanes=count||(oneway||walk||kind==='service'?1:fast?3:2);
    const width=tagWidth||(walk?kind==='pedestrian'?7:2.2:lanes*(fast?3.65:3.3)+(fast?2:1));
    const road={id,kind,name,width,lanes,oneway,layer,path:metres(line),walk,tagWidth,count};
    if(!layer)streets.add(line,road,width*.5+6);
    return road;
  });
  const buildings=json('buildings.json');
  const roofs=new Uint16Array(assets['roofs.bin']);
  if(roofs.length!==5*buildings.length)throw Error('Wrong Vegas roof count');
  buildings.forEach((b,i)=>{
    if((b[0]&65535)!==roofs[i*5])throw Error('Outdated Vegas roof index');
    b[6].forEach(metres);
  });
  assets=null;
  source={roads,areas,streets,points,water,heights,roofs,buildings,index:indexBuildings(buildings)};
}
export function loadVegas() { return loading ??= preload().catch(e=>{loading=null;throw e;}); }
export function vegasMap() {
  if(!source&&assets)decode();
  if(!source)throw Error('Load the Las Vegas data before selecting the map');
  return source;
}
export function landOf({heights,water}) {
  const scars=index(), patches=[];
  function terrain(x,z) {
    const u=Math.min(950,Math.max(0,(x+4000)*.1)),v=Math.min(1250,Math.max(0,(z+8000)*.1));
    const i=Math.min(949,Math.floor(u)),j=Math.min(1249,Math.floor(v)),k=i+j*951,a=u-i,b=v-j;
    return ((heights[k]*(1-a)+heights[k+1]*a)*(1-b)+(heights[k+951]*(1-a)+heights[k+952]*a)*b)*.01;
  }
  function wet(x,z) { return water.get(x,z).some(r=>inPolygon(r,x,z)); }
  function heightAt(x,z) {
    let y=terrain(x,z);
    if(wet(x,z))y-=3.5;
    if(!patches.length)return y;
    let depth=0;
    for(const s of scars.get(x,z)){
      const t=Math.max(0,1-((x-s.x)**2+(z-s.z)**2)/s.r**2);
      depth=Math.max(depth,s.depth*t*t);
    }
    return y-depth;
  }
  return {heightAt,terrain,waterAt:(x,z)=>wet(x,z)?terrain(x,z)-.08:-Infinity,scars,
    crater(x,y,z,radius,power) {
      if(power<60||radius<2||Math.abs(y-heightAt(x,z))>radius+1||wet(x,z))return;
      const r=Math.max(6,Math.min(26,radius*1.4));
      const depth=Math.min(4,power*.009,r*.24);
      if(scars.get(x,z).some(s=>s.depth>=depth&&Math.hypot(x-s.x,z-s.z)<r*.55))return;
      const s={x,z,r,depth};
      patches.push(s);scars.add([[x,z]],s,r);
      return {x0:x-r,x1:x+r,z0:z-r,z1:z+r};
    },
  };
}
export const vegasReady=()=>Boolean(assets||source);
