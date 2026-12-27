// Each short section is a separate destruction owner. Use the same sloping plane for tyres and paint.
import { addBlock } from '../../physics/colliders.js';

export function fixture(plan,kind,x,z) {
  const part={piece:{x,z},kind,vegas:{kind},group:plan.parts.length,
    blocks:[],curves:[],zones:[],ropes:[],bars:[]};
  plan.parts.push(part);
  return part;
}
export function solid(plan,part,x,z,w,d,lo,hi,yaw=0) {
  const spec={x,z,hx:w/2,hz:d/2,y0:lo,y1:hi,yaw,group:part.group};
  part.blocks.push(spec);
  return addBlock(plan.colliders,spec);
}
export function decks(plan,roads=plan.roads) {
  const bridges=roads.filter(r=>r.layer),joints=new Map(),land=plan.colliders.land;
  for(const r of bridges)for(const point of [r.path[0],r.path.at(-1)]){
    const key=point.join();
    const list=joints.get(key)??[];
    list.push(r);joints.set(key,list);
  }
  for(const road of bridges){
    const {path,width,layer}=road;
    const lengths=path.map(([x,z],i)=>i?Math.hypot(x-path[i-1][0],z-path[i-1][1]):0);
    const total=lengths.reduce((a,b)=>a+b,0);
    // Continuous adjacent OSM ways meet at the same deck height. Free ends taper down to the DEM.
    const start=joints.get(path[0].join()),end=joints.get(path.at(-1).join());
    const lift=layer*6.1;
    const cap=(joins,d)=>joins.length>1?Math.min(...joins.map(r=>r.layer))*6.1:d*(road.walk?.22:.095);
    let along=0;
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],dx=path[i][0]-x,dz=path[i][1]-z,length=lengths[i];
      const n=Math.ceil(length/13);
      const sample=t=>{
        const u=x+t*dx,v=z+t*dz,d=along+length*t;
        const h=Math.min(lift,cap(start,d)+d*(start.length>1?.095:0),
          cap(end,total-d)+(total-d)*(end.length>1?.095:0));
        const base=((plan.rio||plan.nyc)?land.surfaceHeightAt(u,v):land.heightAt(u,v))+Math.max(.035,h);
        return [u,plan.bridgeLevel?.(road,u,v,base)??base,v];
      };
      for(let j=0;j<n;j++){
        const a=sample(j/n),b=sample((j+1)/n);
        const u=(a[0]+b[0])/2,v=(a[2]+b[2])/2;
        const part=fixture(plan,'deck',u,v),angle=Math.atan2(dx,dz);
        const [lo,hi]=a[1]<=b[1]?[a[1],b[1]]:[b[1],a[1]];
        const s=solid(plan,part,u,v,width,length/n+.1,lo-.65,hi,angle+(a[1]>b[1]?Math.PI:0));
        s.rise=(hi-lo)/(s.hz*2);s.deckY=lo;s.slopeX=s.sin*s.rise;s.slopeZ=s.cos*s.rise;
        s.crossing=s.merge=true;
        Object.assign(part,{a,b,angle,width,road});
      }
      along+=length;
    }
  }
}
