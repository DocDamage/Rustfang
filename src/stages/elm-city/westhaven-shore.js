// Public beach outlines and shoreline structures surveyed by OpenStreetMap.
// Deck heights and stone finishes are stylized collision-bearing interpretations.
import { addBlock } from '../../physics/colliders.js';
import { openGround } from '../world/plan.js';
import { whTile,tileX,tileZ } from './westhaven.js';
const contains=(r,x,z)=>{
  let hit=false;
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[i],[c,d]=r[j];
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit;
  }
  return hit;
};
export function paintWestHavenBeaches(wh){
  for(const [,kind,,r] of wh.shore??[]){
    if(kind!=='beach'||r.length<4)continue;
    const x0=Math.floor(Math.min(...r.map(p=>p[0]))),x1=Math.ceil(Math.max(...r.map(p=>p[0])));
    const z0=Math.floor(Math.min(...r.map(p=>p[1]))),z1=Math.ceil(Math.max(...r.map(p=>p[1])));
    for(let x=x0;x<x1;x++)for(let z=z0;z<z1;z++){
      if(!contains(r,x+.5,z+.5))continue;
      const t=whTile(wh,x,z);if(!t)continue;
      const tile=t.part.tiles.find(v=>v.meta===t.meta);
      if(!tile)continue;
      const col=x-tileX(t.meta),row=z-tileZ(t.meta);
      if(col>=0&&row>=0&&col<t.meta.width&&row<t.meta.height)tile.bytes[row*t.meta.width+col]=11;
    }
  }
}
export function mapWestHavenShore(plan){
  const wh=plan.geo.wh;if(!wh)return;
  const set=plan.colliders,land=set.land;
  plan.coast??=[];
  for(const [id,kind,name,route] of wh.shore??[]){
    if(kind==='beach')continue;
    const pier=kind==='pier';
    const item={kind:'wh-'+kind,id,name,x:route[0][0],z:route[0][1],boxes:[],collision:[]};
    const box=(a,b,width,y0,y1,color)=>{
      const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.05)return;
      const shape={x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,hx:width/2,hz:l/2+.03,y0,y1,yaw:Math.atan2(dx,dz),color};
      item.boxes.push(shape);item.collision.push(addBlock(set,shape));
    };
    const deck=Math.max(land.sourceHeight(...route[0]),.95);
    for(let i=1;i<route.length;i++){
      const a=route[i-1],b=route[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),count=Math.max(1,Math.ceil(l/5));
      for(let j=0;j<count;j++){
        const p=a.map((v,k)=>v+(b[k]-v)*j/count),q=a.map((v,k)=>v+(b[k]-v)*(j+1)/count);
        const y=pier?deck:Math.max(.25,land.sourceHeight(...p),land.sourceHeight(...q))+.38;
        box(p,q,pier?2.6:kind==='breakwater'?2.4:1.1,pier?y-.25:-1.4,y,pier?0x969797:0x969082);
      }
    }
    if(item.boxes.length)plan.coast.push(item);
  }
  // Game-authored promenade furnishings use the documented Beach Street Trail centreline.
  // Exact bench positions are not asserted; keep all assets clear of mapped paths and roads.
  const spaced=[];
  for(const [,tags,g] of wh.roads){
    if(tags.name!=='Beach Street Trail')continue;
    let carry=0;
    for(let i=1;i<g.length;i++){
      const [a,b]=g[i-1],[c,d]=g[i],dx=c-a,dz=d-b,l=Math.hypot(dx,dz);
      if(l<.2)continue;
      for(let t=carry;t<l;t+=48){
        const x=a+dx*t/l,z=b+dz*t/l;
        for(const side of [-1,1]){
          const u=x+side*dz/l*4.2,v=z-side*dx/l*4.2,y=land.heightAt(u,v);
          if(y<.35||spaced.some(p=>Math.hypot(u-p[0],v-p[1])<35)||plan.corridors.inRoad(u,v)||!openGround(plan,u,v,
            1.2))continue;
          spaced.push([u,v]);
          const yaw=Math.atan2(dx,dz),item={kind:'promenade-furniture',x:u,z:v,y,boxes:[],collision:[]};
          const add=(x,z,hx,hz,b,h,color,turn=0)=>{
            const s={x,z,hx,hz,y0:y+b,y1:y+h,yaw:yaw+turn,color};
            item.boxes.push(s);item.collision.push(addBlock(set,s));
          };
          // Coastal bench, litter bin and a capped path light. No collision on the road.
          add(u,v,.34,1.12,.51,.66,0xa17b4d);
          for(const k of [-1,1])add(u+dx/l*k*.81,v+dz/l*k*.81,.24,.09,0,.52,0x475151);
          add(u+side*dz/l*.29,v-side*dx/l*.29,.065,1.12,.74,1.2,0xa17b4d);
          add(u+dx/l*2.2,v+dz/l*2.2,.24,.24,0,.84,0x40534b);
          add(u-dx/l*2.4,v-dz/l*2.4,.085,.085,0,3.5,0x49565b);
          add(u-dx/l*2.4,v-dz/l*2.4,.23,.23,3.5,3.75,0xe9d6a1);
          plan.coast.push(item);break;
        }
      }
      carry=(48-(l-carry)%48)%48;
    }
  }
}
