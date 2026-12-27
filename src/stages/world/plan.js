// Runtime contract for a continuous stage; independent of the fixed stunt-yard and nine-block city builders.
import { PIECES } from '../../arena/pieces.js';
import { createShaper } from '../../arena/shaping.js';
import { addPrism, createColliders, covers, queryArea } from '../../physics/colliders.js';
import { groundAt } from '../../physics/queries.js';
import { floorOf, waterAt } from '../../physics/land.js';

export function createWorldPlan(name,id,theme,bounds,land) {
  const reach=Math.max(...Object.values(bounds).map(Math.abs));
  const colliders=createColliders(reach,land);
  colliders.bounds={...bounds};
  return {kind:'world',name,stage:{id,theme,reach},colliders,perches:{bars:[],ropes:[]},
    zones:[],homes:[],parts:[],structures:[],roads:[],surfaces:[],trees:[],props:[],pickups:[],
    districts:[],plan:{starts:[]},spawn:{x:0,z:0,yaw:0}};
}
export function addPiece(plan,raw,offsetX=0,offsetZ=0) {
  const x=raw.x+offsetX,z=raw.z+offsetZ;
  const piece={...raw,x,z,y:(raw.y??0)+floorOf(plan.colliders.land,x,z)};
  const group=plan.parts.length;
  const shaper=createShaper(plan,piece,group);
  PIECES[piece.k].build(shaper,piece);
  shaper.part.style=raw.style;
  plan.parts.push(shaper.part);
  return shaper.part;
}
export function addFootprint(plan,record) {
  const [id,base,roof,samples,polygons]=record;
  if(!samples||roof===null||base===null)return;
  const group=100000+plan.structures.length;
  const shapes=polygons.map(rings=>addPrism(plan.colliders,rings,base,roof,group));
  plan.structures.push({id,group,base,roof,polygons,shapes});
}
const ground={y:0,slopeX:0,slopeZ:0},near=[];
export function openGround(plan,x,z,pad=2) {
  const {colliders:set}=plan,b=set.bounds;
  if(x<b.minX+8||x>b.maxX-8||z<b.minZ+8||z>b.maxZ-8)return false;
  const y=floorOf(set.land,x,z);
  if(y<waterAt(set.land,x,z)+.2)return false;
  const n=queryArea(set,x-pad,z-pad,x+pad,z+pad,near);
  for(let i=0;i<n;i++)if(near[i].maxY>y+.5&&near[i].minY<y+4&&covers(near[i],x,z,pad))return false;
  return Math.abs(floorOf(set.land,x+pad,z)-y)<1.6&&Math.abs(floorOf(set.land,x,z+pad)-y)<1.6;
}
export function nearestOpen(plan,x,z,pad=2,max=80) {
  for(let r=0;r<=max;r+=4){
    const n=Math.max(1,Math.ceil(r*2*Math.PI/8));
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n,u=x+Math.sin(a)*r,v=z+Math.cos(a)*r;
      if(openGround(plan,u,v,pad))return [u,v];
    }
  }
  return null;
}
export function addSite(plan,x,z,kind='crates') {
  const p=nearestOpen(plan,x,z,2,32);
  if(p){
    const [u,v]=p;
    plan.props.push({kind,x:u,z:v,y:floorOf(plan.colliders.land,u,v),yaw:0});
  }
}
export function setCombatSites(plan,centers) {
  const starts=[],all=[];
  for(const [cx,cz,grid] of centers){
    const local=Array.isArray(grid)?grid:[];
    for(let i=0;i<6&&!Array.isArray(grid);i++){
      const a=i*Math.PI/3;
      const p=nearestOpen(plan,cx+Math.sin(a)*65,cz+Math.cos(a)*65,3,90);
      if(p&&!local.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<16))local.push([...p,a+Math.PI]);
    }
    if(local.length===6){all.push(local);if(!starts.length)starts.push(...local);}
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      const p=nearestOpen(plan,cx+Math.sin(a)*105,cz+Math.cos(a)*105,2,28);
      if(p)plan.pickups.push(p);
    }
  }
  if(starts.length!==6)throw Error('No viable six-fighter district in '+plan.name);
  plan.plan.starts=starts;
  plan.plan.startDistricts=all;
  const [x,z,yaw]=starts[0];
  plan.spawn={x,z,yaw,y:groundAt(plan.colliders,x,z,1000,0,.5,ground).y};
  plan.homes=starts.slice(1,4).map(([x,z,yaw])=>({x,z,yaw,y:floorOf(plan.colliders.land,x,z),spar:''}));
}
