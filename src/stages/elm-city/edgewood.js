// Runtime features follow the west OSM polygons, over the same CT terrain as downtown.
import { addBlock } from '../../physics/colliders.js';
import { inRing } from '../../physics/prisms.js';
import { addPiece } from '../world/plan.js';

const crossings=[
  [39439006,15.7,4.95,5.17],[39661502,24.3,5.14,4.85],[1068633699,21.6,7.05,6.92],
  [42235526,3.36,2.49,2.01],[41288957,3.24,1.68,1.76],[883667345,2.43],[1055570468,2.72],
  [1055570470,2.72],[1055570472,2.41],[1055570479,2.43],[1058420628,2.27],[1058420673,2.43],
];
const levels=new Map([[35596785,0],[35599951,0],[35599959,-.24],[38004934,.56],
  [39659741,.88],[1055570485,0],[1055570486,.64],[1058420649,.91]]);
const bounds=g=>{
  const xs=g.map(p=>p[0]),zs=g.map(p=>p[1]);
  return {x0:Math.min(...xs),z0:Math.min(...zs),x1:Math.max(...xs),z1:Math.max(...zs)};
};
export function mapEdgewood(plan){
  if(!plan.geo.west)return;
  const {features}=plan.geo.west,land=plan.colliders.land;
  const byId=id=>features.find(f=>f.id===id).geometry;
  const ponds=features.filter(f=>f.tags.natural==='water').map(f=>({...f,...bounds(f.geometry)}));
  const {sourceHeight:base,heightAt:oldGround,visualHeightAt:oldVisual,waterAt:oldWater}=land;
  const spans=crossings.map(([id,w,h,k])=>{
    const path=byId(id),[x,z]=path[0],[X,Z]=path.at(-1),l=Math.hypot(X-x,Z-z);
    const u=(X-x)/l,v=(Z-z)/l,a=h??base(x,z)+.12,b=k??base(X,Z)+.12;
    const street=w>10;
    const at=(d,t,dy=0)=>[x+d*u+v*t,a+(b-a)*d/l+dy,z+d*v-u*t];
    for(const side of [-1,1])for(let i=0;i<l;i+=3){
      const step=Math.min(3,l-i),[cx,y,cz]=at(i+step*.5,side*(w/2-.06));
      addBlock(plan.colliders,{x:cx,z:cz,y0:y-.29,y1:y+1.17,hx:.09,hz:step*.5,yaw:Math.atan2(u,v)});
    }
    return {id,x,z,l,w,u,v,a,b,at,street};
  });
  function deck(x,z){
    if(x< -3690||x> -3385||z< -1880||z> -570)return;
    for(const s of spans){
      const dx=x-s.x,dz=z-s.z,d=dx*s.u+dz*s.v,side=Math.abs(dx*s.v-dz*s.u);
      if(side>s.w/2||d< -4||d>s.l+4)continue;
      const edge=Math.max(-d,d-s.l,0)*.25;
      const y=s.a+(s.b-s.a)*Math.max(0,Math.min(1,d/s.l));
      return y+(base(x,z)-y)*edge;
    }
  }
  function water(x,z){
    if(x>=-3030||x< -3800||z< -1950||z> -470)return;
    for(const s of ponds)if(x>=s.x0&&x<=s.x1&&z>=s.z0&&z<=s.z1&&inRing(s.geometry,x,z)){
      return levels.get(s.id)??Math.min(.76,Math.max(0,(-z-830)*.00085));
    }
  }
  land.waterAt=(x,z)=>water(x,z)??oldWater(x,z);
  land.heightAt=(x,z)=>deck(x,z)??(water(x,z)!==undefined?water(x,z)-1:oldGround(x,z));
  land.visualHeightAt=(x,z)=>{
    const h=water(x,z);
    if(h!==undefined)return h-.2;
    const top=deck(x,z),ground=base(x,z);
    if(top!==undefined)return Math.abs(top-ground)<2.7?top-.09:ground;
    return oldVisual(x,z);
  };
  const area=byId(37049331),skate=byId(344394984),tennis=byId(40780799);
  const shelter=byId(313600225),hoops=byId(41242322);
  const elm={features,ponds,spans,skate,tennis,shelter,area,byId,deck,water};
  plan.edgewood=elm;
  elm.parts=[];
  function site(kind,x,z,extra={}){
    elm.parts.push({kind,x,z,y:land.heightAt(x,z),...extra});
  }
  site('shelter',-3652.1,-1822.7,{ring:shelter});
  for(const u of [-2.4,2.4])for(const v of [-1.98,1.98]){
    const x=-3652.1+u,z=-1822.7+v,y=base(-3652.1,-1822.7)+.085,yaw=Math.sign(u*v)*.79;
    site('picnic',x,z,{y,yaw});
    addBlock(plan.colliders,{x,z,hx:.935,hz:.81,y0:y-.15,y1:y+.77,yaw});
  }
  // The four measured corners fix orientation and width. Goals are centred on the two end lines.
  const sport=(id,kind)=>{
    const [a,b,c,d]=byId(id);
    for(const [u,v,p] of [[a,b,c],[c,d,a]]){
      const yaw=Math.atan2(p[0]-v[0],p[1]-v[1]),offset=kind==='basket'?-.78:0;
      const x=(u[0]+v[0])/2+offset*Math.sin(yaw),z=(u[1]+v[1])/2+offset*Math.cos(yaw);
      const y=base(x,z);
      site(kind,x,z,{yaw});
      function block(t,d,w,l,b,h){
        addBlock(plan.colliders,{x:x+Math.cos(yaw)*t+Math.sin(yaw)*d,z:z-Math.sin(yaw)*t+Math.cos(yaw)*d,
          hx:w,hz:l,yaw,y0:y+b,y1:y+h});
      }
      if(kind==='basket'){
        block(0,0,.097,.097,-.25,3.53);
        block(0,1.91,.91,.053,2.9,3.99);
        block(0,2.31,.23,.23,3,3.09);
      }else{
        block(0,-1.32,3.12,.04,-.08,2.15);
        block(0,0,3.12,.052,2.08,2.18);
        for(const t of [-3.06,3.06])block(t,-.66,.052,.72,-.15,2.18);
      }
    }
  };
  sport(41242322,'basket');
  for(const id of [344396183,344396184])sport(id,'goal');
  for(const [x,z] of shelter.slice(0,-1))
    addBlock(plan.colliders,{x,z,hx:.14,hz:.14,y0:base(x,z)-.24,y1:base(x,z)+3.38});
  for(const span of spans)site('bridge',span.x,span.z,{span});
  // Six regulation tennis courts on two banks, plus the three smaller courts beside them.
  const [[x,z],[x1,z1]]=tennis,yaw=-Math.atan2(z1-z,x1-x),c=Math.cos(yaw),s=Math.sin(yaw);
  function court(u,v,w,l){
    const X=x+c*u+s*v,Z=z-s*u+c*v;
    site('court',X,Z,{w,l,yaw});
    addBlock(plan.colliders,{x:X,z:Z,hx:w/2+.65,hz:.049,y0:base(X,Z)-.21,y1:base(X,Z)+.94,yaw});
  }
  for(let row=0;row<2;row++)for(let col=0;col<3;col++)court(8+col*15.9,18.4+row*37.8,10.97,23.77);
  for(let j=0;j<3;j++){
    const X=x+c*56.7+s*(44+j*11.7),Z=z-s*56.7+c*(44+j*11.7),turn=yaw+Math.PI/2;
    site('court',X,Z,{w:6.1,l:13.41,yaw:turn});
    addBlock(plan.colliders,{x:X,z:Z,hx:3.42,hz:.06,y0:base(X,Z)-.18,y1:base(X,Z)+.86,yaw:turn});
  }
  for(let i=1;i<tennis.length;i++){
    const [a,b]=tennis[i-1],[d,e]=tennis[i],l=Math.hypot(a-d,b-e);
    if(l<3)continue;
    const yaw=Math.atan2(d-a,e-b);
    // Leave the entrance in each long side clear in both mesh and collision.
    for(const [lo,hi] of l<28?[[0,l]]:[[0,l/2-1.5],[l/2+1.5,l]]){
      const x=a+(d-a)*(lo+hi)/(2*l),z=b+(e-b)*(lo+hi)/(2*l),y=base(x,z);
      site('fence',x,z,{l:hi-lo,yaw});
      addBlock(plan.colliders,{x,z,hx:.06,hz:(hi-lo)/2,y0:y-.45,y1:y+3,yaw});
    }
  }
  // Align banks, coping and street obstacles to the pavilion-facing edge of the concrete pad.
  const angle=34*Math.PI/180;
  for(const [k,u,v,r,w,l,h] of [['quarter',-11,24,0,12,1.75,2.3],['quarter',11,-24,180,10,1.62,2.1],
    ['kicker',10,-5,0,5,4,1.16],['wedge',-10,4,180,6,3.72,1.15],['wedge',-10,-.1,0,6,4.38,1.15],
    ['block',-5,-13,0,1.12,8.2,.58],['block',12,16,90,1.1,8,.57]]){
    const x=-3481+u*Math.cos(angle)+v*Math.sin(angle),z=-1620-u*Math.sin(angle)+v*Math.cos(angle);
    addPiece(plan,{x,z,r:34+r,k,w,l,h});
  }
  elm.clear=(x,z)=>x< -3030&&z< -455&&(deck(x,z)!==undefined||water(x,z)!==undefined||
    inRing(tennis,x,z)||inRing(skate,x,z)||inRing(shelter,x,z)||inRing(hoops,x,z));
}
