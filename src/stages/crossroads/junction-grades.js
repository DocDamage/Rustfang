// Short pavement joins between contiguous deck inventories. Stationing stays in projected metres.
export function stitch(spans){
 for(let i=1;i<spans.length;i++){
  const [id,k,start,,width,,p]=spans[i],a=spans[i-1];
  if(k!==a[1]||start-a[3]>12||start<a[3]-.5)continue;
  const end=a[6].at(-1),delta=end[2]-p[0][2];
  if(Math.abs(delta)>5)continue;
  for(const q of p){
   const t=Math.hypot(q[0]-end[0],q[1]-end[1]);
   q[2]+=delta*Math.max(0,1-t/32);
  }
  p.unshift(end);
 }
}
// Constrain the grade at tight merges and at the bottom of two local road underpasses.
// Each patch tapers into the existing ground. A separate upper deck keeps its own elevation.
const cuts=[
 // Preserve the lower parkway grade where the Upper State embankment flares.
 [3611.7,-9670.4,5.22,6,14],[3618.2,-9678,5.14,7,15],
 [3624.7,-9685.6,5.06,7,14],[3631.2,-9693.2,4.99,6,12],
 // Route 127 passes below the parkway. The lidar surface above its culvert includes the higher deck.
 [-22190,7868,32.45,11,24],[-22209,7855,32.3,12,27],
 // Keep the terrain under the southbound Willow Street deck.
 [1449,-1098,22.38,10,29],
 // The older ground raster includes the private bridge above I-95 in East Haven.
 [4323,2970,10.0,13,58],[4320,2988,10.32,13,58],
 [-48661,21074,79.6,8,28],[-20431,8481,42.5,10,30]
];
const joins=[
 // Surface returns along the High Street bridge lead-in and the ramp 189 split.
 [-13160.14,8467.37,26.87,4,15],[-13168,8459.2,26.38,5,17],
 [-37204.81,15897.36,25.82,6,19],
 // Ramp 808 flares into the Pond Hill Road approach just before the slab.
 [7425,-12865,24.04,4,17],

 [9778,-26184,50.2,7,27],[10385,-26084,50.26,16,45],
 [-37249,15902,25.65,6,21],[-9702,8207,8.95,8,28]
];
export function junctionGrades(land){
 const cells=new Map();
 for(const [mode,list] of [[-1,cuts],[1,joins]])for(const [x,z,h,r,end] of list){
  for(let i=Math.floor((x-end)/64);i<=Math.floor((x+end)/64);i++)
   for(let j=Math.floor((z-end)/64);j<=Math.floor((z+end)/64);j++){
    const k=i*65536+j;
    if(!cells.has(k))cells.set(k,[]);
    cells.get(k).push({x,z,h,r,end,mode});
   }
 }
 for(const key of ['heightAt','visualHeightAt']){
  const base=land[key];
  land[key]=(x,z)=>{
   let h=base(x,z);
   const entries=cells.get(Math.floor(x/64)*65536+Math.floor(z/64));
   if(entries)for(const a of entries){
    const d=Math.hypot(x-a.x,z-a.z);
    if(d>=a.end||(a.h-h)*a.mode<=0)continue;
    const t=Math.min(1,(a.end-d)/(a.end-a.r));
    h+=(a.h-h)*t*t*(3-2*t);
   }
   return h;
  };
 }
}

// Lidar ties at the two Notch Road viaducts and the Pond Hill approach.
// Keep the terrain below the centre of each span independent from the deck.
export function tieIns(land,spans){
 const ties=[];
 for(const [id,,start,end,,,points] of spans){
  if(!['01922','01921','03137'].includes(id))continue;
  for(const sign of [-1,1]){
   const [x,z,h]=sign===1?points.at(-1):points[0];
   const [a,b,H]=sign===1?points[0]:points.at(-1);
   const length=Math.hypot(x-a,z-b);
   ties.push({x,z,h,u:(x-a)/length,v:(z-b)/length,slope:(h-H)/length,run:id==='03137'?30:78});
  }
 }
 for(const type of ['heightAt','visualHeightAt']){
  const base=land[type];
  land[type]=(x,z)=>{
   let h=base(x,z);
   if(x<6800||x>7600||z> -12600)return h;
   for(const t of ties){
    const a=x-t.x,b=z-t.z,d=a*t.u+b*t.v,w=Math.abs(a*t.v-b*t.u);
    if(d< -4||d>t.run||w>15)continue;
    const weight=Math.min(1,(15-w)/9,(t.run-d)/24,(d+4)/4);
    h+=(t.h+t.slope*d-h)*weight;
   }
   return h;
  };
 }
}
