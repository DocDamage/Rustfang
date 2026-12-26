// Southern East Shore and Fair Haven Heights. Geometric coordinates share the district grid.
// Source way IDs are preserved even where the interchange and street extracts overlap.
import { addBlock,addPrism } from '../../physics/colliders.js';

export function eastWays(plan,network){
  const ids=new Set(network.map(w=>w[0])),east=new Set();
  for(const way of plan.geo.east?.roads??[]){
    const [id]=way;
    if(!ids.has(id))network.push(way);
    east.add(id);
  }
  return east;
}

// Heights follow the CT 2023 1 m maximum-surface profile filtered along the paved centreline.
// Offsets extend the deck over the bare-earth cut at each end. The Ferry Street control houses
// and abutment locations are picked from the same height raster and the 2023 aerial.
const spans=[
  // first and last source way, width, lanes, start and end extension, station/elevation pairs
  [366057896,366057896,15.1,2,11,2,[[-11,16.77],[0,17.24],[10,17.72],[22,18.09],[40,18.47],[59,18.67]]],
  [101975174,101975174,19.6,4,4,3,[[-4,18.84],[0,18.91],[12,18.97],[22,18.97],[42,18.78],[58,18.6]]],
  [101975167,101975167,13.6,2,1,9,[[-1,17.28],[12,17.26],[24,17.19],[44,17.09],[64,16.99],[99,16.78]]],
  [101975159,101975159,7.4,1,1,1,[[-1,16.85],[5,17.04],[14,17.17],[18,17.19]]],
  [17218369,1226611598,18.1,2,3,5,[[-3,7.49],[20,8.37],[40,9.18],[54,9.6],[68,9.72],
    [81,9.6],[95,9.2],[115,8.42],[136,7.57],[141,7.37]]],
];
function height(profile,t){
  let i=1;
  while(i<profile.length-1&&profile[i][0]<t)i++;
  const [a,h]=profile[i-1],[b,k]=profile[i];
  return h+(k-h)*(t-a)/(b-a);
}
function deck(set,ways,[id,last,width,lanes,start,end,profile]){
  const [a,b]=ways.get(id)[0],[c,d]=ways.get(last).at(-1);
  const len=Math.hypot(c-a,d-b),u=(c-a)/len,v=(d-b)/len,yaw=Math.atan2(u,v),l=len+start+end;
  const x0=a-start*u,z0=b-start*v;
  const top=s=>height(profile,s-start);
  const at=(s,w,dy=0)=>[x0+s*u+w*v,top(s)+dy,z0+s*v-w*u];
  const x=x0+u*l/2,z=z0+v*l/2,half=width*.5,ferry=id===17218369;
  const side=(s,j)=>{
    if(id===101975167&&j===1&&s<34)return false;
    if(id===101975159&&(s>11||j===-1&&s>6))return false;
    return true;
  };
  const before=set.list.length;
  const n=Math.ceil(l/1.9),step=l/n;
  for(let i=0;i<n;i++){
    const t=(i+.5)*step,[x,y,z]=at(t,0);
    // Keep the carriageway below the deck open and give the asphalt its own collision surface.
    const h0=top(i*step),h1=top((i+1)*step),hz=step*.5+.005;
    const slab=addBlock(set,{x,z,y0:Math.min(h0,h1)-1.04,y1:Math.max(h0,h1),hx:half,hz,
      yaw:yaw+(h1<h0?Math.PI:0)});
    slab.deckY=Math.min(h0,h1);
    slab.rise=Math.abs(h1-h0)/(hz*2);
    slab.slopeX=slab.sin*slab.rise;
    slab.slopeZ=slab.cos*slab.rise;
    for(const j of [-1,1]){
      if(!side(t,j))continue;
      const [x,,z]=at(t,j*(half-.22));
      addBlock(set,{x,z,y0:y-.4,y1:y+1.03,hx:.22,hz:step*.5,yaw});
    }
  }
  const posts=[],piers=[];
  if(ferry){
    for(const t of [22,48,92,117]){
      const [x,y,z]=at(t,0);
      const pier={x,z,hx:8.84,hz:2.61,y0:-1.8,y1:y-1,yaw};
      piers.push(pier);
      addBlock(set,pier);
      addBlock(set,{...pier,hx:9,hz:2.77,y0:y-1.88,y1:y-.82});
    }
    for(const j of [-1,1]){
      const [x,y,z]=at(l*.5-j*33,7.15*j);
      addBlock(set,{x,z,hx:.32,hz:.25,y0:y,y1:y+7.83,yaw});
    }
  }
  if(ferry)for(const s of [start+47.3,start+88.3]){
    for(const j of [-1,1]){
      const [x,y,z]=at(s,10.56*j);
      const lo=-2,hi=y+(j>0?7.06:.66);
      posts.push({x,y,z,s,j});
      addBlock(set,{x,z,y0:lo,y1:hi,hx:2.29,hz:3.66,yaw});
    }
  }
  return {collision:set.list.slice(before),east:true,at,top,x,z,x0,z0,u,v,l,extra:0,width,lanes,yaw,side,posts,ferry,
    id,piers};
}
export function eastSpans(plan,network){
  if(!plan.geo.east)return [];
  const {land}=plan.colliders,{heightAt:floor,visualHeightAt:draw,sourceHeight:bare}=land;
  const ways=new Map(network.map(([id,,g])=>[id,g]));
  const active=spans.map(spec=>deck(plan.colliders,ways,spec));
  const depth=(x,z,render)=>{
    if(x<1660||x>2100||z<640||z>2270||z>835&&z<2060)return;
    let out;
    for(const s of active){
      const a=x-s.x0,b=z-s.z0,t=a*s.u+b*s.v,w=Math.abs(a*s.v-b*s.u);
      if(t< -4||t>s.l+4||w>s.width*.5+2)continue;
      if(s.ruin?.down)return bare(x,z);
      const y=s.top(t),base=bare(x,z),edge=Math.max(-t,t-s.l,0);
      if(edge>0){
        const h=base+(y-base)*(1-edge/4);
        out=out===undefined?h:Math.max(out,h);
      }else{
        const h=render?Math.min(y-.09,base):base;
        out=out===undefined?h:Math.min(out,h);
      }
    }
    return out;
  };
  land.heightAt=(x,z)=>depth(x,z,false)??floor(x,z);
  land.visualHeightAt=(x,z)=>depth(x,z,true)??draw(x,z);
  return active;
}

