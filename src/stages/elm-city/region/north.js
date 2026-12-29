// Authored terrain beyond the CT raster. Every boundary to a measured tile samples its real edge.
import {addBlock} from '../../../physics/colliders.js';
import {roadDistance} from '../../world/landscape.js';
const clamp=t=>Math.min(1,Math.max(0,t));
const smooth=t=>clamp(t)**2*(3-2*clamp(t));
const road=(width,...path)=>({width,path});
const roads=[
  road(20,[-1701,-3500],[-1700,-3900],[-1250,-4270],[-380,-4290],[-240,-5030],
    [330,-5890],[500,-7040],[1030,-7820],[1030,-8200],[1030,-8540],[1210,-9330],[1330,
      -10900],[1560,-12400],[1700,-13200]),
  road(16,[330,-5890],[660,-5700],[660,-5360],[1000,-6250],[1100,-7300],[1030,-7820]),
  road(14,[-380,-4290],[100,-3910],[520,-4010],[660,-5360]),
  road(14,[-1700,-3900],[-2840,-4070],[-3400,-3860],[-3880,-3340],[-3952,-2700]),
  road(12,[1700,-13200],[2050,-13040],[2660,-13080],[2850,-13480],[2490,-13820],
    [1840,-13750],[1610,-13520],[2200,-13320],[2340,-13546]),
  road(16,[-290,-8200],[1030,-8200],[1810,-8200]),
  road(12,[500,-7040],[120,-7470],[120,-8200],[400,-9100],[1210,-9330])
];
export function northExtension(p){
  const land=p.colliders.land,b=p.colliders.bounds;
  b.minZ=-14700;p.stage.reach=p.colliders.limit=14700;
  p.roads.push(...roads);
  const areas=p.northAreas=[];
  // Join the two shoulders of the Newhallville strip, then the northern corridor.
  function fill(a,c,start,end){
    for(let x=a;x<c;x+=400)for(let z=start;z<end;z+=400)
      areas.push({key:'north'+x+','+z,x,z,w:Math.min(400,c-x),l:Math.min(400,end-z),north:true});
  }
  fill(-4200,-2600,-3500,-2700);fill(600,3400,-3500,-2700);
  fill(-4200,3400,-5100,-3500);fill(-1000,3400,-14700,-5100);
  if(!p.geo.regionalData){
  const wall=(x,z,hx,hz)=>addBlock(p.colliders,{x,z,hx,hz,y0:-100,y1:400});
  wall(-4200,-3900,.05,1200);wall(-2600,-5100,1600,.05);
  wall(-1000,-9900,.05,4800);wall(3400,-8700,.05,6000);
  }
  const inside=(x,z)=>x>=-4200&&x<=3400&&z< -2700&&(z< -3500||x< -2600||x>600);
  const lake=(x,z)=>Math.hypot((x-160+Math.sin(z/210)*39)/206,(z+4810)/680);
  function authored(x,z){
    if(z< -12000){
      const t=Math.hypot(x-2350,z+13585);
      return 42+130*smooth((1400-t)/1250)+14*smooth((t-140)/230)*smooth((1400-t)/300)*
        Math.sin(x/112)*Math.sin(z/152);
    }
    if(z> -5700&&x> -180&&x<500)return 23+7*clamp((lake(x,z)-1)*5);
    const hill=95*smooth((-x-2700)/1150)*smooth((z+5000)/1500);
    return 30+hill+12*smooth((-z-5200)/5200)+smooth((Math.abs(z+8200)-130)/130)*
      smooth((roadDistance(x,z,roads)-25)/210)*
      smooth((-z-5500)/650)*smooth((z+12000)/500)*(12+12*Math.cos(x/130)*Math.sin(z/213));
  }
  const old=land.heightAt;
  function height(x,z){
    const y=authored(x,z);
    if(z< -3700)return y;
    const u=Math.max(-2600,Math.min(600,x)),v=Math.max(-3500,z);
    const side=Math.hypot(x-u,z-v),south=-2700-z;
    if(Math.min(side,south)>=200)return y;
    const a=old(x,-2700),c=old(u,v);
    // Transfinite blend at both re-entrant corners.
    const f=1-smooth(south/200),g=1-smooth(side/200);
    return y+(a-y)*f+(c-y)*g-(old(u,-2700)-y)*f*g;
  }
  for(const key of ['heightAt','sourceHeight','visualHeightAt','waterAt']){
    const original=land[key];
    land[key]=(x,z)=>inside(x,z)?key==='waterAt'?(lake(x,z)<1.115?27:-Infinity):height(x,z):original(x,z);
  }
  // Seeded woodland with clear road margins and clear approaches at the three destinations.
  let seed=438;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<5200;i++){
    const x=-990+random()*4380,z=-14690+random()*10900;
    if(lake(x,z)<1.23||roadDistance(x,z,roads)<32||Math.hypot(x-2350,z+13585)<120||
      Math.hypot(x-1030,z+8200)<220||Math.hypot(x-100,z+3910)<150)continue;
    const y=height(x,z),h=7+random()*12;
    const shape=addBlock(p.colliders,{x,z,hx:.32,hz:.32,y0:y,y1:y+5});
    p.trees.push({x,y,z,h,w:h*.24,kind:i%3?'pine':'broadleaf',shape});
  }
}
