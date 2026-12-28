import {cityRelief} from './grift-orlando.js';
import {townEdge} from './grift-town.js';
import {unit,gold,red,ink,tau} from './grift-kit.js';

// A bounded 2 m displacement grid. Physics and rendered tiles sample identical vertices.
export function resortGround(){
  const city=cityRelief();
  const n=townEdge+1,pits=new Float32Array(n*n);
  const depth=(x,z)=>Math.min(Math.hypot(x,z)-94,Math.hypot(Math.abs(x)-310,z-68)-31);
  const waterAt=(x,z)=>depth(x,z)<0?-.6:city?.wet(x,z)?city.level(x,z)-.18:-Infinity;
  const beyond=new Map();
  function soil(x,z){
    if(Math.max(Math.abs(x),Math.abs(z))<=1600)return 0;
    const h=city?.level(x,z)??0;
    return city?.wet(x,z)?h-3.2:h;
  }
  function heightAt(x,z){
    const edge=depth(x,z);
    if(edge<0)return Math.max(-6,edge*.4);
    if(Math.abs(x)>=townEdge||Math.abs(z)>=townEdge){
      let d=0;
      for(const a of beyond.get(Math.floor(x/50)+1000*Math.floor(z/50))??[]){
        const t=1-((x-a.x)**2+(z-a.z)**2)/(a.r*a.r);
        if(t>0)d=Math.max(d,a.d*t*t);
      }
      return soil(x,z)-d;
    }
    const u=(townEdge+x)/2,v=(townEdge+z)/2,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=i+n*j;
    return soil(x,z)-((1-b)*(pits[k]*(1-a)+pits[k+1]*a)+b*(pits[k+n]*(1-a)+pits[k+n+1]*a));
  }
  function crater(x,y,z,radius,power){
    if(radius<2||power<55||Math.abs(y-heightAt(x,z))>radius+1||depth(x,z)<0)return;
    const r=Math.min(22,Math.max(5,radius*1.35)),d=Math.min(4,power*.011,r*.25);
    let changed=false;
    if(Math.max(Math.abs(x),Math.abs(z))+r>=townEdge){
      for(let i=Math.floor((x-r)/50);i<=Math.floor((x+r)/50);i++)
        for(let j=Math.floor((z-r)/50);j<=Math.floor((z+r)/50);j++){
          const key=i+1000*j;
          if(!beyond.has(key))beyond.set(key,[]);
          beyond.get(key).push({x,z,d,r});
        }
      changed=true;
    }
    for(let X=Math.max(2-townEdge,2*Math.ceil((x-r)/2));X<=Math.min(townEdge-2,x+r);X+=2){
      for(let Z=Math.max(2-townEdge,2*Math.ceil((z-r)/2));Z<=Math.min(townEdge-2,z+r);Z+=2){
        const t=1-((X-x)**2+(Z-z)**2)/(r*r),k=(X+townEdge)/2+n*((Z+townEdge)/2);
        if(t<=0||pits[k]>=d*t*t||depth(X,Z)<1)continue;
        pits[k]=d*t*t;changed=true;
      }
    }
    if(changed)return {x0:x-r,x1:x+r,z0:z-r,z1:z+r};
  }
  return {waterAt,heightAt,crater,causeway:city?.causeway};
}
export function stuntGates(p){
  for(let j=0;j<4;j++){
    const angle=j*tau/4,x=Math.sin(angle),z=Math.cos(angle);
    const b=unit(p,x*90,z*90,'launch ramp',angle+Math.PI);
    b.box(0,0,12,26,.34,6.4,red,0,true,true);
    for(const k of [-1,1])b.pipe([k*6,.34,-13],[k*6,6.4,13],.27,gold);
    const ring=unit(p,x*68,z*68,'jump hoop',angle);
    for(const k of [-1,1])ring.box(k*8,0,.75,.75,-5,16,ink);
    for(let i=0;i<32;i++){
      const pt=n=>[8*Math.cos(n*tau/32),11+8*Math.sin(n*tau/32),0];
      const [u,h]=pt(i);
      ring.pipe(pt(i),pt(i+1),.76,i%2?red:gold);
      ring.hit(u,0,1.6,1.4,h-.8,1.6);
    }
  }
}
