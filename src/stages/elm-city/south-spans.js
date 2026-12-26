// CT lidar is bare earth below these bridges. The maximum-height product includes catenary,
// walls and vehicles. Use a continuous lower deck profile between the two approach grades.
import { addBlock } from '../../physics/colliders.js';

const profiles=[
  // OSM way, outside width, lanes, extra length at ends, entrance/exit elevations, camber along span
  [40896345,18.1,4,2,2.96,2.96,.23],
  [39451994,13,2,4,12.72,12.68,.08],
  [93613910,19.9,4,0,9.37,9.15,3.37,1359562969],
  // Two separate carriageways at each I-95 underpass.
  [39440089,15.2,3,2,8.7,9,0],[175155477,15.5,3,2,9.14,8.74,0],
  [39451991,14.5,3,3,10.3,10.98,.12],[39451996,14.4,3,3,11.19,10.36,.12],
  [39452144,14.4,3,2,17.01,15.63,.04],[39452145,14.6,3,2,15.62,17.02,.04],
  [44080811,14.4,3,1,14.22,13.93,.24],[175155485,14.5,3,1,14,14.56,.24],
];
export function southSpans(plan,network){
  const {colliders}=plan,{land}=colliders;
  const spans=[];
  for(const [id,width,lanes,extra,h,k,rise,tail] of profiles){
    if(plan.geo.interstate&&lanes===3)continue;
    const start=network.find(w=>w[0]===id),end=tail?network.find(w=>w[0]===tail):start;
    const [a,b]=start[2][0],[c,d]=end[2].at(-1);
    const l=Math.hypot(c-a,d-b),u=(c-a)/l,v=(d-b)/l,yaw=Math.atan2(u,v);
    const top=s=>h+(k-h)*s/l+rise*4*s/l*(1-s/l);
    const at=(s,w,dy=0)=>[a+s*u+w*v,top(s)+dy,b+s*v-w*u];
    const s={x:(a+c)/2,z:(b+d)/2,id,a,b,l,width,u,v,extra,at,top,lanes,yaw,piers:[]};
    const before=colliders.list.length;
    const over=lanes===3;
    const n=Math.ceil((l+2*extra)/3);
    for(let j=0;j<n;j++){
      const len=(l+2*extra)/n,f=(j+.5)*len-extra;
      for(const edge of [-1,1]){
        const [x,y,z]=at(f,edge*(width*.5-.21));
        addBlock(colliders,{x,z,y0:y-.41,y1:y+1.03,hx:.22,hz:len*.5,yaw});
      }
      // Hollow underside. A thin slab supports highway traffic without obstructing the road below.
      if(over){
        const [x,y,z]=at(f,0);
        addBlock(colliders,{x,z,y0:y-.96,y1:y,hx:width*.5,hz:len*.5,yaw});
      }
    }
    if(l>110)for(let f=25;f<l-16;f+=32){
      for(const w of [-.29,.29]){
        const [x,y,z]=at(f,w*width);
        const pier={x,z,y0:land.sourceHeight(x,z)-1,y1:y-1.08,hx:.9,hz:1.1,yaw};
        if(pier.y1<=pier.y0)continue;
        s.piers.push(pier);addBlock(colliders,pier);
      }
    }
    s.collision=colliders.list.slice(before);spans.push(s);
  }
  const {heightAt:ground,sourceHeight:bare,visualHeightAt:visual}=land;
  const at=(x,z,draw)=>{
    if(z<1200||z>3100||x< -3600||x> -1570)return;
    for(const s of spans){
      if(Math.abs(x-s.x)+Math.abs(z-s.z)>s.l*.74+36)continue;
      const t=(x-s.a)*s.u+(z-s.b)*s.v,w=Math.abs((x-s.a)*s.v-(z-s.b)*s.u);
      if(w>s.width*.5+1.5)continue;
      const edge=Math.max(0,-t-s.extra,t-s.l-s.extra);
      if(edge>5)continue;
      if(s.ruin?.down)return bare(x,z);
      const y=s.top(t),base=bare(x,z);
      if(draw)return Math.min(base,y-.08);
      if(s.lanes===3)return base;
      return y+(base-y)*edge/5;
    }
  };
  land.heightAt=(x,z)=>at(x,z,false)??ground(x,z);
  land.visualHeightAt=(x,z)=>at(x,z,true)??visual(x,z);
  return spans;
}
