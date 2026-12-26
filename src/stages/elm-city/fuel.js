// CT building outlines in Elm City metres. Canopies, shops and pylons are separate moving-camera
// obstacles. Several state roof returns join the pump islands and shop into a single solid prism.
import { addBlock,removeShape } from '../../physics/colliders.js';

// [centre x, centre z, angle in degrees, width, depth] with store glazing on local +z.
// Roof plans are set out from the CT survey and orthophotos. Island positions below the roofs
// are estimates, guided by assessor photos at 241 and 14 Kimberly and 670 Ella T Grasso Blvd.
const sites=[
  {id:1198855,name:'Mobil',address:'241 Kimberly Ave',store:'SUPER STOP',
    roof:[-1829.52,2468.33,40.61,16.81,10.13],shop:[-1839.01,2476.51,130.61,13.11,7.32,3.42],
    sign:[-1811.9,2485.8,4],aisles:[-4.3,4.3],pairs:true},
  {id:1194968,name:'CITGO',address:'14 Kimberly Ave',store:'SAMS FOOD STORES',
    roof:[-1511.9,1877.6,-98.62,8.84,7.62],shop:[-1517.42,1896.13,192.48,20.55,9.49,3.24,1198887],
    aisles:[0],pairs:true,spire:true},
  {id:1196192,name:'BEST GAS',address:'670 Ella T Grasso Blvd',store:'BEST GAS',
    roof:[-2828.07,1325.7,-49.15,28.05,7.34],shop:[-2812.59,1342.89,220.78,8.2,7.33,3.44,1196193],
    aisles:[-11.25,-3.75,3.75,11.25],truck:true},
  {id:1193613,name:'BEST GAS',address:'161 Boston Post Rd',store:'FOOD MART',
    roof:[-3484.6,1348.84,24.41,12.09,7.34],shop:[-3496.05,1338.83,24.7,19.6,13.03,4.25,1193612],
    sign:[-3474.4,1348.1,-63],aisles:[-3.5,3.5]},
  {id:1199257,name:'FIRST FUEL',address:'810 First Ave',store:'FIRST FUEL',
    roof:[-3242.78,2598.25,-43.57,33.79,12.05],shop:[-3242.32,2608.88,136.43,4.8,3.75,3.2],
    sign:[-3242.06,2577.94,-44],aisles:[-12,-4,4,12],pairs:true},
  {id:1198916,name:'XTRA FUELS',address:'750 First Ave',store:'XTRA FUELS',
    roof:[-3082.26,2719.24,52.9,14.64,8.77],shop:[-3088.43,2733.05,141.8,20.69,10.25,5.73,1198915],
    sign:[-3071.8,2721.3,52.9],aisles:[-3.8,3.8]},
  {id:1196582,name:'CITGO',address:'62 Elm St',store:'S S MINIMART',
    roof:[-2239.46,3287.4,-64.51,19.7,9.47],shop:[-2226.94,3296.02,205.49,20.64,8.31,3.91],
    sign:[-2255.9,3283.1,24.5],aisles:[-6.7,0,6.7]},
  {id:1198038,name:'SHELL',address:'658 Campbell Ave',store:'CHESTNUT MARKET',
    roof:[-3218.92,3646.88,-64.24,29.94,14.79],shop:[-3230.33,3628.37,26.07,15.45,6.07,4.11,1197805],
    sign:[-3194.6,3647.8,23.5],aisles:[-10.85,0,10.85],pairs:true},
  {id:1200551,name:'XPRESS FUEL',address:'345 Elm St',store:'XPRESS',
    roof:[-3337.21,3712.86,25.96,30.97,8.97],shop:[-3337.21,3712.86,25.96,4.31,4.15,3.19],
    sign:[-3341.3,3733.7,-64],aisles:[-11,-4.8,4.8,11]},
];

function frame(x,z,degrees,w,d){
  const yaw=degrees*Math.PI/180,c=Math.cos(yaw),s=Math.sin(yaw);
  return {x,z,yaw,w,d,at:(u,v)=>[x+c*u+s*v,z-s*u+c*v]};
}
function install(plan,site,building,store){
  const set=plan.colliders,{group}=building,ground=set.land.heightAt;
  const f=frame(...site.roof),{x,z,w,d,yaw}=f,base=ground(x,z),top=Math.max(base+4.73,building.roof);
  const shop=frame(...site.shop);
  shop.base=ground(shop.x,shop.z);
  shop.h=site.shop[5];
  const block=(x,z,yaw,w,d,y0,y1)=>addBlock(set,{x,z,yaw,hx:w*.5,hz:d*.5,y0,y1,group});
  // Keep the original survey records and group identifiers for queries. Replace their spatial
  // hash entries so roofs no longer block the approach at ground level.
  function replace(s,shape){
    for(const old of s.shapes)removeShape(set,old);
    s.shapes=[shape];
    s.fuelRoof=true;
  }
  replace(building,block(x,z,yaw,w,d,top-.86,top));
  const room=block(shop.x,shop.z,shop.yaw,shop.w,shop.d,shop.base-.52,shop.base+shop.h);
  if(store)replace(store,room);
  else building.shapes.push(room);
  const islands=site.aisles.map(u=>{
    const [x,z]=f.at(u,0),y=ground(x,z);
    const gap=site.pairs?Math.min(2.54,d*.23):.86;
    const len=site.pairs?gap*2+2.16:3.86;
    block(x,z,yaw,1.16,len,y-.45,y+.17);
    block(x,z,yaw,.39,.39,y,top-.8);
    const pumps=(site.pairs?[-gap,gap]:[gap]).map(v=>{
      const [px,pz]=f.at(u,v);
      block(px,pz,yaw,.75,1.22,y,y+2.26);
      return v;
    });
    for(const side of [-1,1])block(...f.at(u,side*(len*.5-.27)),yaw,1.11,.15,y,y+.95);
    return {u,y,len,pumps};
  });
  let sign;
  if(site.sign){
    sign=frame(...site.sign,2.48,.43);
    sign.base=ground(sign.x,sign.z);
    block(sign.x,sign.z,sign.yaw,.43,.43,sign.base-.32,sign.base+4.66);
    block(sign.x,sign.z,sign.yaw,sign.w,sign.d,sign.base+4.66,sign.base+7.98);
  }
  const clear=(a,b)=>Math.hypot(a-x,b-z)<Math.hypot(w,d)*.5+6||Math.hypot(a-shop.x,b-shop.z)<shop.w*.5+2;
  return {...f,...site,shop,sign,islands,base,top,clear,ground};
}

export function mapFuel(plan){
  const wanted=new Set(sites.flatMap(s=>[s.id,s.shop[6]]));
  const map=new Map(plan.structures.filter(s=>wanted.has(s.id)).map(s=>[s.id,s]));
  plan.fuel=[];
  for(const site of sites)if(map.has(site.id))
    {const before=new Set(plan.colliders.list);const out=install(plan,site,map.get(site.id),map.get(site.shop[6]));
    out.collision=plan.colliders.list.filter(s=>!before.has(s));plan.fuel.push(out);}
}
