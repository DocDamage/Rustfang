import { addBlock } from '../../physics/colliders.js';
// The state footprint merges the entire block from York to Broadway. Cut only the York Street strip.
// Roof steps follow the 2023 Connecticut surface returns. Frontage subdivisions follow tile 2-2 / 2-3.
import { addFootprint } from '../world/plan.js';

function clipped(ring,value){
  const result=[];
  for(let i=0;i<ring.length-1;i++){
    const a=ring[i],b=ring[i+1],v=value(a),w=value(b);
    if(v>=0)result.push(a);
    if(v*w<0)result.push(a.map((x,j)=>x+(b[j]-x)*v/(v-w)));
  }
  result.push(result[0]);
  return result;
}

export function addYork(plan,record){
  const [id,base,roof,count,polygons]=record;
  if(id!==1215402)return false;
  const ring=polygons[0][0],a=ring[22],b=ring[43];
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(b[0]-a[0])/l,z=(b[1]-a[1])/l;
  const along=p=>(p[0]-a[0])*x+(p[1]-a[1])*z;
  const depth=p=>12+(p[0]-a[0])*z-(p[1]-a[1])*x;
  const at=u=>[a[0]+x*u,a[1]+z*u];
  const make=(outline,top,york)=>{
    addFootprint(plan,[id,base,top,count,[[outline]]]);
    plan.structures.at(-1).york=york;
  };
  make(clipped(ring,p=>-depth(p)),roof,{kind:'rear'});
  const strip=clipped(ring,depth);
  const widths=[0,22.7,27.27,37.5,43.29,68.14,l];
  for(const [i,[kind,top]] of [
    ['toads',23.35],['rug',19.1],['yorkside',20.3],['low',19.15],['corner',21.9],['elm',19.15],
  ].entries()){
    const left=widths[i],right=widths[i+1];
    let points=i?clipped(strip,p=>along(p)-left):strip;
    if(i<widths.length-2)points=clipped(points,p=>right-along(p));
    const fixtures=[];
    const fixture=(type,u,d,w,h)=>{
      const [X,Z]=at((left+right)*.5-u),px=X+d*z,pz=Z-d*x;
      const y=plan.colliders.land?.heightAt(px,pz)??base;
      fixtures.push({type,x:px,y,z:pz,u,d});
      addBlock(plan.colliders,{x:px,z:pz,y0:y-.05,y1:y+h,hx:w,hz:w,group:100000+plan.structures.length});
    };
    if(kind==='yorkside'){
      fixture('lamp',-3.68,3.49,.112,4.74);
      fixture('table',-3.12,1.29,.542,.76);
      fixture('table',-.62,1.29,.542,.76);
      fixture('bin',-2.73,3.5,.283,.917);
    }
    if(kind==='toads')for(const side of [-1,1])fixture('lamp',side*9.82,3.48,.112,4.74);
    make(points,top,{kind,A:at(right),B:at(left),fixtures});
  }
  return true;
}