// Aerial reference e2-0 in shore/. The three approaches have separate one-way entry and exit lanes.
export function eastStreets(plan){
  if(!plan.geo.east)return;
  const {colliders,corridors}=plan,{heightAt}=colliders.land;
  const over=new Set([...spans.map(s=>s[0]),1226611597,45260809,1226611598]);
  for(const r of corridors.roads)if(over.has(r.id))r.overpass=true;
  const x=1355.85,z=3355.245,y=heightAt(x,z),n=32;
  const rim=Array.from({length:n},(_,i)=>{
    const a=i*Math.PI*2/n;
    return [x+Math.cos(a)*5.43,z+Math.sin(a)*5.43];
  });
  addPrism(colliders,[rim],y-.27,y+.18);
  const poles=[];
  for(const [x,z] of [[1367.76,3344.78],[1362.73,3368.47]]){
    const y=heightAt(x,z);
    addBlock(colliders,{x,z,hx:.09,hz:.09,y0:y-.28,y1:y+3.38});
    poles.push({x,y,z,side:1});
  }
  corridors.junctions.push({x,z,dx:.24,dz:-.971,poles,width:0,along:0,main:'Woodward Avenue',side:'Tuttle Street'});
  const yields=[];
  for(const [x,z,yaw] of [[1353.12,3340.81,-.38],[1359.86,3368.48,2.99],[1370.45,3351.88,-1.76]]){
    const y=heightAt(x,z);
    addBlock(colliders,{x,z,hx:.08,hz:.08,y0:y-.31,y1:y+2.3});
    yields.push({x,y,z,yaw});
  }
  corridors.spans.push({east:true,circle:true,x,z,y,yields,heightAt,id:292627049});
}
