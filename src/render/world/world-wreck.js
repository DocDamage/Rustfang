import {createMeshBuilder} from '../arena/mesh-builder.js';
import {drawBeam} from '../arena/boxes.js';
import {TILE} from '../arena/arena-atlas.js';
// Jagged inked damage marks and the exact physical fragment specifications.
export function worldWreckMesh(objects,detail){
  const q=createMeshBuilder();
  for(const a of objects){
    const o=a.ruin;if(!o?.stage)continue;
    if(o.down){
      for(const b of o.debris)drawBeam(q,b,b.color,'panel',3);
      if(o.kind==='tree'){
        const {x,z,y,h,w}=a;
        drawBeam(q,{x,z,hx:.38,hz:.38,y0:y,y1:y+Math.min(.8,h*.12),yaw:.3},0x584636,'plain');
        drawBeam(q,{x:x+w*.55,z:z+w*.33,hx:.32,hz:Math.max(.7,h*.27),y0:y+.1,y1:y+.65,yaw:1.04},0x68513c,'plain');
      }
      continue;
    }
    // Project crack strips onto measured facade edges, not guessed rectangular silhouettes.
    if(!detail||!a.polygons)continue;
    for(const rings of a.polygons)for(const ring of rings){
      for(let i=1;i<ring.length;i++){
        const [x,z]=ring[i-1],[X,Z]=ring[i],dx=X-x,dz=Z-z,l=Math.hypot(dx,dz);
        if(l<1.2)continue;
        const facade=a.room?.walls&&a.room?.stock?a.room.y:a.base;
        const y0=facade+Math.min(1.7,(a.roof-facade)*.3);
        const n=Math.max(1,Math.min(5,Math.floor(l/5)));
        for(let j=0;j<n;j++){
          let u=(j+.33)/n,y=y0;
          for(let k=0;k<o.stage*3;k++){
            const v=Math.max(.05,Math.min(.95,u+(k%2?-.11:.085)/n)),Y=Math.min(a.roof-.15,y+.56);
            for(const side of [-1,1]){
              const at=(t,H)=>[x+dx*t+dz/l*.12*side,H,z+dz*t-dx/l*.12*side];
              q.quad([at(u,y),at(u+.035/l,y+.02),at(v+.045/l,Y),at(v,Y)],0x302b29,{uv:TILE.plain});
            }
            u=v;y=Y;
          }
        }
      }
    }
  }
  return q.build();
}
