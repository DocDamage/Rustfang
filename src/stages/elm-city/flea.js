// 500 Ella T. Grasso Blvd. The circulation loop, seven paved spurs, vendor office and gravel
// islands are traced against CT ECO 2023, ortho tiles 0-5 and 1-5. Weekend pitches change.
import { addBlock } from '../../physics/colliders.js';
import { openGround } from '../world/plan.js';

const xy=([x,z])=>[x/4-2665,z/4+1620];
const lanes=[
  [[277,485],[510,137]],[[280,580],[525,234]],[[294,744],[549,374]],
  [[366,862],[598,538]],[[433,911],[653,616]],[[493,956],[693,665]],[[549,996],[745,711]],
].map(line=>line.map(xy));
const loop=[[518,86],[275,473],[266,568],[303,821],[364,863],[493,956],[558,998],[745,711],
  [683,659],[584,542],[548,373],[518,86]].map(xy);
const approach=[[-2441.93,1723.49],[-2458.4,1729.16],[-2477.5,1745.56],[-2502.75,1747],[-2516.75,1749]];
const apron=[[552,132],[584,310],[618,462],[672,577],[722,649],[790,728]].map(xy);
const bank=[[238,471],[240,714],[292,840],[507,1009],[566,1033],[771,736],
  [706,648],[610,451],[546,100],[508,81],[298,411]].map(xy);
const paths=[...lanes,loop,approach,apron];
function distance(x,z,[a,b],[c,d]){
  const dx=c-a,dz=d-b,t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
  return Math.hypot(x-a-dx*t,z-b-dz*t);
}
function aisleClear(x,z,r){
  for(const path of paths)for(let i=1;i<path.length;i++)if(distance(x,z,path[i-1],path[i])<r)return false;
  return true;
}
export function mapFlea(plan){
  const {colliders}=plan,{heightAt}=colliders.land;
  const at=(x,z,yaw)=>({x,z,y:heightAt(x,z),yaw});
  const block=(s,u,v,w,d,b,h)=>{
    const c=Math.cos(s.yaw),a=Math.sin(s.yaw),x=s.x+c*u+a*v,z=s.z-a*u+c*v;
    addBlock(colliders,{x,z,y0:s.y+b,y1:s.y+h,hx:w/2,hz:d/2,yaw:s.yaw});
  };
  const office=at(-2516.25,1737.25,1.176),board=at(-2448.4,1732.43,2.313);
  block(office,0,0,6.13,2.47,-.293,2.715);
  for(const u of [-1.57,1.57])block(board,u,0,.174,.174,-.322,4.38);
  block(board,0,0,4.06,.183,1.694,4.437);
  const stalls=[],vans=[];
  for(const [i,[[x,z],[a,b]]] of lanes.entries()){
    const dx=a-x,dz=b-z,length=Math.hypot(dx,dz),yaw=-Math.atan2(dz,dx);
    for(const side of [-1,1]){
      const place=(along,offset)=>at(x+(along*dx-side*offset*dz)/length,
        z+(along*dz+side*offset*dx)/length,yaw+(side>0?Math.PI:0));
      for(let j=0;j*4.64+8.6<length;j++){
        const k=7+31*i+19*j+side*5,m=Math.abs(Math.imul(k+199*i,1627183)>>>6);
        const step=j*4.64+5.25+.28*side;
        if(m%19===0||j%11===7)continue;
        const s=place(step,4.67+.027*(m%7));
        if(!aisleClear(s.x,s.z,4.494)||!openGround(plan,s.x,s.z,2.24))continue;
        const kind=(m+i+j*j)%7,covered=kind===1||kind===4||m%7!==0;
        stalls.push({...s,kind,covered,seed:m});
        block(s,0,.872,3.523,1.087,-.478,kind===1?1.978:1.117);
        if(covered){
          for(const u of [-1.883,1.883])for(const v of [-1.478,1.478])block(s,u,v,.075,.075,-.455,2.45);
          block(s,0,0,3.896,3.101,2.232,2.727);
        }
      }
      for(let j=0;j*8.07+13<length;j++){
        const van=place(j*8.07+9.1,8.258);
        if(!aisleClear(van.x,van.z,6.2)||!openGround(plan,van.x,van.z,2.148))continue;
        if(i===0&&side<0||i===lanes.length-1&&side>0&&j%3===1)continue;
        vans.push({...van,seed:i*13+j*7+side});
        block(van,0,0,4.923,1.988,-.198,2.157);
      }
    }
  }
  plan.flea={x:-2538,z:1770,stalls,office,board,vans,lanes,loop,approach,apron,bank};
}
