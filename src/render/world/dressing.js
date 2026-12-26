// Detailed original tree silhouettes and road markings, batched into world chunks.
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { drawBlock } from '../arena/boxes.js';

function tree(q,t,detail){
  const {x,y,z,h,w,kind}=t;
  drawBlock(q,{x,z,hx:.26,hz:.26,y0:y,y1:y+h*.82,yaw:.12},
    {hex:0x64513c,top:0x9a7953,band:false,size:4});
  if(kind==='palm'){
    for(let i=0;i<9;i++){
      const a=i*Math.PI*2/9,dx=Math.sin(a),dz=Math.cos(a);
      const p=(r,side,up)=>[x+dx*r+dz*side,y+up,z+dz*r-dx*side];
      const mid=h*.9,tip=mid-2.4;
      q.quad([p(0,-.15,h),p(w*.65,-.9,mid+.7),p(w*1.7,0,tip),p(w*.65,.9,mid+.7)],0x4c795a);
      q.quad([p(w*.65,.9,mid+.7),p(w*1.7,0,tip),p(w*.65,-.9,mid+.7),p(0,-.15,h)],0x527d5d);
    }return;
  }
  if(kind==='broadleaf'){
    // Irregular overlapping crowns, not repeated single-cone silhouettes. Near foliage retains a denser outline;
    // the distance version is one broad canopy with the same footprint, shade and height.
    const count=detail?6:1,rows=detail?6:4,sides=detail?10:8;
    for(let l=0;l<count;l++){
      const a=l*2.399+Math.sin(x*.31+z*.08),outer=l!==0;
      const radius=outer?w*.54:w*.85;
      const cx=x+(outer?Math.sin(a)*w*.54:0),cz=z+(outer?Math.cos(a)*w*.54:0);
      const cy=y+h*(outer?.67+.09*Math.sin(l*1.8):.75),ry=h*(outer?.17:.25);
      for(let j=0;j<rows;j++)for(let i=0;i<sides;i++){
        const point=(u,v)=>{
          const varied=radius*(1+.11*Math.sin(u*3+a)*Math.cos(v*2)+.08*Math.cos(u*5+z));
          return [cx+Math.sin(u)*Math.cos(v)*varied,cy+Math.sin(v)*ry,cz+Math.cos(u)*Math.cos(v)*varied];
        };
        const du=2*Math.PI/sides,dv=Math.PI/rows,u=i*du,v=-Math.PI/2+j*dv;
        q.quad([point(u,v),point(u+du,v),point(u+du,v+dv),point(u,v+dv)],
          [0x486b47,0x526f48,0x607d4f][l%3],{shade:.83+(i%4)*.055+j*.014});
      }
    }return;
  }
  const n=7;
  for(let k=0;k<4;k++){
    const base=y+h*(.22+k*.15),top=y+h*(.65+k*.12),r=w*(1-k*.2);
    for(let i=0;i<n;i++){
      const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n;
      const p=[x+Math.sin(a)*r,base,z+Math.cos(a)*r],s=[x+Math.sin(b)*r,base,z+Math.cos(b)*r];
      const tip=[x,top,z];
      q.quad([p,s,tip,tip],k%2?0x395d49:0x486b52,{shade:.84+(i%3)*.08});
    }
  }
}
export function treeMesh(trees,detail=true){
  const q=createMeshBuilder();trees.forEach(t=>tree(q,t,detail));return q.build();
}
export function roadMarkMesh(roads,land){
  const q=createMeshBuilder();
  for(const road of roads)for(let i=1;i<road.path.length;i++){
    const [x,z]=road.path[i-1],[u,v]=road.path[i],length=Math.hypot(u-x,v-z);
    const nx=(v-z)/length,nz=-(u-x)/length;
    const point=(t,offset)=>{const px=x+(u-x)*t+nx*offset,pz=z+(v-z)*t+nz*offset;
      return [px,land.heightAt(px,pz)+.045,pz];};
    for(let k=0;k<length;k+=8){
      const a=k/length,b=Math.min(length,k+3.8)/length;
      if(land.waterAt?.(x+(u-x)*a,z+(v-z)*a)>-Infinity)continue;
      q.quad([point(a,-.16),point(a,.16),point(b,.16),point(b,-.16)],0xe2c897);
    }
  }
  return q.build();
}

export function mappedMarkMesh(marks,land){
  const q=createMeshBuilder();
  for(const m of marks)q.quad(m.corners.map(([x,z])=>[x,land.heightAt(x,z)+.08,z]),m.color);
  return q.build();
}
