// CT building IDs. Edges follow the front wall of each parcel. The Spot faces the parking court behind 163.
import { addBlock } from '../../physics/colliders.js';

const shops=new Map([
  [1209613,['pepe','Frank Pepe Pizzeria Napoletana',157,9,10]],
  [1209611,['spot','The Spot',163,1,4]],
  [1191394,['zeneli','Zeneli Pizzeria e Cucina Napoletana',138,15,16]],
  [1191483,['sally',"Sally's Apizza",237,13,14]],
]);
export function mapWooster(plan){
  const ways=plan.geo.osm.features.filter(f=>f.tags.name==='Wooster Street'&&f.tags.highway&&f.geometry);
  plan.wooster=ways.map(f=>f.geometry);
  for(const s of plan.structures){
    if(!shops.has(s.id))continue;
    const [shop,name,address,a,b]=shops.get(s.id),ring=s.polygons[0][0];
    s.wooster={shop,name,address,A:ring[a],B:ring[b]};
    // The Spot's doorway sits behind the window wall. Keep the measured short return under the trim.
    if(shop==='spot'){
      const [x,z]=ring[1],dx=ring[3][0]-ring[2][0],dz=ring[3][1]-ring[2][1];
      s.wooster.A=[x+dx,z+dz];
    }
    if(shop==='zeneli'){
      const A=ring[a],B=ring[b],yaw=-Math.atan2(B[1]-A[1],B[0]-A[0]);
      const c=Math.cos(yaw),t=Math.sin(yaw);
      s.wooster.patio=[-5.18,-3.12,-1.06,3.99,5.82,-.112,3.323].map((u,i)=>{
        const pot=i>4,d=pot?1.16:.93;
        const x=(A[0]+B[0])/2+c*u-t*d,z=(A[1]+B[1])/2-t*u-c*d,y=plan.colliders.land.heightAt(x,z);
        addBlock(plan.colliders,{x,z,yaw,y0:y-.18,y1:y+(pot?1.54:.79),hx:pot?.26:.712,hz:.31,group:s.group});
        return {x,y,z,pot,u,d};
      });
    }
    if(shop==='pepe'){
      const x=-184.28,z=639.96,y=plan.colliders.land.heightAt(x,z);
      s.wooster.lamp={x,y,z};
      addBlock(plan.colliders,{x,z,y0:y,y1:y+4.37,hx:.096,hz:.096});
    }
    // LiDAR height differences at the stepped parapets can trigger the generic house gable.
    s.arch={...s.arch,name,family:'urban',eave:s.roof,ridge:s.roof};
    for(const shape of s.shapes){
      delete shape.roofProfile;
      shape.maxY=s.roof;
    }
  }
}
